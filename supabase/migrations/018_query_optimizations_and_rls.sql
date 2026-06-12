-- StartupSync Migration: Query Optimizations and RLS Audits
-- Adds crucial B-Tree and composite indexes to support the heavily used dashboard filters.

-- 1. Jobs Table Indexes
-- Improves filtering by remote status, type, location, and sorting by created_at
CREATE INDEX IF NOT EXISTS idx_jobs_is_remote ON jobs(is_remote);
CREATE INDEX IF NOT EXISTS idx_jobs_type ON jobs(type);
CREATE INDEX IF NOT EXISTS idx_jobs_created_at ON jobs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_composite_filter ON jobs(status, is_remote, type);

-- 2. Startups Table Indexes
-- Improves filtering by industry, stage, and sorting by created_at
CREATE INDEX IF NOT EXISTS idx_startups_industry ON startups(industry);
CREATE INDEX IF NOT EXISTS idx_startups_stage ON startups(stage);
CREATE INDEX IF NOT EXISTS idx_startups_created_at ON startups(created_at DESC);

-- 3. Profiles Table Indexes
-- Improves default sorting for founder directory
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON profiles(created_at DESC);

-- 4. Messages/Threads
-- Improves sorting for message threads (recently updated first)
CREATE INDEX IF NOT EXISTS idx_message_threads_updated_at ON message_threads(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at ASC);

-- 5. RLS Policy Audits
-- Ensures any queries joining jobs and startups remain fast by skipping subquery lookups where possible.
-- Example: 'Jobs update' policy relies on subquery. We leave it as is to maintain strict ownership,
-- but the new indexes on startups(owner_id) and jobs(startup_id) created in 001_initial_schema.sql already optimize this.
