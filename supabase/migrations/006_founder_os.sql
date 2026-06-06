-- Founder OS expansion: credibility, execution visibility, matching, communities, distribution

-- Credibility and reputation
CREATE TABLE IF NOT EXISTS founder_scores (
  profile_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  score NUMERIC(6,2) NOT NULL DEFAULT 0,
  rank_label TEXT DEFAULT 'new',
  build_streak_days INTEGER NOT NULL DEFAULT 0,
  launches_count INTEGER NOT NULL DEFAULT 0,
  successful_hires_count INTEGER NOT NULL DEFAULT 0,
  endorsements_count INTEGER NOT NULL DEFAULT 0,
  collaborations_count INTEGER NOT NULL DEFAULT 0,
  open_source_points INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS founder_score_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  source TEXT CHECK (source IN ('launch','milestone','hire','endorsement','collaboration','open_source','activity')) NOT NULL,
  points NUMERIC(6,2) NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS founder_endorsements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  endorser_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  endorsed_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  skill_tag TEXT,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (endorser_id, endorsed_id, skill_tag),
  CHECK (endorser_id <> endorsed_id)
);

-- Build in public engine
CREATE TABLE IF NOT EXISTS build_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  startup_id UUID REFERENCES startups(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  stage TEXT CHECK (stage IN ('idea','mvp','users','revenue','scale','fundraising','hiring')) DEFAULT 'mvp',
  metric_name TEXT,
  metric_value NUMERIC,
  visibility TEXT CHECK (visibility IN ('public','connections','private')) DEFAULT 'public',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS startup_roadmap_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES startups(id) ON DELETE CASCADE NOT NULL,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT CHECK (status IN ('planned','in_progress','done','blocked')) DEFAULT 'planned',
  target_date DATE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Matching engine and intros
CREATE TABLE IF NOT EXISTS match_recommendations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  target_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  target_startup_id UUID REFERENCES startups(id) ON DELETE CASCADE,
  match_type TEXT CHECK (match_type IN ('founder_founder','founder_talent','founder_investor','startup_talent','startup_advisor')) NOT NULL,
  score NUMERIC(5,2) NOT NULL,
  reasons TEXT[] DEFAULT '{}',
  status TEXT CHECK (status IN ('new','accepted','dismissed','contacted')) DEFAULT 'new',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CHECK (target_profile_id IS NOT NULL OR target_startup_id IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS warm_intros (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  connector_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  target_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  message TEXT NOT NULL,
  status TEXT CHECK (status IN ('requested','accepted','declined','completed')) DEFAULT 'requested',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CHECK (requester_id <> connector_id AND requester_id <> target_profile_id AND connector_id <> target_profile_id)
);

-- Communities and recurring engagement
CREATE TABLE IF NOT EXISTS circles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  niche TEXT,
  is_private BOOLEAN DEFAULT false,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS circle_members (
  circle_id UUID REFERENCES circles(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  role TEXT CHECK (role IN ('member','moderator','owner')) DEFAULT 'member',
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (circle_id, profile_id)
);

CREATE TABLE IF NOT EXISTS challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  category TEXT,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN DEFAULT true,
  reward TEXT,
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS challenge_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  startup_id UUID REFERENCES startups(id) ON DELETE SET NULL,
  submission_url TEXT,
  notes TEXT,
  score NUMERIC(6,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (challenge_id, profile_id)
);

-- Distribution layer
CREATE TABLE IF NOT EXISTS distribution_campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  startup_id UUID REFERENCES startups(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content_angle TEXT,
  channels TEXT[] DEFAULT '{}',
  status TEXT CHECK (status IN ('draft','scheduled','published')) DEFAULT 'draft',
  scheduled_for TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE founder_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE founder_score_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE founder_endorsements ENABLE ROW LEVEL SECURITY;
ALTER TABLE build_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE startup_roadmap_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE warm_intros ENABLE ROW LEVEL SECURITY;
ALTER TABLE circles ENABLE ROW LEVEL SECURITY;
ALTER TABLE circle_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenge_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE distribution_campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Founder scores read" ON founder_scores FOR SELECT USING (true);
CREATE POLICY "Founder scores upsert self" ON founder_scores FOR ALL USING (auth.uid() = profile_id) WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Founder score events read" ON founder_score_events FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Founder score events insert self" ON founder_score_events FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Endorsements read" ON founder_endorsements FOR SELECT USING (true);
CREATE POLICY "Endorsements insert self" ON founder_endorsements FOR INSERT WITH CHECK (auth.uid() = endorser_id);

CREATE POLICY "Build logs read public or owner" ON build_logs FOR SELECT USING (visibility = 'public' OR auth.uid() = profile_id);
CREATE POLICY "Build logs insert self" ON build_logs FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Build logs update self" ON build_logs FOR UPDATE USING (auth.uid() = profile_id);

CREATE POLICY "Roadmap read if owner/member" ON startup_roadmap_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM startup_members sm WHERE sm.startup_id = startup_roadmap_items.startup_id AND sm.profile_id = auth.uid()
  )
);
CREATE POLICY "Roadmap write owner/member" ON startup_roadmap_items FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM startup_members sm WHERE sm.startup_id = startup_roadmap_items.startup_id AND sm.profile_id = auth.uid()
  )
);

