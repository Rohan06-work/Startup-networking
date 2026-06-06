-- Migration Phase 13: Add onboarding_goal column to profiles table
-- Supports real-time dynamic co-founder & developer strategy matching

ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS onboarding_goal TEXT;

COMMENT ON COLUMN public.profiles.onboarding_goal IS 'Specific founder interest chosen during onboarding (e.g. founder_co, dev_startup, creator_growth)';
