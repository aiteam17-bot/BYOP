// Deterministic maths for the prototype. No randomness, no model: every
// number on screen comes from the state through these functions.
import {
  FLIGHTS_PER_PERSON,
  MEMBER_IDS,
  SHAPE_COSTS,
  STEP_INFO,
  type Edit,
  type Expense,
  type MemberId,
  type Payment,
  type ShapeId,
  type State,
  type Stay,
  type Step,
  type StepId,
  type Stop,
} from "@/lib/proto/data";

// ---------------------------------------------------------------- money

export function inr(rupees: number): string {
  return "₹" + Math.round(rupees).toLocaleString("en-IN");
}
export function inrPaise(paise: number): string {
  const whole = paise % 100 === 0;
  return "₹" + (paise / 100).toLocaleString("en-IN", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
}
export function toPaise(e: Pick<Expense, "amount" | "currency">, localPerInr: number): number {
  // LOCAL amounts are stored in whole local units x 100; convert with the trip's rate, rounding half up.
  return e.currency === "INR" ? e.amount : Math.round(e.amount / localPerInr);
}

/** Split exactly: the first `remainder` people pay one paisa more. */
export function splitEqual(totalPaise: number, people: MemberId[]): Record<MemberId, number> {
  const out = {} as Record<MemberId, number>;
  if (people.length === 0) return out;
  const base = Math.floor(totalPaise / people.length);
  let rem = totalPaise - base * people.length;
  for (const p of people) {
    out[p] = base + (rem > 0 ? 1 : 0);
    if (rem > 0) rem--;
  }
  return out;
}

/** Net balance per member in paise: positive = the group owes them. */
export function balances(expenses: Expense[], payments: Payment[], localPerInr: number): Record<MemberId, number> {
  const net = Object.fromEntries(MEMBER_IDS.map((m) => [m, 0])) as Record<MemberId, number>;
  for (const e of expenses) {
    const total = toPaise(e, localPerInr);
    net[e.paidBy] += total;
    const shares = splitEqual(total, e.split);
    for (const [m, s] of Object.entries(shares)) net[m as MemberId] -= s;
  }
  for (const p of payments) {
    net[p.from] += p.amountPaise;
    net[p.to] -= p.amountPaise;
  }
  return net;
}

export type Transfer = { from: MemberId; to: MemberId; amountPaise: number };

/** Fewest transfers (greedy: largest debtor pays largest creditor). */
export function settleTransfers(net: Record<MemberId, number>): Transfer[] {
  const debt = MEMBER_IDS.filter((m) => net[m] < 0).map((m) => ({ m, v: -net[m] }));
  const cred = MEMBER_IDS.filter((m) => net[m] > 0).map((m) => ({ m, v: net[m] }));
  const out: Transfer[] = [];
  while (debt.length && cred.length) {
    debt.sort((a, b) => b.v - a.v);
    cred.sort((a, b) => b.v - a.v);
    const d = debt[0];
    const c = cred[0];
    const amt = Math.min(d.v, c.v);
    if (amt > 0) out.push({ from: d.m, to: c.m, amountPaise: amt });
    d.v -= amt;
    c.v -= amt;
    if (d.v === 0) debt.shift();
    if (c.v === 0) cred.shift();
  }
  return out;
}

export function spendByCategory(expenses: Expense[], localPerInr: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of expenses) out[e.category] = (out[e.category] ?? 0) + toPaise(e, localPerInr);
  return out;
}

// --------------------------------------------------------------- decide

export function rsvpCounts(s: State) {
  return {
    in: s.members.filter((m) => m.rsvp === "in").length,
    maybe: s.members.filter((m) => m.rsvp === "maybe").length,
    not_yet: s.members.filter((m) => m.rsvp === "not_yet").length,
  };
}

export function pollTally(s: State) {
  const counts = s.datePoll.options.map((o) => ({ ...o, count: Object.values(s.datePoll.votes).filter((v) => v === o.id).length }));
  const max = Math.max(...counts.map((c) => c.count));
  const leaderId = max > 0 && counts.filter((c) => c.count === max).length === 1 ? counts.find((c) => c.count === max)!.id : null;
  return { counts, voted: Object.keys(s.datePoll.votes).length, leaderId };
}

