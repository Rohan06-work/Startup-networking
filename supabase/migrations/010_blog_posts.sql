-- StartupSync Blog Posts Migration
-- Run this in your Supabase SQL Editor

-- ─── Blogs Table ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS blogs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  category TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT 'StartupSync Team',
  content TEXT[] NOT NULL,
  read_time TEXT NOT NULL DEFAULT '5 min read',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Trigger for updated_at ──────────────────────────────────
CREATE TRIGGER trg_blogs_updated 
  BEFORE UPDATE ON blogs 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at();

-- ─── Row Level Security (RLS) ──────────────────────────────────
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;

-- 1. Public Read Policy
CREATE POLICY "Blogs public read" 
  ON blogs 
  FOR SELECT 
  USING (true);

-- 2. Authenticated Insert Policy (strictly disabled for standard API clients, allowed only via Service Role inside Server Actions)
CREATE POLICY "Blogs admin insert" 
  ON blogs 
  FOR INSERT 
  WITH CHECK (false);

-- 3. Authenticated Update Policy (strictly disabled for standard API clients, allowed only via Service Role inside Server Actions)
CREATE POLICY "Blogs admin update" 
  ON blogs 
  FOR UPDATE 
  USING (false);

-- 4. Authenticated Delete Policy (strictly disabled for standard API clients, allowed only via Service Role inside Server Actions)
CREATE POLICY "Blogs admin delete" 
  ON blogs 
  FOR DELETE 
  USING (false);

-- ─── Seed initial blog posts if empty ─────────────────────────
INSERT INTO blogs (title, excerpt, category, author, read_time, content)
VALUES 
(
  'How to find your first 10 core hires as a solo founder',
  'Scaling a team is hard. Finding the right cultural fit is even harder. Here''s our guide to early-stage hiring.',
  'Hiring',
  'Sarah Chen',
  '8 min read',
  ARRAY[
    'Your first ten hires define your startup culture more than any manifesto.',
    'Start with role scorecards: outcomes, constraints, and collaboration patterns. Then recruit for mission fit and execution evidence.',
    'Use a structured loop: sourcing, async work sample, values interview, and paid trial where possible.'
  ]
),
(
  'The state of decentralized AI in 2026',
  'Where is the industry heading? We dive deep into the latest trends in sovereign AI and neural networks.',
  'AI Tools',
  'Dr. Alex Rivera',
  '12 min read',
  ARRAY[
    'The decentralized AI stack is converging around open model governance, edge inference, and verifiable compute.',
    'Winning teams combine model quality with developer ergonomics and predictable cost.',
    'In practice, founders should focus on one real workflow where latency and trust matter.'
  ]
),
(
  'Why ''Building in Public'' is your best marketing strategy',
  'Transparency builds trust. Learn how to share your journey and attract a loyal community from day zero.',
  'Growth',
  'James Wilson',
  '6 min read',
  ARRAY[
    'Building in public compounds credibility long before your launch day.',
    'Share decisions, tradeoffs, and lessons, not just wins. People follow conviction and clarity.',
    'Consistency beats virality: a weekly cadence can outperform sporadic polished campaigns.'
  ]
)
ON CONFLICT DO NOTHING;
