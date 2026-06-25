# StartupSync

StartupSync is a mobile-first network for founders, builders, investors, and startup hiring teams. The product combines trusted profiles, startup discovery, jobs, messaging, curated events, and explainable matching in one Next.js application.

## What is implemented

- Progressive, resumable onboarding with role, goal, and founder-stage requirements.
- Public/member/private profile visibility and public/member/connection/private post visibility enforced with Supabase RLS.
- Per-contact visibility for email, website, LinkedIn, X, and GitHub.
- Layered verification signals with manual trusted-badge review.
- Reporting, blocking, moderation queues, audit records, and DB-backed rate limits.
- Typed, paginated search across founders, startups, jobs, and posts.
- Granular notification preferences with mandatory security, billing, and account notices.
- Supabase Realtime messaging and notifications.
- Curated events with capacity, RSVP, waitlist, and attendee privacy.
- Constructive achievements and opt-in, rolling leaderboards.
- Stripe Checkout, customer portal, signed webhooks, idempotent event processing, and server-side entitlements.
- Installable PWA shell, offline fallback, update handling, responsive navigation, reduced motion, and text-scale preferences.
- Account data export and permanent account deletion.
- Transparent matching explanations and a public [AI transparency page](/ai-transparency).

## Stack

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS, Framer Motion, Radix primitives
- Supabase Postgres, Auth, RLS, Realtime, and Storage
- Stripe subscriptions
- Vitest, Testing Library, Playwright, and axe

## Local setup

Requirements: Node `22.16.x`, npm 10+, and a Supabase project.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Required environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ADMIN_EMAILS=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_FOUNDER=
STRIPE_PRICE_RECRUITER=
```

Apply migrations in order, including:

```text
supabase/migrations/20260619182838_public_launch_foundation.sql
```

Configure Stripe to send these events to `/api/webhooks/stripe`:

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`

## Quality gates

```bash
npm run type-check
npm run lint
npm test
npm run test:coverage
npm run build
npm run test:e2e:install
npm run test:e2e
npm audit
```

Authenticated Playwright journeys use `E2E_USER_EMAIL` and `E2E_USER_PASSWORD`. Public accessibility and PWA tests do not require credentials.

## Security model

- All public-schema launch tables have RLS enabled.
- Newly exposed tables receive explicit Data API grants.
- User-owned writes validate identity and ownership server-side.
- Billing state can only change through service-role webhook processing or explicit admin actions.
- Contact methods live in row-level records, so each method has an enforceable audience.
- Stripe signatures are verified against the raw request body, and event IDs are stored before processing.
- Blocking is checked before new connections and conversations.
- Account deletion revokes sessions before deleting the auth user.

See [docs/architecture-plan.md](docs/architecture-plan.md) for system boundaries and [app/privacy/page.tsx](app/privacy/page.tsx) for the product’s privacy controls.
