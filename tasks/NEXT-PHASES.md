# knowHer — Next Phases (after Task 14)

Written 2026-11-16 from a review of the code in `/web` and `/api`, not only the docs.
`TASKLIST.md` reads as finished through Task 13, but the product is not: one core flow is
broken, several API endpoints have no UI, and the signed-in app has no desktop layout.

This file is a **proposal**. Nothing here is in `TASKLIST.md` or `features.md` yet. Once a
phase is approved, copy its items into `TASKLIST.md` and work them one at a time as usual.

Each item is tagged:

- **UNFINISHED** — already in scope, built partly or not at all
- **IMPROVE** — built and working, but not good enough
- **NEW** — not in `features.md`; needs the founder's approval before it is built

Phases are in the order they should be done. Phases A–C are small and safe. Phases D–F are
a large refactor of the web app and need a go-ahead first (golden rule 4).

---

## Phase A — Repair the core loop

The period → cycle → trends loop cannot be completed from the UI today. Nothing else
matters until it can.

- [ ] **A.1** `[web]` UNFINISHED — **A second period can never be started.** The "is this
  your period?" prompt only fires when no cycle covers the date (`Log.tsx`), and an open
  cycle covers every later date. After onboarding the prompt never fires again, so cycles
  never close and Trends, luteal length and the long-cycle fallback have nothing to work
  on. Fix: ask when bleeding beyond spotting is logged and the previous day was not a
  bleeding day of the same period, **and** add an explicit "My period started" action on
  Home and Log. Update the D3 wording in `architecture.md` to match.
  AC: a user with an open cycle can start the next one in two taps; the old cycle closes.
- [ ] **A.2** `[api][web]` UNFINISHED — **Undo a mistaken period start.** Add
  `DELETE /cycles/:id` (merges the interval back into the previous cycle, refreshes its
  snapshot) with planner unit tests, and a UI to reach it.
  AC: deleting a cycle leaves no gap and no overlap; logs are untouched.
- [ ] **A.3** `[web]` UNFINISHED — **Correct a start date.** `PATCH /cycles/:id` exists and
  nothing calls it. Add "Edit start date" on the cycle screen.
  AC: start date moves; chart and history follow.
- [ ] **A.4** `[web]` UNFINISHED — **Stale screens after a save.** Saving a log invalidates
  only `['logs']`; starting a cycle skips the dashboard. Invalidate dashboard, assessment,
  history, trends and cycles on every log or cycle write.
  AC: log a temperature, open the chart at once, and the point is there.
- [ ] **A.5** `[web]` UNFINISHED — **Offline period-start question.** A day saved offline
  never asks the period question on return, though the code comment says it does.
  AC: after sync, a queued bleeding day that starts a period prompts once.
- [ ] **A.6** `[api][web]` UNFINISHED — **Orphan bleeding reconciliation** (promised in D3).
  A declined prompt leaves bleeding days no cycle start explains; surface them gently
  ("you logged bleeding on the 12th — was that a period?").
  AC: a declined prompt can be answered later from Home.
- [ ] **A.7** `[db][api]` IMPROVE — **Duplicate cycles are possible.** `startCycle` reads
  intervals outside its transaction and `Cycle(userId, startDate)` is only an index. Make
  it unique (migration) and map the violation to the existing 409.
  AC: two simultaneous identical requests create one cycle.

**Phase A done when:** a new user can run three full cycles using only the UI, fix a
mistake in each, and see Trends fill in.

---

## Phase B — Account gaps

- [ ] **B.1** `[web]` UNFINISHED — **Edit profile.** `PATCH /me` is built; Profile is
  read-only. Add editing for name, age band, conditions, goals, typical cycle length and
  the BBT / mucus tracking switches.
  AC: turning on temperature tracking makes the BBT fields appear in the log.
- [ ] **B.2** `[web]` UNFINISHED — **Forgot password.** No reset flow exists; a forgotten
  password is a lost account. Cognito `forgotPassword` + `confirmPassword`, linked from
  Login.
  AC: reset by emailed code works end to end.
- [ ] **B.3** `[web]` NEW — **Change password** while signed in.
- [ ] **B.4** `[api]` UNFINISHED — **12.0.3 Cognito deletion.** Blocked on the founder
  providing IAM credentials or an instance role.
- [ ] **B.5** `[web]` IMPROVE — **Recreated empty user after deletion.** A still-valid token
  used seconds after deletion recreates an empty `User` row (noted in `progress.md`). Have
  `requireAuth` find first and create only when the token was issued after no deletion is
  pending, or check `PendingCognitoDeletion`.

---

## Phase C — Backend hardening

- [ ] **C.1** `[api]` IMPROVE — **Rate limit is wrong behind nginx.** `trust proxy` is not
  set, so all users share one IP and one 300-per-15-minute bucket. Set it from env.
  AC: two clients behind the proxy are counted separately.
