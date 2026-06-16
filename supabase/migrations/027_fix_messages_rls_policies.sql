-- Fix messages RLS policies to allow inserts and secure SELECT/UPDATE.
--
-- Drops any manual or incomplete policies on messages table and ensures
-- users can insert messages into threads they participate in.

DROP POLICY IF EXISTS "Users can view messages of their threads" ON public.messages;
DROP POLICY IF EXISTS "Messages read" ON public.messages;
DROP POLICY IF EXISTS "Messages insert" ON public.messages;
DROP POLICY IF EXISTS "Messages update" ON public.messages;

-- 1. SELECT: Allow thread participants to read messages
CREATE POLICY "Messages read" ON public.messages
FOR SELECT
TO authenticated
USING (
  thread_id IN (SELECT public.get_my_threads())
);

-- 2. INSERT: Allow thread participants to insert messages under their own sender_id
CREATE POLICY "Messages insert" ON public.messages
FOR INSERT
TO authenticated
WITH CHECK (
  sender_id = auth.uid() AND
  thread_id IN (SELECT public.get_my_threads())
);

-- 3. UPDATE: Allow owners to edit their messages
CREATE POLICY "Messages update" ON public.messages
FOR UPDATE
TO authenticated
USING (
  sender_id = auth.uid()
);
