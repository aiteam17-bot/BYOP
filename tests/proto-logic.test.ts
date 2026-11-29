import { describe, expect, it } from "vitest";
import { initialState, type Expense, type State } from "@/lib/proto/data";
import {
  applyEdits,
  balances,
  comfortZone,
  decisionWinner,
  freeSlot,
  groupActivity,
  leavePlans,
  nextStep,
  plannerRespond,
  plannerStay,
  recommendedShape,
  settleTransfers,
  shapes,
  splitEqual,
  stepUnlocked,
  stopStatus,
  toPaise,
} from "@/lib/proto/logic";

const s0 = (): State => initialState();

describe("money", () => {
  it("splits exactly, remainder to the first people", () => {
    expect(splitEqual(1000, ["A", "B", "C"])).toEqual({ A: 334, B: 333, C: 333 });
    expect(Object.values(splitEqual(5800000, ["A", "B", "C", "D", "E"])).reduce((a, b) => a + b, 0)).toBe(5800000);
  });
  it("converts local currency with the trip rate", () => {
    expect(toPaise({ amount: 190000000, currency: "LOCAL" }, 190)).toBe(1000000); // IDR 1,900,000 -> ₹10,000
  });
  it("balances sum to zero and settle in at most n-1 transfers", () => {
    const s = s0();
    const net = balances(s.expenses, s.payments, s.trip.localPerInr);
    expect(Object.values(net).reduce((a, b) => a + b, 0)).toBe(0);
    const t = settleTransfers(net);
    expect(t.length).toBeLessThanOrEqual(4);
    // Applying the transfers leaves everyone even.
    const after = { ...net };
    for (const x of t) {
      after[x.from] += x.amountPaise;
      after[x.to] -= x.amountPaise;
    }
    expect(Object.values(after).every((v) => v === 0)).toBe(true);
  });
  it("a recorded payment reduces what is owed", () => {
    const s = s0();
    const net = balances(s.expenses, [], s.trip.localPerInr);
    const first = settleTransfers(net)[0];
    const net2 = balances(s.expenses, [{ id: "p", ...first, at: 0 }], s.trip.localPerInr);
    expect(settleTransfers(net2).length).toBe(settleTransfers(net).length - 1);
  });
});

describe("budget comfort zone", () => {
  it("needs 3 answers, then rounds the overlap inward to ₹1,000", () => {
    expect(comfortZone({ A: { min: 1, max: 2 }, B: { min: 1, max: 2 } })).toEqual({ status: "insufficient", answered: 2 });
    expect(comfortZone(s0().budgets)).toEqual({ status: "band", answered: 3, low: 45000, high: 60000 });
    expect(comfortZone({ A: { min: 40500, max: 59600 }, B: { min: 40000, max: 70000 }, C: { min: 30000, max: 80000 } })).toEqual({
      status: "band", answered: 3, low: 41000, high: 59000,
    });
    expect(comfortZone({ A: { min: 70000, max: 80000 }, B: { min: 10000, max: 20000 }, C: { min: 0, max: 99000 } }).status).toBe("no_overlap");
  });
});

describe("shapes, stays, booking", () => {
  it("prices shapes from components and recommends Balanced when it fits", () => {
    const v = shapes(s0());
    expect(v.map((x) => x.perPerson)).toEqual([39200, 51400, 70700]);
    expect(v.map((x) => x.fits)).toEqual(["below_ok", "fits", "above"]);
    expect(recommendedShape(s0())).toBe("balanced");
  });
  it("Planner's stay pick prefers free cancellation, then distance", () => {
    expect(plannerStay(s0()).id).toBe("st2");
  });
  it("each booking step unlocks the next", () => {
    const steps = s0().steps;
    expect(stepUnlocked(steps, "stay")).toBe(true);
    expect(stepUnlocked(steps, "documents")).toBe(false);
  });
});

describe("itinerary", () => {
  it("status: agreed only when all five are for; any against = contested", () => {
    const s = s0();
    expect(stopStatus(s.stops.find((x) => x.id === "s21")!)).toBe("agreed");
    expect(stopStatus(s.stops.find((x) => x.id === "s22")!)).toBe("proposed");
    expect(stopStatus(s.stops.find((x) => x.id === "s23")!)).toBe("contested");
  });
  it("a decision needs a majority of three", () => {
    const st = s0().stops.find((x) => x.id === "s23")!;
    expect(decisionWinner(st)).toBeNull();
    expect(decisionWinner({ ...st, decision: { ...st.decision!, votes: { ...st.decision!.votes, A: "2h" } } })).toBe("2h");
  });
  it("finds a free slot that does not overlap", () => {
    expect(freeSlot(s0(), 4, 180, 14 * 60)).toBe(null); // 16:30 sunset blocks 14:00-17:00 ... and later runs past 19:00
    expect(freeSlot(s0(), 4, 60, 13 * 60)).toBe("13:00");
  });
});

describe("planner", () => {
  it("turns a move request into a proposal and never edits directly", () => {
    const s = s0();
    const r = plannerRespond(s, "Move Tirta Empul to Day 4 and keep Day 2 afternoon free");
    expect(r.proposal?.edits[0]).toMatchObject({ kind: "move", stopId: "s23", toDay: 4, toTime: "13:00" });
    expect(s.stops.find((x) => x.id === "s23")!.day).toBe(2);
    const stops = applyEdits(s.stops, r.proposal!.edits, "A");
    const moved = stops.find((x) => x.id === "s23")!;
    expect(moved.day).toBe(4);
    expect(moved.proposedBy).toBe("planner");
    expect(stopStatus(moved)).toBe("proposed");
  });
  it("answers plainly when it can't help", () => {
    expect(plannerRespond(s0(), "book me a helicopter").proposal).toBeUndefined();
    expect(plannerRespond(s0(), "Cheaper dinner on Day 1").proposal?.edits[0]).toMatchObject({ kind: "retitle", stopId: "s13" });
    expect(plannerRespond(s0(), "Make Day 3 slower").proposal?.edits[0]).toMatchObject({ kind: "remove" });
  });
});

describe("checkout and home", () => {
  it("leave-by is flight minus 3h10 and the activity ends 1h40 before the earliest", () => {
    const p = leavePlans();
    expect(p[0].leaveBy).toBe("13:10");
    expect(groupActivity(p)).toEqual({ start: "10:00", end: "11:30", bufferMin: 100 });
  });
  it("the next step follows the flow", () => {
    const s = s0();
    expect(nextStep(s).href).toBe("/budget");
    const withBudget = { ...s, budgets: { ...s.budgets, A: { min: 40000, max: 60000 } } };
    expect(nextStep(withBudget).href).toBe("/shapes");
  });
});

describe("expenses round trip", () => {
  it("adding an expense changes balances by exact shares", () => {
    const s = s0();
    const e: Expense = { id: "n", amount: 100, currency: "INR", category: "Food", note: "", paidBy: "A", split: ["A", "B", "C"], at: 0 };
    const before = balances(s.expenses, [], 190);
    const after = balances([...s.expenses, e], [], 190);
    expect(after.A - before.A).toBe(66);
    expect(after.B - before.B).toBe(-33);
  });
});
