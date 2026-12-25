# Trip Planner — Master Project Plan

> **Important for humans and AI assistants:** Read this file before starting any work. Update the checkboxes after every completed task. Do **not** mark a task `[x]` until it has been tested and confirmed by the project owner, and always include the completion date (`YYYY-MM-DD`). Never store secrets, API keys, tokens, or passwords in this file. If the plan needs to change, ask the owner first and record the approved change in Section 2.

**Checkbox Legend**
- `[ ]` Not started
- `[~]` In progress
- `[x]` Completed (tested & owner-confirmed, with date)

**Current Folder Note:** The Expo project currently lives in `doctor/` and will be renamed to `trip-planner/` after Git backup push confirmation (Step 0).

---

## 1. Final Approved Spec

### Product & Users
- **Product:** AI-powered leisure and city trip planner mobile app generating **3–14 day** day-by-day itineraries.
- **Target Platform (v1):** **Android only**, built with **EAS development builds** (not Expo Go). Codebase stays structured for future iOS support.
- **Language & Currency (v1):** English only, USD default (no language or currency selector in v1).
- **Current Tech Baseline (already scaffolded in `doctor/`):** Expo SDK `~58.1.5`, React Native `0.88.2`, React `19.3.0`, Expo Router `~58.1.2`, TypeScript `~6.0.3`.

### Scope — In (v1, phased)
- **Phase 1 — Core MVP:**
  - Short welcome screen + bundled static sample trips (no backend cost to browse).
  - Google Sign-In only via **Clerk** (triggered when tapping **Generate Trip** or **Save**).
  - Trip generation inputs: Destination (free text), trip length (3–14 days), optional start date, traveler type, budget tier, pace, interests, and optional free-text notes.
  - LLM-only structured JSON itineraries (with a clear disclaimer reminding users to verify opening hours and prices before visiting).
  - Loading state with progress messages, cancel button, and clear retry.
  - View, save, and hard-delete trips (with confirmation first).
  - 1 hero image per trip fetched server-side from **Pexels**, metadata saved in Neon, served through **ImageKit** as a URL proxy, with photo credit shown.
  - **In-app "Report" button** on generated trips, days, and activities (and on sample trips if AI-generated); reports saved to Postgres for review, plus AI safety safeguards against offensive output.
  - **In-app account deletion** (deletes Neon user + cascaded data and Clerk user, handling partial failures).
  - **In-app Privacy Policy link.**
- **Phase 2 — Editing & Sharing:**
  - Regenerate a single day.
  - Regenerate a single activity.
  - Manually **add, remove, and reorder** activities (no manual editing of existing activity fields in v1).
  - Toggleable read-only share links with hard-to-guess slugs.
- **Minimal Web Exceptions (the ONLY 3 web pages in v1; no full web app):**
  1. `GET /share/<slug>` — minimal read-only HTML itinerary page with escaped text, unguessable slug, owner can turn off, no personal details or trip notes, and an "Open in App / Get the App" banner.
  2. `GET /privacy` — public HTTPS privacy policy (HTML, non-PDF) naming the app and developer entity, disclosing Clerk/Google auth, Gemini AI processing, Neon storage, Pexels/ImageKit images, Sentry error tracking (with PII scrubbing), deletion scope, and any backup retention.
  3. `GET /delete-account` — public HTTPS account deletion request page (accessible without login) naming the app/developer entity and providing a **support email** (no web form) so users who uninstalled the app can request deletion.

### Scope — Out (v1)
- Full web application.
- Flight and hotel booking.
- Payments / subscriptions.
- Offline maps.
- Live collaboration / multi-user editing.
- Expense splitting.
- Weather-based re-planning.
- In-trip chat assistant.
- Place verification / geocoding APIs (Google Places, Mapbox, etc.).
- Language or currency selectors.
- Manual editing of existing activity text/fields (only add, remove, and reorder in Phase 2).
- iOS builds, Apple Sign-In, Apple token revocation, Universal Links, iOS testing, and TestFlight (deferred to v2).

