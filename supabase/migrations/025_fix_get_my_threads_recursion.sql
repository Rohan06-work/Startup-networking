-- Fix infinite recursion caused by SQL function inlining in RLS policies for threads
CREATE OR REPLACE FUNCTION public.get_my_threads()
RETURNS SETOF uuid AS $$
BEGIN
  RETURN QUERY SELECT thread_id FROM public.thread_participants WHERE profile_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
