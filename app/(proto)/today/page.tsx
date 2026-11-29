"use client";

import { useState } from "react";
import { BottomCTA, Btn, Card, Eyebrow, H1, Icon, Sample, Screen, Tag, Ticket, TopBar } from "@/components/proto/kit";
import { MEMBER_IDS } from "@/lib/proto/data";
import { dayStops, durLabel, fromMin, toMin } from "@/lib/proto/logic";
import { useTrip } from "@/lib/proto/store";

const ALT = { title: "Agung Rai Museum of Art (ARMA)", area: "Ubud", lat: -8.5197, lng: 115.2635, why: "8 min from stop 1, similar price, open until 18:00. Two of us saved it earlier." };

export default function Today() {
  const { s, now, update } = useTrip();
  const [day, setDay] = useState(s.today.day);
  const stops = dayStops(s, day);
  const broken = day === 3 && !s.today.swapped ? stops.find((x) => x.outdoor && toMin(x.time) >= 12 * 60) : undefined;
  const nowStop = stops.find((x) => !s.today.done.includes(x.id) && x.id !== broken?.id);
  const flight = s.wallet.find((w) => w.kind === "flight");
  const synced = now ? new Date(now).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false }) : "--:--";

  function toggleDone(id: string) {
    update((st) => ({ ...st, today: { ...st.today, done: st.today.done.includes(id) ? st.today.done.filter((x) => x !== id) : [...st.today.done, id] } }));
  }

  function swap() {
    if (!broken) return;
    update(
      (st) => ({
        ...st,
        today: { ...st.today, swapped: true },
        stops: st.stops.map((x) =>
          x.id === broken.id ? { ...x, title: ALT.title, area: ALT.area, lat: ALT.lat, lng: ALT.lng, outdoor: false, proposedBy: "planner", votes: { [st.me]: "for" }, note: "Swapped in for the waterfall (closed for rain)." } : x,
        ),
      }),
      "Swap proposed to the group",
    );
  }

  return (
    <Screen>
      <TopBar
        title={s.trip.name}
        right={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-[12.5px] font-semibold">
            <Icon.download size={13} /> On this phone · {synced}
          </span>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        {Array.from({ length: s.trip.nights + 1 }, (_, i) => i + 1).map((d) => (
          <button key={d} type="button" onClick={() => setDay(d)} aria-pressed={d === day} className={`h-8 rounded-full px-3 text-[13px] ${d === day ? "bg-ink font-semibold text-white" : "border border-line bg-white"}`}>
            Day {d}
          </button>
        ))}
      </div>
      <div>
        <Eyebrow>Today · Day {day}</Eyebrow>
        <H1 className="mt-2">{broken ? "Easy morning, one change" : stops.length ? "All set for today" : "A free day"}</H1>
      </div>

      {flight && flight.kind === "flight" && flight.was && day >= 3 && (
        <Card className="border-ink p-4">
          <Tag kind="dark">
            <Icon.alert size={12} /> Flight update
          </Tag>
          <p className="mt-3 text-[15px] leading-snug">
            <b className="font-semibold">Return flight now departs {toMin(flight.departs) - toMin(flight.was)} min later.</b>{" "}
            <span className="text-muted">Leave-by times on checkout day moved to match.</span>
          </p>
          <p className="mt-2"><Sample>Sample alert</Sample></p>
        </Card>
      )}

      <div className="flex flex-col gap-2">
        {stops.map((x) => {
          if (x.id === broken?.id) return null;
          const done = s.today.done.includes(x.id);
          const isNow = nowStop?.id === x.id;
          return (
            <button key={x.id} type="button" onClick={() => toggleDone(x.id)} className="text-left" aria-pressed={done} aria-label={`${x.title}: ${done ? "done, tap to undo" : "tap to mark done"}`}>
              <Ticket time={x.time} sub={isNow ? <span className="font-semibold text-deep">Now</span> : undefined} tone={isNow ? "mist" : "white"} className={isNow ? "border-patina" : ""}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[15.5px] ${done ? "text-muted line-through" : "font-semibold"}`}>{x.title}</span>
                  {done && (
                    <span className="flex items-center gap-1 text-[12.5px] text-muted">
                      <Icon.check size={13} /> Done
                    </span>
                  )}
                </div>
                {!done && (
                  <p className="text-[13.5px] text-muted">
                    {x.area} · {durLabel(x.duration)} · until {fromMin(toMin(x.time) + x.duration)}
                  </p>
                )}
              </Ticket>
            </button>
          );
        })}
      </div>

      {broken && (
        <Card className="border-ink p-4">
          <div className="flex items-center justify-between gap-2">
            <Eyebrow>Plan broke · {broken.time}</Eyebrow>
            <Tag kind="dark">
              <Icon.alert size={12} /> Closed today
            </Tag>
          </div>
          <p className="mt-2 text-[17px] font-semibold line-through">{broken.title} · outdoor</p>
          <p className="mt-1 text-[13.5px] leading-snug text-muted">Heavy rain forecast from 13:00. The venue has closed for the afternoon.</p>
          <div className="mt-3 rounded-[12px] border border-dashed border-subtle p-3.5">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-muted">
              <Icon.planner size={15} /> The Planner suggests
            </p>
            <p className="mt-1.5 text-[16px] font-semibold">{ALT.title} · indoors</p>
            <p className="mt-1 text-[13.5px] leading-snug text-muted">{ALT.why}</p>
          </div>
          <p className="mt-2"><Sample>Sample weather alert</Sample></p>
        </Card>
      )}

      {day === 3 && s.today.swapped && (
        <Card tone="mist" className="flex items-center gap-2 p-4 text-[14.5px] text-deep">
          <Icon.check size={16} /> Swap shared with the group. {MEMBER_IDS.length - 1} others can vote on it in the itinerary.
        </Card>
      )}

      <BottomCTA>
        {broken ? (
          <Btn className="w-full" onClick={swap}>
            <Icon.swap /> Propose the swap
          </Btn>
        ) : (
          <Btn className="w-full" variant="secondary" disabled={!nowStop} onClick={() => nowStop && toggleDone(nowStop.id)}>
            {nowStop ? `Mark ${nowStop.title} done` : "Everything done today"}
          </Btn>
        )}
      </BottomCTA>
    </Screen>
  );
}
