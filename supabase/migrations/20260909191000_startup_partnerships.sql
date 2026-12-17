-- Startup-to-Startup Partnerships & Collaboration Network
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

-- Indexes for performant lookup
CREATE INDEX IF NOT EXISTS idx_startup_partnerships_initiator ON public.startup_partnerships(initiator_startup_id);
CREATE INDEX IF NOT EXISTS idx_startup_partnerships_partner ON public.startup_partnerships(partner_startup_id);
CREATE INDEX IF NOT EXISTS idx_startup_partnerships_status ON public.startup_partnerships(status);

-- Enable RLS
ALTER TABLE public.startup_partnerships ENABLE ROW LEVEL SECURITY;

-- Allow public / authenticated read access
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'startup_partnerships' AND policyname = 'Allow public read access for partnerships'
  ) THEN
    CREATE POLICY "Allow public read access for partnerships"
      ON public.startup_partnerships FOR SELECT
      USING (true);
  END IF;
END $$;

-- Allow authenticated users to create partnerships
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'startup_partnerships' AND policyname = 'Allow authenticated users to create partnerships'
  ) THEN
    CREATE POLICY "Allow authenticated users to create partnerships"
      ON public.startup_partnerships FOR INSERT
      WITH CHECK (auth.uid() = initiator_user_id);
  END IF;
END $$;

-- Allow involved startup owners to update partnerships
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'startup_partnerships' AND policyname = 'Allow involved startup owners to update partnerships'
  ) THEN
    CREATE POLICY "Allow involved startup owners to update partnerships"
      ON public.startup_partnerships FOR UPDATE
      USING (
        EXISTS (
          SELECT 1 FROM public.startups
          WHERE (id = initiator_startup_id OR id = partner_startup_id)
            AND owner_id = auth.uid()
        )
      );
  END IF;
END $$;
