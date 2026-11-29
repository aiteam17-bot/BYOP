"use client";

import { Avatar, BottomCTA, Btn, Card, Eyebrow, H1, Icon, Screen, TopBar } from "@/components/proto/kit";
import { groupActivity, leavePlans, toMin } from "@/lib/proto/logic";
import { useTrip } from "@/lib/proto/store";

const START = 8 * 60;
const END = 20 * 60;
const pos = (t: number) => `${((t - START) / (END - START)) * 100}%`;

export default function Checkout() {
  const { s, update } = useTrip();
  const plans = leavePlans();
  const act = groupActivity(plans);
  const mine = plans.find((p) => p.id === s.me)!;
  const last = s.stops.filter((x) => x.day === s.trip.nights + 1).sort((a, b) => toMin(a.time) - toMin(b.time))[0];
  const buffer = `${Math.floor(act.bufferMin / 60)} h ${act.bufferMin % 60} min`;

  return (
    <Screen>
      <TopBar title={s.trip.name} />
      <div>
        <Eyebrow>Checkout day · Day {s.trip.nights + 1}</Eyebrow>
        <H1 className="mt-2">One last morning together</H1>
      </div>

      <Card className="p-4">
        <div className="relative ml-10 h-5 text-[11.5px] text-muted">
          {[8, 11, 14, 17, 20].map((h) => (
            <span key={h} className="absolute -translate-x-1/2" style={{ left: pos(h * 60) }}>
              {String(h).padStart(2, "0")}
            </span>
          ))}
        </div>
        <div className="relative mt-1 flex flex-col gap-3">
          <span className="pointer-events-none absolute inset-y-0 left-10 right-0" aria-hidden>
            <span className="absolute inset-y-0 border-x border-ink bg-mist/70" style={{ left: pos(toMin(act.start)), width: `calc(${pos(toMin(act.end))} - ${pos(toMin(act.start))})` }} />
          </span>
          {plans.map((p) => {
            const from = toMin(p.checkout);
            const to = p.leaveBy ? toMin(p.leaveBy) : END;
            return (
              <div key={p.id} className="relative flex h-7 items-center">
                <span className="w-10 flex-none"><Avatar id={p.id} size={24} /></span>
                <div className="relative h-full flex-1">
                  <span className={`absolute top-1/2 h-[7px] -translate-y-1/2 rounded-full ${p.leaveBy ? "bg-ink" : "bg-subtle"}`} style={{ left: pos(from), width: `calc(${pos(to)} - ${pos(from)})` }} />
                  {p.leaveBy && <span className="absolute top-1/2 h-5 w-[2px] -translate-y-1/2 bg-ink" style={{ left: pos(to) }} />}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted">
          <span className="flex items-center gap-1.5"><span className="h-[6px] w-4 rounded-full bg-ink" /> Free after checkout</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-[2px] bg-ink" /> Leave by</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 border border-ink bg-mist" /> Group activity</span>
        </div>
      </Card>

      <Card tone="mist" className="p-4">
        <Eyebrow className="text-deep">Final group activity · fits everyone</Eyebrow>
        <p className="mt-1 text-[17px] font-semibold text-deep">
          {last?.title ?? "Coffee together"} · {act.start} to {act.end}
        </p>
        <p className="mt-1 text-[14px] leading-snug text-deep">Ends {buffer} before the earliest leave-by. Near luggage storage.</p>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line p-4">
          <Icon.bag />
          <div>
            <p className="text-[15px] font-semibold">Luggage storage</p>
            <p className="text-[13px] text-muted">At the stay until 15:00 · 5 bags</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <Avatar id={s.me} size={28} />
            <div>
              <p className="text-[15px] font-semibold">Your plan</p>
              <p className="text-[13px] text-muted">
                Checkout {mine.checkout} · flight {mine.flight}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[12px] text-muted">Leave by</p>
            <p className="text-[22px] font-semibold tabular-nums">{mine.leaveBy}</p>
          </div>
        </div>
      </Card>
      <p className="text-[12.5px] text-muted">Leave-by = flight time minus 3 h 10 min (drive and airport). Sample flight times.</p>

      <BottomCTA>
        <Btn className="w-full" disabled={s.checkoutShared} onClick={() => update((st) => ({ ...st, checkoutShared: true }), "Leave-by times shared with the group")}>
          {s.checkoutShared ? "Leave-by times shared" : "Share leave-by times"}
        </Btn>
      </BottomCTA>
    </Screen>
  );
}
