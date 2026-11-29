"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar, Btn, Card, Eyebrow, H1, Icon, MoneyPill, Row, Screen, TripName } from "@/components/proto/kit";
import { MEMBER_IDS, type MemberId } from "@/lib/proto/data";
import { balances, inrPaise, settleTransfers, spendByCategory, toPaise, uid, type Transfer } from "@/lib/proto/logic";
import { clock, useTrip } from "@/lib/proto/store";

const SHADES = ["#15191A", "#5B6462", "#7C8482", "#D9D8D0", "#B9C9C4"];
const fmt = (t?: number) => (t ? new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "");

export default function Settle() {
  const { s, now, update } = useTrip();
  const [confirm, setConfirm] = useState<Transfer | null>(null);
  const net = balances(s.expenses, s.payments, s.trip.localPerInr);
  const transfers = settleTransfers(net);
  const mineFirst = [...transfers].sort((a, b) => Number(b.from === s.me || b.to === s.me) - Number(a.from === s.me || a.to === s.me));
  const total = s.expenses.reduce((sum, e) => sum + toPaise(e, s.trip.localPerInr), 0);
  const cats = Object.entries(spendByCategory(s.expenses, s.trip.localPerInr)).sort((a, b) => b[1] - a[1]);
  const nameOf = (m: MemberId) => (m === s.me ? "You" : s.members.find((x) => x.id === m)!.name);

  function csv() {
    const rows = [["Date", "What", "Category", "Paid by", "Split among", "Amount (INR)"]];
    for (const e of s.expenses) rows.push([new Date(e.at).toISOString().slice(0, 10), e.note, e.category, s.members.find((m) => m.id === e.paidBy)!.name, e.split.join(" "), (toPaise(e, s.trip.localPerInr) / 100).toFixed(2)]);
    rows.push([]);
    rows.push(["Transfers to settle"]);
    for (const t of transfers) rows.push([`${s.members.find((m) => m.id === t.from)!.name} pays ${s.members.find((m) => m.id === t.to)!.name}`, "", "", "", "", (t.amountPaise / 100).toFixed(2)]);
    const blob = new Blob([rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "settle-up.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function pay(t: Transfer) {
    update((st) => ({ ...st, payments: [...st.payments, { id: uid("p"), ...t, at: clock() }] }), `Marked as paid: ${inrPaise(t.amountPaise)}`);
    setConfirm(null);
  }

  return (
    <Screen wide>
      <div className="flex items-center justify-between pt-2 print:hidden">
        <TripName className="text-[20px] lg:hidden">{s.trip.name}</TripName>
        <span className="ml-auto flex gap-2">
          <button type="button" onClick={csv} className="h-9 rounded-full border border-ink bg-white px-4 text-[13px] font-semibold">CSV</button>
          <button type="button" onClick={() => window.print()} className="h-9 rounded-full border border-ink bg-white px-4 text-[13px] font-semibold">PDF</button>
        </span>
      </div>
      <div>
        <Eyebrow>Settle up · {inrPaise(total)} spent together</Eyebrow>
        <H1 className="mt-2">{transfers.length === 0 ? "We're all even" : `${transfers.length} transfer${transfers.length === 1 ? "" : "s"} and we're even`}</H1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-start">
        <div className="flex flex-col gap-4">
          <Card className="overflow-hidden">
            {mineFirst.length === 0 && <p className="p-5 text-[15px] text-muted">Nothing to settle. Add an expense to see who owes whom.</p>}
            {mineFirst.map((t, i) => {
              const mine = t.from === s.me;
              const reminded = s.settleReminders[t.from];
              return (
                <div key={`${t.from}${t.to}`} className={`${i > 0 ? "relative border-t border-dashed border-line" : ""} p-4`}>
                  {i > 0 && (
                    <>
                      <span className="absolute -left-[8px] -top-[8px] h-[15px] w-[15px] rounded-full border border-line bg-paper lg:bg-canvas" />
                      <span className="absolute -right-[8px] -top-[8px] h-[15px] w-[15px] rounded-full border border-line bg-paper lg:bg-canvas" />
                    </>
                  )}
                  <div className="flex items-center gap-3">
                    <Avatar id={t.from} size={30} />
                    <Icon.arrow size={20} />
                    <Avatar id={t.to} size={30} />
                    <div className="min-w-0 flex-1">
                      {mine ? (
                        <>
                          <p className="text-[14px] text-muted">You to {nameOf(t.to)}</p>
                          <MoneyPill kind="owe">You owe {inrPaise(t.amountPaise)}</MoneyPill>
                        </>
                      ) : (
                        <>
                          <p className="text-[15px] font-semibold tabular-nums">{inrPaise(t.amountPaise)}</p>
                          <p className="text-[12.5px] text-muted">
                            {nameOf(t.from)} to {nameOf(t.to)}
                            {reminded ? ` · friendly reminder sent ${fmt(reminded)} · next in 3 days` : ""}
                          </p>
                        </>
                      )}
                    </div>
                    {!mine && t.to === s.me && (
                      <Btn
                        variant="secondary"
                        size="sm"
                        disabled={Boolean(reminded && now - reminded < 3 * 86400e3)}
                        onClick={() => update((st) => ({ ...st, settleReminders: { ...st.settleReminders, [t.from]: clock() } }), `Friendly reminder sent to ${nameOf(t.from)}`)}
                      >
                        {reminded ? "Reminded" : "Remind"}
                      </Btn>
                    )}
                  </div>
                  {mine && (
                    <Btn className="mt-3 w-full" onClick={() => setConfirm(t)}>
                      Pay via UPI · {inrPaise(t.amountPaise)}
                    </Btn>
                  )}
                </div>
              );
            })}
            {s.payments.map((p) => (
              <div key={p.id} className="flex items-center gap-3 border-t border-dashed border-line p-4">
                <Avatar id={p.from} size={26} />
                <Icon.arrow size={18} />
                <Avatar id={p.to} size={26} />
                <div className="flex-1">
                  <p className="text-[14.5px] font-semibold tabular-nums">{inrPaise(p.amountPaise)}</p>
                  <p className="text-[12.5px] text-muted">Paid · {fmt(p.at)}</p>
                </div>
                <MoneyPill kind="settled">Settled</MoneyPill>
              </div>
            ))}
          </Card>
          <Link href="/expense" className="flex h-12 items-center justify-center gap-2 rounded-[14px] border border-dashed border-subtle text-[15px] font-semibold text-muted hover:border-ink hover:text-ink print:hidden">
            <Icon.plus /> Add an expense
          </Link>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <Eyebrow className="px-1 pb-2">Balances</Eyebrow>
            <Card className="flex flex-col gap-2.5 p-4">
              {MEMBER_IDS.filter((m) => m !== s.me).map((m) => (
                <Row key={m}>
                  <span className="flex items-center gap-3 text-[15px]">
                    <Avatar id={m} size={26} /> {s.members.find((x) => x.id === m)!.name}
                  </span>
                  {net[m] > 0 ? <MoneyPill kind="back">Back to them {inrPaise(net[m])}</MoneyPill> : net[m] < 0 ? <MoneyPill kind="owe">Owes {inrPaise(-net[m])}</MoneyPill> : <MoneyPill kind="settled">Settled</MoneyPill>}
                </Row>
              ))}
              <Row className="border-t border-line pt-2.5">
                <span className="flex items-center gap-3 text-[15px] font-semibold">
                  <Avatar id={s.me} size={26} /> You
                </span>
                {net[s.me] > 0 ? <MoneyPill kind="back">Back to you {inrPaise(net[s.me])}</MoneyPill> : net[s.me] < 0 ? <MoneyPill kind="owe">You owe {inrPaise(-net[s.me])}</MoneyPill> : <MoneyPill kind="settled">Settled</MoneyPill>}
              </Row>
            </Card>
          </div>

          <div>
            <Row className="px-1 pb-2">
              <Eyebrow>Where it went</Eyebrow>
              <span className="text-[13px] font-semibold text-patina">By category</span>
            </Row>
            <div className="flex h-3 gap-[2px] overflow-hidden rounded-full">
              {cats.map(([c, v], i) => (
                <span key={c} style={{ width: `${(v / total) * 100}%`, background: SHADES[i % SHADES.length] }} title={c} />
              ))}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[13px]">
              {cats.map(([c, v]) => (
                <span key={c} className="text-muted">
                  {c} · <b className="font-semibold text-ink">{inrPaise(v)}</b>
                </span>
              ))}
            </div>
          </div>
          <Link href="/story" className="text-[14px] font-semibold text-patina print:hidden">See our trip story →</Link>
        </div>
      </div>

      {confirm && (
        <div role="dialog" aria-modal="true" aria-label="Pay via UPI" className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 lg:items-center" onClick={() => setConfirm(null)}>
          <div className="w-full max-w-[420px] rounded-[20px] bg-paper p-5" onClick={(e) => e.stopPropagation()}>
            <p className="text-[18px] font-semibold">Pay {nameOf(confirm.to)} {inrPaise(confirm.amountPaise)}</p>
            <p className="mt-2 text-[14px] leading-snug text-muted">
              In the real app this opens your UPI app with the amount filled in. This prototype doesn&apos;t move money: tapping below just records the transfer as paid.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Btn size="md" onClick={() => pay(confirm)}>Mark as paid</Btn>
              <Btn size="md" variant="secondary" onClick={() => setConfirm(null)}>Cancel</Btn>
            </div>
          </div>
        </div>
      )}
    </Screen>
  );
}
