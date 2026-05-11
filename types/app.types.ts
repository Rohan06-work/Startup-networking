import type { Database } from "./database.types";

// ─── Row Aliases ─────────────────────────────────────────────
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Startup = Database["public"]["Tables"]["startups"]["Row"];
export type StartupMember = Database["public"]["Tables"]["startup_members"]["Row"];
export type Job = Database["public"]["Tables"]["jobs"]["Row"];
export type Application = Database["public"]["Tables"]["applications"]["Row"];
export type Connection = Database["public"]["Tables"]["connections"]["Row"];
export type Follow = Database["public"]["Tables"]["follows"]["Row"];
export type MessageThread = Database["public"]["Tables"]["message_threads"]["Row"];
export type ThreadParticipant = Database["public"]["Tables"]["thread_participants"]["Row"];
export type Message = Database["public"]["Tables"]["messages"]["Row"];
export type Notification = Database["public"]["Tables"]["notifications"]["Row"];
export type Tag = Database["public"]["Tables"]["tags"]["Row"];
export type Bookmark = Database["public"]["Tables"]["bookmarks"]["Row"];

// ─── Enriched / Joined Types ──────────────────────────────────
export type StartupWithOwner = Startup & {
  owner: Pick<Profile, "id" | "username" | "full_name" | "avatar_url">;
  tags: Tag[];
  member_count: number;
  open_jobs_count: number;
};

export type JobWithStartup = Job & {
  startup: Pick<Startup, "id" | "slug" | "name" | "logo_url">;
  tags: Tag[];
  application_count: number;
};

export type FounderWithDetails = Profile & {
  startups: Pick<Startup, "id" | "slug" | "name" | "logo_url" | "stage">[];
  tags: Tag[];
  connection_status: "none" | "pending" | "accepted" | "blocked";
  follower_count: number;
};

export type ThreadWithParticipants = MessageThread & {
  participants: Pick<Profile, "id" | "username" | "full_name" | "avatar_url">[];
  last_message: Pick<Message, "body" | "created_at" | "sender_id"> | null;
  unread_count: number;
};

export type NotificationWithPayload = Notification & {
  payload: {
    actor_name?: string;
    actor_avatar?: string;
    actor_username?: string;
    startup_name?: string;
    startup_slug?: string;
    job_title?: string;
    job_id?: string;
    thread_id?: string;
  };
};

// ─── Utility Types ────────────────────────────────────────────
export type ActionResult<T = void> =
  | { data: T; error: null }
  | { data: null; error: string };

export type PaginatedResult<T> = {
  data: T[];
  count: number;
  hasMore: boolean;
};

export type FilterParams = {
  search?: string;
  industry?: string;
  stage?: string;
  location?: string;
  is_remote?: boolean;
  page?: number;
  limit?: number;
};
