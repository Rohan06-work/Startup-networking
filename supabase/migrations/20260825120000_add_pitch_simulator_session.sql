-- Persist the server-side state required to continue a pitch simulation.
ALTER TABLE public.pitch_validations
  ADD COLUMN IF NOT EXISTS simulator_session JSONB;

-- RLS already restricts rows to their owner; this permits founders to save their own sessions.
DROP POLICY IF EXISTS "Users can update their own pitch validations" ON public.pitch_validations;
CREATE POLICY "Users can update their own pitch validations"
  ON public.pitch_validations
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = profile_id)
  WITH CHECK (auth.uid() = profile_id);
