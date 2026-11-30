# Build status

Real application, not a demo. Production starts empty: no seeded trips, members,
mock APIs, simulated AI or invented prices. Test fixtures exist only inside
`tests/` (in-memory Postgres).

- Live URL: https://byop-iota.vercel.app (Vercel Hobby, deploys `main`)
- Database/Auth: Supabase project `bbqsuwsloegyjutbefjd` (Free plan)
- Stack: Next.js 16 App Router + TypeScript, Supabase Postgres/Auth with RLS,
  Tailwind CSS 4, Vitest + PGlite for database tests
- Plan: [REAL_BUILD_PLAN.md](REAL_BUILD_PLAN.md) (screen map, provider
  dependencies, migration plan, seven-stage checklist)

## Latest: Patina prototype of all 17 mockup screens (2026-11-29)

Your request: build the whole app exactly like `Group Travel Mockups
(offline).html`, for phone and laptop, no sign-in, no paid or hard
features, every screen working in one swift flow. Branch
`feat/patina-prototype`.

### What it is
- A self-running prototype at the site root (`/`), with a sample group of
  five (Member A = you, plus Ben, Chitra, Dev, Esha) planning Bali vs Goa.
  No sign-in and no personal details. State is saved in this browser
  (`localStorage`, works without it), with "Reset sample trip".
- Design matches the mockup's Patina direction: Instrument Sans and
  Instrument Serif (italic trip names), ink `#15191a`, paper `#f5f4ef`,
  canvas `#eae9e2`, Patina `#1b7a6e`, deep `#0f4f47`, Mist `#d7ebe6`,
  members by shape and letter (circle, squircle, arch, leaf, diamond),
  ticket perforation, the Planner's route mark, dashed Proposed / Mist
  Agreed / dark "Needs a decision", money pills in words, not colour.
- Phone: the mockup's bottom tabs (Trip, Plan, Wallet, Money, Group) and a
  pinned main button. Laptop: sidebar listing every screen by stage,
  two-column layouts (itinerary + map, settle up + balances, map + comments).

### Screens (all working)
01 Trip home (next step computed from state) · 02 Decide (RSVP, date poll,
destination segments, nudge, organiser settle) · 03 Anonymous budget
(two-handle slider; comfort zone = overlap, rounded inward to ₹1,000, only
from 3 answers) · 04 Commitment ladder (social commitment; threshold) ·
05 Trip options (priced from flights + stay + food + activities; fits vs
comfort zone; propose) · 06 Itinerary (days, vote for/against, status
agreed only when all 5 are for, propose a stop) · 06b Map and comments
(schematic route of real coordinates, comments, 2 h vs 3 h decision by
majority of 3) · 07 Stays (Planner's pick: free cancellation, then
distance) · 08 Booking order (each step unlocks the next; gate on
Locked-in) · 09 Requests (nudge at most once per 2 days, ask someone,
mark done) · 10 Planner (rule-based, no AI: move a stop / slower day /
cheaper meal / free afternoon → proposal with before/after → Accept or
Not now; accepted once; stale proposals refused) · 11 Today (done/now,
sample flight and weather alerts, propose an indoor swap) · 12 Wallet
(filters, stay checklist, add ticket, sample boarding passes) · 13 Quick
expense (INR or IDR at a stated sample rate, exact equal split, remembers
payer and split) · 14 Checkout day (leave-by = flight − 3 h 10 min; group
activity ends before the earliest leave-by) · 15 Settle up (balances from
expenses, fewest transfers, mark paid, reminders, real CSV download, PDF
via print) · 16 Trip story (whole-trip route, stats, opt-in toggle,
delete places, share) · Group (members, invite link, reset).

### Cut or simulated (free and honest)
- Map (updated 2026-11-30, your request): real free map again, Leaflet +
  OpenStreetMap tiles (no key, "© OpenStreetMap contributors" visible),
  mockup-styled numbered stops, dashed straight connectors labelled
  "straight line, not a route"; tap a stop to select it. Falls back to the
  schematic drawing if no tile loads within 8 s. No routing provider:
  distances say "straight line", never walking/driving time. Checked in
  Chrome on itinerary, map and comments, and trip story.
- No AI service: the Planner is rules, labelled "Rules, no AI".
- No payments: "Pay via UPI" explains and records the transfer as paid.
- Flight status, weather, prices, photos and passes are labelled samples.
- Presence ("Editing now", "Ben is editing stop 2") is sample decoration.

### Verified (exact commands, real results)
- `npm run lint`: clean
- `npx vitest run`: 25 files, 307 tests passed (new
  `tests/proto-logic.test.ts`, 16: exact splits, currency conversion,
  balances sum to zero, fewest transfers settle everyone, payments reduce
  transfers, comfort zone rounding/suppression/no-overlap, shape prices,
  stay pick, booking unlock, stop status, majority decision, free slot,
  planner proposals, leave-by and activity, next step order)
- `npm run build`: succeeded (all 18 prototype routes static)
- `npm run scan:secrets`: PASS
- Rendered every screen at 390 × 844 and at 1440 wide (headless Chrome)
  and fixed what was off (vote row, map overlays, map height on laptop,
  expense amount, stays subtitle, Planner label).
- Clicked through in the in-app browser: budget save → comfort zone and
  home next step; Planner "Move Tirta Empul to Day 4…" → proposal →
  Accept → stop moved to Day 4 13:00, Accept gone; expense Rp 570,000 →
  ₹3,000, ₹750 each → settle total ₹77,100, your debt −₹2,250 → Pay via
  UPI → 4 → 3 transfers; 2 h decision resolved by your vote (3 of 5) →
  2 h, Agreed; Move me to Locked-in → 3 of 4.
