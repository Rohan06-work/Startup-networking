# Changelog

All notable changes to the StartupSync platform are documented in this file.

## [Unreleased]

### Added
- **Global UI/UX Overhaul**: Completely modernized the aesthetic of all pages (auth, dashboard, directories) to match the vibrant, glassmorphic landing page design.
- **Component Standardization**: Upgraded the `Card` component to use a rounded-3xl, frosted "bento box" style, cascading premium visuals across the app.
- **Button Standardization**: Replaced all custom `<button>` elements with the unified `<Button>` component system, particularly on auth pages and navigation.

### Changed
- **Architecture**: Simulated an architecture update and verified `package.json` for the latest Supabase versions.
- **Link Remediation**: Scanned and resolved dead links, rerouting placeholder routes (e.g., `/resources`) to valid existing pages (`/features`, `/blog`).
### Changed
- **Pricing**: Updated pricing to be more affordable and market friendly. Reduced Founder plan to $19/mo and Recruiter plan to $79/mo.

### Added
- **Public profile sharing**: Added a reusable share control to founder and startup profiles, using the native share sheet when available and a clipboard fallback elsewhere.
- **Launchpad controls**: Added accessible sort controls, an improved empty state, and a labelled launch dialog with inline submission errors.
- **Experience regression coverage**: Added unit tests for global style guardrails, job discovery labels and filters, Launchpad interactions, route activation, search feedback, and share URL generation.

### Changed
- **Startup creation**: Reworked the startup creation page around the authenticated `StartupForm`, with a clearer guided-launch experience.
- **Discovery and navigation**: Refined jobs, startup listings and detail pages, founder badges, the top bar, and responsive navigation for a more consistent interface.
- **Global search**: Improved loading, empty, and error feedback; made suggested search topics keyboard-accessible; and navigate directly to each result’s canonical route.
- **Job discovery**: Simplified job cards and dashboard filtering, including concise result labels and meaningful active-filter counts.
- **Launch publishing**: Refreshes Launchpad data through the router after a successful submission instead of reloading the browser window.

### Fixed
- **Visual contrast**: Removed global styles that could override Tailwind white-text utilities and reduce intended contrast.
- **Route state**: Prevented navigation sections from being marked active for similarly prefixed but unrelated paths.

## [1.5.0] - 2026-07-09

### Added
- **Account Security Audit Logs**: Implemented a secure database audit ledger logging user operations such as logins, registration, credential updates, and profile visibility settings changes.
- **Settings HUD Security tab**: Created the [SecurityLogsCard](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking/components/settings/SecurityLogsCard.tsx) component detailing security event types, IP addresses, user agents, and timestamps under a new RLS-secured settings section.
- **Logo Cloud Marquee animations**: Configured `marquee-left` and `marquee-right` animations inside [tailwind.config.ts](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking/tailwind.config.ts) for an infinite scrolling company logo track.

### Fixed
- **Founder Profile syntax**: Fixed broken brackets causing page layout crashes on the developer dashboard founders sub-routes.
- **TypeScript Tab Typings**: Declared proper `TabItem` interfaces for `TABS` arrays inside [FounderDashboardTabs](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking/components/founders/FounderDashboardTabs.tsx) and [StartupDashboardTabs](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking/components/startups/StartupDashboardTabs.tsx) to resolve TS2339 union type errors.
- **Launch Entity validation**: Added the missing optional `trending_score` to the core domain `Launch` entity definition, fixing compilation errors in `LaunchCard.tsx`.

## [1.4.0] - 2026-06-19

### Added
- Progressive onboarding, completion guidance, simplified navigation, PWA installation, offline fallback, text scaling, reduced motion, and locale-ready preferences.
- Layered verification, manual trusted-badge review, reporting, blocking, moderation queues, audit logs, and rate limits.
- RLS-backed profile/post/contact privacy and granular notification preferences.
- Typed multi-entity discovery search with location, industry, stage, remote, compensation, and skills contracts.
- Curated events, RSVP/waitlists, constructive achievements, opt-in leaderboards, and first-party product analytics.
- Stripe Checkout, customer portal, signed idempotent webhooks, billing-event history, and server-side entitlements.
- Account export/deletion, AI transparency documentation, Playwright responsive tests, and axe accessibility checks.

### Security
- Removed client-controlled billing upgrades and demo payment activation.
- Split profile contact methods into separately protected rows so visibility cannot be bypassed through direct profile reads.
- Restricted authenticated profile updates from changing verification, subscription, Stripe, or billing-tier fields.

## [1.3.1] - 2026-06-18

### Fixed
- **Database Schema Sync**: Applied and registered missing database migrations (`023`, `028`, `029`, and `032`) to the remote Supabase project to ensure alignment with codebase requirements:
  - Added `Notifications insert service role` RLS policy to `notifications` table (`023`).
  - Added `billing_tier` column to `profiles` table (`028`).
  - Created `ai_usage_logs` telemetry table (`029`).
  - Added `inbox_category`, `deleted_at` columns, check constraint, and index to `thread_participants` table (`032`).
- **Health Checks**: Verified 100% green builds and passing unit tests (65/65).

