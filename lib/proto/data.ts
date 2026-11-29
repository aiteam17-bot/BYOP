// Prototype data model and the sample trip it starts with. Everything here is
// sample content for presenting the flow: one group of five (Member A is
// you), real place names, sample prices. State lives in this browser.

export const MEMBER_IDS = ["A", "B", "C", "D", "E"] as const;
export type MemberId = (typeof MEMBER_IDS)[number];
export type Rsvp = "in" | "maybe" | "not_yet";
export type Role = "Organiser" | "Co-planner" | "Traveler";

export type Member = { id: MemberId; name: string; role: Role; rsvp: Rsvp };

export type Level = "curious" | "likely" | "locked_in";
export type DestAnswer = "in" | "maybe" | "out";
export type Vote = "for" | "against";
export type ShapeId = "tight" | "balanced" | "splurge";
export type StepId = "flights" | "stay" | "documents" | "tickets" | "transport" | "meals";
export type StepState = "not_started" | "in_progress" | "booked";
export type Category = "Food" | "Transport" | "Tickets" | "Stay" | "Other";

export type Comment = { id: string; by: MemberId; text: string; at: number };
export type Decision = {
  question: string;
  options: { id: string; label: string; duration: number }[];
  votes: Partial<Record<MemberId, string>>;
};

export type Stop = {
  id: string;
  day: number;
  time: string; // "HH:MM"
  duration: number; // minutes
  title: string;
  area: string;
  lat: number;
  lng: number;
  /** null = part of the original agreed plan. */
  proposedBy: MemberId | "planner" | null;
  note?: string;
  votes: Partial<Record<MemberId, Vote>>;
  comments: Comment[];
  decision?: Decision;
  outdoor?: boolean;
  costPerPerson?: number; // rupees, sample
};

export type Stay = {
  id: string;
  name: string;
  area: string;
  totalInr: number; // whole stay, all rooms, sample price
  freeCancel: boolean;
  avgKm: number;
  votes: MemberId[];
};

export type Step = { id: StepId; state: StepState; by?: MemberId; at?: number };

export type Request = {
  id: string;
  to: MemberId;
  title: string;
  status: "open" | "scheduled" | "paused" | "done";
  reminders: number;
  lastRemindedAt?: number;
  seen?: boolean;
  doneAt?: number;
};

export type Edit =
  | { kind: "move"; stopId: string; fromDay: number; fromTime: string; toDay: number; toTime: string }
  | { kind: "free"; day: number; from: string; to: string }
  | { kind: "remove"; stopId: string }
  | { kind: "retitle"; stopId: string; title: string; costPerPerson: number };

export type Proposal = { id: string; summary: string; edits: Edit[]; status: "open" | "accepted" | "dismissed" };
export type ChatMessage = { id: string; from: "me" | "planner"; text: string; proposalId?: string };

export type Expense = {
  id: string;
  amount: number; // in minor units of `currency`
  currency: "INR" | "LOCAL";
  category: Category;
  note: string;
  paidBy: MemberId;
  split: MemberId[];
  at: number;
};

export type Payment = { id: string; from: MemberId; to: MemberId; amountPaise: number; at: number };

export type WalletItem =
  | { id: string; kind: "flight"; title: string; from: string; to: string; departs: string; was?: string; conf: string; seats: string; by: MemberId; access: MemberId[] }
  | { id: string; kind: "stay"; title: string; conf: string; checklist: { text: string; done: boolean }[]; by: MemberId; access: MemberId[] }
  | { id: string; kind: "ticket"; title: string; day: number; time: string; by: MemberId; access: MemberId[] };

