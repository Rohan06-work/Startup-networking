-- Migration: 037_enhance_messaging_reactions_attachments.sql
-- Description: Adds attachments column to messages, creates message_reactions table, and configures storage bucket.

-- 1. Add attachments column to public.messages
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS attachments JSONB DEFAULT '[]'::jsonb;

-- 2. Create message_reactions table
CREATE TABLE IF NOT EXISTS public.message_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID REFERENCES public.messages(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  emoji TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (message_id, user_id, emoji)
);

-- 3. Enable RLS on message_reactions
ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS policies for message_reactions
DROP POLICY IF EXISTS "Reactions read" ON public.message_reactions;
CREATE POLICY "Reactions read" ON public.message_reactions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.messages m
    WHERE m.id = message_reactions.message_id
    AND m.thread_id IN (SELECT public.get_my_threads())
  )
);

DROP POLICY IF EXISTS "Reactions insert" ON public.message_reactions;
CREATE POLICY "Reactions insert" ON public.message_reactions
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.messages m
    WHERE m.id = message_reactions.message_id
    AND m.thread_id IN (SELECT public.get_my_threads())
  )
);

DROP POLICY IF EXISTS "Reactions delete" ON public.message_reactions;
CREATE POLICY "Reactions delete" ON public.message_reactions
FOR DELETE
TO authenticated
USING (
  user_id = auth.uid()
);

-- Create index on message_id
CREATE INDEX IF NOT EXISTS idx_message_reactions_message_id ON public.message_reactions(message_id);

-- 5. Setup Storage Bucket for message attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('message-attachments', 'message-attachments', true)
ON CONFLICT (id) DO NOTHING;

-- Add policies to allow authenticated users to read and insert message attachments
DROP POLICY IF EXISTS "Message attachments read" ON storage.objects;
CREATE POLICY "Message attachments read" ON storage.objects
FOR SELECT TO authenticated USING (bucket_id = 'message-attachments');

DROP POLICY IF EXISTS "Message attachments insert" ON storage.objects;
CREATE POLICY "Message attachments insert" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'message-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Message attachments delete" ON storage.objects;
CREATE POLICY "Message attachments delete" ON storage.objects
FOR DELETE TO authenticated USING (
  bucket_id = 'message-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
