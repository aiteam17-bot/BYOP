"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Avatar, Btn, Icon, PlannerBadge, Sample, TripName } from "@/components/proto/kit";
import type { Edit, Proposal, State } from "@/lib/proto/data";
import { applyEdits, plannerRespond, uid } from "@/lib/proto/logic";
import { useTrip } from "@/lib/proto/store";

const SUGGESTIONS = ["Move Tirta Empul to Day 4 and keep Day 2 afternoon free", "Make Day 3 slower", "Cheaper dinner on Day 1"];

function EditRow({ e, s }: { e: Edit; s: State }) {
  const stop = "stopId" in e ? s.stops.find((x) => x.id === e.stopId) : undefined;
  if (e.kind === "move")
    return (
      <Row left={<><s className="block text-[11.5px] text-muted">Day {e.fromDay} {e.fromTime}</s><b className="block text-[15px]">Day {e.toDay}</b><b className="block text-[15px]">{e.toTime}</b></>} title={stop?.title ?? "Stop"} body="Same duration and ticket. Avoids the contested slot." />
    );
  if (e.kind === "free") return <Row left={<b className="text-[15px]">Day {e.day}</b>} title="Free afternoon" body={`${e.from} to ${e.to}, no plans`} />;
  if (e.kind === "remove") return <Row left={<s className="text-[13px] text-muted">Day {stop?.day} {stop?.time}</s>} title={`Drop ${stop?.title ?? "stop"}`} body="Frees the time; nothing else moves." />;
  return <Row left={<b className="text-[15px]">Day {stop?.day}</b>} title={e.title} body={`About ₹${e.costPerPerson.toLocaleString("en-IN")} each, instead of ${stop?.title}.`} />;
}

function Row({ left, title, body }: { left: React.ReactNode; title: string; body: string }) {
  return (
    <div className="grid grid-cols-[78px_1fr] border-t border-dashed border-subtle">
      <div className="flex flex-col justify-center border-r border-line px-2 py-3 text-center">{left}</div>
      <div className="px-4 py-3">
        <p className="text-[15px] font-semibold">{title}</p>
        <p className="text-[13.5px] text-muted">{body}</p>
      </div>
    </div>
  );
}

