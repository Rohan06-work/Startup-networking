-- Migration: 042_messaging_premium_upgrade.sql
-- Description: Adds columns and tables for messaging premium features (pinning, editing, replies, drafts, status).

-- 1. Add premium columns to public.messages
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS pinned_at TIMESTAMPTZ;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS is_edited BOOLEAN DEFAULT false;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS edited_at TIMESTAMPTZ;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS reply_to_id UUID REFERENCES public.messages(id) ON DELETE SET NULL;

-- Create index for inline replies
CREATE INDEX IF NOT EXISTS idx_messages_reply_to_id ON public.messages(reply_to_id);

-- 2. Create user_status table
CREATE TABLE IF NOT EXISTS public.user_status (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  status_text TEXT,
  status_emoji TEXT,
  expires_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on user_status
ALTER TABLE public.user_status ENABLE ROW LEVEL SECURITY;

-- RLS policies for user_status
DROP POLICY IF EXISTS "Status read" ON public.user_status;
CREATE POLICY "Status read" ON public.user_status
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Status insert/update" ON public.user_status;
CREATE POLICY "Status insert/update" ON public.user_status
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 3. Create message_bookmarks table
CREATE TABLE IF NOT EXISTS public.message_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  message_id UUID REFERENCES public.messages(id) ON DELETE CASCADE NOT NULL,
  thread_id UUID REFERENCES public.message_threads(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, message_id)
);

-- Enable RLS on message_bookmarks
ALTER TABLE public.message_bookmarks ENABLE ROW LEVEL SECURITY;

-- RLS policies for message_bookmarks
DROP POLICY IF EXISTS "Bookmarks manage own" ON public.message_bookmarks;
CREATE POLICY "Bookmarks manage own" ON public.message_bookmarks
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Create index on message_bookmarks
CREATE INDEX IF NOT EXISTS idx_message_bookmarks_user ON public.message_bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_message_bookmarks_thread ON public.message_bookmarks(thread_id);

-- 4. Create message_drafts table
CREATE TABLE IF NOT EXISTS public.message_drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  thread_id UUID REFERENCES public.message_threads(id) ON DELETE CASCADE NOT NULL,
  content TEXT DEFAULT '',
  attachments JSONB DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, thread_id)
);

-- Enable RLS on message_drafts
ALTER TABLE public.message_drafts ENABLE ROW LEVEL SECURITY;

-- RLS policies for message_drafts
DROP POLICY IF EXISTS "Drafts manage own" ON public.message_drafts;
CREATE POLICY "Drafts manage own" ON public.message_drafts
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_message_drafts_user ON public.message_drafts(user_id);
