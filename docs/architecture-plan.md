# Startup Networking & Hiring Platform — Architecture Plan (Current)

> **Stack**: Next.js 16 App Router · TypeScript · Tailwind CSS · Supabase (PostgreSQL + Auth + Realtime) · Stripe
> **Supabase Project**: `bssovmjmqgzsdegiluut.supabase.co`
> **Status**: Updated to match current repository implementation

---

## 1. Folder Structure (Current)

```text
startup-networking/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   ├── reset-password/page.tsx
│   │   └── layout.tsx
│   ├── (marketing)/
│   │   ├── page.tsx                    # Landing page (live DB-backed stats)
│   │   ├── community/page.tsx
│   │   ├── docs/page.tsx
│   │   ├── events/page.tsx
│   │   ├── changelog/page.tsx
│   │   └── ...
│   ├── (dashboard)/
│   │   ├── layout.tsx                  # Sidebar + topbar shell + auth gating
│   │   └── dashboard/
│   │       ├── page.tsx
│   │       ├── feed/page.tsx
│   │       ├── startups/
│   │       ├── jobs/
│   │       ├── founders/
│   │       ├── messages/
│   │       ├── notifications/page.tsx
│   │       ├── community/page.tsx
│   │       ├── repos/
│   │       ├── launches/page.tsx
│   │       ├── ai-shipyard/page.tsx
│   │       ├── settings/page.tsx
│   │       └── admin/page.tsx
│   ├── auth/callback/route.ts          # OAuth callback exchange
│   ├── onboarding/page.tsx
│   ├── onboarding/layout.tsx
│   ├── startups/[id]/page.tsx
│   ├── jobs/[id]/page.tsx
│   ├── founders/[id]/page.tsx
│   ├── s/[slug]/page.tsx               # Public startup page
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── layout/                         # Sidebar, Topbar
│   ├── social/                         # Feed + posts
│   ├── messaging/                      # Thread UI
│   ├── startups/                       # Startup cards/forms
│   ├── founders/                       # Founder cards/actions
│   ├── jobs/
│   ├── marketing/                      # LiveStats
│   └── ui/
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── guards.ts                   # requireUser / redirectIfAuthenticated
│   ├── actions/                        # auth/startup/profile/job/message/social/admin
│   ├── queries/                        # founder/job/message/startup read models
│   ├── validations/schemas.ts
│   └── utils/
├── src/
│   ├── domain/                         # entities, services, ports
│   ├── infra/                          # Supabase repositories, adapters
│   └── config/dependencies.ts          # DI wiring
├── supabase/migrations/
│   ├── 001_initial_schema.sql
│   ├── 002_social_ecosystem.sql
│   └── 003_ai_shipyard.sql
├── middleware.ts
└── types/
```

---

## 2. App Architecture

```mermaid
graph TD
    subgraph Client
        A[App Router Pages] --> B[Client Components]
        B --> C[UI Layer]
        B --> D[Realtime Hooks/Clients]
    end

    subgraph Server
        E[Server Components] --> F[lib/queries]
        E --> G[lib/actions]
        G --> H[Validation Schemas]
        F --> I[Supabase Server Client]
        G --> I
    end

    subgraph Domain
        J[src/domain Ports/Services] --> K[src/infra Repositories]
        K --> I
    end

    subgraph Supabase
        I --> L[PostgreSQL + RLS]
        I --> M[Auth]
        I --> N[Realtime]
    end
```

### Key Architectural Decisions (Current)

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Mutations | Next.js Server Actions (`lib/actions`) | Type-safe server-side writes with revalidation |
| Reads | Server Components + `lib/queries` or repository layer | Minimized client JS for data pages |
| Auth | Supabase Auth + middleware + server guards | SSR-safe sessions + defense-in-depth route protection |
| Realtime | Supabase Realtime channels | Messaging + live dashboard/landing updates |
| Validation | Zod (`lib/validations/schemas.ts`) | Shared constraints for form/server boundaries |
| Architecture style | Clean/Hexagonal in `src/` + App Router delivery | Separation of domain logic from framework details |

---

## 3. Database Tables (Implemented)

Primary tables (from migrations):

- `profiles`
- `startups`
- `startup_members`
- `jobs`
- `applications`
- `connections`
- `follows`
- `message_threads`
- `thread_participants`
- `messages`
- `notifications`
- `tags`
- `startup_tags`, `job_tags`, `profile_tags`
- `bookmarks`
- `posts`, `post_likes`, `comments`, `comment_likes`
- `repositories`, `launches`, `launch_votes`, `milestones`
- `channels`, `channel_members`, `channel_messages`

Notable implemented conventions:

- UUID primary keys
- `created_at` and most major tables with `updated_at`
- RLS enabled across core entities
- trigger-based profile auto-creation from `auth.users`
- text search/trigram indexes on key discovery fields

---

## 4. Authentication & Route Protection (Current)

```mermaid
sequenceDiagram
    participant U as User
    participant MW as middleware.ts
    participant AL as (auth) layout
    participant DL as (dashboard) layout
    participant SA as Server Actions
    participant SB as Supabase Auth

    U->>AL: Visit /login or /signup
    AL->>SA: submit sign-in / sign-up
    SA->>SB: auth operation
    SB-->>SA: session cookie
    SA-->>U: redirect to dashboard or next

    U->>MW: Request /dashboard/* or /onboarding
    MW->>SB: getUser() + refresh
    alt no session
      MW-->>U: redirect /login?next=...
    else session ok
      MW-->>DL: allow
    end

    DL->>SB: requireUser() guard
```

### Access Rules