- Found and fixed a real bug: the Planner page crashed because the
  auto-scroll effect returned `scrollIntoView()`'s Promise to React.

### Known limits
- Each browser has its own copy of the trip; nothing is shared between
  people (by design for presenting without sign-in).
- The earlier Supabase-backed app still exists at `/trips` (not linked
  from the prototype). Stage 4 (commitment/booking backend) remains on
  `feat/commit-booking` with migration 015 unapplied.

## Earlier: no sign-in step (presentation prototype) (2026-11-28)

**Live** at https://byop-iota.vercel.app (`main` at `6e25d51`). Your
decision: remove sign-in for presenting ("prototype … don't worry about
security").

- `/login` no longer asks anyone to sign in. On first visit the browser
  gets its own Supabase **anonymous session** and continues to where it was
  heading (`?next=`, validated same-site path). Row-level security and
  every membership check are unchanged.
- Supabase setting changed: Authentication → Sign In / Providers →
  "Allow anonymous sign-ins" is now **on** (confirmed via the public
  `/auth/v1/settings`: `anonymous_users: true`). Supabase recommends a
  CAPTCHA for anonymous sign-ins; none is configured (prototype).
- Account page: set the name the group sees (updates your profile and your
  name on every trip). Anonymous users have no sign-out, since it would
  lose their trips. Existing GitHub sessions keep working.
- The Google-provider picker added earlier the same day was removed with it.
- Live check (built-in browser, no prior session): `/trips` opened
  straight to "Your trips"; saved name "Presenter"; created trip
  "No-login check" (Goa) and its trip home loaded.
- Checks: `npm run lint` clean; `npx tsc --noEmit` ok; `npx vitest run`
  24 files, 291 passed; `npm run build` succeeded; `npm run scan:secrets`
  PASS.

Known limits: trips belong to one browser (clearing site data or a new
device starts empty; no way to move them yet); anyone can create sessions
(rate-limited by Supabase only). Stage 4 (commitment ladder and booking
order) is still on `feat/commit-booking`, not deployed, waiting for
migration 015.

## Earlier: Tight/Balanced/Splurge, limited AI ideas, concierge proposals (2026-11-25)

**Live.** Migrations 013 and 014 applied to `bbqsuwsloegyjutbefjd`;
`feat/plans-ai` fast-forwarded to `main` at `7e5fd71`; Vercel production
deploy live. No AI key is configured, so AI ideas show as unavailable.

### Bug found live and fixed: Plans page could not load
- Symptom: after deploying 013, `/trips/[id]/plans` showed "We couldn't
  load this trip".
- Cause: `trips` uses column-level SELECT grants (007/008). 013 added
  `plan_version`, `ai_ideas_opt_in_at`, `ai_ideas_opt_in_by` without
  granting them, so members' reads were denied. The 013 tests read
  `plan_version` as the superuser, so they missed it.
- Fix: `supabase/014_plans_column_grants.sql` grants SELECT on those three
  columns only (no write access).
- Regression test reads them as a member; without 014 it fails with
  `permission denied for table trips`.

### Applied and verified live (2026-11-25)
- 013: editor content matched the committed file (SHA-1); "Success. No
  rows returned". Post-checks: versions 1-13; 0 tables without RLS; no anon
  grants on the 4 new tables; authenticated has SELECT only on them; 0
  SECURITY DEFINER functions with an unpinned search_path or anon execute;
  `private.check_concierge_op` not executable by authenticated;
  `plan_version` not updatable by authenticated; bump trigger present.
- 014: "Success. No rows returned".
- Plans page: empty state "No shapes saved yet"; "AI ideas are
  unavailable" (no key) with links to manual editing, no generated text;
  concierge "No open proposals".
- Build the three shapes: "Tight, Balanced and Splurge saved…". With one
  quote all three use it: stay ₹4,071.86 (largest share of the 7-way
  split), Meals ₹3,000, stops ₹250 → "Known total: at least ₹7,321.86";
  "Target: no bounds yet"; Missing (3): no confirmed bounds, villa taxes
  unknown, no flights category.
- Concierge: proposed moving "Chapora Fort (live check)" day 3 16:00 →
  17:30; before/after shown; Accept submitted twice in a row → applied
  once (stop at 17:30, one "Accepted" entry, no duplicate).
- Stale: two proposals against the same plan (→16:00, →18:00); accepting
  →18:00 applied it; accepting →16:00 then did nothing and it is listed
  "Went stale (plan changed)"; the stop stayed at 18:00.
- These checks added rows to the test trip "Decide live check (renamed)"
  (one set of shapes, three proposals, the stop moved).

### Built
- **Migration 013** (`supabase/013_plans_ai_concierge.sql`, additive):
  - `trips.plan_version`, bumped by a trigger on every itinerary change;
    members cannot write it.
  - `plan_shapes`: saved Tight/Balanced/Splurge. They store choices (which
    stay quote) and an input snapshot read inside the database function
    (dates, confirmed bounds, quote and category versions). No amounts are
    stored, so none can be invented; numbers are recomputed in code.
  - Limited AI: per-trip opt-in (organiser/co-planner), `ai_requests`
    rate-limit ledger (5/hour per person per trip, 20/day per person, 30/day
    per trip, one at a time; request size cap 2 KB; no prompt or response
    text stored), `ai_suggestions` (always "unverified" until a member
    confirms place link, opening hours, time needed and price).
  - `concierge_proposals`: bounded patch (1-10 ops: add_stop, move_stop,
    remove_stop; strict field and type checks). `accept_proposal` locks the
    proposal and trip, returns `stale` if the plan version moved, re-checks
    the accepter's permission per op, applies everything in one transaction,
    and returns `already_applied` on repeat. "Not now" sets it aside.
- **Plans page** `/trips/[id]/plans` (linked from the Shape tab):
  - Tight / Balanced / Splurge from real inputs (`lib/plan-shapes.ts`):
    cheapest / lower-middle / dearest comparable quote; targets = confirmed
    min / midpoint / max; categories + member-entered stop costs; exact
    integer maths; "Unknown" and "at least" where amounts are missing; a
    "Missing" list; "Out of date: …" when inputs changed.
  - Ideas (limited AI): with no key, says "AI ideas are unavailable" and
    points to manual editing; nothing is simulated. Shows exactly what is
    sent and what never is.
  - Concierge: propose move/remove/add-confirmed-idea; before/after per
    day; Accept / Not now; stale warning. In limited mode no model writes
    proposals (the plan itself is never sent to the unpaid service).
- **Gemini adapter** (`lib/ai/gemini.ts`, server-only): needs
  `AI_IDEAS_ENABLED=true`, `GEMINI_API_KEY`, `GEMINI_MODEL` (no default).
  Fixed prompt, request JSON as data, JSON response schema, 1024 output
  tokens, 20 s timeout, 64 KB response cap. Errors mapped to plain messages
  (quota, model unavailable, rejected key, timeout, blocked, malformed,
  too large); provider text is never shown.
- **Allowlist** (`lib/ai/generic-request.ts`): destination (letters, up to
  4 words/40 chars, refused if it contains a member's name), month only,
  group size band, pace, up to 3 interests from the fixed list. Re-checked
  at the adapter boundary. Never sent: budgets or anything derived,
  exact dates or itinerary, names, emails, comments, food/health notes,
  bookings, files, expenses, free-text preferences.
- **Output** (`lib/ai/ideas.ts`): fixed fields only, 8 max, control
  characters stripped, categories from a fixed list, links https-only with
  no credentials/ports/IPs/local hosts and shown as "unverified", never
  fetched. Ranked locally by the requester's own interests; ideas the trip
  already has are dropped.

### Verified (exact commands, real results)
- `npm run lint`: clean
- `npx tsc --noEmit`: no errors
- `npx vitest run`: 24 files, 291 tests passed (290 + the 014 regression). New:
  `tests/plans-ai-concierge-rls.test.ts` (13: permissions, outsiders,
  rate limits, request cap, one-shot finish, idea confirmation, malformed
  and unbounded patches, idempotent Accept, stale proposals, rollback when
  the accepter lacks permission), `tests/ai-limited.test.ts` (16: allowlist,
  missing key makes no request, exact request body, quota/404/403/500,
  malformed/truncated/blocked/oversize output, timeout, URL safety),
  `tests/plan-shapes.test.ts` (12), `tests/concierge.test.ts` (6).
- `npm run build`: succeeded (`/trips/[id]/plans` partial prerender)
- `npm run scan:secrets`: PASS

### Not done / known limits
- The stale-proposal error text was not captured live (the browser
  automation timed out); the outcome (not applied, marked stale) was.
  After a refused Accept the proposal moves to "Recently decided", so its
  error line disappears with it.
- The double Accept caused a full page navigation (a native form post
  after React re-rendered the form); the result was still applied once.
- No real Gemini request has been made (no key configured). The adapter
  is tested only against recorded fake responses.
- The concierge does not take free-text commands: sending the plan or chat
  to the unpaid service is not allowed, and personal-context AI needs a
  separately reviewed provider/data-processing decision.
- Plan shapes and proposals are not in the Realtime publication; others
  see them on their next load or action.

## Earlier: saved places, plan variants, stay quotes, budget categories, live layer (2026-11-25)

**Live.** Migrations 010, 011 and 012 applied to `bbqsuwsloegyjutbefjd`;
`feat/places-quotes-live` fast-forwarded to `main` at `8234367`; Vercel
production deploy completed.

### Built
- **010** (PRD 04-06, 08): `saved_lists`, `saved_places`, `plan_variants`,
  `budget_categories`, `stay_quotes`, `stay_quote_votes`. Every row belongs to
  a trip, has creator/updater metadata and a `version`. Cross-row links use
  composite `(id, trip_id)` foreign keys, so they cannot point into another
  trip. Itinerary stops gain variant, saved place, member-entered travel
  minutes, `updated_by`, `version`. All writes go through checked functions
  with optimistic version checks; places and stays start empty.
- **Stay quotes**: price stored exactly as quoted with an explicit basis
  (per room per night, or total for the stay); `quoted_total_minor` is a
  generated column, so a total is never multiplied again. Integer minor
  units; blank taxes/fees are stored as NULL and shown as "Unknown" (the
  total reads "at least …"). Another currency is compared only with a
  recorded rate, rate date and source. Per-person shares reconcile exactly
  (`splitExactly`). Transport is a separate per-person estimate, labelled as
  one. Votes are opinions only: nothing books or refreshes a price.
- **011** (Supabase only): shared tables in the `supabase_realtime`
  publication (never private preferences); private `trip:<id>` channel
  restricted to members by RLS on `realtime.messages`. Realtime only says
  "something changed"; the page refetches from the database, including after
  reconnect, a slow first connection, and when the tab becomes visible again.
  Presence carries name and which stop is open, never preference values.
- **Map**: Leaflet loaded client-side only, OSM attribution visible, list
  fallback always shown. Straight connectors are labelled schematic; travel
  time is "unknown" or "a member's estimate". No geocoding/autocomplete.
- **012 fix** (see below).

### Bug found live and fixed: stale saves hung forever
- Symptom: on the itinerary, a save sometimes stayed on "Saving…" forever.
- Evidence: the browser sent the action POST but never got a response;
  `pg_stat_activity` showed the same `update_stop` RPC re-running every few
  milliseconds from PostgREST, in an aborted transaction, holding row locks.
- Cause: 010 raised "Someone else changed this first" with SQLSTATE `40001`
  (serialization_failure). PostgREST retries 40001 automatically; a stale
  version never becomes fresh, so it retried indefinitely. (My first guess,
  `router.refresh()` from the live layer, was wrong.)
- Fix: `supabase/012_stale_errcode.sql` redefines `private.stale()` to raise
  the app code `VS409`; actions use `STALE_CODE` from `lib/db-errors.ts`.
- Regression test (`tests/places-quotes-rls.test.ts`): a stale edit fails with
  `VS409`, and no function in `public`/`private` raises a code PostgREST
  retries (40001, 40P01). Without 012 it fails: `expected '40001' to be 'VS409'`.
- After applying 012: no PostgREST transactions left open (the looping
  requests ended on their next retry).

### Applied and verified live (2026-11-25)
- 010 + 011 + 012: each "Success. No rows returned". Post-checks:
  `schema_versions` 1-12; 0 tables without RLS; 0 anon table reads; 0
  SECURITY DEFINER functions with an unpinned search_path or anon execute;
  `health_check` still anon-callable; old `delete_stop` not executable by
  `authenticated`; direct insert into `stay_quotes` refused; the 9 shared
  tables in the Realtime publication; both channel policies present;
  `private.stale()` raises VS409 and is not executable by `authenticated`.
- Two tabs, one account: an edit in tab A appeared in tab B within 5 s
  without reloading (version 1 → 2).
- Stale edit (submitted with version 1 while the stop was on 2): POST 200 in
  4.5 s with "Someone else changed this first. Reload to see the latest
  version, then try again."; nothing overwritten.
- Places: empty state shown; list created; place with coordinates saved;
  map rendered with "© OpenStreetMap contributors"; "Add to the itinerary"
  → "Added to the itinerary as a proposal."
- Quote: ₹4,500.50 per room per night × 2 rooms × 3 nights = ₹27,003; taxes
  "Unknown", fees ₹1,500; "Total: at least ₹28,503 (taxes unknown)"; 7
  sharing: ₹4,071.85, and "5 of 7 pay ₹4,071.86" so shares sum to ₹28,503.
- Budget category: "Meals (live check) (Food) ₹3,000", planned total
  ₹3,000 per person.
- Note: these checks added real rows (a list, a place, a stop, a quote, a
  category) to the test trip "Decide live check (renamed)".

### Verified (exact commands, real results)
- `npm run lint`: exit 0
- `npx tsc --noEmit`: no errors
- `npx vitest run`: 20 files, 246 tests passed
- `npm run build`: succeeded
- `npm run scan:secrets`: PASS (0 secret-looking values)

### Not done / known limits
- Presence ("Asha is editing this") is not verified live: it needs a second
  real account (presence hides your own entry).
- Reconnect/refetch is unit-tested (`tests/live.test.ts`), not tested with a
  real network drop.
- 011 is not run in PGlite (Supabase Realtime objects); its policies were
  checked on production only.
- Supabase showed an "investigating a technical issue" banner during these
  checks; saves took 3.5-7.5 s.
- Still outstanding from earlier stages: login provider choice (Google vs
  email + SMTP), Email provider still enabled in Supabase, no test Supabase
  project / `.env.test.local` for `npm run test:api`.

## Earlier: Shape stage, PRD 05 itinerary + 06 map/comments (2026-11-25)

**Live.** Migrations 008 and 009 applied to `bbqsuwsloegyjutbefjd`;
`feat/shape-itinerary` merged to `main` at `0532800`; Vercel production
deploy Ready.

### Applied and verified live (2026-11-25)
- Read-only pre-check: versions 1–7; preferences 0 rows (none violate the new
  budget rules); trips 2, both supported currencies; itinerary stops 0;
  Realtime publication has no tables.
- 008 then 009 in SQL Editor: each "Success. No rows returned" (after the
  expected "destructive operation" warning for revokes and default drops).
- Read-only post-check: versions 1–9; tables without RLS 0; anon SELECT on
  any table 0; SECURITY DEFINER functions without pinned search_path 0;
  direct INSERT on itinerary_items for authenticated: false;
  trip_response_status executable: false; trips.timezone/currency have no
  default; existing trips got Asia/Kolkata; Realtime tables 0; trips 2.
- `/api/health` → `200 {"status":"ok","database":"ok"}`.
- Trip home: Budget row "0 of 3 private answers".
- Budget: max below min refused ("Maximum must be at least the minimum");
  a valid range saved ("Saved. Only you can see your numbers."), request
  status 200 (PerformanceResourceTiming); after reload my own range was
  prefilled and the group view showed only "1 of 3 answers needed".
- Itinerary (trip dated 5–8 Feb 2027, Asia/Kolkata): day tabs "Day 1 · Fri 5
  Feb" … "Day 4 · Mon 8 Feb"; added Fort Aguada 10:00 for 90 min (₹250,
  pinned) and Lunch 11:00 for 60 min → "Lunch at Candolim starts at 11:00,
  before Fort Aguada ends at 11:30."; voted For and commented; after reload
  Fort Aguada "Agreed by everyone" with the vote and comment, Lunch
  "Proposed" and "Not voted"; day map 1 pin on loaded OSM tiles, Lunch under
  "Not on the map yet". Database `starts_at`: Fort Aguada 2027-02-06 04:30
  UTC, Lunch 05:30 UTC (= 10:00 / 11:00 IST).
- A Chrome-extension network capture reported 503 for those POSTs; the
  browser's own timing data showed 200 and the writes persisted, so the 503
  was a capture artefact, not a server error. Vercel runtime logs: 0 errors.

### Still not verified live
- Anything needing a second person: joining, co-planner edits, the budget
  band at 3 answers, a member blocked from editing someone else's stop.
  Covered by database tests only.
- Production test data now includes a budget range on "Foundation check"
  and two stops on "Decide live check (renamed)" (owner aiteam17-bot).

### Built
- **009_itinerary.sql** (additive; no rows, tables or columns dropped):
  - Stops: day number + local start time in the trip time zone (date-only
    days); `starts_at timestamptz` derived by trigger from trip start date +
    day + time + timezone and recomputed when those change; duration,
    indicative cost per person (minor units), notes, author, timestamps.
  - `stop_votes` (for/against, one per person) and `stop_comments`.
  - Direct writes to itinerary_items revoked. Functions: `add_stop`,
    `update_stop`, `delete_stop`, `vote_stop`, `add_comment`,
    `delete_comment`. Each checks membership and role, validates and runs in
    one transaction. Add stop / add comment are retry-safe (client key).
    Changing a stop's day, time, length, place or cost restarts its votes.
  - Permissions: anyone on the trip adds stops, votes and comments; only
    the author or the organiser/co-planners edit, move or delete a stop or
    delete a comment.
- **Itinerary screen** `/trips/[id]/itinerary?day=N` in PRD order: day tabs
  (dated when the trip has dates), stops by time with status (proposed /
  agreed by everyone / needs a decision) and who voted, For / Against /
  Withdraw, comments, edit-or-move and delete (inline confirm), add-a-stop
  form, timing-clash warnings in words (overlaps, past midnight), and the
  day's map (stays + that day's stops).
