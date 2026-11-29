"use client";

import { useState } from "react";
import { Avatar, BottomCTA, Btn, Card, Eyebrow, Icon, Sample, Screen, TripName } from "@/components/proto/kit";
import { MEMBER_IDS, type MemberId, type WalletItem } from "@/lib/proto/data";
import { uid } from "@/lib/proto/logic";
import { useTrip } from "@/lib/proto/store";

type Filter = "All" | "Travel" | "Stay" | "Tickets" | "IDs";
const KIND: Record<WalletItem["kind"], Filter> = { flight: "Travel", stay: "Stay", ticket: "Tickets" };

export default function Wallet() {
  const { s, update } = useTrip();
  const [f, setF] = useState<Filter>("All");
  const [passes, setPasses] = useState(false);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("10:00");
  const nameOf = (m: MemberId) => s.members.find((x) => x.id === m)!.name;
  const access = (a: MemberId[]) => (a.length === 5 ? "All 5 have access" : `${a.join(", ")} have access`);
  const items = s.wallet.filter((w) => f === "All" || KIND[w.kind] === f);
  const passport = (m: MemberId) => !s.requests.some((r) => r.to === m && /passport/i.test(r.title) && r.status !== "done");

  return (
    <Screen>
      <div className="pt-2 lg:hidden">
        <TripName className="text-[20px]">{s.trip.name}</TripName>
      </div>
      <div className="flex items-center justify-between">
        <h1 className="text-[30px] font-medium tracking-tight lg:text-[38px]">Wallet</h1>
        <span className="inline-flex items-center gap-1 rounded-full bg-mist px-3 py-1.5 text-[13px] font-semibold text-deep">
          <Icon.check size={13} /> All {s.wallet.length + 5} saved on this device
        </span>
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
        {(["All", "Travel", "Stay", "Tickets", "IDs"] as Filter[]).map((x) => (
          <button key={x} type="button" aria-pressed={f === x} onClick={() => setF(x)} className={`h-10 flex-none rounded-full px-4 text-[14.5px] ${f === x ? "bg-ink font-semibold text-white" : "border border-line bg-white"}`}>
            {x}
          </button>
        ))}
      </div>

      {items.map((w) =>
        w.kind === "flight" ? (
          <Card key={w.id} className="overflow-hidden">
            <div className="p-4">
              <div className="flex items-center justify-between">
                <Eyebrow>{w.title}</Eyebrow>
                <span className="flex items-center gap-1 text-[12px] font-semibold text-muted"><Icon.download size={13} /> Offline</span>
              </div>
              <p className="mt-2 flex items-center gap-4 text-[34px] font-medium tracking-tight">
                {w.from} <Icon.arrow size={28} /> {w.to}
              </p>
              <p className="text-[14px] text-muted">
                Departs {w.departs}
                {w.was && ` · was ${w.was}`}
              </p>
            </div>
            <div className="relative border-t border-dashed border-line">
              <span className="absolute -left-[8px] -top-[8px] h-[15px] w-[15px] rounded-full border border-line bg-paper lg:bg-canvas" />
              <span className="absolute -right-[8px] -top-[8px] h-[15px] w-[15px] rounded-full border border-line bg-paper lg:bg-canvas" />
            </div>
            <div className="grid grid-cols-2 gap-3 p-4">
              <div>
                <p className="text-[12.5px] text-muted">Confirmation</p>
                <p className="text-[17px] font-semibold tracking-wide">{w.conf}</p>
                <p className="mt-2 flex items-center gap-2 text-[13px] text-muted"><Avatar id={w.by} size={20} /> Booked by {nameOf(w.by)}</p>
              </div>
              <div>
                <p className="text-[12.5px] text-muted">Seats</p>
                <p className="text-[17px] font-semibold">{w.seats}</p>
                <p className="mt-2 text-[13px] text-muted">{access(w.access)}</p>
              </div>
            </div>
          </Card>
        ) : w.kind === "stay" ? (
          <Card key={w.id} className="p-4">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[16px] font-semibold">{w.title}</p>
              <span className="text-[12.5px] text-muted">Conf. {w.conf}</span>
            </div>
            <ul className="mt-3 flex flex-col gap-2">
              {w.checklist.map((c, i) => (
                <li key={c.text}>
                  <button
                    type="button"
                    onClick={() => update((st) => ({ ...st, wallet: st.wallet.map((x) => (x.id === w.id && x.kind === "stay" ? { ...x, checklist: x.checklist.map((y, j) => (j === i ? { ...y, done: !y.done } : y)) } : x)) }))}
                    className="flex items-center gap-3 text-left text-[14.5px]"
                    aria-pressed={c.done}
                  >
                    <span className={`flex h-6 w-6 flex-none items-center justify-center rounded-full text-[12px] font-semibold ${c.done ? "bg-ink text-white" : "border border-ink"}`}>{c.done ? <Icon.check size={13} /> : i + 1}</span>
                    <span className={c.done ? "text-muted line-through" : ""}>{c.text}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[13px] text-muted">
              <span className="flex items-center gap-2"><Avatar id={w.by} size={20} /> Booked by {nameOf(w.by)}</span>
              <span>{access(w.access)}</span>
            </div>
          </Card>
        ) : (
          <Card key={w.id} className="flex items-stretch">
            <div className="flex w-[76px] flex-none flex-col items-center justify-center border-r border-line py-3">
              <span className="text-[15px] font-semibold">Day {w.day}</span>
              <span className="text-[12.5px] text-muted">{w.time}</span>
            </div>
            <div className="flex flex-1 items-center justify-between gap-2 px-4 py-3">
              <span>
                <span className="block text-[15px] font-semibold">{w.title}</span>
                <span className="block text-[12.5px] text-muted">Booked by {nameOf(w.by)} · {w.access.join(", ")} have access</span>
              </span>
              <Icon.next />
            </div>
          </Card>
        ),
      )}

      {(f === "All" || f === "IDs") && (
        <Card className="p-4">
          <Eyebrow>IDs · passports</Eyebrow>
          <ul className="mt-3 grid grid-cols-5 gap-2 text-center">
            {MEMBER_IDS.map((m) => (
              <li key={m} className="flex flex-col items-center gap-1">
                <Avatar id={m} size={30} dashed={!passport(m)} />
                <span className="text-[11.5px] text-muted">{passport(m) ? "Uploaded" : "Missing"}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12px] text-muted">Only a &quot;yes, uploaded&quot; marker is shown here. <Sample /></p>
        </Card>
      )}

      {adding ? (
        <Card tone="dashed" className="flex flex-col gap-3 p-4">
          <p className="text-[14px] font-semibold">Add a ticket to the wallet</p>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Uluwatu Kecak dance · 5 tickets" className="h-11 rounded-[10px] border border-line bg-white px-3 text-[15px]" aria-label="Ticket" />
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-11 rounded-[10px] border border-line bg-white px-3 text-[15px]" aria-label="Time" />
          <div className="flex gap-2">
            <Btn size="md" disabled={!title.trim()} onClick={() => { update((st) => ({ ...st, wallet: [...st.wallet, { id: uid("w"), kind: "ticket", title: title.trim(), day: 4, time, by: st.me, access: [...MEMBER_IDS] }] }), "Added to the wallet"); setTitle(""); setAdding(false); }}>Add</Btn>
            <Btn size="md" variant="secondary" onClick={() => setAdding(false)}>Cancel</Btn>
          </div>
        </Card>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className="flex h-12 items-center justify-center gap-2 rounded-[14px] border border-dashed border-subtle text-[15px] font-semibold text-muted hover:border-ink hover:text-ink">
          <Icon.plus /> Add a ticket
        </button>
      )}

      <BottomCTA tabs>
        <Btn className="w-full" onClick={() => setPasses(true)}>Show boarding passes</Btn>
      </BottomCTA>

      {passes && (
        <div role="dialog" aria-modal="true" aria-label="Boarding passes" className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 lg:items-center" onClick={() => setPasses(false)}>
          <div className="max-h-[85dvh] w-full max-w-[440px] overflow-y-auto rounded-[20px] bg-paper p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <p className="text-[18px] font-semibold">Boarding passes</p>
              <button type="button" onClick={() => setPasses(false)} aria-label="Close" className="flex h-10 w-10 items-center justify-center"><Icon.close /></button>
            </div>
            <p className="text-[13px] text-muted">DPS → BOM · departs 16:20 · <Sample>Sample passes</Sample></p>
            <div className="mt-4 flex flex-col gap-3">
              {s.members.map((m, i) => (
                <Card key={m.id} className="flex items-center gap-4 p-4">
                  <Avatar id={m.id} size={34} />
                  <div className="flex-1">
                    <p className="text-[15px] font-semibold">{m.name}</p>
                    <p className="text-[12.5px] text-muted">Seat 14{"ABCDE"[i]} · Group 2</p>
                  </div>
                  <svg width="74" height="40" viewBox="0 0 74 40" aria-hidden>
                    {Array.from({ length: 24 }, (_, k) => (
                      <rect key={k} x={k * 3} y={0} width={(k * 7 + i) % 3 === 0 ? 2 : 1} height={40} fill="#15191A" />
                    ))}
                  </svg>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}
    </Screen>
  );
}
