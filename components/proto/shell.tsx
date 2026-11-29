"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Avatar, Icon, TripName } from "@/components/proto/kit";
import { MEMBER_IDS } from "@/lib/proto/data";
import { datesLabel, destinationName, openRequests } from "@/lib/proto/logic";
import { useTrip } from "@/lib/proto/store";

export const SECTIONS: { title: string; sub: string; items: { n: string; label: string; href: string }[] }[] = [
  {
    title: "Plan",
    sub: "Pre-trip",
    items: [
      { n: "01", label: "Trip home", href: "/" },
      { n: "02", label: "Decide", href: "/decide" },
      { n: "03", label: "Anonymous budget", href: "/budget" },
      { n: "04", label: "Commitment ladder", href: "/commit" },
      { n: "05", label: "Trip options", href: "/shapes" },
      { n: "06", label: "Itinerary", href: "/plan" },
      { n: "06b", label: "Map and comments", href: "/plan/map" },
      { n: "07", label: "Stay comparison", href: "/stays" },
      { n: "08", label: "Booking order", href: "/booking" },
      { n: "09", label: "Member requests", href: "/requests" },
      { n: "10", label: "Planner concierge", href: "/planner" },
    ],
  },
  {
    title: "Travel",
    sub: "During the trip",
    items: [
      { n: "11", label: "Today", href: "/today" },
      { n: "12", label: "Shared wallet", href: "/wallet" },
      { n: "13", label: "Quick expense", href: "/expense" },
      { n: "14", label: "Checkout day", href: "/checkout" },
    ],
  },
  {
    title: "Come back",
    sub: "Post-trip",
    items: [
      { n: "15", label: "Settle up", href: "/settle" },
      { n: "16", label: "Trip story", href: "/story" },
    ],
  },
];

const TABS = [
  { label: "Trip", href: "/", match: ["/", "/decide", "/budget", "/commit", "/shapes", "/stays", "/booking", "/requests", "/planner"] },
  { label: "Plan", href: "/plan", match: ["/plan", "/plan/map", "/today", "/checkout"] },
  { label: "Wallet", href: "/wallet", match: ["/wallet"] },
  { label: "Money", href: "/settle", match: ["/settle", "/expense", "/story"] },
  { label: "Group", href: "/group", match: ["/group"] },
];

/** Pages that show the bottom tab bar on phones (the tab roots). */
export const TAB_ROOTS = ["/", "/plan", "/wallet", "/settle", "/group"];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { s, reset, toast } = useTrip();
  const showTabs = TAB_ROOTS.includes(path);
  const open = openRequests(s).length;

  return (
    <div className="patina min-h-dvh lg:flex">
      {/* Laptop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-[288px] flex-none flex-col overflow-y-auto border-r border-line bg-paper px-6 py-7 lg:flex">
        <Link href="/" className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Our trip · {datesLabel(s)}</span>
          <TripName className="text-[30px] leading-tight">{s.trip.name}</TripName>
          <span className="text-[13.5px] text-muted">
            {destinationName(s)} · 5 of us · {s.trip.nights} nights
          </span>
        </Link>
        <div className="mt-3 flex gap-1.5">
          {MEMBER_IDS.map((m) => (
            <Avatar key={m} id={m} size={30} title={s.members.find((x) => x.id === m)!.name} />
          ))}
        </div>
        <nav className="mt-7 flex flex-col gap-6" aria-label="Screens">
          {SECTIONS.map((sec) => (
            <div key={sec.title}>
              <p className="mb-2 flex items-baseline gap-2">
                <span className="text-[15px] font-semibold">{sec.title}</span>
                <span className="text-[12px] text-muted">{sec.sub}</span>
              </p>
              <ul className="flex flex-col">
                {sec.items.map((it) => {
                  const active = path === it.href;
                  return (
                    <li key={it.href}>
                      <Link
                        href={it.href}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-lg px-2 py-[7px] text-[14px] transition-colors ${active ? "bg-ink text-white" : "text-ink hover:bg-canvas"}`}
                      >
                        <span className={`w-7 text-[11px] font-semibold tabular-nums ${active ? "text-white/70" : "text-subtle"}`}>{it.n}</span>
                        <span className="flex-1">{it.label}</span>
                        {it.href === "/requests" && open > 0 && (
                          <span className={`rounded-full px-1.5 text-[11px] font-semibold ${active ? "bg-white text-ink" : "bg-mist text-deep"}`}>{open}</span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <div>
            <Link href="/group" aria-current={path === "/group" ? "page" : undefined} className={`flex items-center gap-3 rounded-lg px-2 py-[7px] text-[14px] ${path === "/group" ? "bg-ink text-white" : "hover:bg-canvas"}`}>
              <span className="w-7" />
              Group and invite
            </Link>
          </div>
        </nav>
        <div className="mt-auto flex flex-col gap-2 pt-8 text-[12px] text-muted">
          <p>Prototype with a sample group of five. You are Member A. Saved in this browser.</p>
          <button type="button" onClick={reset} className="self-start underline underline-offset-2 hover:text-ink">
            Reset sample trip
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="min-w-0 flex-1 bg-paper lg:bg-canvas">
        {children}
      </main>

      {/* Phone tab bar */}
      {showTabs && (
        <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white px-3 pb-[max(14px,env(safe-area-inset-bottom))] pt-2.5 text-center text-[12px] font-semibold lg:hidden">
          {TABS.map((t) => {
            const active = t.match.includes(path);
            return (
              <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined} className={`flex h-11 flex-col items-center justify-center gap-1.5 ${active ? "text-patina" : "text-muted"}`}>
                <span className={`h-1 w-1 rounded-full ${active ? "bg-patina" : ""}`} />
                {t.label}
              </Link>
            );
          })}
        </nav>
      )}

      {/* Toast */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
        {toast && (
          <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[14px] font-medium text-white shadow-lg">
            <Icon.check size={15} />
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