export type State = {
  version: 3;
  me: MemberId;
  trip: { name: string; localCurrency: string; localPerInr: number; nights: number };
  members: Member[];
  datePoll: { options: { id: string; label: string }[]; votes: Partial<Record<MemberId, string>>; settled: string | null };
  destVote: { options: { id: string; name: string }[]; answers: Record<string, Partial<Record<MemberId, DestAnswer>>>; settled: string | null };
  budgets: Partial<Record<MemberId, { min: number; max: number }>>;
  commitment: { optedIn: boolean; threshold: number; levels: Partial<Record<MemberId, Level>> };
  shape: { chosen: ShapeId | null; proposedBy: MemberId | null };
  stops: Stop[];
  stays: Stay[];
  steps: Step[];
  requests: Request[];
  chat: ChatMessage[];
  proposals: Proposal[];
  today: { day: number; done: string[]; swapped: boolean };
  wallet: WalletItem[];
  expenses: Expense[];
  payments: Payment[];
  settleReminders: Partial<Record<MemberId, number>>;
  story: { autoPlaces: boolean; removed: string[] };
  checkoutShared: boolean;
  lastExpense: { paidBy: MemberId; split: MemberId[] } | null;
};

export const SHAPE_COSTS: Record<ShapeId, { stayPerPerson: number; foodPerDay: number; activitiesPerDay: number; pace: string; blurb: string }> = {
  tight: { stayPerPerson: 9800, foodPerDay: 1200, activitiesPerDay: 900, pace: "Pace: full · 4 stops a day", blurb: "Shared rooms and early starts keep costs low." },
  balanced: { stayPerPerson: 11600, foodPerDay: 2200, activitiesPerDay: 2500, pace: "Pace: steady · 2 to 3 stops a day · 1 free afternoon", blurb: "Sits in the middle of our comfort zone and leaves room for the slow mornings two of us asked for." },
  splurge: { stayPerPerson: 14500, foodPerDay: 3800, activitiesPerDay: 5000, pace: "Pace: easy · 2 stops a day", blurb: "Private rooms and guided tours, for a slower trip." },
};
export const FLIGHTS_PER_PERSON = 21000;

const now = Date.UTC(2026, 10, 28, 9, 0);

