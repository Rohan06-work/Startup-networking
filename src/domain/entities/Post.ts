import { Profile } from "./Profile";

export type PostType = "text" | "image" | "video" | "update" | "launch" | "hiring";

export interface Post {
  id: string;
  author_id: string;
  startup_id: string | null;
  content: string;
  media_urls: string[];
  type: PostType;
  is_public: boolean;
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
}

export interface PostWithAuthor extends Post {
  author: Pick<Profile, "id" | "username" | "full_name" | "avatar_url">;
  startup?: {
    id: string;
    name: string;
    logo_url: string | null;
  };
  has_liked?: boolean;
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
  author: Pick<Profile, "id" | "username" | "full_name" | "avatar_url">;
  replies?: CommentWithAuthor[];
}
