-- Fix Milestones RLS policies to use is_startup_founder and add update/delete support

-- Drop old insert policy
DROP POLICY IF EXISTS "Milestones insert" ON public.milestones;

-- Create corrected insert policy
CREATE POLICY "Milestones insert" ON public.milestones
  FOR INSERT
  WITH CHECK (is_startup_founder(startup_id));

-- Create update policy
CREATE POLICY "Milestones update" ON public.milestones
  FOR UPDATE
  USING (is_startup_founder(startup_id));

-- Create delete policy
CREATE POLICY "Milestones delete" ON public.milestones
  FOR DELETE
  USING (is_startup_founder(startup_id));
