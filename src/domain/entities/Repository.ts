import { Profile } from "./Profile";

export interface Repository {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string | null;
  github_url: string;
  demo_url: string | null;
  tech_stack: string[];
  stars_count: number;
  forks_count: number;
  language: string | null;
  readme_content: string | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface RepositoryWithOwner extends Repository {
  owner: Pick<Profile, "id" | "username" | "full_name" | "avatar_url">;
}
