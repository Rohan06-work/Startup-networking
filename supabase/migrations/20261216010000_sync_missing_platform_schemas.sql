-- ==============================================================================
-- Consolidated Idempotent Catch-Up Migration for Remote Supabase SyncHub AI
-- Verified missing tables/columns against information_schema on 2026-12-16:
--   - public.platform_reviews (organic landing page & dashboard reviews)
--   - public.contact_messages (contact form submissions)
--   - public.startup_partnerships (startup-to-startup collaborations)
--   - public.challenge_rounds, challenge_participants, round_submissions
--   - Sovereign Overhaul columns on profiles, startups, jobs, bounties,
--     cofounder_trials, cofounder_trial_milestones
-- ==============================================================================

-- 1. Organic Platform Reviews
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

-- 2. Contact Messages
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 80),
  email TEXT NOT NULL CHECK (char_length(email) BETWEEN 3 AND 254),
  subject TEXT NOT NULL CHECK (char_length(subject) BETWEEN 3 AND 160),
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 20 AND 5000),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'closed')),
  read_at TIMESTAMPTZ,
  ip_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS contact_messages_status_created_at_idx
  ON public.contact_messages (status, created_at DESC);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- 3. Startup-to-Startup Partnerships
CREATE TABLE IF NOT EXISTS public.startup_partnerships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiator_startup_id UUID NOT NULL REFERENCES public.startups(id) ON DELETE CASCADE,
  partner_startup_id UUID NOT NULL REFERENCES public.startups(id) ON DELETE CASCADE,
  initiator_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  collaboration_type TEXT NOT NULL CHECK (collaboration_type IN ('integration', 'co_marketing', 'pilot', 'perks', 'referral')),
  title TEXT NOT NULL,
  pitch TEXT NOT NULL,
  proposed_terms TEXT,
  synergy_score INT DEFAULT 85,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_discussion', 'accepted', 'declined', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_startup_partnerships_initiator ON public.startup_partnerships(initiator_startup_id);
CREATE INDEX IF NOT EXISTS idx_startup_partnerships_partner ON public.startup_partnerships(partner_startup_id);
CREATE INDEX IF NOT EXISTS idx_startup_partnerships_status ON public.startup_partnerships(status);

ALTER TABLE public.startup_partnerships ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access for partnerships" ON public.startup_partnerships;
CREATE POLICY "Allow public read access for partnerships"
  ON public.startup_partnerships FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to create partnerships" ON public.startup_partnerships;
CREATE POLICY "Allow authenticated users to create partnerships"
  ON public.startup_partnerships FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = initiator_user_id);

DROP POLICY IF EXISTS "Allow involved startup owners to update partnerships" ON public.startup_partnerships;
CREATE POLICY "Allow involved startup owners to update partnerships"
  ON public.startup_partnerships FOR UPDATE
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.startups
      WHERE (id = initiator_startup_id OR id = partner_startup_id)
        AND owner_id = auth.uid()
    )
  );

