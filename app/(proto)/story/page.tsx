"use client";

import { BottomCTA, Btn, Card, Eyebrow, Icon, Screen, Toggle, TopBar, TripName, useOrigin } from "@/components/proto/kit";
import { RouteMap } from "@/components/proto/route-map";
import { FLIGHTS_PER_PERSON } from "@/lib/proto/data";
import { datesLabel, inr, stopStatus, toMin, toPaise } from "@/lib/proto/logic";
import { useTrip } from "@/lib/proto/store";

export default function Story() {
  const { s, update, say } = useTrip();
  const origin = useOrigin();
  const places = s.stops
    .filter((x) => stopStatus(x) === "agreed" && !s.story.removed.includes(x.id) && !/breakfast|check in/i.test(x.title))
    .sort((a, b) => a.day - b.day || toMin(a.time) - toMin(b.time));
  const shared = s.expenses.reduce((sum, e) => sum + toPaise(e, s.trip.localPerInr), 0) / 100;
  const each = Math.round(shared / 5 + FLIGHTS_PER_PERSON);
  const nameOf = (m: string) => s.members.find((x) => x.id === m)?.name ?? "the group";

  async function share() {
    const data = { title: s.trip.name, text: `${s.trip.name}: ${s.trip.nights + 1} days, ${places.length} places.`, url: origin || undefined };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(`${data.text} ${data.url ?? ""}`.trim());
        say("Story link copied");
      }
    } catch {
      // Share sheet dismissed.
    }
  }

  return (
    <Screen wide>
      <TopBar title={s.trip.name} />
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr] lg:items-start">
        <Card className="overflow-hidden">
          <div className="p-5">
            <Eyebrow>Our trip story · {datesLabel(s)}</Eyebrow>
            <TripName className="mt-1 block text-[44px] leading-[1.05] lg:text-[56px]">{s.trip.name}</TripName>
          </div>
          <RouteMap stops={places} label="whole trip" height={190} className="rounded-none border-x-0" />
          <div className="grid grid-cols-[2fr_1fr] gap-1.5 p-1.5">
            <span className="hatch relative block h-[140px] rounded-[10px] lg:h-[200px]"><span className="absolute bottom-2 left-2.5 font-mono text-[10.5px] text-muted">photo highlight · group</span></span>
            <span className="grid gap-1.5">
              <span className="hatch relative block rounded-[10px]"><span className="absolute bottom-2 left-2.5 font-mono text-[10.5px] text-muted">photo</span></span>
              <span className="hatch relative block rounded-[10px]"><span className="absolute bottom-2 left-2.5 font-mono text-[10.5px] text-muted">photo</span></span>
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 px-5 pb-5 pt-3">
            <span><b className="block text-[26px] font-medium">{s.trip.nights + 1}</b><span className="text-[12.5px] text-muted">days</span></span>
            <span><b className="block text-[26px] font-medium">{places.length}</b><span className="text-[12.5px] text-muted">places</span></span>
            <span><b className="block text-[26px] font-medium tabular-nums">{inr(each)}</b><span className="text-[12.5px] text-muted">each, all in</span></span>
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-[15.5px] font-semibold">Add places automatically</p>
              <p className="text-[13px] text-muted">Opt-in, per member. Off by default.</p>
            </div>
            <Toggle on={s.story.autoPlaces} onChange={(v) => update((st) => ({ ...st, story: { ...st.story, autoPlaces: v } }), v ? "Your visits will be added (prototype: from the agreed itinerary)" : "Automatic places off")} label="Add places automatically" />
          </Card>
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3">
              <Eyebrow>Places we went</Eyebrow>
              <span className="text-[12.5px] text-muted">Any member can delete an entry</span>
            </div>
            {places.length === 0 && <p className="border-t border-line px-4 py-4 text-[14px] text-muted">No places yet.</p>}
            {places.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2 border-t border-line px-4 py-3">
                <span>
                  <span className="block text-[15px] font-semibold">{p.title}</span>
                  <span className="block text-[12.5px] text-muted">Day {p.day} · added by {p.proposedBy && p.proposedBy !== "planner" ? nameOf(p.proposedBy) : "the itinerary"}</span>
                </span>
                <button type="button" aria-label={`Remove ${p.title}`} onClick={() => update((st) => ({ ...st, story: { ...st.story, removed: [...st.story.removed, p.id] } }), `${p.title} removed from the story`)} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-canvas">
                  <Icon.trash />
                </button>
              </div>
            ))}
            {s.story.removed.length > 0 && (
              <button type="button" onClick={() => update((st) => ({ ...st, story: { ...st.story, removed: [] } }))} className="w-full border-t border-line px-4 py-3 text-left text-[13px] text-muted underline-offset-2 hover:underline">
                Restore {s.story.removed.length} removed
              </button>
            )}
          </Card>
        </div>
      </div>

      <BottomCTA>
        <Btn className="w-full" onClick={share}>
          <Icon.share /> Share our story
        </Btn>
      </BottomCTA>
    </Screen>
  );
}