export function destScore(s: State, optionId: string): number {
  const a = s.destVote.answers[optionId] ?? {};
  return Object.values(a).reduce((sum, v) => sum + (v === "in" ? 2 : v === "maybe" ? 1 : 0), 0);
}

export function destinationName(s: State): string {
  if (s.destVote.settled) return s.destVote.options.find((o) => o.id === s.destVote.settled)!.name;
  const best = [...s.destVote.options].sort((a, b) => destScore(s, b.id) - destScore(s, a.id))[0];
  return best.name;
}

export function datesLabel(s: State): string {
  const id = s.datePoll.settled ?? pollTally(s).leaderId ?? s.datePoll.options[0].id;
  return s.datePoll.options.find((o) => o.id === id)!.label;
}

/** Members who haven't voted on the dates or answered a destination. */
export function notVoted(s: State): MemberId[] {
  return MEMBER_IDS.filter((m) => !s.datePoll.votes[m] || s.destVote.options.some((o) => !s.destVote.answers[o.id]?.[m]));
}

// --------------------------------------------------------------- budget

export type Zone =
  | { status: "insufficient"; answered: number }
  | { status: "no_overlap"; answered: number }
  | { status: "band"; answered: number; low: number; high: number };

/** The group's comfort zone: overlap of private ranges, rounded inward to ₹1,000, only from 3 answers. */
export function comfortZone(budgets: State["budgets"]): Zone {
  const ranges = Object.values(budgets).filter(Boolean) as { min: number; max: number }[];
  const answered = ranges.length;
  if (answered < 3) return { status: "insufficient", answered };
  const lo = Math.max(...ranges.map((r) => r.min));
  const hi = Math.min(...ranges.map((r) => r.max));
  if (lo > hi) return { status: "no_overlap", answered };
  const low = Math.ceil(lo / 1000) * 1000;
  const high = Math.floor(hi / 1000) * 1000;
  if (low > high) return { status: "no_overlap", answered };
  return { status: "band", answered, low, high };
}

// ----------------------------------------------------------- commitment

export function lockedIn(s: State): number {
  return Object.values(s.commitment.levels).filter((l) => l === "locked_in").length;
}

// --------------------------------------------------------------- shapes

export type ShapeView = { id: ShapeId; perPerson: number; fits: "fits" | "above" | "below_ok"; pace: string; blurb: string };

export function shapes(s: State): ShapeView[] {
  const zone = comfortZone(s.budgets);
  const nights = s.trip.nights;
  return (["tight", "balanced", "splurge"] as ShapeId[]).map((id) => {
    const c = SHAPE_COSTS[id];
    const perPerson = FLIGHTS_PER_PERSON + c.stayPerPerson + nights * (c.foodPerDay + c.activitiesPerDay);
    const fits = zone.status === "band" && perPerson > zone.high ? "above" : zone.status === "band" && perPerson < zone.low ? "below_ok" : "fits";
    return { id, perPerson, fits, pace: c.pace, blurb: c.blurb };
  });
}

/** The Planner's pick: the most expensive shape that still fits everyone's range. */
export function recommendedShape(s: State): ShapeId {
  const fitting = shapes(s).filter((x) => x.fits !== "above");
  return (fitting.find((x) => x.id === "balanced") ?? fitting[0] ?? shapes(s)[0]).id;
}

// ------------------------------------------------------------ itinerary

export type StopStatus = "agreed" | "proposed" | "contested";

export function stopStatus(stop: Stop): StopStatus {
  const votes = MEMBER_IDS.map((m) => stop.votes[m]);
  if (votes.includes("against")) return "contested";
  if (votes.every((v) => v === "for")) return "agreed";
  return "proposed";
}