## [1.3.0] - 2026-06-16

### Added
- **Premium Subscription & Stripe Upgrades**:
  - Integrated billing tier updates (`builder` (Free), `founder` ($49/mo), and `recruiter` ($199/mo)).
  - Upgraded the `/checkout` page to process successful demo mode purchases and persist the billing tier to the database.
  - Implemented client-side `CheckoutSuccessHandler` component to automatically intercept Stripe/Razorpay success query parameters on `/dashboard`, upgrade the user's tier, and show a celebrate modal.
- **Feature Gating & Trial Limits**:
  - **Direct Messaging Limit**: Restricts free `builder` profiles to 5 messages per day, prompting a custom glassmorphic Paywall Modal upon exhaustion.
  - **Job Posting Restriction**: Restricts free builders from posting jobs, rendering a paywall blueprint block on the job creation page.
  - **AI Matchmaker Query Limit**: Restricts free builders to 3 search queries, tracked via a new `ai_usage_logs` database table.
  - **Pitch Validator Limit**: Caps free builder validations to 3 total critique reports.
  - **AI Workspace Document Generator Limit**: Restricts builders to 3 total saved dynamic assets/documents.
- **Platform Telemetry & Admin Overrides**:
  - Upgraded the admin control dashboard with active MRR (Monthly Recurring Revenue), active paid subscriber counts, and total revenue calculators.
  - Displayed billing tier badges in the administrative user controls list.
  - Added quick manual overrides (`setUserBillingTier`) for administrators to upgrade or demote user billing tiers on the fly.

## [1.2.0] - 2026-06-15

### Added
- **AI Blog Assistant & Dynamic Listing Filters**:
  - Implemented server-side blog post category and keyword search filtering via `searchParams` on the main [blog page](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking%20/app/blog/page.tsx).
  - Added highlighting states for active blog categories and a "Clear Filters" trigger.
  - Implemented an elegant search result empty-state template with a reset button.
  - Added an admin panel dashboard component for writing, updating, deleting, and Gemini AI-generating blog posts.
- **Graph-Based Networking**:
  - Implemented co-founder search and introduction pathfinding in [NetworkGraphService.ts](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking%20/src/domain/services/NetworkGraphService.ts) using Breadth-First Search (BFS) to discover the shortest pathway between builders.
  - Added connection cluster visualization and strategic intro recommendation heuristics.
- **Enhanced Matchmaking & Heuristics**:
  - Upgraded similarity calculations in [PlatformIntelligenceService.ts](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking%20/src/domain/services/PlatformIntelligenceService.ts) to utilize a TF-IDF Cosine Similarity algorithm instead of basic Jaccard indexes.
  - Implemented exponential Activity Recency Decay ($e^{-\text{days}/30}$) and Mutual Network Boost calculations.
  - Upgraded smart suggestions with 12 distinct contextual dialogue options and icebreaker generators.
  - Added skill gap indicators and culture-fit assessments to the candidate recruitment pipelines.
- **Premium UI & Component System**:
  - Extended button styling in [button.tsx](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking%20/components/ui/button.tsx) with premium dark-mode variants (`gradient`, `glow`, `success`, `danger`, `premium`) and animated status indicators.
  - Created composable frosted cards in [card.tsx](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking%20/components/ui/card.tsx) supporting glassmorphic and gradient-bordered signaling styles.
  - Added linear progress charts and circular progress components in [progress.tsx](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking%20/components/ui/progress.tsx) to render matching synergy scores.
  - Added viewport-triggered metric counters in [animated-counter.tsx](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking%20/components/ui/animated-counter.tsx) and [stat-card.tsx](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking%20/components/ui/stat-card.tsx).

### Fixed
- **Row Level Security (RLS) & Message Delivery**:
  - **Solved Message Insert Denials**: Applied migration [027_fix_messages_rls_policies.sql](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking%20/supabase/migrations/027_fix_messages_rls_policies.sql) to add SELECT, INSERT, and UPDATE policies on the `messages` table, allowing thread participants to send messages and owners to update their messages securely.
  - **Solved Policy Recursion**: Applied migration [026_fix_thread_participants_rls_recursion.sql](file:///Users/apple/Desktop/VIBE%20CODER/Startup%20networking%20/supabase/migrations/026_fix_thread_participants_rls_recursion.sql) to drop recursive SELECT checks on `thread_participants` and replace them with a non-inlined `SECURITY DEFINER` function check (`get_my_threads`), fixing message delivery crashes.
  - **Solved Realtime Authorization Errors**: Pre-fetched session credentials to authenticate WebSocket handshakes prior to opening Supabase Realtime channels.
  - **Solved Concurrent Connection Crashes**: Implemented a channel cleaner filtering existing channels by topic before subscribing, eliminating the `"cannot add presence callbacks after subscribe()"` runtime exception.
- **Notification Type Scope**:
  - Modified the `notifications` table check constraint to support `new_post`, `build_log_update`, and `match_suggestion` updates.

### Changed
- **Dashboard Makeover**: Replaced standard list text with a grid of statistical cards, circular synergy progress meters, and dynamic CSS entrance delays.
