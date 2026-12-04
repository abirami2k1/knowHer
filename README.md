# knowHer

🩸 A warm, fearless period & cycle health companion. Track periods, chart ovulation the way a real practitioner teaches it, and plan life _in sync_ with your hormonal rhythm.

Mission: **"Body feeling light and menstruating stress-free."**

---

## Repository layout

```
/web      React + Vite + TypeScript PWA (mobile-first)
/api      Node + Express + TypeScript API (all cycle logic lives here)
/shared   Types shared by both apps (no runtime logic)
context/  Product, architecture, coding standards, progress
tasks/    Ordered build checklist (TASKLIST.md is what gets executed)
implementation/  Implementation plan + target Prisma schema
```

## Prerequisites

- Node 24 LTS (see `.nvmrc`) and npm
- Docker Desktop (local PostgreSQL only — production uses AWS RDS)

## Commands

Frontend (`/web`):

| Command           | What it does                                                               |
| ----------------- | -------------------------------------------------------------------------- |
| `npm run dev`     | Dev server at http://localhost:5173                                        |
| `npm run build`   | Production build                                                           |
| `npm run lint`    | Lint                                                                       |
| `npm run preview` | Serve the production build (PWA + service worker) at http://localhost:4173 |
| `npm test`        | Unit tests (Vitest)                                                        |

Backend (`/api`):

| Command                  | What it does                            |
| ------------------------ | --------------------------------------- |
| `npm run dev`            | Dev server at http://localhost:4000     |
| `npm run build`          | Compile TypeScript                      |
| `npm run lint`           | Lint                                    |
| `npm test`               | Unit + HTTP tests (Vitest), no database |
| `npm run test:db`        | Database tests — local Postgres only    |
| `npm run migrate:dev`    | Create/apply a migration (development)  |
| `npm run migrate:deploy` | Apply migrations (production)           |
| `npm run migrate:status` | Check migrations are in sync            |
| `npm run generate`       | Regenerate the Prisma client            |

## Environment

Each app reads its own env file. Copy the example, then fill in values:

```bash
cp api/.env.example api/.env && cp web/.env.example web/.env.local
```

The example files document every key and hold placeholders only. Real `.env*` files are gitignored; anything prefixed `VITE_` ships in the public web bundle, so it must never be a secret.

## Database migrations (rule: migrations only)

Schema changes go through Prisma migrations, never `prisma db push` and never hand-edited SQL against a live database:

| Command                  | When                                                                                                             |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `npm run migrate:dev`    | Development. Edit `prisma/schema.prisma`, then run this to create + apply a migration and regenerate the client. |
| `npm run migrate:deploy` | Production / CI. Applies pending migrations only.                                                                |
| `npm run migrate:status` | Check the database is in sync before committing.                                                                 |

The generated client (`api/src/generated/`) is gitignored; `npm run build` regenerates it. Run `npm run generate` after cloning if you only need `npm run dev`.

## Auth: AWS Cognito user pool (one-time setup, done by hand in the console)

knowHer signs users up and in with an Amazon Cognito user pool: email + password, no social logins, no Hosted UI. The web app talks to Cognito directly; the API only verifies the JWTs Cognito issues. Create one pool for development now and a separate one for production later.

1. AWS Console → **Amazon Cognito** → **User pools** → **Create user pool**.
2. **Application type:** _Single-page application (SPA)_. **Name your application:** `knowher-web`. (SPA creates a public app client with no client secret, which is what the browser SDK needs.)
3. **Sign-in identifiers:** _Email_ only. **Required attributes for sign-up:** _email_ only. Leave the return URL empty (Hosted UI is not used).
4. **Create user pool**. Then open the new pool and collect two values:
   - **User pool ID** — on the pool's overview page, looks like `us-east-1_AbCdEfGhI`.
   - **App client ID** — under _App clients_ → `knowher-web`, a 26-character string. Confirm _Client secret_ shows none.
5. In that app client's **Authentication flows**, make sure `ALLOW_USER_SRP_AUTH` and `ALLOW_REFRESH_TOKEN_AUTH` are enabled (the SPA preset does this). Nothing else is needed.
6. Under the pool's **Sign-up** settings, leave self-registration enabled and email verification on (Cognito sends the code from its own address — fine for development; production should send through SES).
7. Leave the password policy, MFA (off) and token lifetimes at their defaults for now.

Paste the two IDs and the region into both env files:

