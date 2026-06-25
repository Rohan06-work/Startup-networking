-- Migration: 036_ensure_ai_shipyard_posts_columns.sql
-- Explicitly ensures that posts has the AI tool metadata columns in all environments.

ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS ai_tool_name TEXT,
  ADD COLUMN IF NOT EXISTS ai_use_case TEXT,
  ADD COLUMN IF NOT EXISTS ai_demo_url TEXT,
  ADD COLUMN IF NOT EXISTS ai_repo_url TEXT,
  ADD COLUMN IF NOT EXISTS ai_stack_tags TEXT[] DEFAULT '{}';

CREATE INDEX IF NOT EXISTS idx_posts_ai_tool_name ON public.posts(ai_tool_name);
CREATE INDEX IF NOT EXISTS idx_posts_ai_stack_tags ON public.posts USING gin(ai_stack_tags);