export function initialState(): State {
  return {
    version: 3,
    me: "A",
    trip: { name: "Island long weekend", localCurrency: "IDR", localPerInr: 190, nights: 4 },
    members: [
      { id: "A", name: "Asha", role: "Organiser", rsvp: "in" },
      { id: "B", name: "Ben", role: "Co-planner", rsvp: "in" },
      { id: "C", name: "Chitra", role: "Traveler", rsvp: "in" },
      { id: "D", name: "Dev", role: "Traveler", rsvp: "maybe" },
      { id: "E", name: "Esha", role: "Traveler", rsvp: "not_yet" },
    ],
    datePoll: {
      options: [
        { id: "d1", label: "Fri 15 Jan to Tue 19 Jan" },
        { id: "d2", label: "Fri 22 Jan to Tue 26 Jan" },
        { id: "d3", label: "Fri 29 Jan to Tue 2 Feb" },
      ],
      votes: { A: "d1", B: "d1", C: "d1", D: "d2" },
      settled: null,
    },
    destVote: {
      options: [
        { id: "bali", name: "Bali" },
        { id: "goa", name: "Goa" },
      ],
      answers: {
        bali: { A: "in", B: "in", C: "in", D: "maybe" },
        goa: { A: "maybe", B: "out", C: "in", D: "out" },
      },
      settled: null,
    },
    budgets: { B: { min: 40000, max: 65000 }, C: { min: 35000, max: 60000 }, D: { min: 45000, max: 70000 } },
    commitment: { optedIn: true, threshold: 4, levels: { E: "curious", A: "likely", D: "likely", B: "locked_in", C: "locked_in" } },
    shape: { chosen: null, proposedBy: null },
    stops: [
      { id: "s11", day: 1, time: "14:00", duration: 90, title: "Check in and pool", area: "Ubud", lat: -8.4986, lng: 115.2665, proposedBy: null, votes: all("for"), comments: [] },
      { id: "s12", day: 1, time: "17:00", duration: 120, title: "Campuhan Ridge Walk", area: "Ubud", lat: -8.5039, lng: 115.2537, proposedBy: null, votes: all("for"), comments: [], outdoor: true },
      { id: "s13", day: 1, time: "19:30", duration: 90, title: "Dinner at Ubud night market", area: "Ubud", lat: -8.5069, lng: 115.2625, proposedBy: "B", votes: { B: "for", C: "for", D: "for" }, comments: [], costPerPerson: 900 },
      { id: "s21", day: 2, time: "09:30", duration: 120, title: "Tegallalang Rice Terraces", area: "Tegallalang", lat: -8.4333, lng: 115.2795, proposedBy: null, votes: all("for"), comments: [], outdoor: true, costPerPerson: 400 },
      { id: "s22", day: 2, time: "12:30", duration: 60, title: "Lunch at a warung in Tampaksiring", area: "Tampaksiring", lat: -8.4178, lng: 115.2989, proposedBy: "C", note: "Lunch on the way to stop 3. Saves a 20 min detour.", votes: { B: "for", C: "for" }, comments: [], costPerPerson: 600 },
      {
        id: "s23", day: 2, time: "15:00", duration: 180, title: "Tirta Empul water temple", area: "Tampaksiring", lat: -8.4153, lng: 115.3153, proposedBy: "B",
        votes: { B: "for", C: "for", D: "against", E: "against" },
        comments: [
          { id: "c1", by: "D", text: "Three hours feels long after lunch. Shorter visit?", at: now - 7200e3 },
          { id: "c2", by: "C", text: "The timed ticket covers two hours anyway.", at: now - 3600e3 },
          { id: "c3", by: "E", text: "Two hours works for me if we can swim at the end.", at: now - 1800e3 },
        ],
        decision: { question: "How long at Tirta Empul?", options: [{ id: "2h", label: "Vote for 2 hours", duration: 120 }, { id: "3h", label: "Keep 3 hours", duration: 180 }], votes: { D: "2h", E: "2h", B: "3h" } },
        costPerPerson: 500,
      },
      { id: "s31", day: 3, time: "08:30", duration: 60, title: "Breakfast at the stay", area: "Ubud", lat: -8.4986, lng: 115.2665, proposedBy: null, votes: all("for"), comments: [] },
      { id: "s32", day: 3, time: "10:00", duration: 150, title: "Sacred Monkey Forest", area: "Ubud", lat: -8.5188, lng: 115.2585, proposedBy: null, votes: all("for"), comments: [], costPerPerson: 550 },
      { id: "s33", day: 3, time: "14:00", duration: 150, title: "Tegenungan Waterfall", area: "Gianyar", lat: -8.5751, lng: 115.2898, proposedBy: null, votes: all("for"), comments: [], outdoor: true, costPerPerson: 250 },
      { id: "s41", day: 4, time: "10:00", duration: 180, title: "Seminyak beach morning", area: "Seminyak", lat: -8.6913, lng: 115.1569, proposedBy: null, votes: all("for"), comments: [], outdoor: true },
      { id: "s42", day: 4, time: "16:30", duration: 150, title: "Tanah Lot at sunset", area: "Tabanan", lat: -8.6212, lng: 115.0868, proposedBy: "D", votes: { D: "for", A: "for", C: "for" }, comments: [], outdoor: true, costPerPerson: 450 },
      { id: "s51", day: 5, time: "10:00", duration: 90, title: "Coffee and Ubud art market", area: "Ubud", lat: -8.5072, lng: 115.2631, proposedBy: null, votes: all("for"), comments: [] },
    ],
    stays: [
      { id: "st1", name: "Jungle villa, Sayan", area: "Sayan", totalInr: 64000, freeCancel: true, avgKm: 2.6, votes: ["D"] },
      { id: "st2", name: "Rice-field guesthouse", area: "Ubud", totalInr: 58000, freeCancel: true, avgKm: 1.4, votes: ["B", "C"] },
      { id: "st3", name: "Seminyak pool house", area: "Seminyak", totalInr: 72500, freeCancel: false, avgKm: 18.2, votes: [] },
    ],
    steps: [
      { id: "flights", state: "booked", by: "A", at: now - 86400e3 * 3 },
      { id: "stay", state: "in_progress", by: "B" },
      { id: "documents", state: "not_started" },
      { id: "tickets", state: "not_started" },
      { id: "transport", state: "not_started" },
      { id: "meals", state: "not_started" },
    ],
    requests: [
      { id: "r1", to: "C", title: "Upload passport", status: "open", reminders: 1, lastRemindedAt: now - 86400e3 * 3 },
      { id: "r2", to: "C", title: "Pay deposit · ₹5,000", status: "scheduled", reminders: 0 },
      { id: "r3", to: "D", title: "Vote on Tirta Empul, Day 2", status: "open", reminders: 0, seen: true },
      { id: "r4", to: "E", title: "Confirm dates", status: "paused", reminders: 2, lastRemindedAt: now - 86400e3 },
      { id: "r5", to: "E", title: "Vote on destination", status: "open", reminders: 0 },
    ],
    chat: [],
    proposals: [],
    today: { day: 3, done: ["s31"], swapped: false },
    wallet: [
      { id: "w1", kind: "flight", title: "Flight · return", from: "DPS", to: "BOM", departs: "16:20", was: "15:40", conf: "QZ7R4K", seats: "14A to 14E", by: "A", access: [...MEMBER_IDS] },
      {
        id: "w2", kind: "stay", title: "Rice-field guesthouse · 4 nights", conf: "BK58231", by: "B", access: [...MEMBER_IDS],
        checklist: [
          { text: "Share passport copies with host", done: true },
          { text: "Collect keys from front desk after 14:00", done: false },
          { text: "Door code arrives on the day", done: false },
        ],
      },
      { id: "w3", kind: "ticket", title: "Sacred Monkey Forest · 5 tickets", day: 3, time: "10:00", by: "C", access: ["A", "C", "D"] },
    ],
    expenses: [
      { id: "e1", amount: 5800000, currency: "INR", category: "Stay", note: "Guesthouse, 4 nights", paidBy: "B", split: [...MEMBER_IDS], at: now - 86400e3 * 2 },
      { id: "e2", amount: 190000000, currency: "LOCAL", category: "Food", note: "Dinner at the night market", paidBy: "C", split: [...MEMBER_IDS], at: now - 86400e3 },
      { id: "e3", amount: 250000, currency: "INR", category: "Tickets", note: "Monkey Forest tickets", paidBy: "A", split: ["A", "C", "D"], at: now - 86400e3 },
      { id: "e4", amount: 360000, currency: "INR", category: "Transport", note: "Driver for Day 2", paidBy: "E", split: [...MEMBER_IDS], at: now - 43200e3 },
    ],
    payments: [],
    settleReminders: {},
    story: { autoPlaces: false, removed: [] },
    checkoutShared: false,
    lastExpense: null,
  };
}

function all(v: Vote): Partial<Record<MemberId, Vote>> {
  return Object.fromEntries(MEMBER_IDS.map((m) => [m, v]));
}

export const STEP_INFO: Record<StepId, { label: string; why: string; when: string }> = {
  flights: { label: "Flights", why: "Prices move fastest and fix our dates.", when: "2 to 5 months out" },
  stay: { label: "Stay", why: "Locks our base once arrival times are known.", when: "6 to 8 weeks out" },
  documents: { label: "Documents", why: "Passports and visas on arrival need booked dates.", when: "After flights and stay" },
  tickets: { label: "Tickets and tours", why: "Timed entries sell out 3 to 4 weeks out.", when: "Opens after Stay" },
  transport: { label: "Local transport", why: "Depends on stay location.", when: "1 to 2 weeks out" },
  meals: { label: "Meals and flexible plans", why: "Last, so they bend around everything else.", when: "Last" },
};
