-- StartupSync public launch foundation
-- Adds progressive onboarding, trust/safety, privacy, preferences, events,
-- achievements, analytics, billing reconciliation, and feature flags.

-- ── Core profile and content state ─────────────────────────────────────────
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS onboarding_completed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS onboarding_step SMALLINT NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS profile_visibility TEXT NOT NULL DEFAULT 'public',
  ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'unverified',
  ADD COLUMN IF NOT EXISTS verification_score SMALLINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS leaderboard_opt_in BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT,
  ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT,
  ADD COLUMN IF NOT EXISTS subscription_status TEXT,
  ADD COLUMN IF NOT EXISTS subscription_current_period_end TIMESTAMPTZ;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_profile_visibility_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_profile_visibility_check
      CHECK (profile_visibility IN ('public', 'members', 'private'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_verification_status_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_verification_status_check
      CHECK (verification_status IN ('unverified', 'pending', 'trusted', 'rejected'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_verification_score_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_verification_score_check
      CHECK (verification_score BETWEEN 0 AND 100);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_onboarding_step_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_onboarding_step_check
      CHECK (onboarding_step BETWEEN 1 AND 4);
  END IF;
END $$;

ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS visibility TEXT NOT NULL DEFAULT 'public';

UPDATE public.posts
SET visibility = CASE WHEN is_public THEN 'public' ELSE 'connections' END
WHERE visibility = 'public' AND is_public = false;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'posts_visibility_check'
  ) THEN
    ALTER TABLE public.posts
      ADD CONSTRAINT posts_visibility_check
      CHECK (visibility IN ('public', 'members', 'connections', 'private'));
  END IF;
END $$;

ALTER TABLE public.notifications
  DROP CONSTRAINT IF EXISTS notifications_type_check;
ALTER TABLE public.notifications
  ADD CONSTRAINT notifications_type_check CHECK (
    type IN (
      'connection_request',
      'connection_accepted',
      'job_application',
      'application_update',
      'new_message',
      'startup_follow',
      'new_post',
      'build_log_update',
      'match_suggestion',
      'event_reminder',
      'product_update',
      'billing_notice',
      'security_notice'
    )
  );

-- ── User preferences and granular privacy ──────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_preferences (
  profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  text_scale TEXT NOT NULL DEFAULT 'md'
    CHECK (text_scale IN ('sm', 'md', 'lg')),
  locale TEXT NOT NULL DEFAULT 'en'
    CHECK (locale IN ('en')),
  reduced_motion BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.privacy_settings (
  profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_interest_visibility TEXT NOT NULL DEFAULT 'members'
    CHECK (job_interest_visibility IN ('public', 'members', 'connections', 'private')),
  show_email BOOLEAN NOT NULL DEFAULT false,
  show_linkedin BOOLEAN NOT NULL DEFAULT true,
  show_twitter BOOLEAN NOT NULL DEFAULT true,
  show_github BOOLEAN NOT NULL DEFAULT true,
  show_website BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.profile_contact_methods (
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  method TEXT NOT NULL
    CHECK (method IN ('email', 'website', 'linkedin', 'twitter', 'github')),
  value TEXT NOT NULL CHECK (char_length(value) BETWEEN 1 AND 500),
  visibility TEXT NOT NULL DEFAULT 'public'
    CHECK (visibility IN ('public', 'members', 'connections', 'private')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (profile_id, method)
);

INSERT INTO public.profile_contact_methods (profile_id, method, value, visibility)
SELECT id, 'website', website, 'public'
FROM public.profiles
WHERE website IS NOT NULL AND website <> ''
ON CONFLICT (profile_id, method) DO NOTHING;

INSERT INTO public.profile_contact_methods (profile_id, method, value, visibility)
SELECT id, 'linkedin', linkedin_url, 'public'
FROM public.profiles
WHERE linkedin_url IS NOT NULL AND linkedin_url <> ''
ON CONFLICT (profile_id, method) DO NOTHING;

INSERT INTO public.profile_contact_methods (profile_id, method, value, visibility)
SELECT id, 'twitter', twitter_handle, 'public'
FROM public.profiles
WHERE twitter_handle IS NOT NULL AND twitter_handle <> ''
ON CONFLICT (profile_id, method) DO NOTHING;

INSERT INTO public.profile_contact_methods (profile_id, method, value, visibility)
SELECT id, 'github', github_url, 'public'
FROM public.profiles
WHERE github_url IS NOT NULL AND github_url <> ''
ON CONFLICT (profile_id, method) DO NOTHING;

-- Legacy columns remain for compatibility but are intentionally emptied so
-- direct profile reads cannot bypass per-method RLS.
UPDATE public.profiles
SET website = NULL,
    linkedin_url = NULL,
    twitter_handle = NULL,
    github_url = NULL
WHERE website IS NOT NULL
   OR linkedin_url IS NOT NULL
   OR twitter_handle IS NOT NULL
   OR github_url IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.notification_preferences (
  profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  messages BOOLEAN NOT NULL DEFAULT true,
  connections BOOLEAN NOT NULL DEFAULT true,
  jobs BOOLEAN NOT NULL DEFAULT true,
  events BOOLEAN NOT NULL DEFAULT true,
  matches BOOLEAN NOT NULL DEFAULT true,
  product_updates BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Verification and moderation ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.verification_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  evidence JSONB NOT NULL DEFAULT '{}'::jsonb,
  reason TEXT,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS verification_reviews_one_pending_per_profile
  ON public.verification_reviews(profile_id)
  WHERE status = 'pending';

CREATE TABLE IF NOT EXISTS public.moderation_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL
    CHECK (target_type IN ('profile', 'startup', 'job', 'post', 'comment', 'message', 'event')),
  target_id UUID NOT NULL,
  reason TEXT NOT NULL
    CHECK (reason IN ('spam', 'harassment', 'fraud', 'impersonation', 'unsafe', 'other')),
  details TEXT CHECK (char_length(details) <= 2000),
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'reviewing', 'resolved', 'dismissed')),
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  resolution_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (reporter_id, target_type, target_id)
);

CREATE TABLE IF NOT EXISTS public.profile_blocks (
  blocker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);

CREATE TABLE IF NOT EXISTS public.moderation_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Events and constructive achievements ──────────────────────────────────
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 120),
  slug TEXT NOT NULL UNIQUE,
  description TEXT CHECK (char_length(description) <= 5000),
  event_type TEXT NOT NULL DEFAULT 'roundtable'
    CHECK (event_type IN ('roundtable', 'matching_week', 'workshop', 'office_hours', 'meetup')),
  format TEXT NOT NULL DEFAULT 'virtual'
    CHECK (format IN ('virtual', 'in_person', 'hybrid')),
  location TEXT,
  meeting_url TEXT,
  visibility TEXT NOT NULL DEFAULT 'members'
    CHECK (visibility IN ('public', 'members', 'private')),
  capacity INTEGER CHECK (capacity IS NULL OR capacity > 0),
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'cancelled', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at)
);

CREATE TABLE IF NOT EXISTS public.event_rsvps (
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'going'
    CHECK (status IN ('going', 'waitlist', 'cancelled', 'attended')),
  attendee_visibility TEXT NOT NULL DEFAULT 'members'
    CHECK (attendee_visibility IN ('public', 'members', 'private')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, profile_id)
);

CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  achievement_type TEXT NOT NULL
    CHECK (achievement_type IN (
      'verified_profile',
      'first_connection',
      'first_job',
      'first_application',
      'first_event'
    )),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  awarded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (profile_id, achievement_type)
);