### Core User Journeys
1. **First-time user:** Opens app → sees short welcome screen & bundled sample trips (instant load, zero DB hit). Taps **Generate Trip** or **Save** → prompted to sign in with Google via Clerk.
2. **Generate trip:** Fills destination, duration (3–14 days), optional start date, traveler type, budget, pace, interests, optional notes → client sends request with a unique `idempotency_key` → server reserves quota slot before calling Gemini → validates structured JSON & safety → fetches 1 Pexels hero photo (with credit) → saves normalized rows in Neon → returns trip.
   - Progress messages, cancel button, and clear retry shown while waiting.
   - Failures or server timeouts refund the reserved quota slot.
   - If the user cancels client-side but the server still completes generation, save the trip and keep the quota slot counted.
   - Duplicate requests with the same `(user_id, idempotency_key)` do **not** create two trips.
3. **View, report, delete (Phase 1):** User browses saved trips, views day-by-day itinerary (with price/hours disclaimer & Pexels credit), can report offensive/problematic trips, days, or activities (saved to `content_reports`), can hard-delete a trip (after confirmation), can open the Privacy Policy link, and can delete their account in-app.
4. **Modify & share (Phase 2):** User can regenerate a single day or activity (counts against separate `10/day` regen pool), manually add/remove/reorder activities (unlimited), toggle a read-only share link (`/share/<slug>`), and turn it off at any time.

### Data Model (Neon Postgres — Normalized, Hard Deletes with `ON DELETE CASCADE`)
- `users`: `id`, `clerk_user_id` (`UNIQUE`), `created_at`, `updated_at` — lazy-upserted on first authenticated API request (no Clerk webhooks in v1).
- `trips`: `id`, `user_id` (FK → `users.id` `ON DELETE CASCADE`), `title`, `destination`, `days_count` (`CHECK` 3..14), `start_date` (nullable), `traveler_type`, `budget_tier`, `pace`, `interests`, `notes` (nullable), `hero_image_url`, `hero_image_credit_name`, `hero_image_credit_url`, `share_slug` (`UNIQUE`, nullable), `is_shared` (boolean, default `false`), `idempotency_key` (nullable), `created_at`, `updated_at`.
  - Constraint: `UNIQUE(user_id, idempotency_key)`.
- `trip_days`: `id`, `trip_id` (FK → `trips.id` `ON DELETE CASCADE`), `day_number`, `title`, `summary`, `created_at`, `updated_at`.
  - Constraint: `UNIQUE(trip_id, day_number)`.
- `activities`: `id`, `trip_day_id` (FK → `trip_days.id` `ON DELETE CASCADE`), `position`, `time_slot`, `title`, `neighborhood`, `description`, `duration_minutes`, `estimated_cost_usd`, `category`, `created_at`, `updated_at`.
- `daily_usage`: `id`, `user_id` (FK → `users.id` `ON DELETE CASCADE`), `usage_date` (`DATE`, UTC), `trips_used` (int, default `0`), `regens_used` (int, default `0`).
  - Constraint: `UNIQUE(user_id, usage_date)`.
- `content_reports`: `id`, `user_id` (FK → `users.id` `ON DELETE SET NULL`, nullable if reporting an AI sample trip or deleted account), `target_type` (`trip` | `day` | `activity` | `sample_trip`), `trip_id` (nullable FK), `trip_day_id` (nullable FK), `activity_id` (nullable FK), `sample_trip_id` (nullable), `reason`, `details` (nullable), `created_at`.

### Quotas & Reset Rules
- **New trip generations:** `3` per user per UTC day.
- **Regenerations (day or activity):** `10` per user per UTC day (separate pool from new trips).
- **Reset:** UTC midnight.
- **Manual add, remove, reorder, delete, share toggle, report:** Unlimited (no quota).
- **Reserve & refund:** Reserve slot in `daily_usage` *before* calling Gemini; refund on failure or timeout. If the client cancels mid-request but the server generation succeeds, save the trip and keep the slot counted.