| Route Pattern | Access |
|---------------|--------|
| `/(marketing)/*`, `/`, `/s/[slug]`, public content pages | Public |
| `/(auth)/*` | Guest-oriented; authenticated users redirected to dashboard |
| `/dashboard/*` and `/onboarding` | Auth required (middleware + server guard) |
| `/auth/callback` | Public OAuth callback route |

---

## 5. Current Feature Surfaces

### Discovery & Social
- Feed, posts, likes/comments, founder/startup discovery, search.

### Startup & Hiring
- Startup CRUD and detail pages.
- Job posting and browsing.
- Applications and status flows.

### Messaging & Notifications
- Direct threads and messages.
- Notifications and read-state actions.

### Profile & Settings
- Editable profile fields, network preferences, connection requests.
- Account actions (sign out, password reset entry points).

### AI Layer
- `src/domain/services` + adapters (Gemini-backed surfaces and AI shipyard routes).

### Public Launch Foundation
- Progressive onboarding uses `onboarding_completed_at`; optional bio and location no longer gate the dashboard.
- Profile and post visibility is enforced in Postgres policies.
- Contact methods are stored as one row per method, allowing RLS to enforce individual audiences.
- Verification and moderation writes are user-scoped; admin decisions use a service-role client only after an email allowlist check.
- Search uses a validated `SearchInput` contract and opaque cursor.
- Stripe webhooks are the source of truth for billing tier and subscription status.
- Events, achievements, product analytics, feature flags, and preferences are first-party tables with explicit Data API grants.

---

## 6. State Management Plan (Current)

### Principle: Server-First, Realtime Where Needed

- **Server state**: fetched via Server Components and `lib/queries`.
- **Mutation state**: Server Actions + `revalidatePath`.
- **UI state**: local component state and small stores (`stores/`) where needed.
- **Realtime state**: Supabase subscriptions (messages, notifications, landing live counters).
- **URL state**: search/filter/pagination on list pages.

### Revalidation & Realtime

- Writes call `revalidatePath` on affected surfaces.
- Messaging/notification/live counters use Realtime updates with periodic fallback refresh.
- Landing stats are DB-backed only (no hardcoded/fake counters).

---

## 7. Environment Variables (Current Required)

```env
NEXT_PUBLIC_SUPABASE_URL=https://bssovmjmqgzsdegiluut.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ADMIN_EMAILS=<comma-separated-admin-emails>
```

---

## 8. Notes and Migration Reality

- This architecture reflects the **implemented** schema and route groups in the current repository.
- Existing earlier planning terms such as `(platform)` have been replaced by the actual `(dashboard)` grouping.
- Any future schema changes should be captured via new `supabase/migrations/*.sql` files and this document should be versioned alongside those migrations.

---

## 9. API & Action Boundaries

### Server Actions (Write Layer)
- Keep all user-initiated writes in `lib/actions/*` grouped by domain:
  - `auth`, `profile`, `startup`, `job`, `message`, `social`, `admin`.
- Each action follows this order:
  1. `requireUser()` where auth is needed.
  2. Input validation with Zod schema.
  3. Domain/business rule checks (ownership, role, limits).
  4. Supabase write operation.
  5. `revalidatePath` for impacted routes.

### Query Layer (Read Models)
- Place page-focused reads in `lib/queries/*`.
- Keep queries composable and shaped for UI to avoid post-processing in components.
- Prefer server-side pagination for large discovery surfaces.

### Domain Layer (`src/domain`)
- Core business rules remain framework-agnostic.
- Repositories in `src/infra` implement domain ports and isolate Supabase specifics.

---

## 10. Security Checklist (Operational)

- RLS enabled on all user-content tables.
- Route-level auth via middleware + server-guard auth checks.
- Validate all external input with Zod before DB access.
- Never trust client-provided role/ownership fields.
- Restrict service-role usage to server-only utilities and admin flows.
- Store secrets in environment variables only (`.env.local`, platform secrets).
- Add `npm audit` checks before release and during CI.

---

## 11. Testing Strategy

### Unit Tests
- Domain services in `src/domain/services/*`.
- Validation schemas in `lib/validations/schemas.ts`.
- Utility functions in `lib/utils/*`.

### Integration Tests
- Server actions with mocked auth/session boundaries.
- Repository methods that touch Supabase query builders.

### E2E Tests (Playwright)
- Auth flow: sign-up, sign-in, sign-out.
- Onboarding and dashboard access protection.
- Core flows: create startup, post job, send message, interact with feed.

### Suggested Commands

```bash
npm run test
npm run lint
npm run build
```

---

## 12. Observability & Reliability

- Add structured server logging around action failures and auth boundary failures.
- Track key product metrics:
  - signups/day
  - startup creation conversion
  - job posting conversion
  - message send success rate
- Capture realtime channel error/reconnect events client-side for debugging.
- Add graceful fallbacks for realtime-dependent UIs (periodic refetch).

---

## 13. Deployment Topology

### Runtime
- Next.js App Router deployment (Vercel-compatible SSR/Edge mix where needed).
- Supabase managed backend (Postgres/Auth/Realtime).

### Environments
- `local`: developer machine + shared Supabase project.
- `preview`: per-branch frontend previews.
- `production`: stable domain + production secrets.

### Release Flow
1. Merge to main.
2. Run lint/test/build checks.
3. Apply pending SQL migrations.
4. Deploy frontend.
5. Smoke-test auth, dashboard, and messaging.

---

## 14. Roadmap (Near-Term)

1. Add full-text + faceted search across startups/founders/jobs.
2. Harden admin moderation tooling for posts/comments/reports.
3. Improve notifications with batching and preference controls.
4. Expand AI shipyard surfaces with usage limits and audit logging.
5. Introduce performance budget and query-level monitoring dashboard.
