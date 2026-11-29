"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, BottomCTA, Btn, Chip, Eyebrow, Row, Screen, TopBar } from "@/components/proto/kit";
import { MEMBER_IDS, type Category, type MemberId } from "@/lib/proto/data";
import { inrPaise, splitEqual, uid } from "@/lib/proto/logic";
import { clock, useTrip } from "@/lib/proto/store";

const CATS: Category[] = ["Food", "Transport", "Tickets", "Other"];

export default function Expense() {
  const { s, update } = useTrip();
  const router = useRouter();
  const [raw, setRaw] = useState("");
  const [cur, setCur] = useState<"INR" | "LOCAL">("INR");
  const [cat, setCat] = useState<Category>("Food");
  const [note, setNote] = useState("");
  const [paidBy, setPaidBy] = useState<MemberId | null>(null);
  const [split, setSplit] = useState<MemberId[] | null>(null);
  const payer = paidBy ?? s.lastExpense?.paidBy ?? s.me;
  const among = split ?? s.lastExpense?.split ?? (MEMBER_IDS.filter((m) => m !== "E") as MemberId[]);

  const amount = Number(raw.replace(/,/g, ""));
  const valid = raw !== "" && Number.isFinite(amount) && amount > 0 && amount <= 10_000_000 && /^\d+(\.\d{0,2})?$/.test(raw.replace(/,/g, ""));
  const minor = valid ? Math.round(amount * 100) : 0;
  const paise = cur === "INR" ? minor : Math.round(minor / s.trip.localPerInr);
  const shares = splitEqual(paise, among);
  const each = among.length ? shares[among[among.length - 1]] : 0;
  const local = s.trip.localCurrency;
  const nameOf = (m: MemberId) => s.members.find((x) => x.id === m)!.name;
  const left = MEMBER_IDS.filter((m) => !among.includes(m));

  function save() {
    if (!valid || among.length === 0) return;
    update(
      (st) => ({
        ...st,
        expenses: [...st.expenses, { id: uid("e"), amount: minor, currency: cur, category: cat, note: note.trim() || cat, paidBy: payer, split: among, at: clock() }],
        lastExpense: { paidBy: payer, split: among },
      }),
      `Saved: ${inrPaise(paise)} for ${note.trim() || cat.toLowerCase()}`,
    );
    router.push("/settle");
  }

  return (
    <Screen>
      <TopBar title={s.trip.name} close back="/settle" />
      <Eyebrow className="text-center">New expense</Eyebrow>
      <label className="sr-only" htmlFor="amt">Amount</label>
      <div className="flex items-baseline justify-center gap-1">
        <span className="text-[44px] font-medium lg:text-[56px]">{cur === "INR" ? "₹" : "Rp"}</span>
        <input
          id="amt"
          inputMode="decimal"
          autoFocus
          value={raw}
          onChange={(e) => setRaw(e.target.value.replace(/[^\d.,]/g, ""))}
          placeholder="0"
          style={{ width: `${Math.max(1, raw.length) * 0.62 + 0.3}em` }}
          className="max-w-[80vw] bg-transparent text-left text-[64px] font-medium tracking-tight placeholder:text-line focus:outline-none lg:text-[80px]"
        />
      </div>
      <div className="flex justify-center">
        <div role="radiogroup" aria-label="Currency" className="inline-flex rounded-full border border-line bg-white p-1">
          {(["INR", "LOCAL"] as const).map((c) => (
            <button key={c} role="radio" aria-checked={cur === c} type="button" onClick={() => setCur(c)} className={`h-9 rounded-full px-4 text-[14px] ${cur === c ? "bg-patina font-semibold text-white" : "text-muted"}`}>
              {c === "INR" ? "INR ₹" : `${local} Rp`}
            </button>
          ))}
        </div>
      </div>
      <p className="text-center text-[13px] text-muted">
        {cur === "LOCAL" ? `≈ ${inrPaise(paise)} at the sample rate (₹1 = Rp ${s.trip.localPerInr})` : `≈ Rp ${Math.round(minor * s.trip.localPerInr / 100).toLocaleString("en-IN")} at the sample rate`}
      </p>

      <div>
        <Eyebrow className="pb-2">What</Eyebrow>
        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => (
            <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>
          ))}
        </div>
        <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={80} placeholder="Add a note, e.g. lunch near stop 1" aria-label="Note" className="mt-3 h-12 w-full rounded-[12px] bg-canvas px-4 text-[15px] placeholder:text-muted lg:bg-white lg:border lg:border-line" />
      </div>

      <div>
        <Eyebrow className="pb-2">Who paid</Eyebrow>
        <div className="grid grid-cols-5 gap-2">
          {MEMBER_IDS.map((m) => (
            <button key={m} type="button" aria-pressed={payer === m} onClick={() => setPaidBy(m)} className={`flex h-14 items-center justify-center rounded-[10px] bg-white ${payer === m ? "border-[1.5px] border-patina" : "border border-line"}`} aria-label={`${nameOf(m)} paid`}>
              <Avatar id={m} size={30} />
            </button>
          ))}
        </div>
        <p className="mt-2 text-[13px] text-muted">{nameOf(payer)}{payer === s.me ? " (you)" : ""} paid</p>
      </div>

      <div>
        <Row className="pb-2">
          <Eyebrow>Split among</Eyebrow>
          <span className="text-[13.5px] font-semibold text-patina">Equally</span>
        </Row>
        <div className="flex items-center justify-between gap-3 rounded-[14px] border border-line bg-white p-3.5">
          <div className="flex gap-1.5">
            {MEMBER_IDS.map((m) => {
              const on = among.includes(m);
              return (
                <button key={m} type="button" aria-pressed={on} aria-label={`${on ? "Remove" : "Add"} ${nameOf(m)}`} onClick={() => setSplit(on ? among.filter((x) => x !== m) : [...among, m].sort() as MemberId[])}>
                  <Avatar id={m} size={30} dashed={!on} />
                </button>
              );
            })}
          </div>
          <div className="text-right">
            <p className="text-[17px] font-semibold tabular-nums">{valid && among.length ? `${inrPaise(each)} each` : "—"}</p>
            <p className="text-[12.5px] text-muted">
              {among.length} {among.length === 1 ? "person" : "people"}
              {left.length > 0 && ` · ${left.join(", ")} not included`}
            </p>
          </div>
        </div>
      </div>

      <BottomCTA note="Type the amount, tap save. Payer and split remember last time.">
        <Btn className="w-full" disabled={!valid || among.length === 0} onClick={save}>
          Save expense
        </Btn>
      </BottomCTA>
    </Screen>
  );
}
