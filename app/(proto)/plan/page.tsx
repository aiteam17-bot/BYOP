"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar, Btn, Card, Icon, Screen, Tag, Ticket, TripName, VoteBar } from "@/components/proto/kit";
import { RouteMap } from "@/components/proto/route-map";
import type { MemberId, Stop, Vote } from "@/lib/proto/data";
import { dayDistanceKm, dayStops, durLabel, fromMin, stopStatus, toMin, uid, voteCounts } from "@/lib/proto/logic";
import { useSearch, useTrip } from "@/lib/proto/store";

export default function Itinerary() {
  const { s, update } = useTrip();
  const days = s.trip.nights + 1;
  const urlDay = Number(new URLSearchParams(useSearch()).get("day"));
  const [picked, setDay] = useState<number | null>(null);
  const day = picked ?? (urlDay >= 1 && urlDay <= days ? urlDay : 2);
  const stops = dayStops(s, day);
  const km = dayDistanceKm(stops);
  const nameOf = (m: MemberId | "planner" | null) => (m === "planner" ? "the Planner" : m ? s.members.find((x) => x.id === m)!.name : "");

  function vote(stop: Stop, v: Vote) {
    update((st) => ({ ...st, stops: st.stops.map((x) => (x.id === stop.id ? { ...x, votes: { ...x.votes, [st.me]: x.votes[st.me] === v ? undefined : v } } : x)) }), v === "for" ? "Voted for" : "Voted against");
  }

  return (
    <Screen wide>
      <div className="flex items-center justify-between pt-1">
        <TripName className="text-[26px] lg:text-[34px]">{s.trip.name}</TripName>
        <span className="flex items-center gap-2 text-[13px] text-muted">
          Editing now <Avatar id="B" size={26} editing /> <Avatar id="D" size={26} editing />
        </span>
      </div>

      <div role="tablist" aria-label="Days" className="-mx-4 flex gap-1 overflow-x-auto border-b border-line px-4 lg:mx-0 lg:px-0">
        {Array.from({ length: days }, (_, i) => i + 1).map((d) => (
          <button
            key={d}
            role="tab"
            aria-selected={d === day}
            onClick={() => setDay(d)}
            className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-[15px] ${d === day ? "border-patina font-semibold text-patina" : "border-transparent text-muted"}`}
          >
            Day {d}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="flex flex-col gap-3 lg:order-1">
          <div className="flex flex-col gap-2 lg:hidden">
            {stops.length > 0 && <RouteMap stops={stops} label={`route for Day ${day}`} height={190} pill={stops.length > 1 ? `${km} km straight line` : undefined} />}
            <Link href={`/plan/map?day=${day}`} className="self-end text-[13.5px] font-semibold text-patina">
              Map and comments →
            </Link>
          </div>
          {stops.length === 0 && <Card tone="dashed" className="p-6 text-center text-[14.5px] text-muted">Nothing planned for Day {day} yet. Add the first stop below.</Card>}
          {stops.map((st, i) => {
            const status = stopStatus(st);
            const c = voteCounts(st);
            const my = st.votes[s.me];
            const last = st.comments[st.comments.length - 1];
            return (
              <Ticket key={st.id} time={st.time} sub={durLabel(st.duration)} tone={status === "agreed" ? "mist" : status === "proposed" ? "dashed" : "white"} className={status === "contested" ? "border-ink" : ""}>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[15.5px] font-semibold">
                    {i + 1} · {st.title}
                  </span>
                  {status === "agreed" ? <Tag kind="agreed">Agreed</Tag> : status === "contested" ? <Tag kind="decision">Needs a decision</Tag> : <Tag kind="proposed">Proposed by {st.proposedBy ? nameOf(st.proposedBy) : "the group"}</Tag>}
                </div>
                {st.note && status !== "agreed" && <p className="mt-1.5 text-[13.5px] leading-snug text-muted">{st.note}</p>}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <span className="flex items-center gap-2 whitespace-nowrap text-[12.5px] text-muted">
                    <VoteBar f={c.for} a={c.against} />
                    {status === "agreed" ? "5 of 5 for" : `${c.for} for${c.against ? ` · ${c.against} against` : ""}${c.pending ? ` · ${c.pending} to vote` : ""}`}
                  </span>
                  {status !== "agreed" && (
                    <span className="flex gap-1">
                      <button type="button" onClick={() => vote(st, "for")} aria-pressed={my === "for"} className={`h-8 rounded-full px-3 text-[13px] font-semibold ${my === "for" ? "bg-patina text-white" : "text-patina hover:bg-mist"}`}>
                        {my === "for" ? "For ✓" : "Vote"}
                      </button>
                      <button type="button" onClick={() => vote(st, "against")} aria-pressed={my === "against"} className={`h-8 rounded-full px-3 text-[13px] ${my === "against" ? "bg-ink text-white" : "text-muted hover:bg-canvas"}`}>
                        {my === "against" ? "Against ✓" : "Against"}
                      </button>
                    </span>
                  )}
                </div>
                {(status === "contested" || st.comments.length > 0) && last && (
                  <div className="mt-3 border-t border-line pt-3">
                    <p className="flex items-start gap-2 text-[13.5px] leading-snug">
                      <Avatar id={last.by} size={22} />
                      <span>
                        <b className="font-semibold">{nameOf(last.by)}</b> <span className="text-muted">{last.text}</span>
                      </span>
                    </p>
                    <Link href={`/plan/map?day=${day}&stop=${st.id}`} className="mt-2 inline-block text-[13.5px] font-semibold text-patina">
                      {st.comments.length} comment{st.comments.length === 1 ? "" : "s"} · reply
                    </Link>
                  </div>
                )}
              </Ticket>
            );
          })}
          <AddStop day={day} onAdd={(x) => update((st) => ({ ...st, stops: [...st.stops, x] }), "Stop proposed to the group")} me={s.me} lastEnd={stops.length ? toMin(stops[stops.length - 1].time) + stops[stops.length - 1].duration : 10 * 60} />
        </div>

        <div className="hidden lg:sticky lg:top-8 lg:order-2 lg:flex lg:flex-col lg:gap-3">
          {stops.length > 0 && <RouteMap stops={stops} label={`route for Day ${day}`} height={320} pill={stops.length > 1 ? `${km} km straight line` : undefined} />}
          <Link href={`/plan/map?day=${day}`} className="inline-flex h-11 items-center justify-center rounded-full border border-ink bg-white text-[15px] font-semibold hover:bg-paper">
            Open map and comments
          </Link>
          <p className="text-[12.5px] text-muted">Distances are straight lines between stops, not walking or driving times.</p>
        </div>
      </div>
    </Screen>
  );
}

function AddStop({ day, me, onAdd, lastEnd }: { day: number; me: MemberId; onAdd: (s: Stop) => void; lastEnd: number }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState(fromMin(Math.min(lastEnd + 30, 20 * 60)));
  const [dur, setDur] = useState(90);
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="flex h-12 items-center justify-center gap-2 rounded-[14px] border border-dashed border-subtle text-[15px] font-semibold text-muted hover:border-ink hover:text-ink">
        <Icon.plus /> Propose a stop for Day {day}
      </button>
    );
  return (
    <Card tone="dashed" className="flex flex-col gap-3 p-4">
      <label className="flex flex-col gap-1 text-[13px] font-medium">
        What
        <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="e.g. Sunset at Jimbaran beach" className="h-11 rounded-[10px] border border-line bg-white px-3 text-[15px]" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-[13px] font-medium">
          Start
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-11 rounded-[10px] border border-line bg-white px-3 text-[15px]" />
        </label>
        <label className="flex flex-col gap-1 text-[13px] font-medium">
          How long
          <select value={dur} onChange={(e) => setDur(Number(e.target.value))} className="h-11 rounded-[10px] border border-line bg-white px-3 text-[15px]">
            {[30, 60, 90, 120, 180, 240].map((m) => (
              <option key={m} value={m}>
                {durLabel(m)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex gap-2">
        <Btn
          size="md"
          disabled={!title.trim() || !/^\d\d:\d\d$/.test(time)}
          onClick={() => {
            onAdd({ id: uid("s"), day, time, duration: dur, title: title.trim(), area: "Ubud", lat: -8.5 + Math.round(day * 7) / 1000, lng: 115.26 + Math.round(title.length * 3) / 1000, proposedBy: me, votes: { [me]: "for" }, comments: [] });
            setTitle("");
            setOpen(false);
          }}
        >
          Propose stop
        </Btn>
        <Btn size="md" variant="secondary" onClick={() => setOpen(false)}>
          Cancel
        </Btn>
      </div>
    </Card>
  );
}
