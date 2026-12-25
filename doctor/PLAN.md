# Trip Planner — Simplified Learning Plan

> **Important for humans and AI assistants:** Read this file before starting any work. Update the checkboxes after every completed task. Do **not** mark a task `[x]` until it has been tested and confirmed by the project owner, and always include the completion date (`YYYY-MM-DD`). Never store secrets, API keys, tokens, or passwords in this file. If the plan needs to change, ask the owner first and record the approved change in Section 2.

**Checkbox Legend**
- `[ ]` Not started
- `[~]` In progress
- `[x]` Completed (tested & owner-confirmed, with date)

**Current Folder Note:** The active app is the Expo project in **`doctor/`**. All app changes go in `doctor/`, never in the outer root Vite files.

---

## 1. Current Spec — Now (Learning MVP)

### Goal
A learning project running on **free tiers only**, locally with **Expo Go** + local Expo Router API routes (`+api.ts`) via `npx expo start`:
1. **Authentication:** Clerk (`@clerk/expo` v4). Temporary **email-code (OTP) sign-in** for Expo Go testing (with Sign Out button). Google `useSSO` stays wired in code for a later development build (Apple tried, deferred until Apple credentials exist).
2. **Trip Form:** Destination (free text), trip length (3–14 days), optional start date, traveler type, budget tier, pace, interests, optional notes.
3. **AI Itinerary Generation:** Gemini free tier (**test data only**) returning validated structured JSON behind a swappable `AIProvider` interface, with loading state, cancel, retry, and a reminder to verify opening hours and prices before visiting.
4. **Save & View Trips:** Save generated trips to **Neon Postgres** (free tier, normalized tables: `users`, `trips`, `trip_days`, `activities`), view saved trips, and hard-delete trips (with confirmation).

### Environment & Auth Strategy
- **Run target:** Expo Go on device/emulator + local `+api.ts` routes via `npx expo start` (no Expo account, no EAS builds, no EAS Hosting right now).
- **Auth key handling:** Read `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` from `doctor/.env.local` (never hardcoded, never committed).
- **Fallback rule:** If Google `useSSO` fails in Expo Go due to redirect/scheme limits, **stop and explain why before trying anything else**. (If Clerk works, use the verified Clerk user ID for backend routes; otherwise use a strictly dev-only temporary test user guarded against `NODE_ENV === "production"`.)
- **Secrets rule:** Never commit `.env` / `.env.local` and never paste private secrets (Gemini, Neon, Clerk secret key, etc.) into chat. Keep `.env.example` updated with empty placeholders only.
- **UI rule:** Owner supplies UI designs in `doctor/design/`. Do **not** invent screens, colors, fonts, or layouts — ask for any missing screen or state before writing UI code.

### Data Model (Now — Neon Postgres, Normalized)
- `users`: `id`, `clerk_user_id` (`UNIQUE`), `created_at`, `updated_at`
- `trips`: `id`, `user_id` (FK → `users.id` `ON DELETE CASCADE`), `title`, `destination`, `days_count` (`CHECK` 3..14), `start_date` (nullable), `traveler_type`, `budget_tier`, `pace`, `interests`, `notes` (nullable), `created_at`, `updated_at`
- `trip_days`: `id`, `trip_id` (FK → `trips.id` `ON DELETE CASCADE`), `day_number`, `title`, `summary`, `created_at`, `updated_at` (`UNIQUE(trip_id, day_number)`)
- `activities`: `id`, `trip_day_id` (FK → `trip_days.id` `ON DELETE CASCADE`), `position`, `time_slot`, `title`, `neighborhood`, `description`, `duration_minutes`, `estimated_cost_usd`, `category`, `created_at`, `updated_at`