- **Honest limits shown on screen:** distances are "straight line, not a
  route or travel time"; costs say "entered by a member".
- Shape tab summary (stops / agreed / waiting for your vote); Next step asks
  you to vote on unvoted stops once Decide is done.

### Verified (exact commands, real results)
```
$ npx tsc --noEmit        -> exit 0
$ npm run lint            -> exit 0
$ npm test                -> Test Files 15 passed (15), Tests 204 passed (204)
                             (new: tests/itinerary-rls.test.ts, tests/itinerary.test.ts)
$ npm run build           -> Compiled successfully; /trips/[id]/itinerary built (partial prerender)
$ npm run scan:secrets    -> 102 tracked files, 15 commits: no findings; PASS
```
Database tests (real SQL in PGlite) cover: instants from date + time +
time zone (6 Feb 10:00 IST = 04:30 UTC) and recomputation after date or
time-zone changes; validation (days beyond the trip, missing time,
duration, blank names, `javascript:` links, half locations, negative cost);
retry-safe adds; direct writes refused; outsiders see and add nothing;
non-authors cannot edit or delete; planners can; moving restarts votes;
one vote per person, replace and withdraw; comments idempotent, outsider
blocked, author/planner delete; leaving the trip removes your votes and
comments.

### Not done / known limits
- **Live "who is editing" marker (PRD 06) is not built.** It needs Supabase
  Realtime presence on private channels with RLS on `realtime.messages`;
  left for a later checkpoint rather than shipped untested.
