-- StartupSync Community & Messaging Performance Patch
-- Phase 12: Index Optimization and RLS Security Patches

-- ─── 1. COMPOSITE INDEXES FOR HIGH-TRACTION MESSAGING ─────────────────
CREATE INDEX IF NOT EXISTS idx_channel_messages_channel_created 
ON public.channel_messages(channel_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_circle_members_circle_profile 
ON public.circle_members(circle_id, profile_id);

CREATE INDEX IF NOT EXISTS idx_channel_members_channel_profile 
ON public.channel_members(channel_id, profile_id);

-- ─── 2. OPTIMIZED HELPERS TO BYPASS RLS AND PREVENT RECURSION ─────────
CREATE OR REPLACE FUNCTION public.get_my_channels()
RETURNS SETOF uuid AS $$
  SELECT channel_id FROM public.channel_members WHERE profile_id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.get_my_circles()
RETURNS SETOF uuid AS $$
  SELECT circle_id FROM public.circle_members WHERE profile_id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

-- ─── 3. SECURE CHANNEL POLICIES ───────────────────────────────────────
DROP POLICY IF EXISTS "Channels read" ON public.channels;
CREATE POLICY "Channels read" ON public.channels 
FOR SELECT USING (
  NOT is_private 
  OR id IN (SELECT public.get_my_channels())
);

-- ─── 4. SECURE CHANNEL MESSAGES POLICIES ─────────────────────────────
DROP POLICY IF EXISTS "Messages read" ON public.channel_messages;
CREATE POLICY "Messages read" ON public.channel_messages 
FOR SELECT USING (
  channel_id IN (
    SELECT id FROM public.channels 
    WHERE NOT is_private 
    OR id IN (SELECT public.get_my_channels())
  )
);

-- ─── 5. SECURE CIRCLE MEMBERS POLICIES ───────────────────────────────
DROP POLICY IF EXISTS "Circle members read" ON public.circle_members;
CREATE POLICY "Circle members read" ON public.circle_members 
FOR SELECT USING (
  circle_id IN (
    SELECT id FROM public.circles 
    WHERE NOT is_private 
    OR owner_id = auth.uid() 
    OR id IN (SELECT public.get_my_circles())
  )
);

-- ─── 6. SECURE CIRCLES SELECT POLICY (BREAK MUTUAL RECURSION) ─────────
DROP POLICY IF EXISTS "Circles read" ON public.circles;
CREATE POLICY "Circles read" ON public.circles 
FOR SELECT USING (
  NOT is_private 
  OR owner_id = auth.uid() 
  OR id IN (SELECT public.get_my_circles())
);

