-- StartupSync Database Migration
-- Run this in your Supabase SQL Editor

-- ─── Extensions ───────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ─── Profiles ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  role TEXT CHECK (role IN ('founder','investor','candidate')) NOT NULL DEFAULT 'founder',
  location TEXT,
  website TEXT,
  linkedin_url TEXT,
  twitter_handle TEXT,
  open_to_connect BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Tags ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Startups ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS startups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  tagline TEXT,
  description TEXT,
  stage TEXT CHECK (stage IN ('idea','pre-seed','seed','series-a','series-b','growth')),
  industry TEXT,
  founded_at TEXT,
  team_size INTEGER,
  website TEXT,
  logo_url TEXT,
  banner_url TEXT,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Startup Members ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS startup_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES startups(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  role TEXT CHECK (role IN ('founder','employee')) NOT NULL DEFAULT 'founder',
  title TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (startup_id, profile_id)
);

-- ─── Jobs ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES startups(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT CHECK (type IN ('full-time','part-time','contract','internship')) NOT NULL DEFAULT 'full-time',
  location TEXT,
  is_remote BOOLEAN DEFAULT false,
  salary_min INTEGER,
  salary_max INTEGER,
  equity_min NUMERIC(5,2),
  equity_max NUMERIC(5,2),
  status TEXT CHECK (status IN ('open','closed','draft')) DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Applications ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE NOT NULL,
  applicant_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  resume_url TEXT,
  cover_letter TEXT,
  status TEXT CHECK (status IN ('pending','reviewing','accepted','rejected')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (job_id, applicant_id)
);

-- ─── Connections ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  addressee_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT CHECK (status IN ('pending','accepted','blocked')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (requester_id, addressee_id),
  CHECK (requester_id != addressee_id)
);

-- ─── Follows ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS follows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  follower_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  following_startup_id UUID REFERENCES startups(id) ON DELETE CASCADE,
  following_founder_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  CHECK (following_startup_id IS NOT NULL OR following_founder_id IS NOT NULL)
);

