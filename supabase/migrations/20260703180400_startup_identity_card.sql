-- 20260703180400_startup_identity_card.sql

-- Add new fields to profiles to support the "Startup Identity Card"
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS skills text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS industry text,
  ADD COLUMN IF NOT EXISTS current_stage text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS looking_for text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS languages text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS previous_startups text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS funding_raised text,
  ADD COLUMN IF NOT EXISTS education_history jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS portfolio_url text,
  ADD COLUMN IF NOT EXISTS calendar_url text;
