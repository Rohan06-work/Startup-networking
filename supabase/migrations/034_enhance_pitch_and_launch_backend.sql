-- Migration: 034_enhance_pitch_and_launch_backend.sql
-- Adds simulator_chat to pitch_validations, enables delete policy on launch_votes, and adds auto-increment/decrement trigger for launch votes_count.

-- 1. Add simulator_chat column
ALTER TABLE public.pitch_validations ADD COLUMN IF NOT EXISTS simulator_chat JSONB DEFAULT '[]'::jsonb;

-- 2. Add delete policy for launch_votes
DROP POLICY IF EXISTS "Users can delete their own launch votes" ON public.launch_votes;
CREATE POLICY "Users can delete their own launch votes" ON public.launch_votes 
  FOR DELETE TO authenticated USING (auth.uid() = profile_id);

-- 3. Create launches votes count synchronization function
CREATE OR REPLACE FUNCTION public.update_launches_votes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.launches SET votes_count = COALESCE(votes_count, 0) + 1 WHERE id = NEW.launch_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.launches SET votes_count = GREATEST(0, COALESCE(votes_count, 1) - 1) WHERE id = OLD.launch_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Create trigger on launch_votes
DROP TRIGGER IF EXISTS on_launch_vote_changed ON public.launch_votes;
CREATE TRIGGER on_launch_vote_changed
  AFTER INSERT OR DELETE ON public.launch_votes
  FOR EACH ROW EXECUTE FUNCTION public.update_launches_votes_count();
