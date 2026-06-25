-- Migration: 035_high_value_growth_extensions.sql
-- Implements backend columns, tables, and constraints for launch milestones, clicks, comments, and double opt-in warm intros.

-- 1. Add milestones_logs and clicks_count columns to launches table
ALTER TABLE public.launches ADD COLUMN IF NOT EXISTS milestones_logs JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.launches ADD COLUMN IF NOT EXISTS clicks_count INTEGER DEFAULT 0;

-- 2. Create launch_comments table
CREATE TABLE IF NOT EXISTS public.launch_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  launch_id UUID REFERENCES public.launches(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for launch_comments
ALTER TABLE public.launch_comments ENABLE ROW LEVEL SECURITY;

-- Add RLS policies for launch_comments
DROP POLICY IF EXISTS "Launch comments read" ON public.launch_comments;
CREATE POLICY "Launch comments read" ON public.launch_comments FOR SELECT USING (true);

DROP POLICY IF EXISTS "Launch comments insert" ON public.launch_comments;
CREATE POLICY "Launch comments insert" ON public.launch_comments FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- 3. Enhance warm_intros status constraint to support double opt-in flow states
ALTER TABLE public.warm_intros DROP CONSTRAINT IF EXISTS warm_intros_status_check;
ALTER TABLE public.warm_intros ADD CONSTRAINT warm_intros_status_check CHECK (
  status IN ('requested', 'connector_approved', 'target_approved', 'connected', 'passed', 'declined', 'completed')
);

-- 4. Add metadata column to warm_intros table
ALTER TABLE public.warm_intros ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

