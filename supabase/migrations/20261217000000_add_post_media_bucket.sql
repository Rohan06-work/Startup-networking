-- Setup public Supabase Storage bucket for post media uploads (serverless-safe)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'post-media',
  'post-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Post media public read" ON storage.objects;
CREATE POLICY "Post media public read" ON storage.objects
FOR SELECT USING (bucket_id = 'post-media');

DROP POLICY IF EXISTS "Post media authenticated insert" ON storage.objects;
CREATE POLICY "Post media authenticated insert" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'post-media' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Post media owner delete" ON storage.objects;
CREATE POLICY "Post media owner delete" ON storage.objects
FOR DELETE TO authenticated USING (
  bucket_id = 'post-media' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
