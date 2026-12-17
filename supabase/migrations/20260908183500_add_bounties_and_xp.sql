-- Add reputation_score to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS reputation_score INTEGER DEFAULT 0;

-- Create bounties table
CREATE TABLE IF NOT EXISTS public.bounties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID NOT NULL REFERENCES public.startups(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  reward_amount INTEGER NOT NULL DEFAULT 0,
  reward_currency TEXT NOT NULL DEFAULT 'USD',
  deadline TIMESTAMPTZ,
  skills TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'completed')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create bounty_submissions table
CREATE TABLE IF NOT EXISTS public.bounty_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bounty_id UUID NOT NULL REFERENCES public.bounties(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  submission_url TEXT,
  comments TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.bounties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bounty_submissions ENABLE ROW LEVEL SECURITY;

-- Policies for bounties
DROP POLICY IF EXISTS "Bounties are viewable by everyone" ON public.bounties;
CREATE POLICY "Bounties are viewable by everyone" ON public.bounties
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Startups can insert their own bounties" ON public.bounties;
CREATE POLICY "Startups can insert their own bounties" ON public.bounties
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.startups
      WHERE id = bounties.startup_id AND owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Startups can update their own bounties" ON public.bounties;
CREATE POLICY "Startups can update their own bounties" ON public.bounties
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.startups
      WHERE id = bounties.startup_id AND owner_id = auth.uid()
    )
  );

-- Policies for bounty submissions
DROP POLICY IF EXISTS "Users can view their own submissions" ON public.bounty_submissions;
CREATE POLICY "Users can view their own submissions" ON public.bounty_submissions
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Startups can view submissions for their bounties" ON public.bounty_submissions;
CREATE POLICY "Startups can view submissions for their bounties" ON public.bounty_submissions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.bounties b
      JOIN public.startups s ON b.startup_id = s.id
      WHERE b.id = bounty_submissions.bounty_id AND s.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert their own submissions" ON public.bounty_submissions;
CREATE POLICY "Users can insert their own submissions" ON public.bounty_submissions
  FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Startups can update submission status" ON public.bounty_submissions;
CREATE POLICY "Startups can update submission status" ON public.bounty_submissions
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.bounties b
      JOIN public.startups s ON b.startup_id = s.id
      WHERE b.id = bounty_submissions.bounty_id AND s.owner_id = auth.uid()
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_bounties_startup_id ON public.bounties(startup_id);
CREATE INDEX IF NOT EXISTS idx_bounty_submissions_bounty_id ON public.bounty_submissions(bounty_id);
CREATE INDEX IF NOT EXISTS idx_bounty_submissions_user_id ON public.bounty_submissions(user_id);