- No travel times: needs a routing provider (free OSRM demo is not for
  production; others are paid). Stop for a provider decision.
- No arrival/departure-day checks: there are no flight/arrival records yet.

### Setup still needed (your dashboard)
1. Done: 008 and 009 applied, deployed.
2. Authenticated API tests (`npm run test:api`) still need a separate test
   project and a sign-in route that keeps "Confirm email" on.
3. Email provider is still Enabled in production.

### Next checkpoint
Check PRD 01–06 with a second real account (join, budget band at 3 answers,
permissions), then PRD 07 commitment ladder.

## Earlier: fix for "Date.now() while prerendering" (2026-11-24)

Branch `feat/budget-privacy` (not merged, not deployed; migration 008 is not
applied to production yet).

**Failing checkpoint.** The known issue recorded under the audit: Next.js dev
server log `.next/dev/logs/next-development.log` lines 13–19:
`Route "/trips" | "/account" | "/trips/[id]/stays": Next.js encountered the
unstable value Date.now() while prerendering`. Vercel production runtime logs
had no matching entries (dev-time validation).

**Smallest cause.** `lib/supabase/server.ts` `createClient()` awaited only
`cookies()`. With `partialPrefetching` on, Next pre-renders at request time
with cookies available, so supabase-js's own `Date.now()` (session-expiry
check in `auth.getUser()`) ran inside that pre-render on every route using
the server client.