-- 4. Multi-Round Challenges & Sovereign Columns (zero synthetic defaults)
ALTER TABLE public.bounties
  ADD COLUMN IF NOT EXISTS prizes JSONB DEFAULT '{"cash": 0, "currency": "USD", "hasPpi": false, "hasPpo": false, "certificate": true}'::jsonb,
  ADD COLUMN IF NOT EXISTS track TEXT DEFAULT 'FULLSTACK',
  ADD COLUMN IF NOT EXISTS max_participants INT DEFAULT 500,
  ADD COLUMN IF NOT EXISTS registration_deadline TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS public.challenge_rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID REFERENCES public.bounties(id) ON DELETE CASCADE NOT NULL,
  round_order INT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  submission_type TEXT CHECK (submission_type IN ('QUIZ', 'CODE_IDE', 'FILE_UPLOAD', 'LIVE_PITCH')) DEFAULT 'CODE_IDE' NOT NULL,
  is_eliminator BOOLEAN DEFAULT false NOT NULL,
  auto_shortlist_trigger JSONB DEFAULT '{"type": "PERCENTILE", "value": 75}'::jsonb,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  status TEXT CHECK (status IN ('DRAFT', 'ACTIVE', 'EVALUATING', 'COMPLETED')) DEFAULT 'ACTIVE' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.challenge_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID REFERENCES public.bounties(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'REGISTERED' NOT NULL,
  current_round_order INT DEFAULT 1 NOT NULL,
  leaderboard_rank INT,
  total_score NUMERIC DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE (challenge_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.round_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  round_id UUID REFERENCES public.challenge_rounds(id) ON DELETE CASCADE NOT NULL,
  participant_id UUID REFERENCES public.challenge_participants(id) ON DELETE CASCADE NOT NULL,
  submission_data JSONB DEFAULT '{}'::jsonb NOT NULL,
  score NUMERIC DEFAULT 0,
  feedback TEXT,
  passed BOOLEAN DEFAULT false,
  submitted_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS trust_score INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS trust_factors JSONB DEFAULT '{"attendanceHonesty": 0, "noticePeriodHonesty": 0, "responseRatePct": 0, "verifiedCredentials": []}'::jsonb,
  ADD COLUMN IF NOT EXISTS notice_period TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS compensation JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS pedigree_signals JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS github_velocity JSONB DEFAULT '{"last90DaysCommits": 0, "topLanguages": [], "prVelocityPercentile": 0, "sparkline": []}'::jsonb;

ALTER TABLE public.startups
  ADD COLUMN IF NOT EXISTS runway_months INT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS runway_tier TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS investors JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS valuation JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS equity_range JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS salary_range JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS stripe_verified_mrr NUMERIC DEFAULT NULL;

ALTER TABLE public.jobs
  ADD COLUMN IF NOT EXISTS runway_months INT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS runway_tier TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS investors JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS equity_range JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS notice_period_accepted TEXT[] DEFAULT '{}';

ALTER TABLE public.cofounder_trials
  ADD COLUMN IF NOT EXISTS archetype_a TEXT CHECK (archetype_a IN ('HACKER', 'HIPSTER', 'HUSTLER')) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS archetype_b TEXT CHECK (archetype_b IN ('HACKER', 'HIPSTER', 'HUSTLER')) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS contracts_generated BOOLEAN DEFAULT false;

ALTER TABLE public.cofounder_trial_milestones
  ADD COLUMN IF NOT EXISTS github_issue_url TEXT;

ALTER TABLE public.challenge_rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.round_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Challenge rounds viewable by everyone" ON public.challenge_rounds;
CREATE POLICY "Challenge rounds viewable by everyone" ON public.challenge_rounds
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Challenge rounds manageable by creator" ON public.challenge_rounds;
CREATE POLICY "Challenge rounds manageable by creator" ON public.challenge_rounds
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.bounties b
      JOIN public.startups s ON s.id = b.startup_id
      WHERE b.id = challenge_id AND s.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Participants viewable by authenticated users" ON public.challenge_participants;
CREATE POLICY "Participants viewable by authenticated users" ON public.challenge_participants
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Participants can register themselves" ON public.challenge_participants;
CREATE POLICY "Participants can register themselves" ON public.challenge_participants
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Participants can update their own registration" ON public.challenge_participants;
CREATE POLICY "Participants can update their own registration" ON public.challenge_participants
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Submissions viewable by submitter or challenge owner" ON public.round_submissions;
CREATE POLICY "Submissions viewable by submitter or challenge owner" ON public.round_submissions
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.challenge_participants cp
      WHERE cp.id = participant_id AND cp.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.challenge_rounds cr
      JOIN public.bounties b ON b.id = cr.challenge_id
      JOIN public.startups s ON s.id = b.startup_id
      WHERE cr.id = round_id AND s.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Submissions creatable by participant" ON public.round_submissions;
CREATE POLICY "Submissions creatable by participant" ON public.round_submissions
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.challenge_participants cp
      WHERE cp.id = participant_id AND cp.user_id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS idx_challenge_rounds_challenge ON public.challenge_rounds(challenge_id, round_order);
CREATE INDEX IF NOT EXISTS idx_challenge_participants_challenge ON public.challenge_participants(challenge_id, leaderboard_rank);
CREATE INDEX IF NOT EXISTS idx_challenge_participants_user ON public.challenge_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_round_submissions_round ON public.round_submissions(round_id, participant_id);
CREATE INDEX IF NOT EXISTS idx_profiles_trust_score ON public.profiles(trust_score DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_runway_tier ON public.jobs(runway_tier);

-- Refresh PostgREST schema cache immediately
NOTIFY pgrst, 'reload schema';
