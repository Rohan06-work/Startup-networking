-- Fix one-to-one message thread creation under RLS.
--
-- The app creates two thread_participants rows at once. If the server-side
-- service client is unavailable or does not bypass RLS in an environment,
-- inserting the second participant can fail with:
-- "new row violates row-level security policy for table thread_participants".

DROP POLICY IF EXISTS "Participants insert" ON public.thread_participants;
DROP POLICY IF EXISTS "Participants insert own" ON public.thread_participants;
DROP POLICY IF EXISTS "Participants insert service role" ON public.thread_participants;

CREATE POLICY "Participants insert own"
ON public.thread_participants
FOR INSERT
TO authenticated
WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Participants insert service role"
ON public.thread_participants
FOR INSERT
TO service_role
WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.find_or_create_message_thread(p_other_profile_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_profile_id uuid := auth.uid();
  v_thread_id uuid;
BEGIN
  IF v_current_profile_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '28000';
  END IF;

  IF p_other_profile_id IS NULL OR p_other_profile_id = v_current_profile_id THEN
    RAISE EXCEPTION 'Cannot create a thread with yourself' USING ERRCODE = '22023';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = p_other_profile_id
  ) THEN
    RAISE EXCEPTION 'Profile not found' USING ERRCODE = '22023';
  END IF;

  SELECT tp1.thread_id
  INTO v_thread_id
  FROM public.thread_participants tp1
  JOIN public.thread_participants tp2 ON tp2.thread_id = tp1.thread_id
  WHERE tp1.profile_id = v_current_profile_id
    AND tp2.profile_id = p_other_profile_id
  ORDER BY tp1.created_at ASC
  LIMIT 1;

  IF v_thread_id IS NOT NULL THEN
    RETURN v_thread_id;
  END IF;

  INSERT INTO public.message_threads DEFAULT VALUES
  RETURNING id INTO v_thread_id;

  INSERT INTO public.thread_participants (thread_id, profile_id)
  VALUES
    (v_thread_id, v_current_profile_id),
    (v_thread_id, p_other_profile_id)
  ON CONFLICT DO NOTHING;

  RETURN v_thread_id;
END;
$$;

REVOKE ALL ON FUNCTION public.find_or_create_message_thread(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.find_or_create_message_thread(uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.find_or_create_message_thread(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.find_or_create_message_thread(uuid) TO service_role;
