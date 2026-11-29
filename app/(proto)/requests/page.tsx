"use client";

import { useState } from "react";
import { Avatar, BottomCTA, Btn, Card, Eyebrow, Icon, Screen, TopBar } from "@/components/proto/kit";
import { MEMBER_IDS, type MemberId, type Request } from "@/lib/proto/data";
import { canNudge, openRequests, uid } from "@/lib/proto/logic";
import { clock, useTrip } from "@/lib/proto/store";

const PRESETS = ["Upload passport", "Pay deposit · ₹5,000", "Confirm dates", "Vote on the stay", "Share flight details"];
const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
const fmt = (t?: number) => (t ? new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "");

export default function Requests() {
  const { s, now, update } = useTrip();
  const open = openRequests(s);
  const doneToday = s.requests.filter((r) => r.status === "done" && r.doneAt && now - r.doneAt < 86400e3).length;
  const nameOf = (m: MemberId) => s.members.find((x) => x.id === m)!.name;
  const others = MEMBER_IDS.filter((m) => m !== s.me);
  const eligible = others.map((m) => open.find((r) => r.to === m && r.status === "open" && canNudge(r.lastRemindedAt, now))).filter(Boolean) as Request[];

  const [askTo, setAskTo] = useState<MemberId>("D");
  const [askWhat, setAskWhat] = useState(PRESETS[0]);
  const [adding, setAdding] = useState(false);

  function nudge(ids: string[], msg: string) {
    const t = clock();
    update((st) => ({ ...st, requests: st.requests.map((r) => (ids.includes(r.id) ? { ...r, reminders: r.reminders + 1, lastRemindedAt: t, seen: false } : r)) }), msg);
  }

  function statusLine(r: Request) {
    if (r.status === "scheduled") return "Next reminder in 2 days, automatic";
    if (r.status === "paused") return `Reminded ${times(r.reminders)} · last on ${fmt(r.lastRemindedAt)} · paused`;
    if (r.reminders > 0) return `Reminded ${times(r.reminders)} · ${fmt(r.lastRemindedAt)}`;
    return r.seen ? "Seen · not reminded yet" : "Not reminded yet";
  }

  return (
    <Screen>
      <TopBar title={s.trip.name} />
      <div>
        <Eyebrow>Requests</Eyebrow>
        <p className="mt-1 flex items-end gap-3">
          <span className="text-[64px] font-medium leading-none tabular-nums">{open.length}</span>
          <span className="pb-1">
            <span className="block text-[20px] font-medium">open ask{open.length === 1 ? "" : "s"}</span>
            <span className="block text-[15px] text-muted">{doneToday} done today</span>
          </span>
        </p>
      </div>

      {others.map((m) => {
        const mine = open.filter((r) => r.to === m);
        if (mine.length === 0) return null;
        return (
          <Card key={m} className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <span className="flex items-center gap-3 text-[16px] font-semibold">
                <Avatar id={m} size={28} /> {nameOf(m)}
              </span>
              <span className="text-[13px] text-muted">
                {mine.length} ask{mine.length === 1 ? "" : "s"}
              </span>
            </div>
            {mine.map((r, i) => (
              <div key={r.id} className={`flex items-center justify-between gap-3 px-4 py-3 ${i > 0 ? "border-t border-line" : ""}`}>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold">{r.title}</p>
                  <p className="text-[12.5px] text-muted">{statusLine(r)}</p>
                </div>
                <div className="flex flex-none items-center gap-2">
                  {r.status === "open" ? (
                    <Btn variant="secondary" size="sm" disabled={!canNudge(r.lastRemindedAt, now)} onClick={() => nudge([r.id], `Nudge sent to ${nameOf(m)}`)} title={canNudge(r.lastRemindedAt, now) ? undefined : "Reminded in the last 2 days"}>
                      {canNudge(r.lastRemindedAt, now) ? "Nudge" : "Nudged"}
                    </Btn>
                  ) : (
                    <button type="button" onClick={() => update((st) => ({ ...st, requests: st.requests.map((x) => (x.id === r.id ? { ...x, status: "open" } : x)) }), "Reminders back on")} className="text-[13px] text-muted underline-offset-2 hover:underline">
                      {r.status === "scheduled" ? "Scheduled" : "Paused"}
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Mark ${r.title} done`}
                    onClick={() => update((st) => ({ ...st, requests: st.requests.map((x) => (x.id === r.id ? { ...x, status: "done", doneAt: clock() } : x)) }), `${r.title}: done`)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-mist hover:text-deep"
                  >
                    <Icon.check size={16} />
                  </button>
                </div>
              </div>
            ))}
          </Card>
        );
      })}

      {others
        .filter((m) => !open.some((r) => r.to === m))
        .map((m) => (
          <p key={m} className="flex items-center gap-2 px-1 text-[14px] text-muted">
            <Icon.check size={14} /> {nameOf(m)} is all caught up
          </p>
        ))}

      {adding ? (
        <Card tone="dashed" className="flex flex-col gap-3 p-4">
          <p className="text-[14px] font-semibold">Ask someone</p>
          <div className="flex flex-wrap gap-2">
            {others.map((m) => (
              <button key={m} type="button" aria-pressed={askTo === m} onClick={() => setAskTo(m)} className={`flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-[13.5px] ${askTo === m ? "border-[1.5px] border-patina font-semibold" : "border border-line bg-white"}`}>
                <Avatar id={m} size={24} /> {nameOf(m)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p} type="button" aria-pressed={askWhat === p} onClick={() => setAskWhat(p)} className={`rounded-full px-3 py-1.5 text-[13.5px] ${askWhat === p ? "bg-ink font-semibold text-white" : "border border-line bg-white"}`}>
                {p}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Btn size="md" onClick={() => { update((st) => ({ ...st, requests: [...st.requests, { id: uid("r"), to: askTo, title: askWhat, status: "open", reminders: 0 }] }), `Asked ${nameOf(askTo)}`); setAdding(false); }}>
              Send ask
            </Btn>
            <Btn size="md" variant="secondary" onClick={() => setAdding(false)}>Cancel</Btn>
          </div>
        </Card>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className="flex h-12 items-center justify-center gap-2 rounded-[14px] border border-dashed border-subtle text-[15px] font-semibold text-muted hover:border-ink hover:text-ink">
          <Icon.plus /> Ask someone for something
        </button>
      )}

      <BottomCTA note="Max one reminder per person every 2 days">
        <Btn className="w-full" disabled={eligible.length === 0} onClick={() => nudge(eligible.map((r) => r.id), `${eligible.length} friendly reminder${eligible.length === 1 ? "" : "s"} sent`)}>
          {eligible.length === 0 ? "Everyone's been reminded recently" : `Send one friendly reminder${eligible.length > 1 ? ` (${eligible.length})` : ""}`}
        </Btn>
      </BottomCTA>
    </Screen>
  );
}
