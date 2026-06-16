-- Fix infinite recursion in thread_participants SELECT policy.
--
-- The policy "Users can view participants of their threads" was querying
-- thread_participants in its USING clause directly, causing infinite recursion.
-- We drop it and replace it with a policy that uses get_my_threads() (which is SECURITY DEFINER and LANGUAGE plpgsql).

DROP POLICY IF EXISTS "Users can view participants of their threads" ON public.thread_participants;
DROP POLICY IF EXISTS "Participants read" ON public.thread_participants;

CREATE POLICY "Participants read" ON public.thread_participants
FOR SELECT
TO authenticated
USING (
  thread_id IN (SELECT public.get_my_threads())
);
