-- Allow authenticated users to create notifications for other users.
-- This powers connection, message, and application notification fanout.

DROP POLICY IF EXISTS "Notifications insert" ON notifications;

CREATE POLICY "Notifications insert"
ON notifications
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() IS NOT NULL
  AND recipient_id IS NOT NULL
  AND recipient_id <> auth.uid()
);
