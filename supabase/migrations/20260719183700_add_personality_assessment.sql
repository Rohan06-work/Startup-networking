-- Add personality assessment columns to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS personality_survey jsonb DEFAULT NULL,
ADD COLUMN IF NOT EXISTS personality_type text DEFAULT NULL,
ADD COLUMN IF NOT EXISTS personality_scores jsonb DEFAULT NULL;
