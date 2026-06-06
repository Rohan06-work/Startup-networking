-- Growth analytics + weekly intro automation

CREATE TABLE IF NOT EXISTS growth_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  event_type TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS weekly_intro_suggestions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  target_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  source_match_id UUID REFERENCES match_recommendations(id) ON DELETE SET NULL,
  reason TEXT,
  week_start DATE NOT NULL,
  status TEXT CHECK (status IN ('new','contacted','dismissed')) DEFAULT 'new',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (profile_id, target_profile_id, week_start)
);

ALTER TABLE growth_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_intro_suggestions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Growth events read own" ON growth_events FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Growth events insert own" ON growth_events FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Weekly intros read own" ON weekly_intro_suggestions FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Weekly intros insert own" ON weekly_intro_suggestions FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Weekly intros update own" ON weekly_intro_suggestions FOR UPDATE USING (auth.uid() = profile_id);

CREATE INDEX IF NOT EXISTS idx_growth_events_profile_date ON growth_events(profile_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_growth_events_event_type ON growth_events(event_type);
CREATE INDEX IF NOT EXISTS idx_weekly_intro_profile_week ON weekly_intro_suggestions(profile_id, week_start DESC, status);
