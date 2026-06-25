export interface Startup {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  banner_url: string | null;
  website: string | null;
  stage: "idea" | "pre-seed" | "seed" | "series-a" | "series-b" | "growth" | null;
  industry: string | null;
  team_size: number | null;
  founded_at: string | null;
  is_published: boolean;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface StartupWithOwner extends Startup {
  owner: {
    id: string;
    username: string;
    full_name: string | null;
    avatar_url: string | null;
    verification_status?: string | null;
  };
  tags: { id: string; name: string; slug: string }[];
  member_count: number;
  open_jobs_count: number;
}
