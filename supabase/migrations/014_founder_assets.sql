-- Create founder_assets table to save generated business materials
CREATE TABLE IF NOT EXISTS founder_assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  startup_id UUID REFERENCES startups(id) ON DELETE SET NULL,
  tool TEXT NOT NULL,
  title TEXT NOT NULL,
  context TEXT NOT NULL,
  output TEXT NOT NULL,
  is_public BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE founder_assets ENABLE ROW LEVEL SECURITY;

-- Select policy: Allow owner to read all, allow public to read if marked is_public
CREATE POLICY "Founder assets read own or public" ON founder_assets 
  FOR SELECT USING (auth.uid() = profile_id OR is_public = true);

-- Insert policy: Allow owner to create
CREATE POLICY "Founder assets insert own" ON founder_assets 
  FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- Update policy: Allow owner to update
CREATE POLICY "Founder assets update own" ON founder_assets 
  FOR UPDATE USING (auth.uid() = profile_id);

-- Delete policy: Allow owner to delete
CREATE POLICY "Founder assets delete own" ON founder_assets 
  FOR DELETE USING (auth.uid() = profile_id);

-- Index for quick retrieval by profile
CREATE INDEX IF NOT EXISTS idx_founder_assets_profile ON founder_assets(profile_id, created_at DESC);