-- ── Billing, analytics, feature flags, and rate limits ─────────────────────
CREATE TABLE IF NOT EXISTS public.billing_events (
  stripe_event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'processing'
    CHECK (status IN ('processing', 'processed', 'failed')),
  error_message TEXT,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.product_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  event_name TEXT NOT NULL
    CHECK (event_name IN (
      'onboarding_started',
      'onboarding_completed',
      'search_performed',
      'profile_viewed',
      'connection_requested',
      'connection_accepted',
      'application_submitted',
      'message_replied',
      'subscription_started',
      'subscription_cancelled'
    )),
  properties JSONB NOT NULL DEFAULT '{}'::jsonb,
  session_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.feature_flags (
  key TEXT PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT false,
  audience JSONB NOT NULL DEFAULT '{"tiers":["builder","founder","recruiter"]}'::jsonb,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.feature_flags (key, enabled, description)
VALUES
  ('billing', true, 'Production subscription billing and entitlements'),
  ('verification_badges', true, 'Layered verification and trusted badges'),
  ('advanced_search', true, 'Filtered multi-entity ecosystem search'),
  ('achievements', true, 'Constructive milestone achievements')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.rate_limits (
  key TEXT NOT NULL,
  window_started_at TIMESTAMPTZ NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 1 CHECK (request_count > 0),
  expires_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (key, window_started_at)
);

-- ── Indexes used by RLS and public-launch queries ──────────────────────────
CREATE INDEX IF NOT EXISTS profiles_visibility_idx
  ON public.profiles(profile_visibility);
CREATE INDEX IF NOT EXISTS profiles_verification_status_idx
  ON public.profiles(verification_status);
CREATE UNIQUE INDEX IF NOT EXISTS profiles_stripe_customer_idx
  ON public.profiles(stripe_customer_id)
  WHERE stripe_customer_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS profiles_stripe_subscription_idx
  ON public.profiles(stripe_subscription_id)
  WHERE stripe_subscription_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS posts_visibility_created_idx
  ON public.posts(visibility, created_at DESC);
CREATE INDEX IF NOT EXISTS connections_accepted_pair_idx
  ON public.connections(requester_id, addressee_id)
  WHERE status = 'accepted';
CREATE INDEX IF NOT EXISTS moderation_reports_status_idx
  ON public.moderation_reports(status, created_at);
CREATE INDEX IF NOT EXISTS moderation_reports_target_idx
  ON public.moderation_reports(target_type, target_id);
CREATE INDEX IF NOT EXISTS profile_blocks_blocked_idx
  ON public.profile_blocks(blocked_id);
CREATE INDEX IF NOT EXISTS profile_contact_methods_visibility_idx
  ON public.profile_contact_methods(profile_id, visibility);
CREATE INDEX IF NOT EXISTS events_status_starts_idx
  ON public.events(status, starts_at);
CREATE INDEX IF NOT EXISTS event_rsvps_profile_idx
  ON public.event_rsvps(profile_id);
CREATE INDEX IF NOT EXISTS achievements_profile_idx
  ON public.achievements(profile_id, awarded_at DESC);
CREATE INDEX IF NOT EXISTS analytics_event_created_idx
  ON public.product_analytics(event_name, created_at DESC);
CREATE INDEX IF NOT EXISTS analytics_profile_created_idx
  ON public.product_analytics(profile_id, created_at DESC);
CREATE INDEX IF NOT EXISTS rate_limits_expiry_idx
  ON public.rate_limits(expires_at);

-- ── RLS ────────────────────────────────────────────────────────────────────
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.privacy_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_contact_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Profiles public read" ON public.profiles;
DROP POLICY IF EXISTS "Profiles launch visibility" ON public.profiles;
CREATE POLICY "Profiles launch visibility"
  ON public.profiles FOR SELECT
  USING (
    id = (SELECT auth.uid())
    OR profile_visibility = 'public'
    OR (
      profile_visibility = 'members'
      AND (SELECT auth.uid()) IS NOT NULL
    )
  );

DROP POLICY IF EXISTS "Profiles own update" ON public.profiles;
CREATE POLICY "Profiles own update"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "Posts read" ON public.posts;
DROP POLICY IF EXISTS "Posts launch visibility" ON public.posts;
CREATE POLICY "Posts launch visibility"
  ON public.posts FOR SELECT
  USING (
    author_id = (SELECT auth.uid())
    OR visibility = 'public'
    OR (
      visibility = 'members'
      AND (SELECT auth.uid()) IS NOT NULL
    )
    OR (
      visibility = 'connections'
      AND EXISTS (
        SELECT 1
        FROM public.connections connection
        WHERE connection.status = 'accepted'
          AND (
            (
              connection.requester_id = posts.author_id
              AND connection.addressee_id = (SELECT auth.uid())
            )
            OR (
              connection.addressee_id = posts.author_id
              AND connection.requester_id = (SELECT auth.uid())
            )
          )
      )
    )
  );

DROP POLICY IF EXISTS "Posts update" ON public.posts;
CREATE POLICY "Posts update"
  ON public.posts FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = author_id)
  WITH CHECK ((SELECT auth.uid()) = author_id);

CREATE POLICY "Preferences own read"
  ON public.user_preferences FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = profile_id);
