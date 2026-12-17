-- Add real post view tracking, cached view counters, and persisted feed topic preferences.

ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS views_count INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.post_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  viewer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  viewed_date DATE NOT NULL DEFAULT ((now() AT TIME ZONE 'UTC')::date)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_post_views_daily_viewer
  ON public.post_views(post_id, viewer_id, viewed_date)
  WHERE viewer_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_post_views_post_id
  ON public.post_views(post_id, viewed_at DESC);

CREATE INDEX IF NOT EXISTS idx_post_views_viewer_id
  ON public.post_views(viewer_id, viewed_at DESC);

CREATE OR REPLACE FUNCTION public.increment_post_views_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.posts
  SET views_count = COALESCE(views_count, 0) + 1
  WHERE id = NEW.post_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_post_views_increment ON public.post_views;
CREATE TRIGGER trg_post_views_increment
  AFTER INSERT ON public.post_views
  FOR EACH ROW
  EXECUTE FUNCTION public.increment_post_views_count();

ALTER TABLE public.post_views ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Post views select" ON public.post_views;
CREATE POLICY "Post views select" ON public.post_views
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Post views insert own" ON public.post_views;
CREATE POLICY "Post views insert own" ON public.post_views
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = viewer_id OR viewer_id IS NULL);

CREATE INDEX IF NOT EXISTS idx_profile_views_dedupe
  ON public.profile_views(profile_id, viewer_id, viewed_at DESC);

ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS preferred_topics TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS preferred_post_types TEXT[] NOT NULL DEFAULT '{}';