### Architecture & Integrations
- **Backend:** Expo Router API routes (`+api.ts`) with `web.output: "server"`, deployed on **EAS Hosting** (Cloudflare Workers / WinterCG V8 isolate runtime). All AI calls, Neon queries, and secret keys remain strictly inside API routes.
- **Database driver:** `@neondatabase/serverless` `^1.2.2` (HTTP/fetch driver — TCP `pg` does not run out-of-the-box on Cloudflare Workers).
- **Auth:** Clerk (`@clerk/expo` v4 on mobile with `expo-secure-store`, `expo-auth-session`, `expo-crypto`, `expo-web-browser`; `@clerk/backend` verifying Bearer session JWT on every private API route). Google OAuth only in v1.
- **AI Provider:** `@google/genai` `^3.12.0` behind a swappable `AIProvider` interface so models/providers can be changed in one place.
  - Verified low-cost model candidates (paid tier per 1M tokens):
    - **`gemini-3.1-flash-lite`** — $0.25 input / $1.50 output *(default candidate to benchmark first)*.
    - **`gemini-3.5-flash-lite`** — $0.30 input / $2.50 output *(backup candidate if 14-day quality/adherence improves)*.
  - Development uses **Gemini free tier with test data only**; switch to **paid tier ($5/month budget + budget alert)** before real users (free tier may allow inputs to improve Google products).
  - Safety: Gemini safety settings + system prompt guardrails + server-side validation/sanitization.
- **Images:** **Pexels API** fetched server-side (1 hero photo per trip + photographer credit), metadata stored in Neon, served via **ImageKit** configured as a URL proxy/origin for `images.pexels.com`.
- **Error Tracking & Privacy:**
  - Mobile: `@sentry/react-native` v8 (`~8.28+`, installed via Expo tooling).
  - API routes: `@sentry/cloudflare` `^11.29.0` (verified in Step 1 for EAS Hosting bundler compatibility, with fallback check if needed).
  - Scrub **emails, auth tokens, and free-text trip notes** from all client and server Sentry payloads.
- **Environment Variable Handling:** Never commit `.env` or paste secrets into chat. Put local dev secrets in `.env.local` (ignored by Git) and production/preview secrets in **EAS environment variables / secrets**. Keep `.env.example` updated with placeholder names only.

### Google Play Requirements (Verified)
- **Two-way account deletion:** Must offer *both* an in-app deletion path AND a public HTTPS web deletion link (`/delete-account`) that works without signing in and names the app/developer entity.
- **Privacy Policy:** Public HTTPS non-PDF URL (`/privacy`) naming the app/developer, matching Data Safety disclosures, detailing data collected by SDKs/APIs, deletion behavior, and backup retention.
- **Data Safety form:** Must declare account deletion URL, data types collected/shared, and match `/privacy` exactly.
- **Target API Level:** New apps must target **Android 16 (API level 36)** or higher (Expo SDK 58 defaults to `targetSdkVersion: 36`).
- **Closed Testing gate (personal accounts created after Nov 13, 2023):** At least **12 active testers** opted in continuously for **14 consecutive days** before Production access is unlocked.