| `/api/.env`            | `/web/.env.local`           |
| ---------------------- | --------------------------- |
| `AWS_REGION`           | `VITE_AWS_REGION`           |
| `COGNITO_USER_POOL_ID` | `VITE_COGNITO_USER_POOL_ID` |
| `COGNITO_CLIENT_ID`    | `VITE_COGNITO_CLIENT_ID`    |

Pool and client IDs are public identifiers, not secrets, but they still live in env files so dev and prod pools never mix. The API never holds AWS credentials for auth: it verifies tokens against the pool's public JWKS.

## Authors (who can publish to the Learn tab)

Roles live in the database (`User.role`), not in Cognito groups. To let someone write and publish posts, they sign up and finish onboarding once, then:

```bash
cd api
npm run set-role -- --list                 # find their Cognito sub (also shown in the Cognito console as "User ID (sub)")
npm run set-role -- <cognitoSub> author    # grant
npm run set-role -- <cognitoSub> user      # revoke
```

They will see **Write and publish posts** on their Profile. The API checks the role on every author route; hiding the link is only a courtesy.

## Account deletion (AWS permissions)

`DELETE /account` follows decision D8: disable the Cognito user → delete every database row in one statement → delete the Cognito user. The API therefore needs an IAM policy allowing exactly these actions on the user pool's ARN:

```json
{
  "Effect": "Allow",
  "Action": [
    "cognito-idp:AdminDisableUser",
    "cognito-idp:AdminEnableUser",
    "cognito-idp:AdminDeleteUser"
  ],
  "Resource": "arn:aws:cognito-idp:<region>:<account-id>:userpool/<pool-id>"
}
```

In production, attach it to the EC2 instance role. Locally, create a dev IAM user with only this policy and set `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` in `api/.env` (or use a named AWS profile).

Without credentials, deletion **fails closed**: nothing is removed and the user is told to try again. If the final Cognito delete fails after the data is gone, the user is already disabled; the subject is queued in `PendingCognitoDeletion` and retried on API boot and daily.

## The public site

`/web` serves two surfaces from one bundle:

| URL                                                                  | What it is                                                          |
| -------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `/`, `/method`, `/about`, `/privacy`, `/learn`, `/learn/:kind/:slug` | the public site — open to anyone, prerendered to static HTML        |
| `/login`, `/signup`, `/onboarding`                                   | doorways, in neither shell                                          |
| `/app/…`                                                             | the product, behind `RequireAuth`, mobile-first with the bottom nav |

**The app lives under `/app`.** It used to be at `/`. One URL cannot be both a page a search engine can read and somebody's private dashboard, so they were split — that split is what makes a front door possible at all. The PWA's `start_url` is `/app`, so an installed knowHer opens the product rather than the marketing page.

**Reading content needs no account.** `GET /knowledge`, `GET /blog` and `GET /blog/:slug` dropped `requireAuth`: a published article is writing meant to be read, and the public site is where someone meets Sivi before they ever sign up. The `isPublished` filter still lives in the service, so a draft is as invisible as it ever was — an unpublished slug answers 404, not 401. Everything that writes is still behind `requireRole('author')`.

### Prerendering

`npm run build` runs three steps: the client build, an SSR build of `src/site/entry-server.tsx`, and `scripts/prerender.mjs`, which renders each public route into real HTML with its own `<title>`, description, canonical and Open Graph tags, then writes `sitemap.xml` and `robots.txt`.

This is not an optimisation. Every social preview bot — WhatsApp, Slack, LinkedIn, Facebook — runs no JavaScript at all, so without it a shared link shows nothing, and making the content public achieves little.

Two things follow from it:

- **Public pages must render with no browser, no session and no network.** That constraint is why the site components take their words from `src/site/copy.ts` and fetch nothing. The library lists do fetch, and ship placeholders in the static HTML; the individual pieces are seeded from the API at build time instead.
- **Prerendering the library is best-effort.** If `VITE_API_URL` answers during the build, every published article and post gets its own static page and sitemap entry. If it does not — a laptop with no API, CI with no database — the build still succeeds and those pages are client-rendered. The trade is that **a newly published post needs a rebuild before it has a static page**; until then it is readable, just not previewable or easily indexed. Rebuilding on publish is the obvious next step and is not wired up.

`VITE_SITE_URL` sets the origin in canonical URLs, OG tags and the sitemap. Set it in the deploy environment or they all point at the placeholder.

### Hosting (S3 + CloudFront)

The build emits directory-style pages — `dist/method/index.html` and so on — so CloudFront needs two things:

1. **Append `index.html` to directory requests.** A CloudFront Function on viewer-request:

   ```js
   function handler(event) {
     var request = event.request;
     if (request.uri.endsWith('/')) request.uri += 'index.html';
     else if (!request.uri.includes('.')) request.uri += '/index.html';
     return request;
   }
   ```

2. **Fall back to `/index.html` with a 200 for anything still missing**, so `/app/log` and the other client-side routes resolve. The prerendered pages carry a tiny inline script that empties `#root` on any path that is not one of them, so a client-side route never flashes the landing page's markup before React mounts.

The service worker's navigation fallback is restricted to `/app`, `/login`, `/signup` and `/onboarding` for the same reason: letting it answer a public URL with the app shell would throw away that page's `<head>` and serve every crawler the same markup.

## Daily nudge (web push)

A one-a-day reminder to log, sent only to browsers that opted in. Setup:

```bash
cd api && npx web-push generate-vapid-keys
```

Put the pair in `api/.env` as `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY`, with `VAPID_SUBJECT=mailto:you@example.com` (how a push service reaches you about a problem). The public key is **served** by `GET /push/key` rather than baked into the web bundle, so `/web` needs no push variable and the key can be rotated without a rebuild — rotating does invalidate every existing subscription, and everyone has to opt in again. With the keys unset, the API logs that the nudge is off and every other route carries on as normal.

How it runs:

- One `PushSubscription` row per **browser**, not per user — she may want the nudge on her phone and not her laptop. Each row holds its own `nudgeTime` ("HH:mm") and IANA `timeZone`. This is the only place knowHer stores a timezone; everywhere else a date is a plain local calendar date chosen by the client (D1).
- A sweep runs each minute (`src/index.ts` → `services/push.ts`) and sends to every device whose **own clock** has passed its time, within a ten-minute catch-up window — so a restart at 20:01 still delivers, but an evening-long outage does not wake anyone at 3am. Each device records the local date it was nudged on, so a sweep cannot fire twice in one of her days.
- A `404`/`410` from the push service means that browser is gone and the row is deleted; five softer failures in a row does the same.
- **The notification carries no health data.** It lands on a lock screen, so it names no phase, symptom, date or cycle day — the wording lives in `NUDGE_COPY` in `services/push.ts` and is covered by a test that fails if a cycle word creeps in. Sweep logs are counts only.

iOS needs 16.4+ **and** the app installed to the home screen before web push works at all; the opt-in UI says so.

## Offline

The engine lives on the server by design (D5), so a _fresh_ reading needs a connection. What works without one:

- **The app opens.** Workbox precaches the shell and serves `index.html` for any navigation.
- **Days can still be logged.** A write that fails on the network — and only on the network; an API that _refuses_ a day is a real error she sees straight away — is queued in IndexedDB, keyed by date, so re-editing a day replaces it. The queue replays through the **normal API client**, not service-worker Background Sync: the worker would replay hours later with the Cognito token it captured at the time, and every write would 401 in silence. `PUT /logs` upserts by date, so a replay is last-write-wins however long it waited.
- **Home shows the last dashboard**, labelled with the time it was fetched and the day it described. Nothing else is cached: a stale coverline or ovulation day presented as current would be a worse answer than none.
- **She is not thrown out.** An access token that expires offline cannot be refreshed, but it was never refused either — so the session holds, reads fall back to the device and writes queue. The session is rechecked the moment the connection returns, and a refresh token that has really gone signs her out then.

**API responses are deliberately not cached by the service worker.** A Cache Storage entry full of health data would outlive sign-out, and a shared phone is a real case. The one cached read is the dashboard, in `localStorage`, and `clearOfflineData()` wipes it — along with any unsent days — on sign-out and after account deletion.

## Local database

```bash
docker compose up -d db
```

Starts PostgreSQL 16 on `localhost:5433` (user/password/db all `knowher`). Host port 5433 is deliberate so it never clashes with a Postgres already installed on the machine. The matching `DATABASE_URL` is noted at the top of `docker-compose.yml`.

## Tech at a glance

React (Vite, TS, PWA, mobile-first) · Tailwind v4 + Framer Motion · Recharts · Node/Express · PostgreSQL + Prisma · AWS Cognito · AWS S3 · deployed on AWS. Temperatures in °F.

## Where to read next

- `CLAUDE.md` — golden rules and the full reading list
- `context/architecture.md` — system design and locked decisions D1–D8
- `tasks/TASKLIST.md` — the ordered build checklist
- `context/progress.md` — live build progress