export default function Planner() {
  const { s, update } = useTrip();
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Newer browsers return a Promise here; never return it to React.
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [s.chat.length]);

  function ask(q: string) {
    const t = q.trim();
    if (!t) return;
    setText("");
    update((st) => {
      const reply = plannerRespond(st, t);
      const me = { id: uid("m"), from: "me" as const, text: t };
      if (!reply.proposal) return { ...st, chat: [...st.chat, me, { id: uid("m"), from: "planner", text: reply.text }] };
      const p: Proposal = { id: uid("p"), summary: reply.proposal.summary, edits: reply.proposal.edits, status: "open" };
      return { ...st, proposals: [...st.proposals, p], chat: [...st.chat, me, { id: uid("m"), from: "planner", text: reply.text, proposalId: p.id }] };
    });
  }

  function decide(p: Proposal, accept: boolean) {
    update(
      (st) => {
        const cur = st.proposals.find((x) => x.id === p.id);
        if (!cur || cur.status !== "open") return st; // already decided: no duplicate changes
        if (!accept) return { ...st, proposals: st.proposals.map((x) => (x.id === p.id ? { ...x, status: "dismissed" } : x)) };
        const missing = cur.edits.some((e) => "stopId" in e && !st.stops.some((x) => x.id === e.stopId));
        if (missing) {
          return {
            ...st,
            proposals: st.proposals.map((x) => (x.id === p.id ? { ...x, status: "dismissed" } : x)),
            chat: [...st.chat, { id: uid("m"), from: "planner", text: "The plan changed since I proposed that, so I didn't apply it. Ask me again." }],
          };
        }
        return { ...st, stops: applyEdits(st.stops, cur.edits, st.me), proposals: st.proposals.map((x) => (x.id === p.id ? { ...x, status: "accepted" } : x)) };
      },
      accept ? "Shared with the group to vote" : "Set aside",
    );
  }

  return (
    <div className="flex min-h-dvh flex-col lg:mx-auto lg:min-h-0 lg:max-w-[760px] lg:px-10 lg:py-10">
      <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-paper px-4 py-3 lg:static lg:rounded-t-[14px] lg:border lg:bg-white">
        <Link href="/" aria-label="Back" className="-ml-2 flex h-11 w-9 items-center justify-center lg:hidden">
          <Icon.back />
        </Link>
        <PlannerBadge size={36} />
        <div className="leading-tight">
          <p className="text-[16px] font-semibold">The Planner</p>
          <p className="text-[12.5px] text-muted">
            for <TripName>{s.trip.name}</TripName>
          </p>
        </div>
        <span className="ml-auto">
          <Sample>Rules, no AI</Sample>
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-5 lg:border-x lg:border-line lg:bg-white">
        {s.chat.length === 0 && (
          <p className="text-[15px] leading-relaxed">
            Ask me to change the plan. I&apos;ll turn it into a proposal the group can vote on. I never change the itinerary on my own.
          </p>
        )}
        {s.chat.map((m) => {
          if (m.from === "me")
            return (
              <div key={m.id} className="flex items-end justify-end gap-2">
                <p className="max-w-[78%] rounded-[16px] bg-ink px-4 py-3 text-[15px] leading-snug text-white">{m.text}</p>
                <Avatar id={s.me} size={24} />
              </div>
            );
          const p = m.proposalId ? s.proposals.find((x) => x.id === m.proposalId) : undefined;
          return (
            <div key={m.id} className="flex flex-col gap-3">
              <p className="text-[15px] leading-relaxed">{m.text}</p>
              {p && (
                <div className={`overflow-hidden rounded-[14px] border border-dashed border-subtle bg-white ${p.status !== "open" ? "opacity-70" : ""}`}>
                  <p className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                    Proposed change · {p.summary}
                    {p.status === "accepted" && " · accepted"}
                    {p.status === "dismissed" && " · not now"}
                  </p>
                  {p.edits.map((e, i) => (
                    <EditRow key={i} e={e} s={s} />
                  ))}
                  {p.status === "open" ? (
                    <div className="border-t border-dashed border-subtle px-4 py-3">
                      <p className="text-[12.5px] text-muted">Accepting shares it with the group to vote</p>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        <Btn size="md" onClick={() => decide(p, true)}>Accept</Btn>
                        <Btn size="md" variant="secondary" onClick={() => decide(p, false)}>Not now</Btn>
                      </div>
                    </div>
                  ) : (
                    <p className="flex items-center gap-1.5 border-t border-dashed border-subtle px-4 py-3 text-[13.5px] text-deep">
                      <Icon.check size={14} /> {p.status === "accepted" ? "Shared with the group as proposed stops" : "Set aside"}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
        <div ref={end} />
      </div>

      <div className="sticky bottom-0 flex flex-col gap-3 border-t border-line bg-paper px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:static lg:rounded-b-[14px] lg:border lg:bg-white">
        <div className="flex gap-2 overflow-x-auto">
          {SUGGESTIONS.map((q) => (
            <button key={q} type="button" onClick={() => ask(q)} className="whitespace-nowrap rounded-full border border-line bg-white px-3.5 py-2 text-[13.5px] hover:border-ink">
              {q}
            </button>
          ))}
        </div>
        <form
          className="flex items-center gap-2 rounded-full bg-canvas py-1.5 pl-5 pr-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            ask(text);
          }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={200} placeholder="Ask the Planner to change the plan" aria-label="Ask the Planner to change the plan" className="h-10 flex-1 bg-transparent text-[15px] placeholder:text-muted focus:outline-none" />
          <button type="submit" aria-label="Send" disabled={!text.trim()} className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white disabled:opacity-40">
            <Icon.up />
          </button>
        </form>
      </div>
    </div>
  );
}
