-- StartupSync Schema Compliance Patch
-- Recreates missing tables from previous migrations (profile_tags, bookmarks, comment_likes, launch_votes, reposts)

-- ─── 1. profile_tags ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profile_tags (
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (profile_id, tag_id)
);
ALTER TABLE profile_tags ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Profile tags read" ON profile_tags;
CREATE POLICY "Profile tags read" ON profile_tags FOR SELECT USING (true);
DROP POLICY IF EXISTS "Profile tags insert" ON profile_tags;
CREATE POLICY "Profile tags insert" ON profile_tags FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Profile tags delete" ON profile_tags;
CREATE POLICY "Profile tags delete" ON profile_tags FOR DELETE USING (true);

-- ─── 2. bookmarks ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  item_type TEXT CHECK (item_type IN ('startup','job','post')) NOT NULL,
  item_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Bookmarks read" ON bookmarks;
CREATE POLICY "Bookmarks read" ON bookmarks FOR SELECT USING (profile_id = auth.uid());
DROP POLICY IF EXISTS "Bookmarks insert" ON bookmarks;
CREATE POLICY "Bookmarks insert" ON bookmarks FOR INSERT WITH CHECK (auth.uid() = profile_id);
DROP POLICY IF EXISTS "Bookmarks delete" ON bookmarks;
CREATE POLICY "Bookmarks delete" ON bookmarks FOR DELETE USING (auth.uid() = profile_id);

-- ─── 3. comment_likes ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS comment_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  comment_id UUID REFERENCES comments(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (comment_id, profile_id)
);
ALTER TABLE comment_likes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Comment likes read" ON comment_likes;
CREATE POLICY "Comment likes read" ON comment_likes FOR SELECT USING (true);
DROP POLICY IF EXISTS "Comment likes insert" ON comment_likes;
CREATE POLICY "Comment likes insert" ON comment_likes FOR INSERT WITH CHECK (auth.uid() = profile_id);
DROP POLICY IF EXISTS "Comment likes delete" ON comment_likes;
CREATE POLICY "Comment likes delete" ON comment_likes FOR DELETE USING (auth.uid() = profile_id);

-- ─── 4. launch_votes ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS launch_votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  launch_id UUID REFERENCES launches(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (launch_id, profile_id)
);
ALTER TABLE launch_votes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Launch votes read" ON launch_votes;
CREATE POLICY "Launch votes read" ON launch_votes FOR SELECT USING (true);
DROP POLICY IF EXISTS "Launch votes insert" ON launch_votes;
CREATE POLICY "Launch votes insert" ON launch_votes FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- ─── 5. reposts ────────────────────────────────────────────────
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS reposts_count INTEGER DEFAULT 0;
CREATE TABLE IF NOT EXISTS public.reposts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (profile_id, post_id)
);
ALTER TABLE public.reposts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Reposts read" ON public.reposts;
CREATE POLICY "Reposts read" ON public.reposts FOR SELECT USING (true);
DROP POLICY IF EXISTS "Reposts insert" ON public.reposts;
CREATE POLICY "Reposts insert" ON public.reposts FOR INSERT WITH CHECK (auth.uid() = profile_id);
DROP POLICY IF EXISTS "Reposts delete" ON public.reposts;
CREATE POLICY "Reposts delete" ON public.reposts FOR DELETE USING (auth.uid() = profile_id);

-- ─── 6. Trigger Function for reposts Count ───────────────────
CREATE OR REPLACE FUNCTION public.update_reposts_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.posts SET reposts_count = COALESCE(reposts_count, 0) + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.posts SET reposts_count = GREATEST(0, COALESCE(reposts_count, 1) - 1) WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_repost_changed ON public.reposts;
CREATE TRIGGER on_repost_changed
  AFTER INSERT OR DELETE ON public.reposts
  FOR EACH ROW EXECUTE FUNCTION public.update_reposts_count();

-- ─── 7. Realtime Publications (safely add if publication exists)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    -- Ensure launch_votes is added
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_rel pr 
      JOIN pg_class c ON c.oid = pr.prrelid 
      JOIN pg_publication p ON p.oid = pr.prpubid 
      WHERE p.pubname = 'supabase_realtime' AND c.relname = 'launch_votes'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE launch_votes;
    END IF;

    -- Ensure reposts is added
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_rel pr 
      JOIN pg_class c ON c.oid = pr.prrelid 
      JOIN pg_publication p ON p.oid = pr.prpubid 
      WHERE p.pubname = 'supabase_realtime' AND c.relname = 'reposts'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE reposts;
    END IF;
  END IF;
END $$;
