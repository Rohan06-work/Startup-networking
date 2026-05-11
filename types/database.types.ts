export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          full_name: string | null;
          avatar_url: string | null;
          bio: string | null;
          role: "founder" | "investor" | "candidate";
          location: string | null;
          website: string | null;
          linkedin_url: string | null;
          twitter_handle: string | null;
          open_to_connect: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["profiles"]["Row"],
          "created_at" | "updated_at"
        >;
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      startups: {
        Row: {
          id: string;
          slug: string;
          name: string;
          tagline: string | null;
          description: string | null;
          stage: "idea" | "pre-seed" | "seed" | "series-a" | "series-b" | "growth" | null;
          industry: string | null;
          founded_at: string | null;
          team_size: number | null;
          website: string | null;
          logo_url: string | null;
          banner_url: string | null;
          owner_id: string;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["startups"]["Row"],
          "id" | "created_at" | "updated_at"
        >;
        Update: Partial<Database["public"]["Tables"]["startups"]["Insert"]>;
      };
      startup_members: {
        Row: {
          id: string;
          startup_id: string;
          profile_id: string;
          role: "founder" | "employee";
          title: string | null;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["startup_members"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<Database["public"]["Tables"]["startup_members"]["Insert"]>;
      };
      jobs: {
        Row: {
          id: string;
          startup_id: string;
          title: string;
          description: string | null;
          type: "full-time" | "part-time" | "contract" | "internship";
          location: string | null;
          is_remote: boolean;
          salary_min: number | null;
          salary_max: number | null;
          equity_min: number | null;
          equity_max: number | null;
          status: "open" | "closed" | "draft";
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["jobs"]["Row"],
          "id" | "created_at" | "updated_at"
        >;
        Update: Partial<Database["public"]["Tables"]["jobs"]["Insert"]>;
      };
      applications: {
        Row: {
          id: string;
          job_id: string;
          applicant_id: string;
          resume_url: string | null;
          cover_letter: string | null;
          status: "pending" | "reviewing" | "accepted" | "rejected";
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["applications"]["Row"],
          "id" | "created_at" | "updated_at"
        >;
        Update: Partial<Database["public"]["Tables"]["applications"]["Insert"]>;
      };
      connections: {
        Row: {
          id: string;
          requester_id: string;
          addressee_id: string;
          status: "pending" | "accepted" | "blocked";
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["connections"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<Database["public"]["Tables"]["connections"]["Insert"]>;
      };
      follows: {
        Row: {
          id: string;
          follower_id: string;
          following_startup_id: string | null;
          following_founder_id: string | null;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["follows"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<Database["public"]["Tables"]["follows"]["Insert"]>;
      };
      message_threads: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["message_threads"]["Row"],
          "id" | "created_at" | "updated_at"
        >;
        Update: Partial<Database["public"]["Tables"]["message_threads"]["Insert"]>;
      };
      thread_participants: {
        Row: {
          thread_id: string;
          profile_id: string;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["thread_participants"]["Row"],
          "created_at"
        >;
        Update: never;
      };
      messages: {
        Row: {
          id: string;
          thread_id: string;
          sender_id: string;
          body: string;
          read_at: string | null;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["messages"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<Database["public"]["Tables"]["messages"]["Insert"]>;
      };
      notifications: {
        Row: {
          id: string;
          recipient_id: string;
          type:
            | "connection_request"
            | "connection_accepted"
            | "job_application"
            | "application_update"
            | "new_message"
            | "startup_follow";
          payload: Json;
          read_at: string | null;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["notifications"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
      };
      tags: {
        Row: {
          id: string;
          name: string;
          slug: string;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["tags"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<Database["public"]["Tables"]["tags"]["Insert"]>;
      };
      startup_tags: {
        Row: { startup_id: string; tag_id: string };
        Insert: Database["public"]["Tables"]["startup_tags"]["Row"];
        Update: never;
      };
      job_tags: {
        Row: { job_id: string; tag_id: string };
        Insert: Database["public"]["Tables"]["job_tags"]["Row"];
        Update: never;
      };
      profile_tags: {
        Row: { profile_id: string; tag_id: string };
        Insert: Database["public"]["Tables"]["profile_tags"]["Row"];
        Update: never;
      };
      bookmarks: {
        Row: {
          id: string;
          profile_id: string;
          target_type: "startup" | "job" | "founder";
          target_id: string;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["bookmarks"]["Row"],
          "id" | "created_at"
        >;
        Update: never;
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
  };
};