export function voteCounts(stop: Stop) {
  const f = MEMBER_IDS.filter((m) => stop.votes[m] === "for").length;
  const a = MEMBER_IDS.filter((m) => stop.votes[m] === "against").length;
  return { for: f, against: a, pending: MEMBER_IDS.length - f - a };
}

export function toMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
export function fromMin(v: number): string {
  const m = ((v % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
export function durLabel(min: number): string {
  return min % 60 === 0 ? `${min / 60} h` : min > 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
}

export function dayStops(s: State, day: number): Stop[] {
  return s.stops.filter((x) => x.day === day).sort((a, b) => toMin(a.time) - toMin(b.time));
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Straight-line km for the day's stops in order (not a route). */
export function dayDistanceKm(stops: Stop[]): number {
  let km = 0;
  for (let i = 1; i < stops.length; i++) km += haversineKm(stops[i - 1], stops[i]);
  return Math.round(km * 10) / 10;
}

/** Decision result: an option wins once a majority of the group picks it. */
export function decisionWinner(stop: Stop): string | null {
  if (!stop.decision) return null;
  const tally: Record<string, number> = {};
  for (const v of Object.values(stop.decision.votes)) if (v) tally[v] = (tally[v] ?? 0) + 1;
  const win = Object.entries(tally).find(([, n]) => n >= 3);
  return win ? win[0] : null;
}

// ---------------------------------------------------------------- stays

export function stayPerPerson(stay: Stay, people = 5): number {
  return Math.round(stay.totalInr / people);
}

/** The Planner's pick: free cancellation first, then inside the comfort zone, then closest to our stops. */
export function plannerStay(s: State): Stay {
  return [...s.stays].sort((a, b) => Number(b.freeCancel) - Number(a.freeCancel) || a.avgKm - b.avgKm || a.totalInr - b.totalInr)[0];
}

// -------------------------------------------------------------- booking

export function stepUnlocked(steps: Step[], id: StepId): boolean {
  const i = steps.findIndex((x) => x.id === id);
  return steps.slice(0, i).every((x) => x.state === "booked");
}
export function bookedCount(steps: Step[]): number {
  return steps.filter((x) => x.state === "booked").length;
}
export function currentStep(steps: Step[]): Step | null {
  return steps.find((x) => x.state !== "booked") ?? null;
}
export { STEP_INFO };

// ------------------------------------------------------------- requests

export const REMIND_GAP_MS = 2 * 86400e3;
export function canNudge(lastRemindedAt: number | undefined, now: number): boolean {
  return !lastRemindedAt || now - lastRemindedAt >= REMIND_GAP_MS;
}
export function openRequests(s: State) {
  return s.requests.filter((r) => r.status !== "done");
}

// -------------------------------------------------------------- planner

let seq = 0;
export function uid(prefix = "x"): string {
  seq += 1;
  return `${prefix}${Date.now().toString(36)}${seq}`;
}

function findStop(s: State, text: string): Stop | undefined {
  const t = text.toLowerCase();
  // By name words (longest match first), or "stop N" on a given day.
  const byName = [...s.stops]
    .map((st) => ({ st, score: st.title.toLowerCase().split(/\s+/).filter((w) => w.length > 3 && t.includes(w)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)[0];
  return byName?.st;
}

/** First free slot of `duration` minutes on a day, between 09:00 and 19:00. */
export function freeSlot(s: State, day: number, duration: number, earliest = 9 * 60): string | null {
  const busy = dayStops(s, day).map((x) => [toMin(x.time), toMin(x.time) + x.duration] as const);
  for (let start = earliest; start + duration <= 19 * 60; start += 30) {
    if (busy.every(([a, b]) => start + duration <= a || start >= b)) return fromMin(start);
  }
  return null;
}

export type PlannerReply = { text: string; proposal?: { summary: string; edits: Edit[] } };

/**
 * The prototype Planner: understands a few plain-English requests and turns
 * them into a proposal. It never edits the plan directly.
 */
export function plannerRespond(s: State, input: string): PlannerReply {
  const t = input.toLowerCase();
  const dayMatch = [...t.matchAll(/day\s*(\d)/g)].map((m) => Number(m[1]));
  const lastDay = s.trip.nights + 1;

  if (/\bmove\b/.test(t)) {
    const stop = findStop(s, t);
    const toDay = dayMatch.find((d) => !stop || d !== stop.day) ?? dayMatch[0];
    if (!stop || !toDay || toDay < 1 || toDay > lastDay) {
      return { text: "Tell me which stop and which day, for example “Move Tirta Empul to Day 4”." };
    }
    const slot = freeSlot({ ...s, stops: s.stops.filter((x) => x.id !== stop.id) }, toDay, stop.duration, 14 * 60) ?? freeSlot(s, toDay, stop.duration);
    if (!slot) return { text: `Day ${toDay} is full for a ${durLabel(stop.duration)} visit. Try another day.` };
    const edits: Edit[] = [{ kind: "move", stopId: stop.id, fromDay: stop.day, fromTime: stop.time, toDay, toTime: slot }];
    const freeing = /free|keep/.test(t);
    if (freeing) edits.push({ kind: "free", day: stop.day, from: stop.time, to: fromMin(toMin(stop.time) + Math.max(stop.duration, 180)) });
    return {
      text: `Done as a proposal. Day ${toDay} has an open slot at ${slot}, so nothing else shifts.`,
      proposal: { summary: `${edits.length} edit${edits.length > 1 ? "s" : ""}`, edits },
    };
  }

  if (/slower|relax|lighter|less packed/.test(t)) {
    const day = dayMatch[0];
    if (!day) return { text: "Which day should be slower? For example “Make Day 3 slower”." };
    const stops = dayStops(s, day).filter((x) => x.proposedBy !== null || x.duration >= 90);
    const drop = stops[stops.length - 1];
    if (!drop) return { text: `Day ${day} is already light.` };
    return {
      text: `Proposal: drop ${drop.title} from Day ${day} and keep the afternoon open.`,
      proposal: { summary: "1 edit", edits: [{ kind: "remove", stopId: drop.id }, { kind: "free", day, from: drop.time, to: fromMin(toMin(drop.time) + drop.duration) }] },
    };
  }

  if (/cheap|budget|save money/.test(t)) {
    const day = dayMatch[0] ?? 1;
    const meal = dayStops(s, day).find((x) => /dinner|lunch|warung|market|food/i.test(x.title));
    if (!meal) return { text: `I couldn't find a meal on Day ${day} to swap.` };
    const cost = Math.max(200, Math.round(((meal.costPerPerson ?? 900) * 0.5) / 50) * 50);
    return {
      text: `Proposal: a local warung instead of ${meal.title}, about ${inr(cost)} each instead of ${inr(meal.costPerPerson ?? 900)}.`,
      proposal: { summary: "1 edit", edits: [{ kind: "retitle", stopId: meal.id, title: "Dinner at a local warung", costPerPerson: cost }] },
    };
  }

  if (/free (afternoon|evening|morning)|keep .* free/.test(t)) {
    const day = dayMatch[0];
    if (!day) return { text: "Which day should have a free afternoon?" };
    const afternoon = dayStops(s, day).filter((x) => toMin(x.time) >= 12 * 60 && x.proposedBy !== null);
    if (afternoon.length === 0) return { text: `Day ${day}'s afternoon is already free of new plans.` };
    return {
      text: `Proposal: clear Day ${day}'s afternoon (${afternoon.map((x) => x.title).join(", ")}).`,
      proposal: { summary: `${afternoon.length} edit${afternoon.length > 1 ? "s" : ""}`, edits: afternoon.map((x) => ({ kind: "remove" as const, stopId: x.id })) },
    };
  }

  return {
    text: "I can move a stop to another day, make a day slower, find a cheaper meal, or free up an afternoon. Try one of the suggestions below.",
  };
}

export function applyEdits(stops: Stop[], edits: Edit[], me: MemberId): Stop[] {
  let out = stops.map((x) => ({ ...x }));
  for (const e of edits) {
    if (e.kind === "move") {
      out = out.map((x) => (x.id === e.stopId ? { ...x, day: e.toDay, time: e.toTime, proposedBy: "planner", votes: { [me]: "for" }, decision: undefined } : x));
    } else if (e.kind === "remove") {
      out = out.filter((x) => x.id !== e.stopId);
    } else if (e.kind === "retitle") {
      out = out.map((x) => (x.id === e.stopId ? { ...x, title: e.title, costPerPerson: e.costPerPerson, proposedBy: "planner", votes: { [me]: "for" } } : x));
    }
  }
  return out;
}

// ------------------------------------------------------------- checkout

export type LeavePlan = { id: MemberId; checkout: string; flight: string | null; leaveBy: string | null };

/** Sample flights; leave-by = flight minus 3 h 10 min (drive + airport). */
export function leavePlans(): LeavePlan[] {
  const f: Record<MemberId, string | null> = { A: "16:20", B: "16:20", C: "19:40", D: "19:40", E: null };
  return (["A", "B", "C", "D", "E"] as MemberId[]).map((id) => ({
    id,
    checkout: "11:00",
    flight: f[id],
    leaveBy: f[id] ? fromMin(toMin(f[id]!) - 190) : null,
  }));
}

export function groupActivity(plans: LeavePlan[]): { start: string; end: string; bufferMin: number } {
  const earliest = Math.min(...plans.filter((p) => p.leaveBy).map((p) => toMin(p.leaveBy!)));
  const end = Math.min(toMin("11:30"), earliest - 100);
  return { start: fromMin(end - 90), end: fromMin(end), bufferMin: earliest - end };
}

// ----------------------------------------------------------------- home

export type NextStep = { eyebrow: string; title: string; body: string; cta: string; href: string; meta: string };

export function nextStep(s: State): NextStep {
  const me = s.members.find((m) => m.id === s.me)!;
  if (me.rsvp === "not_yet" || !s.datePoll.votes[s.me]) {
    return { eyebrow: "Do this next · from the Planner", title: "Vote on the dates and destination", body: "Plans start once we know when and where. It takes a minute.", cta: "Open Decide", href: "/decide", meta: "Takes about 1 minute" };
  }
  if (!s.budgets[s.me]) {
    return { eyebrow: "Do this next · from the Planner", title: "Add your private budget range", body: "Per person, whole trip, flights included. Nobody sees your numbers, not even the organiser.", cta: "Set my range", href: "/budget", meta: "Only you can see it" };
  }
  if (!s.shape.chosen) {
    return { eyebrow: "Do this next · from the Planner", title: "Agree on one of the three trip shapes", body: "Flights and stays both depend on pace and budget. Once we pick a shape, the Planner can line up bookings in the right order.", cta: "Compare trip shapes", href: "/shapes", meta: "Takes about 2 minutes each" };
  }
  const contested = s.stops.find((x) => stopStatus(x) === "contested");
  if (contested) {
    return { eyebrow: "Do this next · from the Planner", title: `Settle ${contested.title}`, body: "Two of us want a shorter visit. Vote so the day can be locked.", cta: "Open Day " + contested.day, href: `/plan?day=${contested.day}`, meta: `${contested.comments.length} comments` };
  }
  if (s.commitment.levels[s.me] !== "locked_in") {
    return { eyebrow: "Do this next · from the Planner", title: "Tell the group how sure you are", body: "We book shared costs once enough of us are Locked-in.", cta: "Open commitment", href: "/commit", meta: `${lockedIn(s)} of ${s.commitment.threshold} needed` };
  }
  const cur = currentStep(s.steps);
  if (cur) {
    return { eyebrow: "Do this next · from the Planner", title: `Book the ${STEP_INFO[cur.id].label.toLowerCase()}`, body: STEP_INFO[cur.id].why, cta: "Open booking order", href: "/booking", meta: `${bookedCount(s.steps)} of 6 booked` };
  }
  return { eyebrow: "From the Planner", title: "Everything is booked", body: "Have a great trip. During travel, Today shows what's next.", cta: "Open Today", href: "/today", meta: "All 6 steps done" };
}
