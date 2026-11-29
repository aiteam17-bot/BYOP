"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar, Card, Eyebrow, Icon, LinkBtn, PlannerBadge, Screen, TripName } from "@/components/proto/kit";
import { MEMBER_IDS } from "@/lib/proto/data";
import {
  bookedCount,
  comfortZone,
  datesLabel,
  destinationName,
  inr,
  lockedIn,
  nextStep,
  openRequests,
  rsvpCounts,
  stopStatus,
} from "@/lib/proto/logic";
import { useTrip } from "@/lib/proto/store";

type Stage = "decide" | "shape" | "book" | "prepare";

export default function TripHome() {
  const { s } = useTrip();
  const r = rsvpCounts(s);
  const step = nextStep(s);
  const zone = comfortZone(s.budgets);
  const agreed = s.stops.filter((x) => stopStatus(x) === "agreed").length;
  const done: Record<Stage, boolean> = {
    decide: Boolean(s.datePoll.settled && s.destVote.settled) || Boolean(s.budgets[s.me] && zone.status === "band"),
    shape: Boolean(s.shape.chosen) && s.stops.every((x) => stopStatus(x) !== "contested"),
    book: bookedCount(s.steps) === 6,
    prepare: openRequests(s).length === 0,
  };
  const current: Stage = !done.decide ? "decide" : !done.shape ? "shape" : !done.book ? "book" : "prepare";
  const [tab, setTab] = useState<Stage | null>(null);
  const shown = tab ?? current;
  const open = openRequests(s).length;

  const items: Record<Stage, { label: string; detail: string; href: string }[]> = {
    decide: [
      { label: "Who's in", detail: `${r.in} in, ${r.maybe} maybe, ${r.not_yet} not yet`, href: "/decide" },
      { label: "Dates", detail: s.datePoll.settled ? datesLabel(s) : `${Object.keys(s.datePoll.votes).length} of 5 voted`, href: "/decide" },
      { label: "Destination", detail: s.destVote.settled ? destinationName(s) : `${destinationName(s)} leading`, href: "/decide" },
      { label: "Comfort zone", detail: zone.status === "band" ? `${inr(zone.low)} to ${inr(zone.high)}` : zone.status === "insufficient" ? `${zone.answered} of 3 answers needed` : "No shared range yet", href: "/budget" },
    ],
    shape: [
      { label: "Trip shape", detail: s.shape.chosen ? `${s.shape.chosen[0].toUpperCase()}${s.shape.chosen.slice(1)} chosen` : "Pick one of three", href: "/shapes" },
      { label: "Itinerary", detail: `${s.stops.length} stops, ${agreed} agreed`, href: "/plan" },
      { label: "Map and comments", detail: "Day by day", href: "/plan/map" },
      { label: "The Planner", detail: "Ask for changes as proposals", href: "/planner" },
    ],
    book: [
      { label: "Commitment", detail: `${lockedIn(s)} of ${s.commitment.threshold} Locked-in`, href: "/commit" },
      { label: "Where we sleep", detail: `${s.stays.length} stays compared`, href: "/stays" },
      { label: "Booking order", detail: `${bookedCount(s.steps)} of 6 booked`, href: "/booking" },
    ],
    prepare: [
      { label: "Requests", detail: `${open} open`, href: "/requests" },
      { label: "Wallet", detail: `${s.wallet.length} items saved offline`, href: "/wallet" },
      { label: "Checkout day", detail: "Leave-by times", href: "/checkout" },
    ],
  };

  return (
    <Screen wide>
      <div className="flex items-start justify-between pt-3">
        <Eyebrow>Our trip · {datesLabel(s)}</Eyebrow>
        <Link href="/requests" aria-label={`${open} open requests`} className="relative -mt-1 flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white lg:hidden">
          <Icon.bell />
          {open > 0 && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-patina" />}
        </Link>
      </div>
      <div className="-mt-2">
        <TripName className="block text-[48px] leading-[1.05] lg:text-[64px]">{s.trip.name}</TripName>
        <p className="mt-1 text-[15px] text-muted">
          {destinationName(s)} · 5 of us · {s.trip.nights} nights
        </p>
      </div>
      <div className="flex items-center gap-2">
        {MEMBER_IDS.map((m) => (
          <Avatar key={m} id={m} size={36} dashed={s.members.find((x) => x.id === m)!.rsvp === "not_yet"} title={s.members.find((x) => x.id === m)!.name} />
        ))}
        <span className="ml-2 text-[14px] text-muted">{r.in === 5 ? "Everyone's in" : `${r.in} in · ${r.maybe} maybe · ${r.not_yet} not yet`}</span>
      </div>

      <div role="tablist" aria-label="Stages" className="grid grid-cols-4 gap-2 pt-1">
        {(["decide", "shape", "book", "prepare"] as Stage[]).map((st) => (
          <button
            key={st}
            role="tab"
            aria-selected={shown === st}
            onClick={() => setTab(st)}
            className="flex flex-col gap-2 text-left text-[14px]"
          >
            <span className={`h-[3px] rounded-full ${done[st] ? "bg-ink" : st === current ? "bg-patina" : "bg-line"}`} />
            <span className={`flex items-center gap-1 ${shown === st ? "font-semibold text-patina" : done[st] ? "text-muted" : "text-muted"}`}>
              {done[st] && <Icon.check size={13} />}
              {st[0].toUpperCase() + st.slice(1)}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr] lg:items-start">
        <div className="flex flex-col gap-3">
          <Card className="p-5 lg:p-7">
            <div className="flex items-center gap-2.5">
              <PlannerBadge />
              <Eyebrow>{step.eyebrow}</Eyebrow>
            </div>
            <h2 className="mt-4 text-[26px] font-medium leading-[1.15] tracking-[-0.01em]">{step.title}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">{step.body}</p>
            <p className="mt-4 flex items-center gap-2 text-[13.5px] text-muted">
              <Icon.clock size={15} />
              {step.meta}
            </p>
            <LinkBtn href={step.href} className="mt-5 w-full">
              {step.cta}
            </LinkBtn>
          </Card>
          <Link href="/requests" className="flex h-[60px] items-center justify-between rounded-[14px] border border-line bg-white px-5 hover:border-ink">
            <span className="flex items-baseline gap-2">
              <span className="text-[22px] font-medium">{open}</span>
              <span className="text-[15px] text-muted">open request{open === 1 ? "" : "s"} across the group</span>
            </span>
            <Icon.next />
          </Link>
        </div>

        <Card className="p-2" >
          <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{shown} · this stage</p>
          <ul>
            {items[shown].map((it) => (
              <li key={it.label}>
                <Link href={it.href} className="flex items-center justify-between rounded-[10px] px-3 py-3 hover:bg-paper">
                  <span>
                    <span className="block text-[15px] font-medium">{it.label}</span>
                    <span className="block text-[13px] text-muted">{it.detail}</span>
                  </span>
                  <Icon.next size={18} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Screen>
  );
}
