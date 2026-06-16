-- Extend notification type check constraint to support new_post, build_log_update, and match_suggestion
ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_type_check;

ALTER TABLE notifications ADD CONSTRAINT notifications_type_check CHECK (
  type IN (
    'connection_request',
    'connection_accepted',
    'job_application',
    'application_update',
    'new_message',
    'startup_follow',
    'new_post',
    'build_log_update',
    'match_suggestion'
  )
);
