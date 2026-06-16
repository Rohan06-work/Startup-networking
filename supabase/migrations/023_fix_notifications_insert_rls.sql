-- Keep notification fanout server-side. Authenticated users can read and mark
-- their own notifications, while trusted server code inserts them with the
-- service role after validating the triggering action.

GRANT SELECT, UPDATE ON public.notifications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO service_role;

DROP POLICY IF EXISTS "Notifications insert" ON public.notifications;
DROP POLICY IF EXISTS "Notifications insert service role" ON public.notifications;

CREATE POLICY "Notifications insert service role"
ON public.notifications
FOR INSERT
TO service_role
WITH CHECK (true);
