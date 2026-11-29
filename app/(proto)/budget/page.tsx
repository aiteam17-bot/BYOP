"use client";

import { useState } from "react";
import { BottomCTA, Btn, Card, Eyebrow, H1, Icon, Row, Screen, Sub, TopBar } from "@/components/proto/kit";
import { comfortZone, inr } from "@/lib/proto/logic";
import { useTrip } from "@/lib/proto/store";

const MAX = 150000;
const STEP = 1000;

export default function Budget() {
  const { s, update } = useTrip();
  const saved = s.budgets[s.me];
  const [edit, setEdit] = useState<{ lo: number; hi: number } | null>(null);
  const lo = edit?.lo ?? saved?.min ?? 40000;
  const hi = edit?.hi ?? saved?.max ?? 60000;
  const setLo = (v: number) => setEdit({ lo: v, hi });
  const setHi = (v: number) => setEdit({ lo, hi: v });

  const zone = comfortZone(s.budgets);
  const pct = (v: number) => `${(v / MAX) * 100}%`;
  const changed = !saved || saved.min !== lo || saved.max !== hi;

  return (
    <Screen>
      <TopBar title={s.trip.name} />
      <div>
        <Eyebrow>Budget · private to you</Eyebrow>
        <H1 className="mt-2">What feels comfortable for you?</H1>
        <Sub className="mt-2">Per person, for the whole trip, flights included.</Sub>
      </div>

      <Card className="p-5">
        <p className="flex items-center gap-2 text-[13px] text-muted">
          <Icon.lock /> Only you can see this
        </p>
        <p className="mt-3 flex items-baseline gap-2 text-[34px] font-medium tracking-tight tabular-nums lg:text-[40px]">
          {inr(lo)} <span className="text-[16px] font-normal text-muted">to</span> {hi >= MAX ? `${inr(MAX)}+` : inr(hi)}
        </p>
        <div className="dual mt-5">
          <span className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-line" />
          <span className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-patina" style={{ left: pct(lo), right: `calc(100% - ${pct(hi)})` }} />
          <input type="range" min={0} max={MAX} step={STEP} value={lo} aria-label="Lowest comfortable amount" onChange={(e) => setLo(Math.min(Number(e.target.value), hi - STEP))} />
          <input type="range" min={0} max={MAX} step={STEP} value={hi} aria-label="Highest comfortable amount" onChange={(e) => setHi(Math.max(Number(e.target.value), lo + STEP))} />
        </div>
        <Row className="mt-2 text-[12px] text-muted">
          <span>₹0</span>
          <span>{inr(MAX / 2)}</span>
          <span>{inr(MAX)}+</span>
        </Row>
        {saved && !changed && (
          <p className="mt-3 flex items-center gap-1.5 text-[13px] text-deep">
            <Icon.check size={14} /> Saved privately
          </p>
        )}
      </Card>

      <Card tone="mist" className="p-5">
        <Row>
          <Eyebrow className="text-deep">Our comfort zone</Eyebrow>
          <span className="text-[12.5px] font-semibold text-deep">{zone.answered} of 5 answered</span>
        </Row>
        {zone.status === "band" ? (
          <>
            <p className="mt-2 text-[28px] font-medium tracking-tight text-deep tabular-nums">
              {inr(zone.low)} to {inr(zone.high)}
            </p>
            <div className="relative mt-3 h-[6px] rounded-full bg-white">
              <span className="absolute h-full rounded-[3px] bg-deep" style={{ left: pct(zone.low), width: `calc(${pct(zone.high)} - ${pct(zone.low)})` }} />
            </div>
            <p className="mt-3 text-[13.5px] leading-snug text-deep">Rounded to the nearest ₹1,000. The overlap shrinks as more of us answer.</p>
          </>
        ) : zone.status === "insufficient" ? (
          <p className="mt-2 text-[15px] text-deep">Needs at least 3 answers before anything is shown.</p>
        ) : (
          <p className="mt-2 text-[15px] text-deep">No shared range yet. Someone&apos;s maximum is below someone else&apos;s minimum.</p>
        )}
      </Card>

      <Card tone="paper" className="flex gap-3 p-4">
        <Icon.shield className="mt-0.5 flex-none" />
        <p className="text-[14px] leading-snug text-muted">
          <b className="font-semibold text-ink">Individual budgets are never shown. Needs 3+ members.</b> Not to the organiser, not to the Planner&apos;s suggestions, not in any export.
        </p>
      </Card>

      <BottomCTA>
        <Btn
          className="w-full"
          disabled={!changed}
          onClick={() => { update((st) => ({ ...st, budgets: { ...st.budgets, [st.me]: { min: lo, max: hi } } }), "Range saved privately"); setEdit(null); }}
        >
          {saved && !changed ? "Saved privately" : "Save my range privately"}
        </Btn>
      </BottomCTA>
    </Screen>
  );
}