CREATE POLICY "Preferences own insert"
  ON public.user_preferences FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = profile_id);
CREATE POLICY "Preferences own update"
  ON public.user_preferences FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = profile_id)
  WITH CHECK ((SELECT auth.uid()) = profile_id);

CREATE POLICY "Privacy own read"
  ON public.privacy_settings FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = profile_id);
CREATE POLICY "Privacy own insert"
  ON public.privacy_settings FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = profile_id);
CREATE POLICY "Privacy own update"
  ON public.privacy_settings FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = profile_id)
  WITH CHECK ((SELECT auth.uid()) = profile_id);

CREATE POLICY "Visible profile contacts"
  ON public.profile_contact_methods FOR SELECT
  USING (
    profile_id = (SELECT auth.uid())
    OR visibility = 'public'
    OR (
      visibility = 'members'
      AND (SELECT auth.uid()) IS NOT NULL
    )
    OR (
      visibility = 'connections'
      AND EXISTS (
        SELECT 1
        FROM public.connections connection
        WHERE connection.status = 'accepted'
          AND (
            (
              connection.requester_id = profile_contact_methods.profile_id
              AND connection.addressee_id = (SELECT auth.uid())
            )
            OR (
              connection.addressee_id = profile_contact_methods.profile_id
              AND connection.requester_id = (SELECT auth.uid())
            )
          )
      )
    )
  );
