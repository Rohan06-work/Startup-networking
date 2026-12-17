export interface Profile {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  linkedin_url: string | null;
  twitter_handle: string | null;
  github_url?: string | null;
  github_stats?: Record<string, unknown> | null;
  contact_email?: string | null;
  role: "founder" | "investor" | "candidate";
  open_to_connect: boolean;
  onboarding_goal?: string | null;
  onboarding_completed_at?: string | null;
  onboarding_step?: number;
  profile_visibility?: "public" | "members" | "private";
  verification_status?: "unverified" | "pending" | "trusted" | "rejected";
  verification_score?: number;
  reputation_score?: number | null;
  leaderboard_opt_in?: boolean;
  billing_tier?: "builder" | "founder" | "recruiter";
  availability_mode?: string[] | null;
  skills?: string[] | null;
  industry?: string | null;
  current_stage?: string | null;
  city?: string | null;
  country?: string | null;
  looking_for?: string[] | null;
  languages?: string[] | null;
  previous_startups?: string[] | null;
  funding_raised?: string | null;
  education_history?: Record<string, unknown> | any[] | null;
  portfolio_url?: string | null;
  calendar_url?: string | null;
  cover_image_url?: string | null;
  custom_status_text?: string | null;
  custom_status_emoji?: string | null;
  created_at: string;
  updated_at: string;
}

export interface FounderWithDetails extends Profile {
  startups: {
    id: string;
    slug: string;
    name: string;
    logo_url: string | null;
    stage: string | null;
    tagline: string | null;
  }[];
  tags: { id: string; name: string; slug: string }[];
  connection_status: "none" | "pending" | "accepted" | "blocked";
  follower_count: number;
}
