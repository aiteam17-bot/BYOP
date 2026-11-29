"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { initialState, type State } from "@/lib/proto/data";

const KEY = "patina-trip-v3";

// ---------------------------------------------------------------------------
// An external store over this browser's storage. The server (and the first
// hydration pass) sees the sample trip; the browser then switches to whatever
// was saved. Works without storage (private mode): it just isn't kept.
// ---------------------------------------------------------------------------

type Snap = { state: State; now: number };
const SERVER: Snap = { state: initialState(), now: 0 };
let snap: Snap | null = null;
const listeners = new Set<() => void>();

function load(): Snap {
  if (snap) return snap;
  let state = initialState();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as State;
      if (parsed?.version === 3) state = parsed;
    }
  } catch {
    // Keep the sample trip.
  }
  snap = { state, now: Date.now() };
  return snap;
}

function write(next: State) {
  snap = { state: next, now: Date.now() };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Not saved; still works for this visit.
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

const noop = () => () => {};

/** True once running in the browser (after hydration). */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}

/** The page's ?query string, read without effects. */
export function useSearch(): string {
  return useSyncExternalStore(noop, () => window.location.search, () => "");
}

// ---------------------------------------------------------------------------

type Ctx = {
  s: State;
  /** Time of the last change (ms). Stable during render. */
  now: number;
  ready: boolean;
  update: (fn: (s: State) => State, toast?: string) => void;
  reset: () => void;
  toast: string | null;
  say: (msg: string) => void;
};

const StoreCtx = createContext<Ctx | null>(null);

export function useTrip(): Ctx {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useTrip outside TripProvider");
  return c;
}

export function TripProvider({ children }: { children: ReactNode }) {
  const { state: s, now } = useSyncExternalStore(subscribe, load, () => SERVER);
  const ready = useHydrated();
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const say = useCallback((msg: string) => {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const update = useCallback(
    (fn: (s: State) => State, msg?: string) => {
      write(fn(load().state));
      if (msg) say(msg);
    },
    [say],
  );

  const reset = useCallback(() => {
    write(initialState());
    say("Sample trip reset");
  }, [say]);

  const value = useMemo(() => ({ s, now, ready, update, reset, toast, say }), [s, now, ready, update, reset, toast, say]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

/** Current time for event handlers. */
export function clock(): number {
  return Date.now();
}
