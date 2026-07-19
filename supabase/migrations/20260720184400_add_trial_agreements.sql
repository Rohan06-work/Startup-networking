-- Create table for co-founder trial sandbox agreements
CREATE TABLE IF NOT EXISTS public.cofounder_trial_agreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trial_id UUID REFERENCES public.cofounder_trials(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  creator_signed BOOLEAN DEFAULT false NOT NULL,
  partner_signed BOOLEAN DEFAULT false NOT NULL,
  creator_signed_at TIMESTAMPTZ,
  partner_signed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.cofounder_trial_agreements ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Agreements read own" ON public.cofounder_trial_agreements
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.cofounder_trials t
      WHERE t.id = trial_id AND (auth.uid() = t.creator_id OR auth.uid() = t.partner_id)
    )
  );

CREATE POLICY "Agreements write own" ON public.cofounder_trial_agreements
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.cofounder_trials t
      WHERE t.id = trial_id AND (auth.uid() = t.creator_id OR auth.uid() = t.partner_id)
    )
  );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_cofounder_trial_agreements_trial ON public.cofounder_trial_agreements(trial_id);
