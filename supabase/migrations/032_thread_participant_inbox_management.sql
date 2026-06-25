ALTER TABLE public.thread_participants
  ADD COLUMN IF NOT EXISTS inbox_category text NOT NULL DEFAULT 'primary',
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

ALTER TABLE public.thread_participants
  DROP CONSTRAINT IF EXISTS thread_participants_inbox_category_check;

ALTER TABLE public.thread_participants
  ADD CONSTRAINT thread_participants_inbox_category_check
  CHECK (inbox_category IN ('primary', 'general', 'requests'));

CREATE INDEX IF NOT EXISTS idx_thread_participants_profile_inbox
  ON public.thread_participants(profile_id, inbox_category, deleted_at);
