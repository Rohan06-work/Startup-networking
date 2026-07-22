-- Migration: 044_premium_profiles.sql
-- Description: Adds tables and columns for premium user profiles (cover image, status, badges, endorsements, profile views, portfolio items).

-- 1. Add premium columns to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS cover_image_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS custom_status_text TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS custom_status_emoji TEXT;

-- 2. Create profile_badges table
CREATE TABLE IF NOT EXISTS public.profile_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  badge_type TEXT NOT NULL, -- e.g. 'early_adopter', 'top_builder', 'founder_streak'
  badge_name TEXT NOT NULL,
  badge_icon TEXT NOT NULL, -- emoji or SVG name
  earned_at TIMESTAMPTZ DEFAULT now(),
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Enable RLS
ALTER TABLE public.profile_badges ENABLE ROW LEVEL SECURITY;

-- RLS policies
DROP POLICY IF EXISTS "Badges select" ON public.profile_badges;
CREATE POLICY "Badges select" ON public.profile_badges
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Badges admin all" ON public.profile_badges;
CREATE POLICY "Badges admin all" ON public.profile_badges
  FOR ALL TO authenticated USING (auth.uid() = user_id OR (SELECT billing_tier FROM public.profiles WHERE id = auth.uid()) = 'admin');

CREATE INDEX IF NOT EXISTS idx_profile_badges_user ON public.profile_badges(user_id);

-- Seed some default badges for early users (optionally)
INSERT INTO public.profile_badges (user_id, badge_type, badge_name, badge_icon)
SELECT id, 'early_adopter', 'Early Adopter', '🚀'
FROM public.profiles
ON CONFLICT DO NOTHING;

-- 3. Create endorsements table
CREATE TABLE IF NOT EXISTS public.endorsements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endorser_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  endorsee_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  skill TEXT NOT NULL,
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (endorser_id, endorsee_id, skill)
);

-- Enable RLS
ALTER TABLE public.endorsements ENABLE ROW LEVEL SECURITY;

-- RLS policies
DROP POLICY IF EXISTS "Endorsements select" ON public.endorsements;
CREATE POLICY "Endorsements select" ON public.endorsements
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Endorsements insert" ON public.endorsements;
CREATE POLICY "Endorsements insert" ON public.endorsements
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = endorser_id AND endorser_id <> endorsee_id);

DROP POLICY IF EXISTS "Endorsements delete" ON public.endorsements;
CREATE POLICY "Endorsements delete" ON public.endorsements
  FOR DELETE TO authenticated USING (auth.uid() = endorser_id);

CREATE INDEX IF NOT EXISTS idx_endorsements_endorsee ON public.endorsements(endorsee_id);

-- 4. Create profile_views table for profile analytics
CREATE TABLE IF NOT EXISTS public.profile_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  viewed_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profile_views ENABLE ROW LEVEL SECURITY;

-- RLS policies
DROP POLICY IF EXISTS "Views select own" ON public.profile_views;
CREATE POLICY "Views select own" ON public.profile_views
  FOR SELECT TO authenticated USING (auth.uid() = profile_id);

DROP POLICY IF EXISTS "Views insert" ON public.profile_views;
CREATE POLICY "Views insert" ON public.profile_views
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = viewer_id);

CREATE INDEX IF NOT EXISTS idx_profile_views_profile ON public.profile_views(profile_id);

-- 5. Create portfolio_items table
CREATE TABLE IF NOT EXISTS public.portfolio_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  link_url TEXT,
  type TEXT NOT NULL DEFAULT 'project', -- 'project', 'design', 'article', 'open_source'
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;

-- RLS policies
DROP POLICY IF EXISTS "Portfolio select" ON public.portfolio_items;
CREATE POLICY "Portfolio select" ON public.portfolio_items
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Portfolio manage own" ON public.portfolio_items;
CREATE POLICY "Portfolio manage own" ON public.portfolio_items
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_portfolio_items_user ON public.portfolio_items(user_id);
