-- Founder OS seed data (idempotent)
-- Seeds circles, challenges, baseline founder scores, and starter smart matches.

WITH owner_profile AS (
  SELECT id FROM profiles ORDER BY created_at ASC LIMIT 1
)
INSERT INTO circles (name, slug, description, niche, is_private, owner_id)
SELECT *
FROM (
  VALUES
    ('AI SaaS Founders', 'ai-saas-founders', 'Weekly traction swaps and launch support for AI SaaS teams.', 'AI SaaS', false),
    ('Indie Hackers India', 'indie-hackers-india', 'Execution-focused founders building from India and shipping globally.', 'Regional', false),
    ('Student Founders', 'student-founders', 'Peer support for founders shipping while in school.', 'Student', false),
    ('YC Aspirants', 'yc-aspirants', 'Focused group for batching, mock interviews, and momentum updates.', 'Accelerator', false)
) AS seed(name, slug, description, niche, is_private)
CROSS JOIN owner_profile
WHERE NOT EXISTS (
  SELECT 1 FROM circles c WHERE c.slug = seed.slug
);

INSERT INTO challenges (title, slug, description, category, starts_at, ends_at, is_active, reward, created_by)
SELECT *
FROM (
  VALUES
    (
      '7-Day MVP Sprint',
      '7-day-mvp-sprint',
      'Ship a usable MVP in 7 days and post daily build logs.',
      'Build Sprint',
      now(),
      now() + interval '7 days',
      true,
      'Featured placement + founder spotlight',
      (SELECT id FROM profiles ORDER BY created_at ASC LIMIT 1)
    ),
    (
      'First 10 Paying Users',
      'first-10-paying-users',
      'Share your GTM experiments and hit your first 10 paying users.',
      'Growth Sprint',
      now(),
      now() + interval '14 days',
      true,
      'Top leaderboard badge',
      (SELECT id FROM profiles ORDER BY created_at ASC LIMIT 1)
    )
) AS seed(title, slug, description, category, starts_at, ends_at, is_active, reward, created_by)
WHERE NOT EXISTS (
  SELECT 1 FROM challenges ch WHERE ch.slug = seed.slug
);

INSERT INTO founder_scores (
  profile_id,
  score,
  rank_label,
  build_streak_days,
  launches_count,
  successful_hires_count,
  endorsements_count,
  collaborations_count,
  open_source_points
)
SELECT
  p.id,
  COALESCE(fs.score, 0),
  COALESCE(fs.rank_label, 'new'),
  COALESCE(fs.build_streak_days, 0),
  COALESCE(fs.launches_count, 0),
  COALESCE(fs.successful_hires_count, 0),
  COALESCE(fs.endorsements_count, 0),
  COALESCE(fs.collaborations_count, 0),
  COALESCE(fs.open_source_points, 0)
FROM profiles p
LEFT JOIN founder_scores fs ON fs.profile_id = p.id
WHERE NOT EXISTS (
  SELECT 1 FROM founder_scores existing WHERE existing.profile_id = p.id
);

-- Starter match recommendations: pair each profile with up to 5 other active profiles.
INSERT INTO match_recommendations (
  profile_id,
  target_profile_id,
  match_type,
  score,
  reasons,
  status
)
SELECT
  src.id AS profile_id,
  tgt.id AS target_profile_id,
  CASE
    WHEN src.role = 'founder' AND tgt.role = 'founder' THEN 'founder_founder'
    WHEN src.role = 'founder' AND tgt.role = 'candidate' THEN 'founder_talent'
    WHEN src.role = 'founder' AND tgt.role = 'investor' THEN 'founder_investor'
    ELSE 'founder_founder'
  END AS match_type,
  ROUND((50 + random() * 49)::numeric, 2) AS score,
  ARRAY[
    'Aligned role and activity profile',
    'Potential collaboration based on current stage',
    'Strong fit for warm intro exploration'
  ]::text[] AS reasons,
  'new' AS status
FROM profiles src
JOIN LATERAL (
  SELECT p2.id, p2.role
  FROM profiles p2
  WHERE p2.id <> src.id
  ORDER BY p2.created_at DESC
  LIMIT 5
) tgt ON true
WHERE NOT EXISTS (
  SELECT 1
  FROM match_recommendations mr
  WHERE mr.profile_id = src.id
    AND mr.target_profile_id = tgt.id
);