### Testing Bar (v1)
- **Automated unit tests:**
  - Structured JSON schema validation (valid + truncated + malformed outputs).
  - HTML escaping for `/share/<slug>` (XSS prevention).
  - Quota reserve/refund and UTC midnight reset logic.
  - Per-user idempotency (`user_id + idempotency_key`).
  - Access control (users cannot view, delete, or modify another user's trips).
  - Sentry PII scrubbing (emails, auth tokens, trip notes removed).
- **Manual Android testing (on EAS dev build):**
  - Google Sign-In flow.
  - Full 14-day trip generation (latency, truncation, rendering).
  - Reporting a trip/day/activity and confirming row in Neon.
  - Privacy policy link inside app + `/privacy` & `/delete-account` in mobile browser.
  - Share link viewing (without app) & toggle off (Phase 2).
  - In-app account deletion (confirms Neon + Clerk user deleted).

### Open Risks & Unknowns
- **14-day JSON timeouts / truncation on EAS Hosting:** Worker execution limits or model output length may cut off a 14-day itinerary. Mitigated by benchmarking Step 1 first; fallback plan is chunked generation (e.g., 5–7 days per call) or streaming.
- **Sentry + EAS Hosting bundler compatibility:** Need to confirm `@sentry/cloudflare` works cleanly inside Expo Router `+api.ts` output on EAS Hosting (Step 1).
- **Clerk Expo v4 + RN 0.88 / Expo SDK 58 OAuth wiring:** Confirm exact redirect URI & EAS dev build configuration before writing auth code.
- **Pexels photo removal / 404s:** Proxied Pexels URLs break if the photographer deletes the photo; add a graceful fallback image.
- **Partial failure on account deletion:** If Neon hard-delete succeeds but Clerk API fails (or vice versa), handle retry/cleanup cleanly so accounts aren't left half-deleted. Confirm backup retention note for `/privacy`.
- **Unauthenticated abuse on public routes:** `/share/<slug>`, `/privacy`, and `/delete-account` need cache headers / lightweight rate limiting to prevent Neon query spikes.
- **Personal Play account 14-day gate:** If Play account is personal, plan time for 12 active testers for 14 consecutive days.

---

## 2. Approved Plan Changes (Override Earlier Spec)

These changes were explicitly approved after the initial spec interview and **override** any earlier wording:

1. **Android-first, Google Sign-In only (v1):** Replaces the earlier iOS + Apple Sign-In requirement. Code stays iOS-ready; Apple Sign-In, Apple token revocation, Universal Links, iOS testing, and TestFlight move to v2.
2. **In-app "Report" button & AI safety (Phase 1):** Add Report button on generated trips, days, activities, and AI-generated sample trips. Save reports in Postgres for review and add safeguards against offensive AI output.
3. **Per-user idempotency:** Make `idempotency_key` unique per user (`UNIQUE(user_id, idempotency_key)`), not globally unique.
4. **Gemini tiers & budget:** Use Gemini **free tier** during development with test data only; switch to **paid tier** before real users. Monthly AI budget: **$5**, with a budget alert.
5. **Account deletion web page & in-app privacy link:** `/delete-account` uses a **support email** instead of a form. Link the privacy policy inside the app.
6. **No fixed launch date; guided account setup:** Walk through missing external accounts one at a time.
7. **Strict UI gate:** Owner will provide **all UI designs**. Do **not** design or invent any screens, colors, fonts, layouts, or components (including for `/share/<slug>`, `/privacy`, and `/delete-account`). Wait for designs before writing any UI code; ask if any screen or state (loading, empty, error) is missing.
8. **Sentry added to Step 0:** Needed for the Step 1 EAS Hosting spike.
9. **Step 8 activity scope:** Keep only **add, remove, and reorder** for activities. Manual editing of existing activities is **not** in v1.
10. **Git backup before rename:** Back up `doctor/` with Git (local commit + private GitHub repo) **before** renaming `doctor` → `trip-planner`.
11. **Secrets rule:** Never paste secret keys into chat; always specify which local env file (`.env.local`) or EAS environment variable to place them in.
12. **Step-by-step approval & living plan:** Verify current SDK versions before writing code, wait for owner approval after each step, and keep `PLAN.md` updated after every task.

---

## 3. Accounts & External Setup Checklist

- [x] Google Play Developer account *(owner confirmed, 2026-12-24)*
- [~] Expo / EAS account *(owner prompted to sign up / confirm username)*
- [x] Sentry account & project DSN verified *(2026-12-25: `SentryConnectivityTest` / `REACT-NATIVE-1` confirmed in Sentry; DSN in gitignored `doctor/.env.local`. EAS env vars, Step 1 API SDK, and Step 7 mobile SDK remain unfinished.)*
- [ ] Gemini API key (free tier for dev; switch to paid + $5 budget alert before real users)
- [ ] Neon Postgres project & connection string
- [ ] Clerk application (Google OAuth configured)
- [ ] Pexels API key
- [ ] ImageKit account (Web Proxy origin pointing at `images.pexels.com`)
- [ ] Support email address (for `/delete-account` and `/privacy`)

---

## 4. Step-by-Step Build Plan

### Pre-Step Setup (Real Project State)
- [x] Create Expo SDK 58 project in `doctor/` with dependencies installed *(2026-12-24)*
- [x] Run `npm run reset-project` in `doctor/` (starter files moved to `example/`, clean `src/app/index.tsx` & `_layout.tsx`) *(2026-12-24)*
- [x] Exclude `doctor` in root workspace `tsconfig.json` so root lint stays clean *(2026-12-24)*

### Step 0 — Git Backup, Rename, Config & Core Accounts (One Task at a Time)
- [x] Configure local Git author (`Vijay Barman <vijaybarman738@gmail.com>`) inside `doctor/` *(2026-12-25)*
- [x] Update `doctor/.gitignore` to ignore `.env` and `.env.*`, allow `!.env.example`, keep `example/` ignored *(2026-12-25)*
- [x] Run secret scan on staged files (0 secrets, 0 `.env` files, `example/` ignored) and get owner approval on 21-file list *(2026-12-25)*
- [x] Create initial local commit `6b6d149` (`Initial Expo backup (post-reset)`) on `main` *(2026-12-25)*
- [x] Set `origin` remote to `https://github.com/vijaybarman738-cell/trip-planner.git` *(2026-12-25)*
- [~] Push `main` to private GitHub repo from owner's terminal and confirm `6b6d149` appears on GitHub *(waiting for owner push & confirmation)*
- [ ] Create/approve `PLAN.md` and update `AGENTS.md`, then commit & push
- [~] Task 2: Expo / EAS account sign-in (`eas-cli` setup & login) *(waiting for owner confirmation)*
- [x] Task 3: Sentry account & project DSN verified (`REACT-NATIVE-1`, 2026-12-25; local `.env.local` set, no secrets in Git; EAS env vars + Step 1/Step 7 SDK integration remain unfinished)
- [ ] Task 4: Gemini API key (free tier for dev, test data only)
- [ ] Task 5: Neon Postgres project creation
- [ ] Rename folder `doctor/` → `trip-planner/` and update root `tsconfig.json` exclude
- [ ] Configure `app.json` (`name`, `slug`, Android package ID, `web.output: "server"`) and `.env.example`

### Step 1 — Risk-First Spike: 14-Day Trip on EAS Hosting (NO UI)
- [ ] Verify exact installed versions of `@neondatabase/serverless`, `@google/genai`, `@sentry/cloudflare`, and `zod` via docs/CLI
- [ ] Add `AIProvider` interface + Gemini implementation (`gemini-3.1-flash-lite` default, safety settings enabled)
- [ ] Add minimal secret-header-protected spike `+api.ts` route (no UI) calling Gemini for a 14-day trip, validating JSON, writing a test row to Neon HTTP, and verifying Sentry error capture on EAS Hosting
- [ ] Deploy spike to **EAS Hosting** (with secrets set in EAS env vars)
- [ ] Benchmark latency, token usage, JSON completeness/truncation, DB write time, and Sentry error delivery (compare `gemini-3.1-flash-lite` vs `gemini-3.5-flash-lite` if needed)
- [ ] Decide whether single-request JSON is reliable for 14 days or if chunking/streaming is needed; get owner approval before Step 2

### Phase 1 — Core MVP (Backend First, UI Only After Designs Arrive)

#### Step 2 — Database Schema & AI Safety Helpers
- [ ] Create Neon Postgres schema & migration SQL (`users`, `trips`, `trip_days`, `activities`, `daily_usage`, `content_reports`) with `UNIQUE(user_id, idempotency_key)` and `ON DELETE CASCADE`
- [ ] Apply migration to Neon dev database and verify tables & constraints
- [ ] Implement Gemini prompt guardrails, safety settings, structured output validation schema, and offensive-output flagging helper

#### Step 3 — Clerk Auth, Quotas & Deletion Backend
- [ ] Guide owner through **Clerk** account & Google OAuth setup (env vars in `.env.local` & EAS)
- [ ] Verify exact `@clerk/backend` version and implement Bearer JWT verification helper
- [ ] Implement lazy `users` upsert on first authenticated API call
- [ ] Implement UTC-midnight quota reserve/refund helper (`3 trips/day`, `10 regens/day`)
- [ ] Implement ownership/access-control helpers (`user_id` scoping on every private query)
- [ ] Implement `DELETE /api/account` (hard-deletes Neon user/data + Clerk user, handles partial failures)

#### Step 4 — Remaining Phase 1 API Routes & Image Pipeline
- [ ] Guide owner through **Pexels** API key setup
- [ ] Guide owner through **ImageKit** setup (Web Proxy origin for `images.pexels.com`)
- [ ] Implement server-side Pexels hero lookup + ImageKit proxy URL builder + credit fields + fallback handling
- [ ] Implement `POST /api/trips/generate` (per-user idempotency, reserve/refund quota, cancel-still-saves behavior, safety validation, hero photo)
- [ ] Implement `GET /api/trips`, `GET /api/trips/:id`, and `DELETE /api/trips/:id` (hard delete)
- [ ] Implement `POST /api/reports` (trips, days, activities, and AI-generated sample trips)
- [ ] Configure Sentry PII scrubbing (strip emails, auth tokens, and free-text trip notes) across API error reporting

#### Step 5 — Automated Unit Tests (Phase 1)
- [ ] Unit tests for structured JSON schema validation (valid, malformed, truncated)
- [ ] Unit tests for HTML escaping (XSS safety)
- [ ] Unit tests for quota reserve/refund and UTC midnight rollover
- [ ] Unit tests for per-user idempotency (`user_id + idempotency_key`)
- [ ] Unit tests for cross-user access control
- [ ] Unit tests for Sentry PII scrubbing

#### Step 6 — Design & Remaining Config Gate (NO UI Written Until Approved)
- [ ] Confirm **support email** address for `/delete-account` and `/privacy`
- [ ] Confirm whether bundled sample trips are AI-generated (determines if sample trips need Report button)
- [ ] Receive owner's UI designs for **all Phase 1 mobile screens and states**:
  - Welcome screen & bundled sample trips
  - Google Sign-In prompt
  - Trip generation form (inputs + validation errors)
  - Loading/progress, cancel, and error/retry states
  - Saved trips list & empty state
  - Itinerary detail view (with price/hours disclaimer & Pexels credit)
  - Delete trip confirmation
  - Report content modal/sheet
  - Settings screen (in-app Privacy Policy link + account deletion confirmation)
- [ ] Receive owner's designs for `/privacy` and `/delete-account` HTML pages
- [ ] Ask owner for any missing screen or state before coding UI

#### Step 7 — Phase 1 UI, Sentry Mobile & Android Dev Build
- [ ] Install and verify `@clerk/expo`, `expo-secure-store`, `expo-auth-session`, `expo-crypto`, `expo-web-browser`, and `@sentry/react-native` using Expo tooling + `npx expo-doctor`
- [ ] Implement `/privacy` and `/delete-account` minimal HTML `+api.ts` routes strictly matching owner's designs (support email on `/delete-account`)
- [ ] Implement all Phase 1 mobile screens strictly matching owner's designs
- [ ] Wire `@sentry/react-native` with PII scrubbing (no emails, auth tokens, or trip notes)
- [ ] Build **EAS Android development build** and verify `targetSdkVersion >= 36`
- [ ] Manually test on Android: Google Sign-In, 14-day trip generation, report button (check Neon row), in-app privacy link + web pages, hard delete trip, in-app account deletion (check Neon + Clerk)

### Phase 2 — Editing & Sharing

#### Step 8 — Phase 2 API Routes
- [ ] Implement `POST /api/trips/:id/days/:dayId/regenerate` (uses `10/day` regen quota, reserve/refund)
- [ ] Implement `POST /api/trips/:id/activities/:activityId/regenerate` (uses `10/day` regen quota, reserve/refund)
- [ ] Implement add, remove, and reorder activity endpoints (unlimited; **no** manual editing of existing activity fields)
- [ ] Implement share link toggle (`POST /api/trips/:id/share` / unguessable slug generation / disable)
- [ ] Implement `GET /share/<slug>` backend handler (escaped HTML, no personal details/notes, cache headers, placeholder until owner supplies design)
- [ ] Add unit tests for Phase 2 endpoints (ownership, quota pool separation, share toggle/off, activity ordering)

#### Step 9 — Phase 2 UI & Verification
- [ ] Receive owner's UI designs for Phase 2 controls/states (regenerate day/activity, add/remove/reorder activities, share sheet/toggle, and `/share/<slug>` HTML page)
- [ ] Implement Phase 2 mobile UI and `/share/<slug>` HTML strictly matching owner's designs
- [ ] Manually test on Android: regenerate day/activity, add/remove/reorder activities, enable share link, view `/share/<slug>` without app, disable share link (confirm 404/unavailable)

### Step 10 — Pre-Release Checklist (Google Play)
- [ ] Switch **Gemini** from free tier to **paid tier** and set **$5/month budget + budget alert**
- [ ] Remove temporary Step 1 spike route and any dev-only flags/logs
- [ ] Verify EAS production env vars (all secrets set; zero secrets in repo)
- [ ] Verify production Android AAB build has `targetSdkVersion >= 36`
- [ ] Verify live HTTPS URLs: `/privacy` (non-PDF, names app/developer) and `/delete-account` (support email, works logged out)
- [ ] Complete Google Play **Data Safety** form matching `/privacy` exactly (including account deletion URL)
- [ ] Run full automated test suite + `npx expo-doctor` + typecheck/lint
- [ ] If Google Play account is personal: run **Closed Testing** with at least **12 active testers** opted in continuously for **14 consecutive days**
- [ ] Submit to Google Play Production review