- [ ] **C.2** `[api]` IMPROVE — **A database write on every request.** `requireAuth` upserts
  the user each time. Find first; create only on a miss.
- [ ] **C.3** `[api]` IMPROVE — **Dashboard does duplicate work.** It loads the cycle's logs
  twice and runs about six queries in sequence. Load once, run the rest in parallel.
- [ ] **C.4** `[api]` NEW — **`GET /today?today=`** returning dashboard + today's log +
  current cycle in one response, so Home is one request (and one thing to cache offline).
- [ ] **C.5** `[api]` IMPROVE — **Background jobs live in the web process.** The nudge sweep
  and deletion retry are `setInterval`s in `index.ts`; a second instance would double-send
  nudges. Move to a separate entry point (`src/jobs/`) run as its own service, or take a
  Postgres advisory lock per sweep.
- [ ] **C.6** `[api]` IMPROVE — **Operational basics.** Request logging (method, route
  pattern, status, duration — never bodies or query values), graceful shutdown on SIGTERM
  with Prisma disconnect, a `/health` that checks the database.
- [ ] **C.7** `[infra]` UNFINISHED — **1.2.7 Sentry**, with health-field scrubbing. Blocked
  on founder DSNs, or a decision to skip.
- [ ] **C.8** `[test]` IMPROVE — **`/web` has no test runner.** Add Vitest; cover the
  offline queue, `useLogDraft`/`toBody`, `lib/month`, `lib/dates`. Add it to CI.
- [ ] **C.9** `[test]` IMPROVE — **No database-backed tests.** Add a Postgres service to CI
  and integration tests for `startCycle`, `editCycleStart`, the new delete, and
  `upsertLog` snapshot refresh.
- [ ] **C.10** `[db]` UNFINISHED — **`rulesVersion` on `Cycle` snapshots** and
  **`isAnovulatory` on `CycleSummary`** — both flagged in `progress.md` as open decisions.
- [ ] **C.11** `[infra]` UNFINISHED — **Deploy.** Nothing is deployed. RDS with point-in-time
  recovery, EC2 + nginx + TLS, S3 + CloudFront with the two rules in the README,
  `VITE_SITE_URL`, VAPID private key as a secret, CORS origin.

---

## Phase D — Responsive shell: one app, phone and desktop (was 14.0.9)

The signed-in app has **zero** responsive breakpoints: on a laptop it is a 448px phone
column. This phase makes it a real website without forking the code.

- [ ] **D.1** `[web]` UNFINISHED — **Adaptive `AppShell`.** Under 768px: bottom nav as now.
  768px and up: left sidebar nav, content area up to about 1100px, no bottom bar.
  AC: no horizontal scroll from 360px to 1440px; nav is reachable by keyboard in both.
- [ ] **D.2** `[web]` IMPROVE — **Navigation that matches the product.** Today History and
  Trends are reachable only from Home cards, and Chart has a tab even for users who track
  no temperature. Proposed: Home · Log · Chart · Insights (History + Trends) · You.
  AC: every screen is one tap from the nav; the Chart screen has a useful state for a
  non-charting user.
- [ ] **D.3** `[web]` IMPROVE — **`Sheet` adapts.** Bottom sheet on phones; centred dialog
  or right-hand panel from 768px. Add a focus trap (it only moves focus in today).
- [ ] **D.4** `[web]` IMPROVE — **Code splitting.** The whole product is one 1.2 MB bundle,
  so the landing page ships Recharts, Cognito and the admin editor. Lazy-load `/app`,
  `/app/admin`, and the chart components.
  AC: the landing page's JavaScript is under 150 kB gzipped.
- [ ] **D.5** `[web]` IMPROVE — **Layout primitives.** `Page`, `PageHeader`, `Stack`,
  `Grid` in `components/ui`, so each page stops hand-rolling the same header and spacing.
- [ ] **D.6** `[web]` IMPROVE — **Auth and onboarding on desktop.** Two-column layout from
  1024px (form beside a brand panel) instead of a narrow column on an empty page.
- [ ] **D.7** `[infra]` UNFINISHED — **14.0.8 rebuild-on-publish**, so a new post gets its
  static page without a manual deploy.

---

## Phase E — Redesign the daily screens

Every screen is the same template today: eyebrow, serif heading, grey sentence, a stack
of identical full-width cards. Home is a menu, logging takes five steps, and the chart —
the product's main differentiator — is a 260px box.

- [ ] **E.1** `[web]` IMPROVE — **Home becomes a dashboard.** Phase card, then: today's log
  status with one-tap mood / energy / flow, a seven-day strip, a small chart preview for
  charting users, and "My period started". Drop the four link cards that repeat the nav.
  Desktop: two columns (today + quick log | chart + calendar).
- [ ] **E.2** `[web]` IMPROVE — **Logging in one step.** The Log tab opens straight into
  the form for the chosen day, saved per field or with one sticky Save. No summary screen
  and sheet in between. The read-only summary stays for History.
