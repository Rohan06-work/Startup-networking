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
  role: "founder" | "investor" | "candidate";
  open_to_connect: boolean;
  onboarding_goal?: string | null;
  billing_tier?: "builder" | "founder" | "recruiter";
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
