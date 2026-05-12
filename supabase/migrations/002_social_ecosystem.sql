-- StartupSync Social Ecosystem Migration
-- Phase 2: Social, Open Source, and Community Chat

-- ─── Social Feed ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  startup_id UUID REFERENCES startups(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  media_urls TEXT[] DEFAULT '{}',
  type TEXT CHECK (type IN ('text', 'image', 'video', 'update', 'launch', 'hiring')) DEFAULT 'text',
  is_public BOOLEAN DEFAULT true,
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS post_likes (
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (post_id, profile_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  author_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS comment_likes (
  comment_id UUID REFERENCES comments(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (comment_id, profile_id)
);

-- ─── Open Source Hub ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS repositories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  github_url TEXT NOT NULL,
  demo_url TEXT,
  tech_stack TEXT[] DEFAULT '{}',
  stars_count INTEGER DEFAULT 0,
  forks_count INTEGER DEFAULT 0,
  language TEXT,
  readme_content TEXT,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Startup Launches ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS launches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES startups(id) ON DELETE CASCADE NOT NULL,
  founder_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  video_url TEXT,
  product_url TEXT,
  votes_count INTEGER DEFAULT 0,
  launch_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS launch_votes (
  launch_id UUID REFERENCES launches(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (launch_id, profile_id)
);

-- ─── Milestones (Build in Public) ─────────────────────────────
CREATE TABLE IF NOT EXISTS milestones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES startups(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT CHECK (type IN ('launch', 'hiring', 'revenue', 'funding', 'milestone')) DEFAULT 'milestone',
  achieved_at DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Community Chat ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS channels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'General',
  is_private BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS channel_members (
  channel_id UUID REFERENCES channels(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  role TEXT CHECK (role IN ('member', 'moderator', 'admin')) DEFAULT 'member',
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (channel_id, profile_id)
);

CREATE TABLE IF NOT EXISTS channel_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  channel_id UUID REFERENCES channels(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  media_urls TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ─── RLS Policies ─────────────────────────────────────────────
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE comment_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE repositories ENABLE ROW LEVEL SECURITY;
ALTER TABLE launches ENABLE ROW LEVEL SECURITY;
ALTER TABLE launch_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE channel_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE channel_messages ENABLE ROW LEVEL SECURITY;

-- Posts: Read by all, author can write
CREATE POLICY "Posts read" ON posts FOR SELECT USING (true);
CREATE POLICY "Posts insert" ON posts FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Posts update" ON posts FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "Posts delete" ON posts FOR DELETE USING (auth.uid() = author_id);

-- Likes
CREATE POLICY "Post likes read" ON post_likes FOR SELECT USING (true);
CREATE POLICY "Post likes insert" ON post_likes FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Post likes delete" ON post_likes FOR DELETE USING (auth.uid() = profile_id);

-- Comments
CREATE POLICY "Comments read" ON comments FOR SELECT USING (true);
CREATE POLICY "Comments insert" ON comments FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Comments update" ON comments FOR UPDATE USING (auth.uid() = author_id);

-- Repos
CREATE POLICY "Repos read" ON repositories FOR SELECT USING (true);
CREATE POLICY "Repos insert" ON repositories FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Repos update" ON repositories FOR UPDATE USING (auth.uid() = owner_id);

-- Launches
CREATE POLICY "Launches read" ON launches FOR SELECT USING (true);
CREATE POLICY "Launches insert" ON launches FOR INSERT WITH CHECK (auth.uid() = founder_id);

-- Votes
CREATE POLICY "Launch votes read" ON launch_votes FOR SELECT USING (true);
CREATE POLICY "Launch votes insert" ON launch_votes FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- Milestones
CREATE POLICY "Milestones read" ON milestones FOR SELECT USING (true);
CREATE POLICY "Milestones insert" ON milestones FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM startups WHERE id = startup_id AND owner_id = auth.uid())
);

-- Community
CREATE POLICY "Channels read" ON channels FOR SELECT USING (NOT is_private OR id IN (SELECT channel_id FROM channel_members WHERE profile_id = auth.uid()));
CREATE POLICY "Messages read" ON channel_messages FOR SELECT USING (channel_id IN (SELECT id FROM channels WHERE NOT is_private OR id IN (SELECT channel_id FROM channel_members WHERE profile_id = auth.uid())));
CREATE POLICY "Messages insert" ON channel_messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- ─── Realtime ─────────────────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE channel_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE post_likes;
ALTER PUBLICATION supabase_realtime ADD TABLE launch_votes;

-- ─── Indexes ──────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_posts_author ON posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_type ON posts(type);
CREATE INDEX IF NOT EXISTS idx_comments_post ON comments(post_id);
CREATE INDEX IF NOT EXISTS idx_repos_owner ON repositories(owner_id);
CREATE INDEX IF NOT EXISTS idx_launches_startup ON launches(startup_id);
CREATE INDEX IF NOT EXISTS idx_channel_messages_channel ON channel_messages(channel_id);