**Fix (one file).** `createClient()` now awaits `connection()` after
`cookies()`, so Supabase work runs only for the real request. No data, RLS,
auth or schema change; no existing user record touched.

**Regression test.** `tests/supabase-server.test.ts` asserts the call order
cookies → connection → createServerClient. Without the fix it failed
(`- "connection"` missing); with it, it passes.

**Results (exact):**
```
$ npx vitest run tests/supabase-server.test.ts -> Tests 1 passed (1)
$ npx tsc --noEmit                              -> exit 0
$ npm run lint                                  -> exit 0
$ npm test                                      -> Test Files 13 passed (13), Tests 181 passed (181)
$ npm run build                                 -> Compiled successfully, exit 0
```
Rerun of the original failure on the running dev server (localhost:3000,
signed in with GitHub): `/trips/<id>/stays`, `/trips` and `/account` rendered
with real data; new log lines contain 0 `Date.now()` errors.

Other evidence in the same log, not a code fault: lines 30–33
`AuthApiError: Invalid Refresh Token: Refresh Token Not Found` when opening
`/account` on localhost. That session had been revoked by signing out on the
live site (Supabase `signOut()` defaults to signing out every device); the app
correctly treated it as signed out.

**Still needs your dashboard action (unchanged by this fix):**
- `npm run test:api` fails before running: `.env.test.local` does not exist
  and Supabase shows only 1 project. It needs a separate test project, and a
  sign-in route that does not require switching "Confirm email" off.
