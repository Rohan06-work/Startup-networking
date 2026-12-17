import { Profile } from "./Profile";

export type PostType = "text" | "image" | "video" | "update" | "launch" | "hiring" | "ai_build";

export interface Post {
  id: string;
  author_id: string;
  startup_id: string | null;
  content: string;
  media_urls: string[];
  type: PostType;
  is_public: boolean;
  visibility?: "public" | "members" | "connections" | "private";
  likes_count: number;
  comments_count: number;
  reposts_count?: number;
  views_count?: number;
  ai_tool_name?: string | null;
  ai_use_case?: string | null;
  ai_demo_url?: string | null;
  ai_repo_url?: string | null;
  ai_stack_tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface PostWithAuthor extends Post {
  author: Pick<Profile, "id" | "username" | "full_name" | "avatar_url" | "verification_status">;
  startup?: {
    id: string;
    name: string;
    logo_url: string | null;
  };
  has_liked?: boolean;
  has_reposted?: boolean;
  has_bookmarked?: boolean;
}


export interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  parent_id: string | null;
  likes_count: number;
  created_at: string;
  updated_at: string;
}

export interface CommentWithAuthor extends Comment {
  author: Pick<Profile, "id" | "username" | "full_name" | "avatar_url" | "verification_status">;
  replies?: CommentWithAuthor[];
}
