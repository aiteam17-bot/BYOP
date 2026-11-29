"use client";

import { Avatar, BottomCTA, Btn, Card, Eyebrow, H1, Icon, Row, Screen, Tag, TopBar, useOrigin } from "@/components/proto/kit";
import { MEMBER_IDS, type DestAnswer, type MemberId, type Rsvp } from "@/lib/proto/data";
import { canNudge, notVoted, pollTally, rsvpCounts, uid } from "@/lib/proto/logic";
import { clock, useTrip } from "@/lib/proto/store";

const RSVP_LABEL: Record<Rsvp, string> = { in: "In", maybe: "Maybe", not_yet: "Not yet" };
const NEXT_ANSWER: Record<string, DestAnswer> = { undefined: "in", in: "maybe", maybe: "out", out: "in" };

export default function Decide() {
  const { s, update, say } = useTrip();
  const r = rsvpCounts(s);
  const poll = pollTally(s);
  const waiting = notVoted(s);
  const nameOf = (m: MemberId) => s.members.find((x) => x.id === m)!.name;
  const origin = useOrigin();
  const link = origin ? `${origin}/group` : "";

  function copy() {
    navigator.clipboard?.writeText(link).then(
      () => say("Invite link copied"),
      () => say("Copy didn't work in this browser"),
    );
  }

  function nudge(m: MemberId) {
    const now = clock();
    update((st) => {
      const existing = st.requests.find((q) => q.to === m && /vote/i.test(q.title) && q.status !== "done");
      if (existing) {
        if (!canNudge(existing.lastRemindedAt, now)) return st;
        return { ...st, requests: st.requests.map((q) => (q.id === existing.id ? { ...q, reminders: q.reminders + 1, lastRemindedAt: now, status: "open" } : q)) };
      }
      return { ...st, requests: [...st.requests, { id: uid("r"), to: m, title: "Vote on dates and destination", status: "open", reminders: 1, lastRemindedAt: now }] };
    }, `Friendly nudge sent to ${nameOf(m)}`);
  }

  return (
    <>
      <Screen wide>
        <TopBar title={s.trip.name} />
        <div>
          <Eyebrow>Step 1 · Decide</Eyebrow>
          <H1 className="mt-2">Who&apos;s in, when, where</H1>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-[14px] bg-canvas px-4 py-3 lg:bg-white lg:border lg:border-line">
          <div className="min-w-0">
            <p className="text-[12.5px] text-muted">Invite link · joins as Traveler</p>
            <p className="truncate text-[14.5px] font-semibold">{link.replace(/^https?:\/\//, "") || "Invite link"}</p>
          </div>
          <Btn variant="secondary" size="md" onClick={copy} className="flex-none">
            Copy
          </Btn>
        </div>

        <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
          <div className="flex flex-col gap-4">
            <Card className="p-4">
              <Eyebrow>
                RSVP · {r.in} in, {r.maybe} maybe, {r.not_yet} not yet
              </Eyebrow>
              <div className="mt-3 grid grid-cols-5 gap-1 text-center">
                {s.members.map((m) => (
                  <div key={m.id} className="flex flex-col items-center gap-1">
                    <Avatar id={m.id} size={36} dashed={m.rsvp === "not_yet"} />
                    <span className="mt-1 text-[13px] font-semibold">{RSVP_LABEL[m.rsvp]}</span>
                    <span className="text-[11.5px] text-muted">{m.role}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                <span className="text-[13px] text-muted">You&apos;re</span>
                <div className="flex gap-1.5">
                  {(["in", "maybe", "not_yet"] as Rsvp[]).map((v) => {
                    const mine = s.members.find((m) => m.id === s.me)!.rsvp === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        aria-pressed={mine}
                        onClick={() => update((st) => ({ ...st, members: st.members.map((m) => (m.id === st.me ? { ...m, rsvp: v } : m)) }), `You're ${RSVP_LABEL[v].toLowerCase()}`)}
                        className={`h-9 rounded-full px-3.5 text-[13.5px] ${mine ? "bg-ink font-semibold text-white" : "border border-line bg-white"}`}
                      >
                        {RSVP_LABEL[v]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>

            <div>
              <Row className="px-1 pb-2">
                <Eyebrow>Date poll</Eyebrow>
                <span className="text-[13px] text-muted">{s.datePoll.settled ? "Settled" : `${poll.voted} of 5 voted`}</span>
              </Row>
              <Card className="overflow-hidden">
                {poll.counts.map((o, i) => {
                  const mine = s.datePoll.votes[s.me] === o.id;
                  const settled = s.datePoll.settled === o.id;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      disabled={Boolean(s.datePoll.settled)}
                      onClick={() => update((st) => ({ ...st, datePoll: { ...st.datePoll, votes: { ...st.datePoll.votes, [st.me]: o.id } } }), "Vote saved")}
                      className={`block w-full px-4 py-3 text-left transition-colors hover:bg-paper disabled:hover:bg-white ${i > 0 ? "border-t border-line" : ""}`}
                      aria-pressed={mine}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[15.5px]">
                          <span className={mine ? "font-semibold" : ""}>{o.label}</span>
                          {settled ? <Tag kind="mist">Settled</Tag> : poll.leaderId === o.id && <Tag kind="mist">Leading</Tag>}
                          {mine && <span className="text-[12px] text-patina">Your vote</span>}
                        </span>
                        <span className="text-[16px] font-semibold tabular-nums">{o.count}</span>
                      </span>
                      <span className="mt-2 block h-[6px] rounded-full bg-canvas">
                        <span className="block h-full rounded-full bg-ink transition-all" style={{ width: `${(o.count / 5) * 100}%` }} />
                      </span>
                    </button>
                  );
                })}
              </Card>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <Row className="px-1 pb-2">
                <Eyebrow>Destination vote</Eyebrow>
                <span className="text-[13px] text-muted">{s.destVote.settled ? "Settled" : "Tap your segment to change it"}</span>
              </Row>
              <Card className="flex flex-col gap-4 p-4">
                {s.destVote.options.map((o) => (
                  <div key={o.id}>
                    <p className="text-[15.5px] font-medium">
                      {o.name}
                      {s.destVote.settled === o.id && <span className="ml-2 align-middle"><Tag kind="mist">Settled</Tag></span>}
                    </p>
                    <div className="mt-2 grid grid-cols-5 gap-1">
                      {MEMBER_IDS.map((m) => {
                        const a = s.destVote.answers[o.id]?.[m];
                        const isMe = m === s.me;
                        const cls =
                          a === "in" ? "bg-ink text-white" : a === "maybe" ? "bg-mist text-deep" : a === "out" ? "border border-ink bg-white" : "border border-dashed border-subtle text-muted";
                        return (
                          <button
                            key={m}
                            type="button"
                            disabled={!isMe || Boolean(s.destVote.settled)}
                            onClick={() =>
                              update((st) => ({
                                ...st,
                                destVote: { ...st.destVote, answers: { ...st.destVote.answers, [o.id]: { ...st.destVote.answers[o.id], [m]: NEXT_ANSWER[String(a)] } } },
                              }))
                            }
                            className={`h-7 rounded-[5px] text-[11.5px] font-semibold ${cls} ${isMe && !s.destVote.settled ? "ring-2 ring-patina/40 ring-offset-1" : ""}`}
                            aria-label={`${nameOf(m)}: ${a ?? "not yet"}${isMe ? ", tap to change" : ""}`}
                          >
                            {m}·{a === "out" ? "out" : a ?? "not yet"}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </Card>
            </div>

            {s.members.find((m) => m.id === s.me)!.role === "Organiser" && (!s.datePoll.settled || !s.destVote.settled) && (
              <Card tone="paper" className="flex items-center justify-between gap-3 p-4">
                <p className="text-[13.5px] text-muted">As organiser you can settle both once enough of us have voted.</p>
                <Btn
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    update(
                      (st) => ({
                        ...st,
                        datePoll: { ...st.datePoll, settled: st.datePoll.settled ?? pollTally(st).leaderId ?? st.datePoll.options[0].id },
                        destVote: { ...st.destVote, settled: st.destVote.settled ?? [...st.destVote.options].sort((a, b) => score(st, b.id) - score(st, a.id))[0].id },
                      }),
                      "Dates and destination settled",
                    )
                  }
                >
                  Settle
                </Btn>
              </Card>
            )}
          </div>
        </div>

        <BottomCTA>
          {waiting.length > 0 ? (
            <Btn onClick={() => nudge(waiting[waiting.length - 1])} className="w-full">
              Nudge {nameOf(waiting[waiting.length - 1])} to vote
            </Btn>
          ) : (
            <Btn disabled className="w-full">
              <Icon.check size={16} /> Everyone has voted
            </Btn>
          )}
        </BottomCTA>
      </Screen>
    </>
  );
}

function score(st: ReturnType<typeof useTrip>["s"], id: string) {
  const a = st.destVote.answers[id] ?? {};
  return Object.values(a).reduce((sum, v) => sum + (v === "in" ? 2 : v === "maybe" ? 1 : 0), 0);
}
