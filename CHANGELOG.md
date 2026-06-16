# Changelog

All notable changes to the StartupSync platform are documented in this file.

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
