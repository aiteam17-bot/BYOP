"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BottomCTA, Btn, Card, Eyebrow, H1, Icon, Screen, Sub, TopBar } from "@/components/proto/kit";
import { FLIGHTS_PER_PERSON, SHAPE_COSTS, type ShapeId } from "@/lib/proto/data";
import { comfortZone, inr, recommendedShape, shapes } from "@/lib/proto/logic";
import { useTrip } from "@/lib/proto/store";

const NAME: Record<ShapeId, string> = { tight: "Tight", balanced: "Balanced", splurge: "Splurge" };

export default function Shapes() {
  const { s, update } = useTrip();
  const router = useRouter();
  const rec = recommendedShape(s);
  const [pick, setPick] = useState<ShapeId | null>(null);
  const selected = pick ?? s.shape.chosen ?? rec;
  const zone = comfortZone(s.budgets);
  const list = shapes(s);

  return (
    <Screen wide>
      <TopBar title={s.trip.name} />
      <div>
        <Eyebrow>Step 2 · Shape</Eyebrow>
        <H1 className="mt-2">Three ways our trip could go</H1>
        <Sub className="mt-2">
          Built from our dates, comfort zone{zone.status === "band" ? ` (${inr(zone.low)} to ${inr(zone.high)})` : ""} and destination vote. Sample prices.
        </Sub>
      </div>

      {s.shape.chosen && (
        <Card tone="mist" className="flex items-center gap-2 px-4 py-3 text-[14.5px] text-deep">
          <Icon.check size={16} /> <b className="font-semibold">{NAME[s.shape.chosen]}</b> is our plan · proposed by {s.members.find((m) => m.id === s.shape.proposedBy)?.name ?? "the group"}
        </Card>
      )}

      <div role="radiogroup" aria-label="Trip shapes" className="grid gap-3 lg:grid-cols-3">
        {list.map((x) => {
          const isRec = x.id === rec;
          const on = selected === x.id;
          const c = SHAPE_COSTS[x.id];
          return (
            <button
              key={x.id}
              role="radio"
              aria-checked={on}
              onClick={() => setPick(x.id)}
              className={`rounded-[14px] p-5 text-left transition-shadow ${isRec ? "border border-patina bg-white" : "border border-dashed border-subtle bg-white"} ${on ? "ring-2 ring-patina ring-offset-2 ring-offset-paper lg:ring-offset-canvas" : ""} ${isRec ? "lg:order-2" : x.id === "tight" ? "lg:order-1" : "lg:order-3"}`}
            >
              {isRec && (
                <div className="mb-2 flex items-start justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase leading-tight tracking-[0.1em] text-deep">The Planner<br />recommends</span>
                  {x.fits !== "above" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-mist px-2.5 py-1 text-[11.5px] font-semibold text-deep">
                      <Icon.check size={12} /> Fits everyone&apos;s range
                    </span>
                  )}
                </div>
              )}
              <div className="flex items-baseline justify-between gap-2">
                <span className={`${isRec ? "text-[26px]" : "text-[20px]"} font-medium`}>{NAME[x.id]}</span>
                <span className="whitespace-nowrap">
                  <span className={`${isRec ? "text-[26px]" : "text-[20px]"} font-medium tabular-nums`}>{inr(x.perPerson)}</span>
                  <span className="ml-1 text-[12px] text-muted">per person</span>
                </span>
              </div>
              <p className="mt-1.5 text-[13.5px] text-muted">{x.pace}</p>
              <p className="mt-2 text-[14.5px] leading-snug">{x.blurb}</p>
              <p className="mt-2 text-[12px] text-subtle">
                Flights {inr(FLIGHTS_PER_PERSON)} · stay {inr(c.stayPerPerson)} · food and activities {inr(s.trip.nights * (c.foodPerDay + c.activitiesPerDay))}
              </p>
              <div className="mt-3">
                {x.fits === "above" ? (
                  <span className="inline-flex rounded-full border border-ink px-2.5 py-0.5 text-[12px] font-semibold">Above our comfort zone</span>
                ) : (
                  !isRec && (
                    <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-deep">
                      <Icon.check size={13} /> Fits everyone&apos;s range
                    </span>
                  )
                )}
              </div>
            </button>
          );
        })}
      </div>

      <BottomCTA>
        {s.shape.chosen === selected ? (
          <Btn className="w-full" onClick={() => router.push("/plan")}>
            See the itinerary
          </Btn>
        ) : (
          <Btn className="w-full" onClick={() => update((st) => ({ ...st, shape: { chosen: selected, proposedBy: st.me } }), `${NAME[selected]} proposed to the group`)}>
            Propose {NAME[selected]} to the group
          </Btn>
        )}
      </BottomCTA>
    </Screen>
  );
}
