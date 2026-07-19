-- Migration: Co-founder Trial Sprints (Sandbox)
CREATE TABLE IF NOT EXISTS public.cofounder_trials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  partner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT CHECK (status IN ('active', 'graduated', 'separated')) DEFAULT 'active',
  project_name TEXT NOT NULL,
  project_description TEXT,
  feedback_creator JSONB DEFAULT '{}'::jsonb, -- Store private rating feedback from creator
  feedback_partner JSONB DEFAULT '{}'::jsonb, -- Store private rating feedback from partner
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  ended_at TIMESTAMPTZ,
  CHECK (creator_id != partner_id)
);

CREATE TABLE IF NOT EXISTS public.cofounder_trial_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trial_id UUID REFERENCES public.cofounder_trials(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  due_date TIMESTAMPTZ,
  status TEXT CHECK (status IN ('todo', 'done')) DEFAULT 'todo',
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.cofounder_trials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cofounder_trial_milestones ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Trials read own" ON public.cofounder_trials
  FOR SELECT USING (auth.uid() = creator_id OR auth.uid() = partner_id);

CREATE POLICY "Trials insert own" ON public.cofounder_trials
  FOR INSERT WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Trials update own" ON public.cofounder_trials
  FOR UPDATE USING (auth.uid() = creator_id OR auth.uid() = partner_id);

CREATE POLICY "Milestones read own" ON public.cofounder_trial_milestones
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.cofounder_trials t
      WHERE t.id = trial_id AND (auth.uid() = t.creator_id OR auth.uid() = t.partner_id)
    )
  );

CREATE POLICY "Milestones write own" ON public.cofounder_trial_milestones
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.cofounder_trials t
      WHERE t.id = trial_id AND (auth.uid() = t.creator_id OR auth.uid() = t.partner_id)
    )
  );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_cofounder_trials_users ON public.cofounder_trials(creator_id, partner_id);
CREATE INDEX IF NOT EXISTS idx_cofounder_trial_milestones_trial ON public.cofounder_trial_milestones(trial_id);
