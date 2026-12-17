-- ==============================================================================
-- Migration: StartupSync Sovereign Platform & Competitive Architecture Overhaul
-- Description:
-- 1. Multi-round challenge engine (Unstop benchmark)
-- 2. High-signal candidate trust & pedigree telemetry (Cutshort benchmark)
-- 3. Startup runway radar, VC pedigree & equity ranges (Otta & Wellfound benchmark)
-- 4. Co-founder trial sprint sandboxes & contract generation (YC benchmark)
-- ==============================================================================

-- 1. CHALLENGES & MULTI-ROUND ENGINE (Unstop Benchmark)
-- Enhance bounties / challenges
ALTER TABLE public.bounties
  ADD COLUMN IF NOT EXISTS prizes JSONB DEFAULT '{"cash": 0, "currency": "USD", "hasPpi": false, "hasPpo": false, "certificate": true}'::jsonb,
  ADD COLUMN IF NOT EXISTS track TEXT DEFAULT 'FULLSTACK',
  ADD COLUMN IF NOT EXISTS max_participants INT DEFAULT 500,
  ADD COLUMN IF NOT EXISTS registration_deadline TIMESTAMPTZ;

-- Create challenge_rounds table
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

-- Create challenge_participants table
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

-- Create round_submissions table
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

-- 2. HIGH-SIGNAL CANDIDATE TELEMETRY (Cutshort Benchmark)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS trust_score INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS trust_factors JSONB DEFAULT '{"attendanceHonesty": 0, "noticePeriodHonesty": 0, "responseRatePct": 0, "verifiedCredentials": []}'::jsonb,
  ADD COLUMN IF NOT EXISTS notice_period TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS compensation JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS pedigree_signals JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS github_velocity JSONB DEFAULT '{"last90DaysCommits": 0, "topLanguages": [], "prVelocityPercentile": 0, "sparkline": []}'::jsonb;

-- 3. STARTUP TELEMETRY & RUNWAY RADAR (Otta & Wellfound Benchmark)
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

-- 4. CO-FOUNDER MATCHING & TRIAL SANDBOXES (YC Benchmark)
ALTER TABLE public.cofounder_trials
  ADD COLUMN IF NOT EXISTS archetype_a TEXT CHECK (archetype_a IN ('HACKER', 'HIPSTER', 'HUSTLER')) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS archetype_b TEXT CHECK (archetype_b IN ('HACKER', 'HIPSTER', 'HUSTLER')) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS contracts_generated BOOLEAN DEFAULT false;

ALTER TABLE public.cofounder_trial_milestones
  ADD COLUMN IF NOT EXISTS github_issue_url TEXT;

-- 5. RLS POLICIES & SECURITY
ALTER TABLE public.challenge_rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.round_submissions ENABLE ROW LEVEL SECURITY;

-- Challenge Rounds Policies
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

-- Challenge Participants Policies
DROP POLICY IF EXISTS "Participants viewable by authenticated users" ON public.challenge_participants;
CREATE POLICY "Participants viewable by authenticated users" ON public.challenge_participants
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Participants can register themselves" ON public.challenge_participants;
CREATE POLICY "Participants can register themselves" ON public.challenge_participants
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Participants can update their own registration" ON public.challenge_participants;
CREATE POLICY "Participants can update their own registration" ON public.challenge_participants
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Round Submissions Policies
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

-- 6. INDEXES FOR HIGH-THROUGHPUT QUERIES
CREATE INDEX IF NOT EXISTS idx_challenge_rounds_challenge ON public.challenge_rounds(challenge_id, round_order);
CREATE INDEX IF NOT EXISTS idx_challenge_participants_challenge ON public.challenge_participants(challenge_id, leaderboard_rank);
CREATE INDEX IF NOT EXISTS idx_challenge_participants_user ON public.challenge_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_round_submissions_round ON public.round_submissions(round_id, participant_id);
CREATE INDEX IF NOT EXISTS idx_profiles_trust_score ON public.profiles(trust_score DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_runway_tier ON public.jobs(runway_tier);
