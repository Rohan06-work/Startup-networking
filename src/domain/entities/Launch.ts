import { Profile } from "./Profile";
import { Startup } from "./Startup";

export interface Launch {
  id: string;
  startup_id: string;
  founder_id: string;
  title: string;
  tagline: string;
  description: string | null;
  thumbnail_url: string | null;
  video_url: string | null;
  product_url: string | null;
  votes_count: number;
  launch_date: string;
  created_at: string;
  trending_score?: number;
}

export interface LaunchWithDetails extends Launch {
  startup: Pick<Startup, "id" | "name" | "logo_url" | "slug">;
  founder: Pick<Profile, "id" | "username" | "full_name" | "avatar_url">;
  has_voted?: boolean;
}