CREATE POLICY "Own profile contacts insert"
  ON public.profile_contact_methods FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = profile_id);
CREATE POLICY "Own profile contacts update"
  ON public.profile_contact_methods FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = profile_id)
  WITH CHECK ((SELECT auth.uid()) = profile_id);
CREATE POLICY "Own profile contacts delete"
  ON public.profile_contact_methods FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = profile_id);

CREATE POLICY "Notification preferences own read"
  ON public.notification_preferences FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = profile_id);
CREATE POLICY "Notification preferences own insert"
  ON public.notification_preferences FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = profile_id);
CREATE POLICY "Notification preferences own update"
  ON public.notification_preferences FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = profile_id)
  WITH CHECK ((SELECT auth.uid()) = profile_id);

CREATE POLICY "Verification own read"
  ON public.verification_reviews FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = profile_id);
CREATE POLICY "Verification own request"
  ON public.verification_reviews FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = profile_id
    AND status = 'pending'
    AND reviewed_by IS NULL
  );

CREATE POLICY "Reports own read"
  ON public.moderation_reports FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = reporter_id);
CREATE POLICY "Reports own insert"
  ON public.moderation_reports FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = reporter_id
    AND status = 'open'
    AND reviewed_by IS NULL
  );

CREATE POLICY "Blocks own read"
  ON public.profile_blocks FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = blocker_id);
CREATE POLICY "Blocks own insert"
  ON public.profile_blocks FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = blocker_id);
CREATE POLICY "Blocks own delete"
  ON public.profile_blocks FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = blocker_id);

CREATE POLICY "Published events visible"
  ON public.events FOR SELECT
  USING (
    organizer_id = (SELECT auth.uid())
    OR (
      status = 'published'
      AND (
        visibility = 'public'
        OR (
          visibility = 'members'
          AND (SELECT auth.uid()) IS NOT NULL
        )
      )
    )
  );
CREATE POLICY "Events organizer insert"
  ON public.events FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = organizer_id);
CREATE POLICY "Events organizer update"
  ON public.events FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = organizer_id)
  WITH CHECK ((SELECT auth.uid()) = organizer_id);
CREATE POLICY "Events organizer delete"
  ON public.events FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = organizer_id);

