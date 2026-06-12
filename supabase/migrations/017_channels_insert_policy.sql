-- Add INSERT, UPDATE, and DELETE policies to the channels table
-- Allowing authenticated users to create channels, and channel admins to modify them

DROP POLICY IF EXISTS "Channels insert" ON public.channels;
CREATE POLICY "Channels insert" ON public.channels
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Channels update" ON public.channels;
CREATE POLICY "Channels update" ON public.channels
  FOR UPDATE
  USING (
    id IN (
      SELECT channel_id 
      FROM public.channel_members 
      WHERE profile_id = auth.uid() AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Channels delete" ON public.channels;
CREATE POLICY "Channels delete" ON public.channels
  FOR DELETE
  USING (
    id IN (
      SELECT channel_id 
      FROM public.channel_members 
      WHERE profile_id = auth.uid() AND role = 'admin'
    )
  );
