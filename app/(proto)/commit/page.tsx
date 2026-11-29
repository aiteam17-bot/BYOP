"use client";

import { Avatar, BottomCTA, Btn, Card, Eyebrow, H1, Icon, PlannerBadge, Row, Screen, Toggle, TopBar } from "@/components/proto/kit";
import { MEMBER_IDS, type Level } from "@/lib/proto/data";
import { lockedIn } from "@/lib/proto/logic";
import { useTrip } from "@/lib/proto/store";

const LEVELS: { id: Level; label: string }[] = [
  { id: "curious", label: "Curious" },
  { id: "likely", label: "Likely" },
  { id: "locked_in", label: "Locked-in" },
];

export default function Commit() {
  const { s, update } = useTrip();
  const mine = s.commitment.levels[s.me];
  const count = lockedIn(s);
  const t = s.commitment.threshold;
  const open = count >= t;
  const organiser = s.members.find((m) => m.id === s.me)!.role === "Organiser";
  const setLevel = (l: Level) => update((st) => ({ ...st, commitment: { ...st.commitment, levels: { ...st.commitment.levels, [st.me]: l } } }), `You're ${LEVELS.find((x) => x.id === l)!.label}`);

  return (
    <Screen>
      <TopBar title={s.trip.name} />
      <div>
        <Eyebrow>Commitment</Eyebrow>
        <H1 className="mt-2">How sure are we?</H1>
      </div>

      <Card className="flex items-start gap-4 p-5">
        <div className="flex-1">
          <p className="text-[15px] font-semibold">Locking in protects everyone&apos;s money.</p>
          <p className="mt-1 text-[14.5px] leading-snug text-muted">
            We only book shared costs once enough of us have committed, so nobody covers a share they didn&apos;t plan for. It&apos;s a promise to the group, not a payment.
          </p>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <Toggle on={s.commitment.optedIn} onChange={(v) => update((st) => ({ ...st, commitment: { ...st.commitment, optedIn: v } }), v ? "Commitment ladder on" : "Commitment ladder off")} label="Use the commitment ladder" />
          <span className="text-[12px] font-semibold">{s.commitment.optedIn ? "Opted in" : "Off"}</span>
        </div>
      </Card>

      {s.commitment.optedIn ? (
        <>
          <div>
            <Eyebrow className="px-1 pb-2">Where you are</Eyebrow>
            <div role="radiogroup" aria-label="Your level" className="grid grid-cols-3 gap-1 rounded-full border border-line bg-white p-1">
              {LEVELS.map((l) => {
                const on = mine === l.id;
                return (
                  <button
                    key={l.id}
                    role="radio"
                    aria-checked={on}
                    onClick={() => setLevel(l.id)}
                    className={`flex h-11 items-center justify-center gap-1.5 rounded-full text-[15px] transition-colors ${on ? "bg-patina font-semibold text-white" : l.id === "locked_in" ? "border border-dashed border-ink" : "text-muted hover:bg-paper"}`}
                  >
                    {LEVELS.findIndex((x) => x.id === l.id) < LEVELS.findIndex((x) => x.id === mine) && <Icon.check size={13} />}
                    {l.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <Row className="px-1 pb-2">
              <Eyebrow>The group</Eyebrow>
              <span className="text-[13px] text-muted">Everyone moves at their own pace</span>
            </Row>
            <Card className="grid grid-cols-3 overflow-hidden">
              {LEVELS.map((l, i) => {
                const people = MEMBER_IDS.filter((m) => s.commitment.levels[m] === l.id);
                const lock = l.id === "locked_in";
                return (
                  <div key={l.id} className={`flex min-h-[150px] flex-col gap-3 p-4 ${i > 0 ? "border-l border-line" : ""} ${lock ? "bg-mist" : ""}`}>
                    <span className={`text-[14.5px] font-semibold ${lock ? "text-deep" : ""}`}>{l.label}</span>
                    <div className="flex flex-wrap gap-2">
                      {people.map((m) => (
                        <Avatar key={m} id={m} size={32} title={s.members.find((x) => x.id === m)!.name} />
                      ))}
                    </div>
                    {lock && (
                      <span className="mt-auto text-[12.5px] font-semibold text-deep">
                        {count} of {t} needed
                      </span>
                    )}
                  </div>
                );
              })}
            </Card>
            {organiser && (
              <div className="mt-2 flex items-center justify-end gap-2 text-[13px] text-muted">
                Locked-in needed to book
                <button type="button" aria-label="Fewer" onClick={() => update((st) => ({ ...st, commitment: { ...st.commitment, threshold: Math.max(1, t - 1) } }))} className="h-8 w-8 rounded-full border border-line bg-white">−</button>
                <span className="w-5 text-center font-semibold text-ink tabular-nums">{t}</span>
                <button type="button" aria-label="More" onClick={() => update((st) => ({ ...st, commitment: { ...st.commitment, threshold: Math.min(5, t + 1) } }))} className="h-8 w-8 rounded-full border border-line bg-white">+</button>
              </div>
            )}
          </div>

          <div className="flex gap-3 border-t border-line pt-4">
            <PlannerBadge />
            <p className="text-[14.5px] leading-snug text-muted">
              <b className="font-semibold text-ink">The Planner</b> ·{" "}
              {open
                ? `${count} of us are Locked-in, so booking is open. Shared costs can be booked now.`
                : `I'll recommend booking once ${t} of us are Locked-in. Until then I'm only suggesting options with free cancellation.`}
            </p>
          </div>
        </>
      ) : (
        <Card tone="paper" className="p-5 text-[14.5px] text-muted">
          The ladder is off for this trip, so booking has no gate. Turn it on to wait until enough of us are sure.
        </Card>
      )}

      <BottomCTA>
        {s.commitment.optedIn && mine !== "locked_in" ? (
          <Btn className="w-full" onClick={() => setLevel("locked_in")}>
            Move me to Locked-in
          </Btn>
        ) : (
          <Btn className="w-full" disabled>
            <Icon.check size={16} /> {s.commitment.optedIn ? "You're Locked-in" : "No gate on booking"}
          </Btn>
        )}
      </BottomCTA>
    </Screen>
  );
}
