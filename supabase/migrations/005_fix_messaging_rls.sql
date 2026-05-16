-- Fix infinite recursion in messaging Row Level Security (RLS)

-- 1. Create a helper function that bypasses RLS to read participants securely
CREATE OR REPLACE FUNCTION public.get_my_threads()
RETURNS SETOF uuid AS $$
  SELECT thread_id FROM thread_participants WHERE profile_id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

-- 2. Drop existing messy policies
DROP POLICY IF EXISTS "Threads read" ON message_threads;
DROP POLICY IF EXISTS "Threads insert" ON message_threads;
DROP POLICY IF EXISTS "Threads update" ON message_threads;
DROP POLICY IF EXISTS "Participants read" ON thread_participants;
DROP POLICY IF EXISTS "Participants insert" ON thread_participants;
DROP POLICY IF EXISTS "Messages read" ON messages;
DROP POLICY IF EXISTS "Messages insert" ON messages;
DROP POLICY IF EXISTS "Messages update" ON messages;

-- 3. message_threads Policies
CREATE POLICY "Threads read" ON message_threads FOR SELECT USING (id IN (SELECT public.get_my_threads()));
CREATE POLICY "Threads insert" ON message_threads FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Threads update" ON message_threads FOR UPDATE USING (id IN (SELECT public.get_my_threads()));

-- 4. thread_participants Policies
CREATE POLICY "Participants read" ON thread_participants FOR SELECT USING (thread_id IN (SELECT public.get_my_threads()));
CREATE POLICY "Participants insert" ON thread_participants FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 5. messages Policies
CREATE POLICY "Messages read" ON messages FOR SELECT USING (thread_id IN (SELECT public.get_my_threads()));
CREATE POLICY "Messages insert" ON messages FOR INSERT WITH CHECK (sender_id = auth.uid());
CREATE POLICY "Messages update" ON messages FOR UPDATE USING (sender_id = auth.uid());
