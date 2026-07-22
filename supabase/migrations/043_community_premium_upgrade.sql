-- Migration: 043_community_premium_upgrade.sql
-- Description: Adds columns and tables for community premium features (reactions, threads, polls, bookmarks, edit state).

-- 1. Add premium columns to public.channel_messages
ALTER TABLE public.channel_messages ADD COLUMN IF NOT EXISTS parent_message_id UUID REFERENCES public.channel_messages(id) ON DELETE CASCADE;
ALTER TABLE public.channel_messages ADD COLUMN IF NOT EXISTS pinned_at TIMESTAMPTZ;
ALTER TABLE public.channel_messages ADD COLUMN IF NOT EXISTS is_edited BOOLEAN DEFAULT false;
ALTER TABLE public.channel_messages ADD COLUMN IF NOT EXISTS edited_at TIMESTAMPTZ;

-- Create index for channel replies and pins
CREATE INDEX IF NOT EXISTS idx_channel_messages_parent ON public.channel_messages(parent_message_id);
CREATE INDEX IF NOT EXISTS idx_channel_messages_pinned ON public.channel_messages(pinned_at) WHERE pinned_at IS NOT NULL;

-- 2. Create channel_message_reactions table
CREATE TABLE IF NOT EXISTS public.channel_message_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID REFERENCES public.channel_messages(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  emoji TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (message_id, user_id, emoji)
);

-- Enable RLS
ALTER TABLE public.channel_message_reactions ENABLE ROW LEVEL SECURITY;

-- RLS policies for channel_message_reactions
DROP POLICY IF EXISTS "Reactions select" ON public.channel_message_reactions;
CREATE POLICY "Reactions select" ON public.channel_message_reactions
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.channel_messages m
      JOIN public.channels c ON c.id = m.channel_id
      LEFT JOIN public.channel_members cm ON cm.channel_id = c.id
      WHERE m.id = channel_message_reactions.message_id
      AND (NOT c.is_private OR cm.profile_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Reactions insert" ON public.channel_message_reactions;
CREATE POLICY "Reactions insert" ON public.channel_message_reactions
  FOR INSERT TO authenticated WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM public.channel_messages m
      JOIN public.channels c ON c.id = m.channel_id
      LEFT JOIN public.channel_members cm ON cm.channel_id = c.id
      WHERE m.id = message_id
      AND (NOT c.is_private OR cm.profile_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Reactions delete" ON public.channel_message_reactions;
CREATE POLICY "Reactions delete" ON public.channel_message_reactions
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_channel_reactions_msg ON public.channel_message_reactions(message_id);

-- 3. Create channel_polls table
CREATE TABLE IF NOT EXISTS public.channel_polls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID REFERENCES public.channels(id) ON DELETE CASCADE NOT NULL,
  creator_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  question TEXT NOT NULL,
  options JSONB NOT NULL DEFAULT '[]'::jsonb, -- e.g. ["Option A", "Option B"]
  votes JSONB NOT NULL DEFAULT '{}'::jsonb,   -- e.g. {"user_id": option_index}
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.channel_polls ENABLE ROW LEVEL SECURITY;

-- RLS policies for channel_polls
DROP POLICY IF EXISTS "Polls select" ON public.channel_polls;
CREATE POLICY "Polls select" ON public.channel_polls
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.channels c
      LEFT JOIN public.channel_members cm ON cm.channel_id = c.id
      WHERE c.id = channel_polls.channel_id
      AND (NOT c.is_private OR cm.profile_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Polls insert" ON public.channel_polls;
CREATE POLICY "Polls insert" ON public.channel_polls
  FOR INSERT TO authenticated WITH CHECK (
    auth.uid() = creator_id AND
    EXISTS (
      SELECT 1 FROM public.channels c
      LEFT JOIN public.channel_members cm ON cm.channel_id = c.id
      WHERE c.id = channel_id
      AND (NOT c.is_private OR cm.profile_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Polls update" ON public.channel_polls;
CREATE POLICY "Polls update" ON public.channel_polls
  FOR UPDATE TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.channels c
      LEFT JOIN public.channel_members cm ON cm.channel_id = c.id
      WHERE c.id = channel_polls.channel_id
      AND (NOT c.is_private OR cm.profile_id = auth.uid())
    )
  ) WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.channels c
      LEFT JOIN public.channel_members cm ON cm.channel_id = c.id
      WHERE c.id = channel_polls.channel_id
      AND (NOT c.is_private OR cm.profile_id = auth.uid())
    )
  );

CREATE INDEX IF NOT EXISTS idx_channel_polls_channel ON public.channel_polls(channel_id);

-- 4. Create channel_bookmarks table
CREATE TABLE IF NOT EXISTS public.channel_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID REFERENCES public.channels(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  message_id UUID REFERENCES public.channel_messages(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, message_id)
);

-- Enable RLS
ALTER TABLE public.channel_bookmarks ENABLE ROW LEVEL SECURITY;

-- RLS policies
DROP POLICY IF EXISTS "Channel bookmarks manage" ON public.channel_bookmarks;
CREATE POLICY "Channel bookmarks manage" ON public.channel_bookmarks
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_channel_bookmarks_user ON public.channel_bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_channel_bookmarks_channel ON public.channel_bookmarks(channel_id);