- Supabase Email provider is still Enabled in production.
- Migration 008 is not applied to production (waiting on the above).

## Earlier: Supabase foundation (migration 007)

Date: 2026-11-24. Branch `feat/supabase-foundation`, merged to `main` at
`8a6668c`. Applied to Supabase project `bbqsuwsloegyjutbefjd` and deployed.

### What changed
- **007_foundation.sql** (additive: no rows, tables or columns deleted;
  policies and grants replaced):
  - `schema_versions` records migrations 1 to 7 in the database.
  - Default deny: future objects get no automatic grants; every table and
    function is granted explicitly; signed-out visitors can run only
    `health_check()`.
  - Helpers moved to a `private` schema (not reachable via the API) that
    answer only for the signed-in user. The old helpers that accepted any
    user id (`is_trip_member`, `is_trip_owner`, `member_role`,
    `expense_trip_id`, `can_plan`) and the old `invite_preview` / `join_trip`
    lost EXECUTE; they remain, unused.
  - Explicit permission matrix (`private.role_allows`) for owner,
    co-planner and member; every policy re-created on it with USING and
    WITH CHECK.
  - Triggers stop rows moving between trips/people and stop the organiser's
    membership being removed while the trip exists. No direct membership
    inserts: joining is by invite only; roles change only via
    `set_member_role`.
  - `profiles`, created on sign-up from GitHub details; backfilled for
    existing accounts.
  - Invites: `trip_invites` stores only a SHA-256 hash; links expire (1/7/30
    days) and can be revoked; `preview_invite` shows only the trip name and
    destination; `redeem_invite` is authenticated, transactional, idempotent
    and rate limited (10 wrong tokens per 15 minutes). The old plaintext
    `trips.invite_token` column is kept but no longer readable or writable;
    existing tokens were copied as hashed invites valid for 7 days.
- **App**: GitHub-only sign-in (no Supabase default SMTP); proxy verifies the
  session with `getClaims()`; join flow on `preview_invite` /
  `redeem_invite`; Decide has create-once / list / revoke for invite links;
  Account shows the profile name; `/api/health` checks the database.