CREATE POLICY "Match recommendations read own" ON match_recommendations FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Match recommendations update own" ON match_recommendations FOR UPDATE USING (auth.uid() = profile_id);

CREATE POLICY "Warm intros read participants" ON warm_intros FOR SELECT USING (
  auth.uid() = requester_id OR auth.uid() = connector_id OR auth.uid() = target_profile_id
);
CREATE POLICY "Warm intros insert requester" ON warm_intros FOR INSERT WITH CHECK (auth.uid() = requester_id);
CREATE POLICY "Warm intros update participants" ON warm_intros FOR UPDATE USING (
  auth.uid() = requester_id OR auth.uid() = connector_id OR auth.uid() = target_profile_id
);

CREATE POLICY "Circles read" ON circles FOR SELECT USING (NOT is_private OR owner_id = auth.uid() OR id IN (SELECT circle_id FROM circle_members WHERE profile_id = auth.uid()));
CREATE POLICY "Circles insert self" ON circles FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Circle members read" ON circle_members FOR SELECT USING (true);
CREATE POLICY "Circle members insert self or owner" ON circle_members FOR INSERT WITH CHECK (
  auth.uid() = profile_id OR EXISTS (
    SELECT 1 FROM circles c WHERE c.id = circle_members.circle_id AND c.owner_id = auth.uid()
  )
);

CREATE POLICY "Challenges read" ON challenges FOR SELECT USING (true);
CREATE POLICY "Challenge entries read" ON challenge_entries FOR SELECT USING (true);
CREATE POLICY "Challenge entries insert self" ON challenge_entries FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Distribution campaigns read/write self" ON distribution_campaigns FOR ALL USING (auth.uid() = profile_id) WITH CHECK (auth.uid() = profile_id);

CREATE INDEX IF NOT EXISTS idx_founder_scores_score ON founder_scores(score DESC);
CREATE INDEX IF NOT EXISTS idx_build_logs_profile ON build_logs(profile_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_match_recs_profile ON match_recommendations(profile_id, status, score DESC);
CREATE INDEX IF NOT EXISTS idx_warm_intros_requester ON warm_intros(requester_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_challenge_entries_challenge ON challenge_entries(challenge_id, score DESC);
CREATE INDEX IF NOT EXISTS idx_distribution_campaigns_profile ON distribution_campaigns(profile_id, status);

CREATE TRIGGER trg_build_logs_updated BEFORE UPDATE ON build_logs FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_founder_scores_updated BEFORE UPDATE ON founder_scores FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_match_recommendations_updated BEFORE UPDATE ON match_recommendations FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_warm_intros_updated BEFORE UPDATE ON warm_intros FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_startup_roadmap_updated BEFORE UPDATE ON startup_roadmap_items FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_distribution_campaigns_updated BEFORE UPDATE ON distribution_campaigns FOR EACH ROW EXECUTE FUNCTION update_updated_at();
