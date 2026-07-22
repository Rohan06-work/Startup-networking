-- Migration 046: Add RLS policy for updating thread_participants inbox_category & deleted_at

DROP POLICY IF EXISTS "Participants update" ON public.thread_participants;
DROP POLICY IF EXISTS "Participants update own" ON public.thread_participants;

CREATE POLICY "Participants update own"
ON public.thread_participants
FOR UPDATE
USING (profile_id = auth.uid())
WITH CHECK (profile_id = auth.uid());
