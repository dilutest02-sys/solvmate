# Solvmate V1 Production Launch Runbook

Operator checklist for promoting Solvmate V1 (Multi-Course LMS, Owner Lab Studio, AI-Agent API, and Student Course Mini-App) to Production with low Asia latency.

## 1. Co-located Asia Regions

Create Production infrastructure in matching Singapore regions so every API call stays close to Postgres and learners in India/Asia:

- **Neon PostgreSQL (Production):** AWS `ap-southeast-1` (Singapore)
- **Vercel Production Function Region:** `sin1` (Singapore) — configure under Vercel Project Settings → Functions (keep Preview aligned with staging Neon `us-east-2` until staging is retired)

## 2. Required Vercel Production Environment Variables

Set these in **Vercel → Project Settings → Environment Variables → Production**:

| Variable | Notes |
| --- | --- |
| `DATABASE_URL` | Pooled Neon Production URL (`ap-southeast-1`, `sslmode=require`) |
| `DIRECT_URL` | Direct (non-pooled) Neon Production URL for Prisma CLI if ever needed |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | Production Clerk publishable key (public build-time value) |
| `CLERK_SECRET_KEY` | Matching Production Clerk secret key (server-only) |
| `CLERK_AUTHORIZED_PARTIES` | Exact allowed Production web origins (comma-separated, e.g. `https://solvmate.vercel.app`) |
| `FOUNDER_EMAIL` | Founder/Owner email for initial Owner bootstrap |
| `LAB_DELIVERY_KEY` | Fresh 32-byte base64 AES-256-GCM key for Production delivery vault (distinct from staging) |
| `SOLVMATE_TENANT_ID` | Production tenant identifier (e.g. `solvmate_main`) |
| `SOLVMATE_TENANT_NAME` | Display name for the tenant (optional if defaulted) |

> Keep Vercel **Production** publicly accessible (do NOT enable Vercel Authentication protection on Production domains).

## 3. GitHub `production` Environment & Migration Workflow

1. In GitHub → **Settings → Environments → `production`**, configure required reviewers (recommended) and add:
   - `DATABASE_URL` (Production Neon pooled URL)
   - `DIRECT_URL` (Production Neon direct URL)
2. Ensure `main` has all reviewed changes merged and GitHub Actions `CI` (`ci.yml`) is green.
3. Open **Actions → Migrate Solvmate production → Run workflow**:
   - Branch: `main`
   - Input `confirm`: `MIGRATE_PRODUCTION`
4. Verify the job succeeds on `npm run db:validate`, `npm run db:migrate`, and `npm run db:status`.

## 4. Bootstrap the Production Owner

From a trusted operator shell pointed at Production (`DATABASE_URL` + `FOUNDER_EMAIL` loaded safely, never committed):

```sh
npm run identity:bootstrap-owner -- --clerk-user-id=user_...
npm run identity:owner-status -- --clerk-user-id=user_...
```

Confirm the account resolves as `kind: "teacher"`, `isOwner: true`, with active membership on the Production tenant.

## 5. Deploy Production & Smoke Check

```sh
npm exec --yes --package=vercel@65.16.0 -- vercel deploy --prod --scope itsadilkp-3247 --yes
npm run test:deployment -- https://<prod-domain>
```

Verify:
- Public visitors reach `/sign-in` without a Vercel Authentication login wall.
- `/api/health` returns `200` with `x-request-id` and `cache-control: no-store`.
- Anonymous probes to `/api/auth/me`, `/api/onboarding`, and `/api/students/.../activate` fail closed with `401`.
- Structured 5xx errors (if any) appear in Vercel Logs as JSON `event: "api.unhandled_error"` with `requestId` only.

## 6. Publish Course #1 (`how_to_learn_v1`) via Agent API

1. Sign in to `https://<prod-domain>/lab-studio` as Owner.
2. Open **AI Agent API** tab → generate a Production API key (copy it once).
3. Store `SOLVMATE_AGENT_KEY=sk_solv_...` in your local `.env.local` (never commit, never pass via CLI flags).
4. Validate first with `--dry-run`, then publish all 4 lessons + 8 server-graded MCQs in one command:

```sh
npm run agent:push-course -- --dry-run --origin https://<prod-domain> --publish
npm run agent:push-course -- --origin https://<prod-domain> --publish
```

## 7. First Student Acceptance Test

1. Sign up a test student on `https://<prod-domain>`.
2. Complete onboarding → verify redirected to `/pending-activation`.
3. As Owner in Lab Studio → **Students & Access**, activate the student and assign **Brain Mastery: How to Learn**.
4. As Student, verify `/student` shows only the assigned course, play through Lesson 1 (HTML5 game + 2 MCQs), verify sequential unlock opens Lesson 2, and test mobile navigation speed back and forth.
