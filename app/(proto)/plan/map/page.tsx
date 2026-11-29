"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar, Btn, Icon, Tag, TripName, VoteBar } from "@/components/proto/kit";
import { RouteMap } from "@/components/proto/route-map";
import { MEMBER_IDS, type MemberId } from "@/lib/proto/data";
import { datesLabel, dayStops, decisionWinner, durLabel, stopStatus, uid, voteCounts } from "@/lib/proto/logic";
import { clock, useSearch, useTrip } from "@/lib/proto/store";

export default function MapComments() {
  const { s, update } = useTrip();
  const q = new URLSearchParams(useSearch());
  const urlDay = Number(q.get("day"));
  const [pickedDay, setDay] = useState<number | null>(null);
  const [pickedStop, setSel] = useState<string | null>(null);
  const [text, setText] = useState("");
  const day = pickedDay ?? (urlDay >= 1 && urlDay <= s.trip.nights + 1 ? urlDay : 2);
  const sel = pickedStop ?? (pickedDay === null ? q.get("stop") : null);

  const stops = dayStops(s, day);
  const stop = stops.find((x) => x.id === sel) ?? stops.find((x) => stopStatus(x) === "contested") ?? stops[0];
  const nameOf = (m: MemberId) => s.members.find((x) => x.id === m)!.name;
  const idx = stop ? stops.findIndex((x) => x.id === stop.id) + 1 : 0;

  function decide(optionId: string) {
    if (!stop?.decision) return;
    update((st) => {
      const stops2 = st.stops.map((x) => {
        if (x.id !== stop.id || !x.decision) return x;
        const next = { ...x, decision: { ...x.decision, votes: { ...x.decision.votes, [st.me]: optionId } } };
        const win = decisionWinner(next);
        if (!win) return next;
        const opt = next.decision.options.find((o) => o.id === win)!;
        return {
          ...next,
          duration: opt.duration,
          decision: undefined,
          votes: Object.fromEntries(MEMBER_IDS.map((m) => [m, "for"])) as typeof x.votes,
          comments: [...x.comments, { id: uid("c"), by: st.me, text: `Decided by majority: ${opt.label.replace(/^Vote for |^Keep /, "")}.`, at: clock() }],
        };
      });
      return { ...st, stops: stops2 };
    }, "Vote saved");
  }

  function post() {
    const t = text.trim();
    if (!t || !stop) return;
    update((st) => ({ ...st, stops: st.stops.map((x) => (x.id === stop.id ? { ...x, comments: [...x.comments, { id: uid("c"), by: st.me, text: t, at: clock() }] } : x)) }), "Comment added");
    setText("");
  }

  const c = stop ? voteCounts(stop) : null;
  const status = stop ? stopStatus(stop) : null;

  return (
    <div className="relative flex min-h-dvh flex-col lg:grid lg:min-h-0 lg:grid-cols-[1fr_420px] lg:gap-6 lg:p-10">
      <div className="relative flex-1 lg:h-[calc(100dvh-5rem)] lg:min-h-[480px] lg:flex-none">
        <RouteMap stops={stops} label={`Day ${day} route`} selected={stop?.id} onSelect={setSel} height={520} padTop={150} className="absolute inset-0 rounded-none border-0 lg:rounded-[14px] lg:border [&_svg]:h-full" />
        <div className="absolute inset-x-4 top-4 flex flex-col gap-2 lg:inset-x-5">
          <div className="flex items-center gap-2 rounded-full border border-line bg-white px-2 py-2 shadow-sm">
            <Link href={`/plan?day=${day}`} aria-label="Back to the day list" className="flex h-9 w-9 items-center justify-center">
              <Icon.back />
            </Link>
            <div className="min-w-0 flex-1 leading-tight">
              <TripName className="block truncate text-[18px]">{s.trip.name}</TripName>
              <span className="text-[12.5px] text-muted">
                Day {day} · {datesLabel(s).split(" to ")[0]} · {stops.length} stops
              </span>
            </div>
            <span className="flex gap-1 pr-1">
              <Avatar id="A" size={24} />
              <Avatar id="B" size={24} editing />
              <Avatar id="D" size={24} editing />
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {Array.from({ length: s.trip.nights + 1 }, (_, i) => i + 1).map((d) => (
              <button key={d} type="button" onClick={() => { setDay(d); setSel(null); }} className={`h-8 rounded-full px-3 text-[13px] ${d === day ? "bg-ink font-semibold text-white" : "border border-line bg-white"}`}>
                Day {d}
              </button>
            ))}
          </div>
          <span className="inline-flex items-center gap-2 self-start rounded-full border border-line bg-white px-2 py-1 text-[13px] font-semibold">
            <Avatar id="B" size={20} /> Ben is editing stop 2
          </span>
        </div>
      </div>

      {stop && c && (
        <section aria-label="Stop details and comments" className="relative z-10 -mt-6 rounded-t-[22px] border-t border-line bg-white px-5 pb-8 pt-3 lg:mt-0 lg:rounded-[14px] lg:border lg:pt-5">
          <span className="mx-auto mb-3 block h-1 w-10 rounded-full bg-line lg:hidden" />
          <div className="flex items-start justify-between gap-2">
            <p className="text-[21px] font-medium leading-tight">
              <span className="mr-2 text-[15px] font-semibold">{stop.time}</span>
              {idx} · {stop.title}
            </p>
            {status === "contested" ? <Tag kind="decision">Needs a decision</Tag> : status === "agreed" ? <Tag kind="agreed">Agreed</Tag> : <Tag kind="proposed">Proposed</Tag>}
          </div>
          <p className="mt-2 flex items-center gap-2 text-[12.5px] text-muted">
            <VoteBar f={c.for} a={c.against} /> {c.for} for · {c.against} against · {c.pending} to vote · {durLabel(stop.duration)}
          </p>

          <div className="mt-4 flex max-h-[260px] flex-col gap-3 overflow-y-auto border-t border-line pt-4">
            {stop.comments.length === 0 && <p className="text-[14px] text-muted">No comments yet.</p>}
            {stop.comments.map((cm) => (
              <p key={cm.id} className="flex items-start gap-2.5 text-[14.5px] leading-snug">
                <Avatar id={cm.by} size={24} />
                <span>
                  <b className="font-semibold">{nameOf(cm.by)}</b> <span className="text-muted">{cm.text}</span>
                </span>
              </p>
            ))}
          </div>

          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              post();
            }}
          >
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Add a comment for the group" aria-label="Add a comment for the group" className="h-12 flex-1 rounded-[12px] bg-canvas px-4 text-[15px] placeholder:text-muted" />
            {text.trim() && <Btn size="md" type="submit">Post</Btn>}
          </form>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {stop.decision ? (
              stop.decision.options.map((o, i) => {
                const mine = stop.decision!.votes[s.me] === o.id;
                const n = Object.values(stop.decision!.votes).filter((v) => v === o.id).length;
                return (
                  <Btn key={o.id} variant={i === 0 ? "primary" : "secondary"} size="md" onClick={() => decide(o.id)} aria-pressed={mine} className={mine ? "ring-2 ring-offset-2 ring-patina" : ""}>
                    {o.label} · {n}
                  </Btn>
                );
              })
            ) : (
              <>
                <Btn size="md" onClick={() => update((st) => ({ ...st, stops: st.stops.map((x) => (x.id === stop.id ? { ...x, votes: { ...x.votes, [st.me]: "for" } } : x)) }), "Voted for")}>
                  Vote for
                </Btn>
                <Btn size="md" variant="secondary" onClick={() => update((st) => ({ ...st, stops: st.stops.map((x) => (x.id === stop.id ? { ...x, votes: { ...x.votes, [st.me]: "against" } } : x)) }), "Voted against")}>
                  Against
                </Btn>
              </>
            )}
          </div>
          {stop.decision && <p className="mt-2 text-[12px] text-muted">{stop.decision.question} Decided when 3 of 5 agree.</p>}
        </section>
      )}
    </div>
  );
}
