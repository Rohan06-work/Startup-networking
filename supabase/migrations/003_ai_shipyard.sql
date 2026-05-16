-- AI Shipyard v1
-- Adds AI-specific post type and metadata fields for tool discovery posts.

ALTER TABLE posts
  ADD COLUMN IF NOT EXISTS ai_tool_name TEXT,
  ADD COLUMN IF NOT EXISTS ai_use_case TEXT,
  ADD COLUMN IF NOT EXISTS ai_demo_url TEXT,
  ADD COLUMN IF NOT EXISTS ai_repo_url TEXT,
  ADD COLUMN IF NOT EXISTS ai_stack_tags TEXT[] DEFAULT '{}';

DO $$
DECLARE
  existing_constraint TEXT;
BEGIN
  SELECT conname
  INTO existing_constraint
  FROM pg_constraint
  WHERE conrelid = 'posts'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) ILIKE '%type IN (%';

  IF existing_constraint IS NOT NULL THEN
    EXECUTE format('ALTER TABLE posts DROP CONSTRAINT %I', existing_constraint);
  END IF;
END $$;

ALTER TABLE posts
  ADD CONSTRAINT posts_type_check
  CHECK (type IN ('text', 'image', 'video', 'update', 'launch', 'hiring', 'ai_build'));

CREATE INDEX IF NOT EXISTS idx_posts_ai_tool_name ON posts(ai_tool_name);
CREATE INDEX IF NOT EXISTS idx_posts_ai_stack_tags ON posts USING gin(ai_stack_tags);
