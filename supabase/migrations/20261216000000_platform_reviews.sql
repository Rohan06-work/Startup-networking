-- Genuine organic reviews submitted by authenticated users
CREATE TABLE IF NOT EXISTS public.platform_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  quote TEXT NOT NULL CHECK (char_length(trim(quote)) >= 12 AND char_length(quote) <= 600),
  metric_label TEXT,
  company_name TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (profile_id)
);

CREATE INDEX IF NOT EXISTS idx_platform_reviews_published_created
  ON public.platform_reviews(is_published, created_at DESC);

ALTER TABLE public.platform_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Published platform reviews are publicly viewable" ON public.platform_reviews;
CREATE POLICY "Published platform reviews are publicly viewable"
  ON public.platform_reviews FOR SELECT
  USING (is_published = true OR auth.uid() = profile_id);

DROP POLICY IF EXISTS "Users can create their own platform review" ON public.platform_reviews;
CREATE POLICY "Users can create their own platform review"
  ON public.platform_reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = profile_id);

DROP POLICY IF EXISTS "Users can update their own platform review" ON public.platform_reviews;
CREATE POLICY "Users can update their own platform review"
  ON public.platform_reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = profile_id)
  WITH CHECK (auth.uid() = profile_id);

DROP POLICY IF EXISTS "Users can delete their own platform review" ON public.platform_reviews;
CREATE POLICY "Users can delete their own platform review"
  ON public.platform_reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = profile_id);

GRANT SELECT ON public.platform_reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.platform_reviews TO authenticated;
GRANT ALL ON public.platform_reviews TO service_role;