CREATE POLICY "RSVP own or visible read"
  ON public.event_rsvps FOR SELECT
  TO authenticated
  USING (
    profile_id = (SELECT auth.uid())
    OR attendee_visibility IN ('public', 'members')
  );
CREATE POLICY "RSVP own insert"
  ON public.event_rsvps FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = profile_id);
CREATE POLICY "RSVP own update"
  ON public.event_rsvps FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = profile_id)
  WITH CHECK ((SELECT auth.uid()) = profile_id);
CREATE POLICY "RSVP own delete"
  ON public.event_rsvps FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = profile_id);

CREATE POLICY "Achievements visible with profile"
  ON public.achievements FOR SELECT
  USING (
    profile_id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.profiles profile
      WHERE profile.id = achievements.profile_id
    )
  );

CREATE POLICY "Analytics own insert"
  ON public.product_analytics FOR INSERT
  TO authenticated
  WITH CHECK (
    profile_id IS NULL
    OR profile_id = (SELECT auth.uid())
  );
CREATE POLICY "Analytics own read"
  ON public.product_analytics FOR SELECT
  TO authenticated
  USING (profile_id = (SELECT auth.uid()));

CREATE POLICY "Enabled feature flags readable"
  ON public.feature_flags FOR SELECT
  USING (enabled = true);

-- billing_events, moderation_audit_log, and rate_limits intentionally have no
-- client policies. They are server/service-role only.

-- ── Explicit Data API grants (required by current Supabase defaults) ───────
GRANT SELECT, INSERT, UPDATE ON public.user_preferences TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.privacy_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profile_contact_methods TO authenticated;
GRANT SELECT ON public.profile_contact_methods TO anon;
GRANT SELECT, INSERT, UPDATE ON public.notification_preferences TO authenticated;
GRANT SELECT, INSERT ON public.verification_reviews TO authenticated;
GRANT SELECT, INSERT ON public.moderation_reports TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.profile_blocks TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.events TO authenticated;
GRANT SELECT ON public.events TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_rsvps TO authenticated;
GRANT SELECT ON public.achievements TO anon, authenticated;
GRANT INSERT, SELECT ON public.product_analytics TO authenticated;
GRANT SELECT ON public.feature_flags TO anon, authenticated;
GRANT ALL ON public.billing_events TO service_role;
GRANT ALL ON public.moderation_audit_log TO service_role;
GRANT ALL ON public.rate_limits TO service_role;
GRANT ALL ON public.verification_reviews TO service_role;
GRANT ALL ON public.moderation_reports TO service_role;
GRANT ALL ON public.achievements TO service_role;

-- Prevent clients from self-assigning verification or paid-plan state.
REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (
  username,
  full_name,
  avatar_url,
  bio,
  role,
  location,
  website,
  linkedin_url,
  twitter_handle,
  open_to_connect,
  onboarding_goal,
  onboarding_completed_at,
  onboarding_step,
  profile_visibility,
  leaderboard_opt_in,
  availability_mode,
  github_url,
  github_stats,
  updated_at
) ON public.profiles TO authenticated;

-- ── Updated-at triggers ────────────────────────────────────────────────────
DROP TRIGGER IF EXISTS user_preferences_updated_at ON public.user_preferences;
CREATE TRIGGER user_preferences_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS privacy_settings_updated_at ON public.privacy_settings;
CREATE TRIGGER privacy_settings_updated_at
  BEFORE UPDATE ON public.privacy_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS profile_contact_methods_updated_at ON public.profile_contact_methods;
CREATE TRIGGER profile_contact_methods_updated_at
  BEFORE UPDATE ON public.profile_contact_methods
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS notification_preferences_updated_at ON public.notification_preferences;
CREATE TRIGGER notification_preferences_updated_at
  BEFORE UPDATE ON public.notification_preferences
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS verification_reviews_updated_at ON public.verification_reviews;
CREATE TRIGGER verification_reviews_updated_at
  BEFORE UPDATE ON public.verification_reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS events_updated_at ON public.events;
CREATE TRIGGER events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS event_rsvps_updated_at ON public.event_rsvps;
CREATE TRIGGER event_rsvps_updated_at
  BEFORE UPDATE ON public.event_rsvps
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
