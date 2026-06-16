-- Fix is_startup_founder function to check both startups owner_id and startup_members table
CREATE OR REPLACE FUNCTION public.is_startup_founder(target_startup_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.startups
    WHERE id = target_startup_id AND owner_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.startup_members
    WHERE startup_id = target_startup_id AND profile_id = auth.uid() AND role = 'founder'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
