-- Allow authenticated users to save their own onboarding personality assessment.
-- Row ownership remains enforced by the existing "Profiles own update" RLS policy.
GRANT UPDATE (
  personality_survey,
  personality_type,
  personality_scores,
  updated_at
) ON public.profiles TO authenticated;
