-- StartupSync V3 Wedge: Hiring Features Migration

-- 1. Add columns to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS availability_mode TEXT[] DEFAULT '{}';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS github_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS github_stats JSONB DEFAULT '{}'::jsonb;

-- 2. Add column to match_recommendations
ALTER TABLE public.match_recommendations ADD COLUMN IF NOT EXISTS match_feedback TEXT;

-- 3. Create candidate_pipeline table for Founder Hiring Room
CREATE TABLE IF NOT EXISTS public.candidate_pipeline (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE NOT NULL,
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE,
  candidate_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  stage TEXT CHECK (stage IN ('shortlisted', 'outreach_sent', 'interviewing', 'rejected', 'hired')) DEFAULT 'shortlisted',
  notes TEXT,
  match_score NUMERIC,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(startup_id, candidate_id, job_id)
);

-- Enable RLS for candidate_pipeline
ALTER TABLE public.candidate_pipeline ENABLE ROW LEVEL SECURITY;

-- Founders can manage pipeline for their startups
CREATE POLICY "Candidate pipeline manage" ON public.candidate_pipeline
  FOR ALL
  USING (
    startup_id IN (SELECT id FROM public.startups WHERE owner_id = auth.uid()) OR
    startup_id IN (SELECT startup_id FROM public.startup_members WHERE profile_id = auth.uid())
  )
  WITH CHECK (
    startup_id IN (SELECT id FROM public.startups WHERE owner_id = auth.uid()) OR
    startup_id IN (SELECT startup_id FROM public.startup_members WHERE profile_id = auth.uid())
  );

-- Trigger for updated_at on candidate_pipeline
CREATE TRIGGER trg_candidate_pipeline_updated 
  BEFORE UPDATE ON public.candidate_pipeline 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 4. Create warm_intro_bounties table (for marketplace)
CREATE TABLE IF NOT EXISTS public.warm_intro_bounties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE NOT NULL,
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  reward_amount INTEGER DEFAULT 0,
  status TEXT CHECK (status IN ('open', 'fulfilled', 'cancelled')) DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for warm_intro_bounties
ALTER TABLE public.warm_intro_bounties ENABLE ROW LEVEL SECURITY;

-- Public can read open bounties
CREATE POLICY "Bounties public read" ON public.warm_intro_bounties
  FOR SELECT USING (status = 'open' OR startup_id IN (SELECT id FROM public.startups WHERE owner_id = auth.uid()));

-- Startup owners can manage bounties
CREATE POLICY "Bounties manage" ON public.warm_intro_bounties
  FOR ALL
  USING (startup_id IN (SELECT id FROM public.startups WHERE owner_id = auth.uid()))
  WITH CHECK (startup_id IN (SELECT id FROM public.startups WHERE owner_id = auth.uid()));

CREATE TRIGGER trg_warm_intro_bounties_updated 
  BEFORE UPDATE ON public.warm_intro_bounties 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