### Verified (exact commands and real results)
```
$ npx tsc --noEmit        -> exit 0
$ npm run lint            -> exit 0
$ npm test                -> Test Files 11 passed (11), Tests 157 passed (157)
                             (25 new in tests/foundation-rls.test.ts)
$ npm run build           -> Compiled successfully, 15/15 pages
$ npm run scan:secrets    -> no findings in tracked files, untracked files or
                             11 commits; .env.local reported by names only; PASS
```
Supabase SQL Editor: 007 ran with "Success. No rows returned" (after the
expected "destructive operation" warning for the policy drops and revokes).
Read-only check afterwards: versions `1,2,3,4,5,6,7`; tables without RLS 0;
anon table grants 0; SECURITY DEFINER functions without a pinned
search_path 0; definer functions executable by anon 0; old
`is_trip_member` executable by authenticated: false; profiles 10 = users 10;
trip_invites 1 (the existing trip's link, hashed); trips 1 (kept).

Live on https://byop-iota.vercel.app (signed in with GitHub):
- `/api/health` → `200 {"status":"ok","database":"ok"}`.
- Created trip "Foundation check" → organiser membership present ("1 not
  yet"); after a hard reload it is still there and listed in `/trips`.
- Decide: "Create invite link" showed the link once (64-hex token) and the
  list "expires 1 Dec 2026 · 0 joined". Opening it as the organiser showed
  only the trip name and "You're already on this trip"; "Open the trip" kept
  "0 joined" and 1 member (idempotent). After "Revoke", the list showed "No
  active links" and the link showed "This invite link isn't valid".
- Account: "Signed in as aiteam17-bot" (backfilled profile).
- Sign out → opening `/trips/<id>/decide` redirected to `/login` (GitHub only);
  signing in again returned to that exact page.

### Not verified / still to do
- **Supabase Email provider is still Enabled** (checked 2026-11-24 after
  setup). The app no longer offers email sign-in, but the provider still
  accepts email sign-ups through the API. Switch it off: Authentication →
  Sign In / Providers → Email → disable → Save.
- A brand-new account seeing no trips is proven in the database tests, not
  live: it needs a second GitHub account.
- Between applying 007 and the new deploy (about 1 minute), trip pages on
  the old deploy could not read `invite_token` and showed the error screen.
- `npm run test:live` was not run (needs the Email provider on and "Confirm
  email" off while it runs).
- Production now holds two test trips by aiteam17-bot: "Decide live check
  (renamed)" and "Foundation check".

## Earlier: real-build audit and demo-fallback removal

Date: 2026-11-24. Branch: `chore/real-build-audit`. Backup taken first:
`backup/pre-real-build-audit-2026-11-24` (pushed, = `main` at `d9d8e17`).
No database change; no remote record or browser data deleted.

### Changed
- Failed reads now show an error screen with "Try again" instead of fake
  emptiness: `/trips` (was "no trips"), stays (was 1 person sharing / empty
  list / 404), preferences (was a blank form that could overwrite saved
  answers), join (was "invalid link"). Shared `components/load-error.tsx`;
  `error.tsx` added for `/trips` and `/join/[token]`.
- Stays never invent numbers: rows missing price, rooms or beds are listed
  under "Missing details" and not ranked (was ₹0 / 1 room / 1 bed); a missing
  price-check date reads "not recorded" and counts as stale (was "today").
- Sample-price and sample-location placeholders replaced with format hints.
- `/trips` empty state: "No trips yet" with what to do next.
- `/account`: "Old demo data in this browser". Reads only the legacy
  prototype keys `group-travel-demo` and `__demo_probe__`, warns, and
  deletes them only after a second confirming click.
- `.env.example` now holds variable names only.
- `npm run scan:secrets` (`scripts/scan-secrets.mjs`): redacted secret scan of
  tracked files, untracked files, full git history and ignored env files.

### Verified (exact commands, real results, 2026-11-24)
```
$ npx tsc --noEmit        -> exit 0
$ npm run lint            -> exit 0
$ npm test                -> Test Files 10 passed (10), Tests 132 passed (132)
$ npm run build           -> Compiled successfully, 15/15 pages generated
$ npm run scan:secrets    -> tracked files (82): no findings
                             untracked, not ignored (8): no findings
                             git history (9 commits, all branches): no findings
                             git-ignored env files (1): .env.local, variables
                               NEXT_PUBLIC_SUPABASE_URL,
                               NEXT_PUBLIC_SUPABASE_ANON_KEY;
                               supabase-publishable-key sb_p…(46 chars)
                             Result: PASS
$ node scripts/scan-secrets.mjs ~/BYOP   (legacy prototype) -> 42 files, no findings, PASS
```
Scanner self-test on planted fake values detected a 40-hex client secret,
an `sb_secret_` key, a `ghp_` token and a hard-coded `api_key` (then deleted).

Browser check on the local dev server (localhost:3000, real Supabase, signed in
with GitHub): Account showed "None found" (the prototype ran on another origin).
After planting a test `group-travel-demo` key: the warning listed it (67
bytes); the first click only opened the confirmation; confirming removed
`group-travel-demo` and left this origin's unrelated keys (`cart`,
`savedDishes`, `theme`) in place. The stays page loaded with "1 person
sharing" and the empty state.

Deployed 2026-11-24: `main` fast-forwarded to `6bf6725`; Vercel production
deploy Ready. Live checks on https://byop-iota.vercel.app (signed in):
- `/account`: "Old demo data in this browser · None found. Nothing to clean up."
- stays: nightly price placeholder "Amount in ₹"; summary "… · 1 person sharing".
- `/trips` lists the one existing trip; Trip home still shows
  "Goa · 5–8 Feb 2027" and the Decide summary from stage 1.
The error screens were not triggered live (that needs a database outage); they
are covered by the build and code review only.

### Known issues found, not fixed in this pass
- `/account` logs a Next.js dev warning: `Date.now()` during prerender inside
  `AccountDetails` (code from before this pass).
- See REAL_BUILD_PLAN.md §7 (stays error messages; organiser can set dates
  outside an open vote; no UI writes itinerary items).

## Stage 1: 01 Trip home + 02 Decide (PRD part 1, planning)

Date: 2026-11-24. Branch: `feat/decide-stage`.

### What was built

**01 Trip home** (`/trips/[id]`)
- Trip name, where/when (or "still to be decided"), member avatars.
- Stage tabs in PRD order: Decide, Shape, Book, Prepare (`?tab=`).
  - Decide: who's coming, dates, preference cards, destination, each linking
    into 02.
  - Shape: the existing map; itinerary builder marked "not built yet".
  - Book: the existing stay comparison.
  - Prepare: marked "not built yet"; nothing saved.
- One **Next step** card. Plain rules in `lib/decide.ts`, not AI, in Decide
  order: your RSVP, your dates vote, your private card, your destination vote,
  suggest dates/destination, (planners) settle a fully-voted poll, who the group
  is waiting on, then "Decide is done". Shows who nudged you.

**02 Decide** (`/trips/[id]/decide`), in PRD order
1. Trip name: editable by organiser or co-planner.
2. Invite link and roles: copy link; organiser sets Co-planner / Traveller.
3. Who's coming: your RSVP (In / Maybe / Not yet), group counts, everyone's
   status, Nudge for anyone "Not yet".
4. Dates vote: anyone suggests date ranges; one vote per person (changing it
   replaces it); counts and voter names; who still has to vote, with Nudge;
   organiser/co-planner settles (writes the trip's dates) or reopens.
5. Private preference card link (existing; answers stay private).
6. Destination vote: same mechanics; settling writes the trip's destination.

Loading skeletons, empty states, an error screen with "Try again"
(`app/trips/[id]/error.tsx`), pending button states, error/success messages
announced to screen readers, 44px touch targets, mobile-first layouts.

### Security model
- Every mutation is a server action that checks the session, validates input,
  then calls ONE `security definer` Postgres function that re-checks
  membership and role, validates again, and runs as one transaction.
- New tables (`polls`, `poll_options`, `poll_votes`, `nudges`) are read-only to
  signed-in members via RLS; there are no insert/update/delete grants, so the
  public API cannot write them directly.
- A trigger on `trip_members` stops the organiser changing anyone else's RSVP
  and keeps the organiser role tied to the trip creator, even through direct
  table updates the older policy allows.
- No service-role key anywhere. Reads are per request, scoped by RLS to the
  signed-in user's trips; nothing is cached across users.
- Retry-safe: same suggestion twice returns the same option; re-voting is an
  upsert; settling the same option twice is a no-op; nudges are limited to one
  per person per topic per 12 hours.

### Migrations

Apply in Supabase → SQL Editor, in order, once each:

| File | Status on `bbqsuwsloegyjutbefjd` |
|---|---|
| `supabase/schema.sql` | applied (checked 2026-11-24) |
| `supabase/002_trip_flow.sql` | applied (checked) |
| `supabase/003_stay_comparison.sql` | applied (checked) |
| `supabase/004_map_locations.sql` | applied (checked) |
| `supabase/005_grants.sql` | applied (checked) |
| `supabase/006_decide.sql` | applied 2026-11-24 via SQL Editor ("Success. No rows returned") |
| `supabase/007_foundation.sql` | applied 2026-11-24 via SQL Editor; recorded in `schema_versions` |
| `supabase/008_budget_privacy.sql` | applied 2026-11-25 via SQL Editor; recorded in `schema_versions` |
| `supabase/009_itinerary.sql` | applied 2026-11-25 via SQL Editor; recorded in `schema_versions` |

006 is additive: new tables, functions, a trigger and two `trip_members`
columns. It widens the `trip_members.role` check (adds `co_planner`); no data
is dropped or rewritten. Supabase's "destructive operation" warning on it is
triggered by that `drop constraint` / re-add and the `revoke` lines.

Read-only check before applying (2026-11-24): 002–005 present, 006 absent,
`trips` = 0 rows. Read-only check after applying: 4 new tables, RLS on for
all 4, 9 functions present, `authenticated` has no INSERT on `polls`, `anon`
has no SELECT on `polls`, `trip_members.rsvp` exists, `trips` = 0 rows.

### Verified (exact commands, real results, 2026-11-24)

```
$ npx tsc --noEmit        -> exit 0
$ npm run lint            -> exit 0, no warnings
$ npm test                -> Test Files 9 passed (9), Tests 128 passed (128)
$ npm run build           -> Compiled successfully; /trips/[id] and
                             /trips/[id]/decide built as partial prerender
```

New tests:
- `tests/decide-rls.test.ts` (28 tests): runs the real migrations in PGlite
  and checks roles, RSVP, votes, settle/reopen, nudges, direct-write blocking,
  outsider and signed-out access.
- `tests/decide.test.ts` (18 tests): next-step rules, poll tallies, decision
  states, formatting, input parsing.

**Live end-to-end on https://byop-iota.vercel.app** (2026-11-24, deploy of
`044d69c`, Vercel status Ready, signed in with GitHub as one real user):
- Created trip "Decide live check"; Trip home showed "Where and when are still
  to be decided" and next step "Are you coming?".
- RSVP In → counts "1 in · 0 maybe · 0 not yet".
- Suggested 22–25 Jan 2027 and 5–8 Feb 2027; voted 5–8 Feb ("1 vote ·
  leading", "Your vote").
- Suggested 1–4 Mar 2025 → database message "Those dates are in the past".
- Settled dates on 5–8 Feb → "Settled: 5–8 Feb 2027" with Reopen.
- Suggested Goa, voted, settled → "Settled: Goa".
- Renamed trip → "Decide live check (renamed)".
- Trip home then showed "Goa · 5–8 Feb 2027", Decide rows updated, and next
  step "Fill in your private preference card". Shape tab showed the map;
  Prepare showed its "not built yet" state.

**Not verified live (multi-person):** joining by invite, a second member's
RSVP/votes, co-planner role change, and nudges between people. These are
covered only by the database tests so far; they need a second real account.

### Setup still needed
1. Done: 006 applied; `feat/decide-stage` merged to `main` and deployed.
2. Multi-person live check with a second GitHub account: join via invite,
   RSVP, vote, nudge, make them co-planner, let them settle.
3. The live check left one trip in production: "Decide live check
   (renamed)", owned by aiteam17-bot. Delete it or keep it as your first trip.
4. Optional: `npm run test:live` needs Supabase "Confirm email" switched off
   while it runs. It has not been run for this stage.

### Known limits
- Nudges are in-app only (shown on the recipient's next-step card). No email,
  push or chat messages are sent.
- Any member can suggest options and nudge; only the organiser or a co-planner
  settles. There is no fixed approval threshold.
- Reopening a vote keeps the trip's current dates/destination until it is
  settled again.
- No way yet to remove a member or transfer the organiser role.
- The PRD's "AI best window" for dates and the anonymous budget band (03) are
  not part of this stage; the next-step card is rule-based, not AI.
- Display names come from the join form or the email's first part.
- Not yet tested with a screen reader.
- Trip home's browser tab title is the generic "Group Trip Planner".

### Next checkpoint
03 Anonymous budget: private per-member range, group sees only a rounded
comfort zone once at least 3 have answered, enforced in the database.