-- ─── Message Threads ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS message_threads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS thread_participants (
  thread_id UUID REFERENCES message_threads(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (thread_id, profile_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  thread_id UUID REFERENCES message_threads(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  body TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Notifications ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipient_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT CHECK (type IN ('connection_request','connection_accepted','job_application','application_update','new_message','startup_follow')) NOT NULL,
  payload JSONB DEFAULT '{}'::jsonb,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Tag Junctions ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS startup_tags (
  startup_id UUID REFERENCES startups(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (startup_id, tag_id)
);

CREATE TABLE IF NOT EXISTS job_tags (
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (job_id, tag_id)
);

CREATE TABLE IF NOT EXISTS profile_tags (
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (profile_id, tag_id)
);

-- ─── Bookmarks ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  target_type TEXT CHECK (target_type IN ('startup','job','founder')) NOT NULL,
  target_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (profile_id, target_type, target_id)
);

-- ─── Indexes ──────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_startups_owner ON startups(owner_id);
CREATE INDEX IF NOT EXISTS idx_startups_slug ON startups(slug);
CREATE INDEX IF NOT EXISTS idx_startups_published ON startups(is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_jobs_startup ON jobs(startup_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status) WHERE status = 'open';
CREATE INDEX IF NOT EXISTS idx_applications_job ON applications(job_id);
CREATE INDEX IF NOT EXISTS idx_applications_applicant ON applications(applicant_id);
CREATE INDEX IF NOT EXISTS idx_messages_thread ON messages(thread_id);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- Trigram indexes for search
CREATE INDEX IF NOT EXISTS idx_startups_name_trgm ON startups USING gin(name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_jobs_title_trgm ON jobs USING gin(title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_profiles_name_trgm ON profiles USING gin(full_name gin_trgm_ops);

-- ─── Updated At Trigger ───────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_startups_updated BEFORE UPDATE ON startups FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_jobs_updated BEFORE UPDATE ON jobs FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_applications_updated BEFORE UPDATE ON applications FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── Auto-create profile on signup ───────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, username, full_name, avatar_url, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'founder')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── RLS Policies ─────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE startups ENABLE ROW LEVEL SECURITY;
ALTER TABLE startup_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE thread_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE startup_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- Profiles: public read, own write
CREATE POLICY "Profiles public read" ON profiles FOR SELECT USING (true);
CREATE POLICY "Profiles own update" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Startups: published readable by all, owner can write
CREATE POLICY "Startups public read" ON startups FOR SELECT USING (is_published = true OR owner_id = auth.uid());
CREATE POLICY "Startups insert" ON startups FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Startups update" ON startups FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Startups delete" ON startups FOR DELETE USING (auth.uid() = owner_id);

-- Jobs: open readable, startup owner can write
CREATE POLICY "Jobs public read" ON jobs FOR SELECT USING (status = 'open' OR startup_id IN (SELECT id FROM startups WHERE owner_id = auth.uid()));
CREATE POLICY "Jobs insert" ON jobs FOR INSERT WITH CHECK (startup_id IN (SELECT id FROM startups WHERE owner_id = auth.uid()));
CREATE POLICY "Jobs update" ON jobs FOR UPDATE USING (startup_id IN (SELECT id FROM startups WHERE owner_id = auth.uid()));

-- Applications: applicant or job owner can read
CREATE POLICY "Applications read" ON applications FOR SELECT USING (applicant_id = auth.uid() OR job_id IN (SELECT j.id FROM jobs j JOIN startups s ON j.startup_id = s.id WHERE s.owner_id = auth.uid()));
CREATE POLICY "Applications insert" ON applications FOR INSERT WITH CHECK (auth.uid() = applicant_id);
CREATE POLICY "Applications update" ON applications FOR UPDATE USING (applicant_id = auth.uid() OR job_id IN (SELECT j.id FROM jobs j JOIN startups s ON j.startup_id = s.id WHERE s.owner_id = auth.uid()));

-- Messages: participant access
CREATE POLICY "Threads read" ON message_threads FOR SELECT USING (id IN (SELECT thread_id FROM thread_participants WHERE profile_id = auth.uid()));
CREATE POLICY "Threads insert" ON message_threads FOR INSERT WITH CHECK (true);
CREATE POLICY "Participants read" ON thread_participants FOR SELECT USING (thread_id IN (SELECT thread_id FROM thread_participants WHERE profile_id = auth.uid()));
CREATE POLICY "Participants insert" ON thread_participants FOR INSERT WITH CHECK (true);
CREATE POLICY "Messages read" ON messages FOR SELECT USING (thread_id IN (SELECT thread_id FROM thread_participants WHERE profile_id = auth.uid()));
CREATE POLICY "Messages insert" ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Messages update" ON messages FOR UPDATE USING (thread_id IN (SELECT thread_id FROM thread_participants WHERE profile_id = auth.uid()));

-- Connections
CREATE POLICY "Connections read" ON connections FOR SELECT USING (requester_id = auth.uid() OR addressee_id = auth.uid());
CREATE POLICY "Connections insert" ON connections FOR INSERT WITH CHECK (auth.uid() = requester_id);
CREATE POLICY "Connections update" ON connections FOR UPDATE USING (addressee_id = auth.uid() OR requester_id = auth.uid());

-- Notifications
CREATE POLICY "Notifications read" ON notifications FOR SELECT USING (recipient_id = auth.uid());
CREATE POLICY "Notifications update" ON notifications FOR UPDATE USING (recipient_id = auth.uid());
-- Note: Insert is handled via database triggers or service role for security

-- Tags: public read
CREATE POLICY "Tags read" ON tags FOR SELECT USING (true);
CREATE POLICY "Tags insert" ON tags FOR INSERT WITH CHECK (true);

-- Tag junctions
CREATE POLICY "Startup tags read" ON startup_tags FOR SELECT USING (true);
CREATE POLICY "Startup tags insert" ON startup_tags FOR INSERT WITH CHECK (true);
CREATE POLICY "Startup tags delete" ON startup_tags FOR DELETE USING (true);
CREATE POLICY "Job tags read" ON job_tags FOR SELECT USING (true);
CREATE POLICY "Job tags insert" ON job_tags FOR INSERT WITH CHECK (true);
CREATE POLICY "Job tags delete" ON job_tags FOR DELETE USING (true);
CREATE POLICY "Profile tags read" ON profile_tags FOR SELECT USING (true);
CREATE POLICY "Profile tags insert" ON profile_tags FOR INSERT WITH CHECK (true);
CREATE POLICY "Profile tags delete" ON profile_tags FOR DELETE USING (true);

-- Startup members
ALTER TABLE startup_members ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION is_startup_founder(startup_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM startups
    WHERE id = startup_uuid AND owner_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE POLICY "Members read" ON startup_members FOR SELECT USING (true);
CREATE POLICY "Members insert" ON startup_members FOR INSERT WITH CHECK (is_startup_founder(startup_id));
CREATE POLICY "Members update" ON startup_members FOR UPDATE USING (is_startup_founder(startup_id));
CREATE POLICY "Members delete" ON startup_members FOR DELETE USING (is_startup_founder(startup_id));

-- Follows
CREATE POLICY "Follows read" ON follows FOR SELECT USING (true);
CREATE POLICY "Follows insert" ON follows FOR INSERT WITH CHECK (auth.uid() = follower_id);
CREATE POLICY "Follows delete" ON follows FOR DELETE USING (auth.uid() = follower_id);

-- Bookmarks
CREATE POLICY "Bookmarks read" ON bookmarks FOR SELECT USING (profile_id = auth.uid());
CREATE POLICY "Bookmarks insert" ON bookmarks FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Bookmarks delete" ON bookmarks FOR DELETE USING (auth.uid() = profile_id);

-- ─── Enable Realtime ──────────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
