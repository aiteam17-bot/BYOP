"use client";

import { useState } from "react";
import { Avatar, BottomCTA, Btn, Card, Eyebrow, H1, Icon, PlannerBadge, Screen, Sub, TopBar } from "@/components/proto/kit";
import { MEMBER_IDS } from "@/lib/proto/data";
import { comfortZone, inr, lockedIn, plannerStay, stayPerPerson } from "@/lib/proto/logic";
import { useTrip } from "@/lib/proto/store";

export default function Stays() {
  const { s, update } = useTrip();
  const pick = plannerStay(s);
  const myVote = s.stays.find((x) => x.votes.includes(s.me));
  const [sel, setSel] = useState<string | null>(null);
  const selected = s.stays.find((x) => x.id === (sel ?? myVote?.id ?? pick.id))!;
  const zone = comfortZone(s.budgets);
  const voters = pick.votes;
  const notVoted = MEMBER_IDS.filter((m) => !s.stays.some((x) => x.votes.includes(m)));
  const likely = MEMBER_IDS.filter((m) => s.commitment.levels[m] !== "locked_in").length;
  const shapeName = s.shape.chosen ? ` · ${s.shape.chosen[0].toUpperCase()}${s.shape.chosen.slice(1)} plan` : "";
  const nameOf = (m: string) => s.members.find((x) => x.id === m)!.name;

  return (
    <Screen wide>
      <TopBar title={s.trip.name} />
      <div>
        <Eyebrow>Step 3 · Book · stay</Eyebrow>
        <H1 className="mt-2">Where we sleep</H1>
        <Sub className="mt-1">
          {s.trip.nights} nights · 5 of us{shapeName}
        </Sub>
      </div>

      <div role="radiogroup" aria-label="Stay options" className="-mx-4 grid grid-cols-3 gap-2 px-4 lg:mx-0 lg:gap-4 lg:px-0">
        {s.stays.map((st, i) => {
          const isPick = st.id === pick.id;
          const on = selected.id === st.id;
          return (
            <button
              key={st.id}
              role="radio"
              aria-checked={on}
              onClick={() => setSel(st.id)}
              className={`flex flex-col overflow-hidden rounded-[14px] border bg-white text-left transition-shadow ${isPick ? "border-patina" : "border-line"} ${on ? "ring-2 ring-patina ring-offset-2 ring-offset-paper lg:ring-offset-canvas" : ""}`}
            >
              {isPick ? <span className="bg-patina py-1 text-center text-[10px] font-semibold uppercase tracking-[0.08em] text-white">Planner&apos;s pick</span> : <span className="py-1 text-[10px]">&nbsp;</span>}
              <span className="hatch relative block h-[78px] lg:h-[140px]">
                <span className="absolute bottom-1.5 left-2 font-mono text-[9.5px] text-muted">stay photo</span>
              </span>
              <span className="flex flex-1 flex-col gap-0.5 p-2.5 lg:p-4">
                <span className="text-[13.5px] font-semibold leading-tight lg:text-[16px]">{st.name}</span>
                <span className="mt-1 text-[17px] font-medium tabular-nums lg:text-[22px]">{inr(stayPerPerson(st))}</span>
                <span className="text-[11px] text-muted">per person</span>
                <span className="mt-2 border-t border-line pt-2 text-[11.5px] font-semibold lg:text-[13px]">{st.freeCancel ? "Free cancellation" : "Non-refundable"}</span>
                <span className="mt-1 text-[11.5px] leading-snug text-muted lg:text-[13px]">{st.avgKm} km avg to our stops</span>
                <span className="mt-2 border-t border-line pt-2 text-[12px] lg:text-[13.5px]">
                  <b className="font-semibold">{st.votes.length}</b> vote{st.votes.length === 1 ? "" : "s"}
                  {st.votes.includes(s.me) && <span className="ml-1 text-patina">· yours</span>}
                </span>
              </span>
              <span className="sr-only">Option {i + 1}</span>
            </button>
          );
        })}
      </div>

      <Card className="flex gap-3 p-4">
        <PlannerBadge />
        <p className="text-[14.5px] leading-snug text-muted">
          <b className="font-semibold text-ink">Why {pick.name}.</b> Closest to our stops ({pick.avgKm} km on average), {pick.freeCancel ? `free cancellation while ${likely} of us ${likely === 1 ? "is" : "are"} still not Locked-in` : "but non-refundable"}
          {zone.status === "band" && stayPerPerson(pick) < zone.high ? ", and inside our comfort zone." : "."}
        </p>
      </Card>

      <p className="flex flex-wrap items-center gap-2 text-[13.5px] text-muted">
        {voters.map((m) => (
          <Avatar key={m} id={m} size={24} />
        ))}
        <span>
          {voters.length ? `voted for ${pick.name}` : `No votes for ${pick.name} yet`}
          {notVoted.length > 0 && ` · ${notVoted.map(nameOf).join(" and ")} haven't voted`}
        </span>
      </p>
      {lockedIn(s) < s.commitment.threshold && s.commitment.optedIn && (
        <p className="text-[13px] text-muted">Booking opens once {s.commitment.threshold} of us are Locked-in; prefer free cancellation until then.</p>
      )}

      <BottomCTA>
        {myVote?.id === selected.id ? (
          <Btn className="w-full" disabled>
            <Icon.check size={16} /> You voted for {selected.name}
          </Btn>
        ) : (
          <Btn
            className="w-full"
            onClick={() => update((st) => ({ ...st, stays: st.stays.map((x) => ({ ...x, votes: x.id === selected.id ? [...x.votes.filter((v) => v !== st.me), st.me] : x.votes.filter((v) => v !== st.me) })) }), `Voted for ${selected.name}`)}
          >
            Vote for {selected.name}
          </Btn>
        )}
      </BottomCTA>
    </Screen>
  );
}