- [ ] **E.3** `[web]` IMPROVE — **Better inputs.** Energy as a five-step segmented control,
  not five radio rows. Temperature as a stepper with the last reading pre-filled. Symptoms
  grouped (pain, digestion, mood, skin, sleep) rather than one long cloud of pills.
- [ ] **E.4** `[web]` IMPROVE — **The chart.** Taller and full width on desktop; tooltip
  and tap-a-point to open that day; mucus and flow rows locked to the same axis; marker
  labels that do not overlap; previous / next cycle arrows instead of a native `<select>`.
- [ ] **E.5** `[web]` IMPROVE — **Insights.** History and Trends on one screen: calendar
  beside day detail on desktop, a legend that includes the cycle-start mark, trend charts
  in a grid.
- [ ] **E.6** `[web]` IMPROVE — **Say the honesty rule once.** "Never predicted" appears on
  Home, Chart, History and the landing page. Keep it where a claim is being made (the
  estimate label, the chart) and remove the rest. The rule is unchanged; only the
  repetition goes.
- [ ] **E.7** `[web]` IMPROVE — **States.** Chart loading is still a text line; error cards
  have no retry button; `Button` shows "One moment…" at full width for every action.
- [ ] **E.8** `[web]` NEW — **Notes on a day.** A short free-text note per daily log.
  Needs a schema field, export coverage, and a privacy line.

---

## Phase F — Visual identity

- [ ] **F.1** `[web]` IMPROVE — **Real icons for the phases.** They are Unicode glyphs
  (`◗ ◔ ◉ ◕`) that render differently per device. Draw four SVG marks.
- [ ] **F.2** `[web]` IMPROVE — **A logo and app icon.** The wordmark is plain text and the
  PWA icons are placeholder art.
- [ ] **F.3** `[web]` IMPROVE — **The landing page shows the product.** It is all text and
  one SVG. Add real screenshots (phone and desktop), and a photo of Sivi in place of the
  letter "S" — with her consent.
- [ ] **F.4** `[web]` IMPROVE — **Type and spacing scale.** Sizes such as `text-[15px]` and
  `text-[11px]` are scattered through components; move them into tokens.
- [ ] **F.5** `[web]` IMPROVE — **Phase palette for charts.** `progress.md` records that
  the phase inks fail as a categorical set (follicular and ovulatory too close). Add
  chart-specific phase tokens.
- [ ] **F.6** `[web]` NEW — **Dark mode.** Coding standards call it optional; a daily
  habit app used in bed at waking time is a strong case for it.

---

## Phase G — Founder gates and deferred work

Not build work; each blocks something above.

- [ ] **G.1** **4.4.0 Sivi session** — the ten engine questions and the rule proposals.
  Until then every fixture expectation is provisional.
- [ ] **G.2** **Evidence-file decisions** — luteal prior, FIGO irregularity by age band,
  coverage floor before an anovulatory verdict, plausible temperature range.
- [ ] **G.3** **11.0.6 S3** — keep (images in posts) or drop.
- [ ] **G.4** **Device checks still pending** — the nudge on a real phone, the offline
  round trip, and a browser look at Tasks 6–11.
- [ ] **G.5** **AWS and Git cleanup** — the two dead Cognito app clients (one with a
  leaked secret) and eight merged branches.
- [ ] **G.6** **Retention (12.1.x)** — automatic or opt-in; decide before any user reaches
  about six cycles.
- [ ] **G.7** **Legal** — a real privacy policy and terms before public sign-ups; the
  current `/privacy` page is product copy, not a policy.

---

## New additions to consider later (all NEW, none approved)

Kept out of the phases so they do not dilute the repair work.

- **°C support** — `tempUnit` is already on `User`; many thermometers outside the US read
  in Celsius.
- **Export as CSV or PDF chart** — something she can hand to a practitioner.
- **Partner / supporter read-only share link** — the PRD serves supporters only through
  content today.
- **Email reminders** as a fallback where push is unavailable (iOS without install).
- **Social sign-in** (Google / Apple) through Cognito.
- **Search and tags in Learn.**
- **In-app "what's new"** for rule or copy changes, tied to `rulesVersion`.

---

## Size and order at a glance

| Phase | What | Size | Needs approval |
| ----- | ---- | ---- | -------------- |
| A | Repair the core loop | small | D3 wording change |
| B | Account gaps | small | B.3 is new |
| C | Backend hardening | medium | C.4, C.10 schema |
| D | Responsive shell | large | yes — refactor |
| E | Redesign daily screens | large | yes — refactor; E.8 is new |
| F | Visual identity | medium | F.6 is new |
| G | Founder gates | — | founder only |

A, B and C can ship before any visual work and make the current app correct. D must come
before E, because the redesigned screens are laid out on the new shell.
