-- Add composite index on messages table for thread reading performance.
CREATE INDEX IF NOT EXISTS idx_messages_thread_created_at_desc
ON public.messages (thread_id, created_at DESC);