### Accounts & External Setup (Now)
- [x] Google Play Developer account *(owner confirmed, 2026-12-24 — not used until Later)*
- [x] Sentry account & project DSN verified *(2026-12-25: `SentryConnectivityTest` / `REACT-NATIVE-1` confirmed; DSN in gitignored `doctor/.env.local`. SDK integration remains unfinished.)*
- [x] Clerk account & `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` *(2026-12-25: email-code sign-in verified in Expo Go; key in owner's local `doctor/.env.local`. Google `useSSO` remains pending a development build.)*
- [~] Gemini API key (free tier, test data only — owner added `GEMINI_API_KEY` to local `doctor/.env.local`, pending first live route test)
- [ ] Neon Postgres project (free tier)

---

## 2. Approved Plan Changes

1. **Android-first, Google priority (v1):** Apple Sign-In/token revocation, Universal Links, iOS testing, and TestFlight deferred.
2. **In-app "Report" button & AI safety:** Moved to **Later** in simplified learning plan.
3. **Per-user idempotency (`UNIQUE(user_id, idempotency_key)`):** Moved to **Later** with production hardening.
4. **Gemini tiers & budget:** Free tier for dev (test data only); paid tier + $5/month budget alert moved to **Later** before real users.
5. **Strict UI gate:** Owner provides UI designs in `doctor/design/`. Wait for designs before inventing any UI.
6. **Secrets rule:** Never commit `.env.local` or paste private keys in chat.
7. **Simplified learning plan (2026-12-25):** No Expo account, EAS builds, or EAS Hosting for now; run in **Expo Go** with local `+api.ts` routes; free tiers only; Play Store, `/privacy`, `/delete-account`, `/share/<slug>`, Pexels/ImageKit, quotas, Report button, and Phase 2 editing moved to **Later**.
8. **Clerk moved to Now (2026-12-25):** Kept `@clerk/expo` + `useSSO` Google/Apple buttons on the welcome screen. **Update (2026-12-25):** Google `useSSO` hung after tapping Continue in Expo Go (`exp://` callback), so Google sign-in is paused and pending a development build. Added temporary **email-code (OTP) sign-in** (`email-auth.tsx` + `"Continue with Email"` link) matching `design-system.png` for Expo Go testing, keeping the Sign Out button.

---

## 3. Step-by-Step Build Plan — Now

### Pre-Step Setup (Real Project State)
- [x] Create Expo SDK 58 project in `doctor/` with dependencies installed *(2026-12-24)*
- [x] Run `npm run reset-project` in `doctor/` (starter files moved to `example/`) *(2026-12-24)*
- [x] Exclude `doctor` in root workspace `tsconfig.json` *(2026-12-24)*
- [x] Configure local Git author (`Vijay Barman <vijaybarman738@gmail.com>`), update `doctor/.gitignore`, create initial commit `6b6d149` and `4de8c7f`, set `origin` to `https://github.com/vijaybarman738-cell/trip-planner.git` *(2026-12-25)*
- [x] Save reference design images in `doctor/design/` (`app-ui-design-inspiration.png`, `auth-ui-design.png`, `design-system.png`, `auth-screen-bg-img.png`) *(2026-12-25)*
- [x] Install & verify **NativeWind v4.2.7** in `doctor/` (Tailwind CSS v3.4, Babel, Metro, `global.css`, `nativewind-env.d.ts`, Android export passed) *(2026-12-25)*
- [x] Build welcome/auth screen UI matching `doctor/design/auth-ui-design.png` using `auth-screen-bg-img.png` *(2026-12-25 — owner approved appearance)*
- [~] Push latest commits from `doctor/` to private GitHub repo (`vijaybarman738-cell/trip-planner`) *(awaiting owner confirmation)*

### Step 0 — Auth Test & Free-Tier Setup (One Task at a Time)
- [~] Wire `@clerk/expo` (`4.18.11`) + `useSSO` + `tokenCache` + `sso-callback` route + temporary Sign Out test view in `doctor/` *(kept for later development build; Google `useSSO` paused in Expo Go)*
- [x] Temporary Clerk **email-code (OTP)** sign-in (`doctor/src/app/email-auth.tsx` + `"Continue with Email"` link on welcome screen) *(2026-12-25: verified working in Expo Go by owner)*
- [ ] Google sign-in (`useSSO`) verification — **pending a development build** (hung after Continue on Google's screen in Expo Go; paused)
- [~] Create free-tier **Gemini API key** (added to owner's local `doctor/.env.local`, pending route verification)
- [ ] Create free-tier **Neon Postgres** project (add `DATABASE_URL` to `doctor/.env.local`)
- [x] Verify `@google/genai` (`^2.4.0`) and `zod` for backend Gemini route *(2026-12-25; `@neondatabase/serverless` pending Neon step)*
- [ ] Optional: decide whether to rename `doctor/` → `trip-planner/` now or keep `doctor/`

### Step 1 — Local Gemini Trip Generation Route (No DB Yet)
- [~] Add `AIProvider` interface + Gemini implementation (`gemini-3.5-flash-lite` free-tier low-cost default via `ai.interactions.create`)
- [~] Add local `+api.ts` route (`POST /api/trips/generate`) validating structured JSON with Zod *(pending owner test in Expo Go)*
- [ ] Check latency, token usage, and truncation (including 14-day trips)

### Step 2 — Core Schema & Local API Routes
- [ ] Create & apply normalized Neon schema (`users`, `trips`, `trip_days`, `activities`)
- [ ] Implement auth helper (Clerk JWT verification via `@clerk/backend`, or dev-only guarded test user if Expo Go SSO is deferred)
- [ ] Implement `GET /api/trips`, `GET /api/trips/:id`, and `DELETE /api/trips/:id` (plus Neon save on generate)
- [ ] Add unit tests for structured JSON validation and cross-user access control

### Step 3 — Design Gate for Core Screens
- [x] Receive designs for Home (`home-screen-ui.png`) and Trip Planner (`02-trip-planner.png`) *(2026-12-25)*
- [ ] Receive / confirm designs for remaining core screens & states (saved trips list + empty state, delete confirmation)

### Step 4 — Core UI & End-to-End Local Testing (Expo Go)
- [x] Build Home screen (`doctor/src/app/(tabs)/index.tsx`) and NativeTabs bar *(2026-12-25 — owner confirmed)*
- [x] Build Trip Planner screen (`doctor/src/app/(tabs)/planner.tsx`) with all fields, validation, loading state, and labelled sample itinerary *(2026-12-25 — owner confirmed working on phone)*
- [~] Connect Trip Planner screen to live Gemini `+api.ts` route with loading, cancel, error, retry, and hours/prices note *(pending owner test in Expo Go)*
- [ ] Manually test end-to-end: trip form → Gemini generation (including 14-day trip) → save to Neon → view trips → hard-delete trip

---

## 4. Later (Deferred Until After Learning MVP)

Nothing below is deleted—moved here so the learning MVP stays small and free:

### Hosting, Builds & Paid Production Prep
- [ ] Expo / EAS account setup & linking (`eas-cli`)
- [ ] EAS development builds (required for custom `doctor://` scheme OAuth redirects, native Google/Apple sign-in, and native Sentry crashes)
- [ ] EAS Hosting deployment (Cloudflare Workers V8 runtime) & 14-day timeout benchmark on Workers
- [ ] `@sentry/cloudflare` server integration & `@sentry/react-native` full native crash reporting + PII scrubbing (strip emails, auth tokens, trip notes) + unit tests
- [ ] Switch Gemini from free tier to **paid tier** with **$5/month budget + budget alert**
- [ ] Rename `doctor/` → `trip-planner/` (if deferred above) and remove dev-only test guards

### Google Play, Legal Pages & Account Lifecycle
- [ ] Public HTTPS `GET /privacy` page (non-PDF) & in-app Privacy Policy link
- [ ] Public HTTPS `GET /delete-account` page (support email, works logged out) & in-app account deletion (Neon + Clerk)
- [ ] Google Play Data Safety form, `targetSdkVersion >= 36` check, Closed Testing (12 active testers / 14 consecutive days if personal account), Production submission
- [ ] Apple Developer account, Apple Sign-In (`oauth_apple`), Apple token revocation, Universal Links, iOS testing, TestFlight

### Extra Product Features
- [ ] Bundled static sample trips + welcome/onboarding preview flow
- [ ] Per-user idempotency (`UNIQUE(user_id, idempotency_key)`)
- [ ] Daily UTC-midnight quotas (`3 new trips/day`, `10 regenerations/day`) with reserve/refund logic + unit tests
- [ ] In-app **Report** button & `content_reports` table + Gemini safety hardening/output flagging
- [ ] **Pexels API** hero photo lookup + **ImageKit** Web Proxy (`images.pexels.com`) + photo credit display + 404 fallback
- [ ] Phase 2: regenerate single day, regenerate single activity
- [ ] Phase 2: manually **add, remove, and reorder** activities (no manual editing of existing activity fields)
- [ ] Phase 2: toggleable read-only share links (`GET /share/<slug>`, unguessable slug, escaped HTML, HTML escaping unit tests, "Open in App / Get the App" banner)
