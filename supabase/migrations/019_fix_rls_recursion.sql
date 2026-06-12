-- Fix infinite recursion caused by SQL function inlining in RLS policies
CREATE OR REPLACE FUNCTION public.get_my_channels()
RETURNS SETOF uuid AS $$
BEGIN
  RETURN QUERY SELECT channel_id FROM public.channel_members WHERE profile_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.get_my_circles()
RETURNS SETOF uuid AS $$
BEGIN
  RETURN QUERY SELECT circle_id FROM public.circle_members WHERE profile_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
