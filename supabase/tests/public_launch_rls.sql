BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(9);

SELECT has_table('public', 'notification_preferences');
SELECT has_table('public', 'verification_reviews');
SELECT has_table('public', 'moderation_reports');
SELECT has_table('public', 'events');
SELECT has_table('public', 'billing_events');

SELECT col_is_pk('public', 'user_preferences', 'profile_id');
SELECT col_is_pk('public', 'privacy_settings', 'profile_id');
SELECT col_is_pk('public', 'notification_preferences', 'profile_id');

SELECT policies_are(
  'public',
  'billing_events',
  ARRAY[]::text[],
  'Billing event records have no client RLS policies'
);

SELECT * FROM finish();
ROLLBACK;
