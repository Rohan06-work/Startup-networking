-- StartupSync Social Feed & AI Autopilot Migration
-- Phase 9: Automated Triggers and Autopilot Subsystem

-- ─── 1. Add reposts_count to posts ───────────────────────────
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS reposts_count INTEGER DEFAULT 0;

-- ─── 2. Create reposts Table ─────────────────────────────────
CREATE TABLE IF NOT EXISTS public.reposts (
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (post_id, profile_id)
);

-- Enable RLS for reposts
ALTER TABLE public.reposts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reposts read" ON public.reposts FOR SELECT USING (true);
CREATE POLICY "Reposts insert" ON public.reposts FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Reposts delete" ON public.reposts FOR DELETE USING (auth.uid() = profile_id);

-- ─── 3. Trigger Function for post_likes Count ─────────────────
CREATE OR REPLACE FUNCTION public.update_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.posts SET likes_count = COALESCE(likes_count, 0) + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.posts SET likes_count = GREATEST(0, COALESCE(likes_count, 1) - 1) WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_post_like_changed ON public.post_likes;
CREATE TRIGGER on_post_like_changed
  AFTER INSERT OR DELETE ON public.post_likes
  FOR EACH ROW EXECUTE FUNCTION public.update_likes_count();

-- ─── 4. Trigger Function for comments Count ──────────────────
CREATE OR REPLACE FUNCTION public.update_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.posts SET comments_count = COALESCE(comments_count, 0) + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.posts SET comments_count = GREATEST(0, COALESCE(comments_count, 1) - 1) WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_comment_changed ON public.comments;
CREATE TRIGGER on_comment_changed
  AFTER INSERT OR DELETE ON public.comments
  FOR EACH ROW EXECUTE FUNCTION public.update_comments_count();

-- ─── 5. Trigger Function for reposts Count ───────────────────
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_repost_changed ON public.reposts;
CREATE TRIGGER on_repost_changed
  AFTER INSERT OR DELETE ON public.reposts
  FOR EACH ROW EXECUTE FUNCTION public.update_reposts_count();

-- ─── 6. AI Autopilot preferences Table ───────────────────────
CREATE TABLE IF NOT EXISTS public.autopilot_preferences (
  profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_enabled BOOLEAN DEFAULT false,
  job_titles TEXT[] DEFAULT '{}',
  target_locations TEXT[] DEFAULT '{}',
  is_remote_only BOOLEAN DEFAULT true,
  salary_min INTEGER DEFAULT 0,
  outreach_tone TEXT CHECK (outreach_tone IN ('professional', 'casual', 'bold', 'analytical')) DEFAULT 'professional',
  enable_outreach BOOLEAN DEFAULT true,
  resume_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for autopilot_preferences
ALTER TABLE public.autopilot_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Preferences read own" ON public.autopilot_preferences FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Preferences write own" ON public.autopilot_preferences FOR ALL USING (auth.uid() = profile_id) WITH CHECK (auth.uid() = profile_id);

-- Trigger for updated_at on autopilot_preferences
CREATE TRIGGER trg_autopilot_preferences_updated BEFORE UPDATE ON public.autopilot_preferences FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── 7. AI Autopilot logs Table ─────────────────────────────
CREATE TABLE IF NOT EXISTS public.autopilot_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE NOT NULL,
  tailored_resume_url TEXT,
  outreach_email TEXT,
  outreach_sent_to TEXT,
  status TEXT CHECK (status IN ('matched', 'tailoring', 'applied', 'outreach_sent', 'failed')) DEFAULT 'matched',
  logs TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for autopilot_logs
ALTER TABLE public.autopilot_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Logs read own" ON public.autopilot_logs FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Logs write own" ON public.autopilot_logs FOR ALL USING (auth.uid() = profile_id) WITH CHECK (auth.uid() = profile_id);

-- Trigger for updated_at on autopilot_logs
CREATE TRIGGER trg_autopilot_logs_updated BEFORE UPDATE ON public.autopilot_logs FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE reposts;
