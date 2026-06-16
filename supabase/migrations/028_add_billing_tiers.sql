-- Add billing_tier to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS billing_tier TEXT CHECK (billing_tier IN ('builder', 'founder', 'recruiter')) DEFAULT 'builder';
