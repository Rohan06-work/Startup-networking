# StartupSync Codemap

## Architecture
This project follows a **Clean/Hexagonal architecture** with Next.js App Router as the delivery layer and Supabase as the primary backend platform.

### Layers
- **`src/domain`**: Core business entities, service logic, and ports.
  - `entities/`: domain models (Profile, Startup, Job, Post, etc.).
  - `services/`: platform logic (Synergy, Momentum).
  - `ports/`: repository/service interfaces.
- **`src/infra`**: Adapters and repository implementations.
  - `db/`: Supabase-backed repositories.
  - `adapters/`: external providers (Gemini).
- **`src/config`**: dependency wiring and composition root.
- **`lib/`**: app-facing integrations.
  - `supabase/`: browser/server clients, middleware integration, and route guards.
  - `actions/`: Next.js server actions (auth, profile, startup, messaging, admin).
  - `queries/`: server-side read models used by dashboard/marketing pages.
- **`app/`**: Next.js App Router delivery layer.
  - `(marketing)`: public landing and content pages.
  - `(auth)`: login/signup/forgot/reset flows.
  - `(dashboard)`: authenticated product experience.
  - `middleware.ts`: session refresh + route-level access enforcement.

## Identity and Access
- **Supabase Auth** powers email/password and OAuth sign-in.
- **Server-side guards** in layouts enforce auth invariants:
  - authenticated-only for dashboard/onboarding.
  - redirect authenticated users away from auth pages.
- **Middleware** performs token refresh and protects route prefixes (`/dashboard`, `/onboarding`) with `next` redirect support.

## Data and Realtime
- **Postgres + RLS (Supabase)** is the source of truth for profiles, startups, jobs, messaging, and notifications.
- **Realtime subscriptions** are used for live UX surfaces (messaging and landing-page live counts).
- **Landing page stats** now use strict DB-backed counts only (no hardcoded metrics), with realtime + periodic refresh.

## Current Product Surfaces
- **Discovery and Network**: startups, founders, feed, and search.
- **Hiring**: jobs, applications, startup hiring workflows.
- **Communication**: direct messaging threads and notifications.
- **Profile and Settings**: editable public profile, connection preferences, account details, and auth-related actions.
- **AI Assistance**: Synergy/Momentum service layer powered by Gemini adapter.
