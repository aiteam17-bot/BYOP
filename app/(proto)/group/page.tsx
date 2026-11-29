"use client";

import Link from "next/link";
import { Avatar, Btn, Card, Eyebrow, H1, Icon, Screen, Sub, TripName, useOrigin } from "@/components/proto/kit";
import { lockedIn, openRequests } from "@/lib/proto/logic";
import { useTrip } from "@/lib/proto/store";

const LEVEL = { curious: "Curious", likely: "Likely", locked_in: "Locked-in" } as const;
const RSVP = { in: "In", maybe: "Maybe", not_yet: "Not yet" } as const;

export default function Group() {
  const { s, reset, say } = useTrip();
  const origin = useOrigin();
  const open = openRequests(s);

  return (
    <Screen>
      <div className="pt-2 lg:hidden">
        <TripName className="text-[20px]">{s.trip.name}</TripName>
      </div>
      <div>
        <Eyebrow>Group</Eyebrow>
        <H1 className="mt-2">Five of us</H1>
        <Sub className="mt-1">{lockedIn(s)} Locked-in · {open.length} open requests</Sub>
      </div>

      <Card className="overflow-hidden">
        {s.members.map((m, i) => (
          <div key={m.id} className={`flex items-center justify-between gap-3 px-4 py-3 ${i > 0 ? "border-t border-line" : ""}`}>
            <span className="flex items-center gap-3">
              <Avatar id={m.id} size={34} dashed={m.rsvp === "not_yet"} />
              <span>
                <span className="block text-[15.5px] font-semibold">
                  {m.name}
                  {m.id === s.me && <span className="font-normal text-muted"> (you)</span>}
                </span>
                <span className="block text-[13px] text-muted">
                  {m.role} · {RSVP[m.rsvp]}
                  {s.commitment.levels[m.id] ? ` · ${LEVEL[s.commitment.levels[m.id]!]}` : ""}
                </span>
              </span>
            </span>
            {open.filter((r) => r.to === m.id).length > 0 && (
              <Link href="/requests" className="text-[13px] font-semibold text-patina">
                {open.filter((r) => r.to === m.id).length} ask{open.filter((r) => r.to === m.id).length > 1 ? "s" : ""}
              </Link>
            )}
          </div>
        ))}
      </Card>

      <div className="flex items-center justify-between gap-3 rounded-[14px] border border-line bg-white px-4 py-3">
        <div className="min-w-0">
          <p className="text-[12.5px] text-muted">Invite link · joins as Traveler</p>
          <p className="truncate text-[14.5px] font-semibold">{origin.replace(/^https?:\/\//, "") || "Invite link"}</p>
        </div>
        <Btn
          variant="secondary"
          size="md"
          onClick={() => navigator.clipboard?.writeText(origin).then(() => say("Link copied"), () => say("Copy didn't work in this browser"))}
          className="flex-none"
        >
          <Icon.copy /> Copy
        </Btn>
      </div>

      <Card tone="paper" className="flex flex-col gap-3 p-4 text-[14px] text-muted">
        <p>
          This is a working prototype with a sample group of five. You are <b className="font-semibold text-ink">Member A</b>. No sign-in, no personal details: everything you do is saved in this browser only, so anyone opening the link gets their own copy of the trip.
        </p>
        <p>Not connected in the prototype: real payments, live flight status and weather, map tiles and an AI service. Those screens use clearly labelled sample data or simple rules.</p>
        <div>
          <Btn variant="secondary" size="md" onClick={reset}>
            Reset the sample trip
          </Btn>
        </div>
      </Card>
    </Screen>
  );
}
