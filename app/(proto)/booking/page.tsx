"use client";

import { useRouter } from "next/navigation";
import { Avatar, BottomCTA, Btn, Card, Eyebrow, H1, Icon, Screen, Sub, Tag, TopBar } from "@/components/proto/kit";
import { STEP_INFO, type MemberId, type StepId } from "@/lib/proto/data";
import { bookedCount, currentStep, lockedIn, plannerStay, stepUnlocked } from "@/lib/proto/logic";
import { useTrip } from "@/lib/proto/store";

const fmt = (t?: number) => (t ? new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "");

export default function Booking() {
  const { s, update } = useTrip();
  const router = useRouter();
  const cur = currentStep(s.steps);
  const nameOf = (m?: MemberId) => (m ? (m === s.me ? "you" : s.members.find((x) => x.id === m)!.name) : "");
  const gated = s.commitment.optedIn && lockedIn(s) < s.commitment.threshold;
  const curBlocked = Boolean(cur && cur.id !== "flights" && gated);
  const stayName = s.stays.find((x) => x.votes.length === Math.max(...s.stays.map((y) => y.votes.length)))?.name ?? plannerStay(s).name;

  function setStep(id: StepId, state: "in_progress" | "booked", by: MemberId) {
    update((st) => ({ ...st, steps: st.steps.map((x) => (x.id === id ? { ...x, state, by, at: state === "booked" ? Date.now() : x.at } : x)) }), state === "booked" ? `${STEP_INFO[id].label} booked` : `You're booking the ${STEP_INFO[id].label.toLowerCase()}`);
  }

  return (
    <Screen>
      <TopBar title={s.trip.name} />
      <div>
        <Eyebrow>Step 3 · Book</Eyebrow>
        <H1 className="mt-2">Book in this order</H1>
        <Sub className="mt-1">{bookedCount(s.steps)} of 6 booked · each step unlocks the next</Sub>
      </div>

      {gated && (
        <Card tone="paper" className="flex items-center justify-between gap-3 p-4 text-[14px]">
          <span className="text-muted">
            Shared bookings open once {s.commitment.threshold} of us are Locked-in ({lockedIn(s)} so far).
          </span>
          <Btn variant="secondary" size="sm" onClick={() => router.push("/commit")} className="flex-none">
            Commitment
          </Btn>
        </Card>
      )}

      <ol className="relative flex flex-col gap-1" aria-label="Booking steps">
        {s.steps.map((st, i) => {
          const info = STEP_INFO[st.id];
          const unlocked = stepUnlocked(s.steps, st.id);
          const isCur = cur?.id === st.id;
          const label = st.id === "stay" && st.state !== "not_started" ? `Stay · ${stayName}` : info.label;
          return (
            <li key={st.id} className="relative flex gap-3 pb-3">
              {i < s.steps.length - 1 && <span className={`absolute left-[13px] top-8 bottom-0 w-px ${st.state === "booked" ? "bg-ink" : "bg-line"}`} />}
              <span
                className={`relative z-10 mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full text-[12px] font-semibold ${
                  st.state === "booked" ? "bg-ink text-white" : isCur ? "border-[1.5px] border-patina bg-white text-patina" : unlocked ? "border border-ink bg-white" : "bg-canvas text-subtle"
                }`}
              >
                {st.state === "booked" ? <Icon.check size={14} /> : unlocked ? i + 1 : <Icon.lock size={12} />}
              </span>
              {isCur ? (
                <Card className="flex-1 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[17px] font-semibold">{label}</span>
                    <Tag kind="progress">{st.state === "in_progress" ? "In progress" : "Up next"}</Tag>
                  </div>
                  <p className="mt-1.5 text-[14px] leading-snug">
                    <b className="font-semibold">Why here:</b> <span className="text-muted">{info.why}</span>
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-[13.5px]">
                    <Icon.clock size={15} /> {info.when}
                  </p>
                  {st.state === "in_progress" && st.by && (
                    <p className="mt-2 flex items-center gap-2 text-[13px] text-muted">
                      <Avatar id={st.by} size={20} /> {st.by === s.me ? "You are" : `${nameOf(st.by)} is`} booking
                    </p>
                  )}
                </Card>
              ) : (
                <div className={`flex-1 pt-0.5 ${!unlocked ? "text-subtle" : ""}`}>
                  <div className="flex items-start justify-between gap-2">
                    <span className={`text-[16px] font-semibold ${!unlocked ? "font-medium" : ""}`}>
                      {i + 1} · {label}
                    </span>
                    {st.state === "booked" ? <Tag kind="booked">Booked</Tag> : unlocked ? <span className="text-[12.5px] text-muted">Not started</span> : null}
                  </div>
                  <p className="mt-0.5 text-[13.5px] leading-snug text-muted">{st.state === "booked" ? info.why : `${info.when} · ${info.why}`}</p>
                  {st.state === "booked" && st.by && (
                    <p className="mt-1.5 flex items-center gap-2 text-[13px]">
                      <Avatar id={st.by} size={20} /> Booked by {nameOf(st.by)} · {fmt(st.at)}
                    </p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <BottomCTA>
        {!cur ? (
          <Btn className="w-full" disabled>
            <Icon.check size={16} /> All six booked
          </Btn>
        ) : curBlocked ? (
          <Btn className="w-full" onClick={() => router.push("/commit")}>
            Lock in first: {lockedIn(s)} of {s.commitment.threshold}
          </Btn>
        ) : cur.state === "in_progress" && cur.by && cur.by !== s.me ? (
          <Btn className="w-full" onClick={() => setStep(cur.id, "booked", cur.by!)}>
            Help {nameOf(cur.by)} finish the {STEP_INFO[cur.id].label.toLowerCase()}
          </Btn>
        ) : cur.state === "in_progress" ? (
          <Btn className="w-full" onClick={() => setStep(cur.id, "booked", s.me)}>
            Mark {STEP_INFO[cur.id].label.toLowerCase()} booked
          </Btn>
        ) : (
          <Btn className="w-full" onClick={() => setStep(cur.id, "in_progress", s.me)}>
            I&apos;ll book the {STEP_INFO[cur.id].label.toLowerCase()}
          </Btn>
        )}
      </BottomCTA>
    </Screen>
  );
}
