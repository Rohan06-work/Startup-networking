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
        Insert: {
          id: string;
          username: string;
          full_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          role: "founder" | "investor" | "candidate";
          location?: string | null;
          website?: string | null;
          linkedin_url?: string | null;
          twitter_handle?: string | null;
          open_to_connect?: boolean;
        };
        Update: {
          id?: string;
          username?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          role?: "founder" | "investor" | "candidate";
          location?: string | null;
          website?: string | null;
          linkedin_url?: string | null;
          twitter_handle?: string | null;
          open_to_connect?: boolean;
          updated_at?: string;
        };
        Relationships: [];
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
        Insert: {
          slug: string;
          name: string;
          tagline?: string | null;
          description?: string | null;
          stage?: "idea" | "pre-seed" | "seed" | "series-a" | "series-b" | "growth" | null;
          industry?: string | null;
          founded_at?: string | null;
          team_size?: number | null;
          website?: string | null;
          logo_url?: string | null;
          banner_url?: string | null;
          owner_id: string;
          is_published?: boolean;
        };
        Update: {
          slug?: string;
          name?: string;
          tagline?: string | null;
          description?: string | null;
          stage?: "idea" | "pre-seed" | "seed" | "series-a" | "series-b" | "growth" | null;
          industry?: string | null;
          founded_at?: string | null;
          team_size?: number | null;
          website?: string | null;
          logo_url?: string | null;
          banner_url?: string | null;
          owner_id?: string;
          is_published?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "startups_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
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
        Insert: {
          startup_id: string;
          profile_id: string;
          role: "founder" | "employee";
          title?: string | null;
        };
        Update: {
          startup_id?: string;
          profile_id?: string;
          role?: "founder" | "employee";
          title?: string | null;
        };
        Relationships: [];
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
        Insert: {
          startup_id: string;
          title: string;
          description?: string | null;
          type: "full-time" | "part-time" | "contract" | "internship";
          location?: string | null;
          is_remote?: boolean;
          salary_min?: number | null;
          salary_max?: number | null;
          equity_min?: number | null;
          equity_max?: number | null;
          status?: "open" | "closed" | "draft";
        };
        Update: {
          startup_id?: string;
          title?: string;
          description?: string | null;
          type?: "full-time" | "part-time" | "contract" | "internship";
          location?: string | null;
          is_remote?: boolean;
          salary_min?: number | null;
          salary_max?: number | null;
          equity_min?: number | null;
          equity_max?: number | null;
          status?: "open" | "closed" | "draft";
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "jobs_startup_id_fkey";
            columns: ["startup_id"];
            isOneToOne: false;
            referencedRelation: "startups";
            referencedColumns: ["id"];
          }
        ];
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
        Insert: {
          job_id: string;
          applicant_id: string;
          resume_url?: string | null;
          cover_letter?: string | null;
          status?: "pending" | "reviewing" | "accepted" | "rejected";
        };
        Update: {
          job_id?: string;
          applicant_id?: string;
          resume_url?: string | null;
          cover_letter?: string | null;
          status?: "pending" | "reviewing" | "accepted" | "rejected";
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "applications_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          }
        ];
      };
      connections: {
        Row: {
          id: string;
          requester_id: string;
          addressee_id: string;
          status: "pending" | "accepted" | "blocked";
          created_at: string;
        };
        Insert: {
          requester_id: string;
          addressee_id: string;
          status?: "pending" | "accepted" | "blocked";
        };
        Update: {
          requester_id?: string;
          addressee_id?: string;
          status?: "pending" | "accepted" | "blocked";
        };
        Relationships: [];
      };
      follows: {
        Row: {
          id: string;
          follower_id: string;
          following_startup_id: string | null;
          following_founder_id: string | null;
          created_at: string;
        };
        Insert: {
          follower_id: string;
          following_startup_id?: string | null;
          following_founder_id?: string | null;
        };
        Update: {
          follower_id?: string;
          following_startup_id?: string | null;
          following_founder_id?: string | null;
        };
        Relationships: [];
      };
      message_threads: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Record<string, never>;
        Update: {
          updated_at?: string;
        };
        Relationships: [];
      };
      thread_participants: {
        Row: {
          thread_id: string;
          profile_id: string;
          created_at: string;
        };
        Insert: {
          thread_id: string;
          profile_id: string;
        };
        Update: never;
        Relationships: [];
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
        Insert: {
          thread_id: string;
          sender_id: string;
          body: string;
          read_at?: string | null;
        };
        Update: {
          thread_id?: string;
          sender_id?: string;
          body?: string;
          read_at?: string | null;
        };
        Relationships: [];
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
        Insert: {
          recipient_id: string;
          type:
            | "connection_request"
            | "connection_accepted"
            | "job_application"
            | "application_update"
            | "new_message"
            | "startup_follow";
          payload?: Json;
          read_at?: string | null;
        };
        Update: {
          recipient_id?: string;
          type?:
            | "connection_request"
            | "connection_accepted"
            | "job_application"
            | "application_update"
            | "new_message"
            | "startup_follow";
          payload?: Json;
          read_at?: string | null;
        };
        Relationships: [];
      };
      tags: {
        Row: {
          id: string;
          name: string;
          slug: string;
          created_at: string;
        };
        Insert: {
          name: string;
          slug: string;
        };
        Update: {
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
      startup_tags: {
        Row: { startup_id: string; tag_id: string };
        Insert: { startup_id: string; tag_id: string };
        Update: never;
        Relationships: [];
      };
      job_tags: {
        Row: { job_id: string; tag_id: string };
        Insert: { job_id: string; tag_id: string };
        Update: never;
        Relationships: [];
      };
      profile_tags: {
        Row: { profile_id: string; tag_id: string };
        Insert: { profile_id: string; tag_id: string };
        Update: never;
        Relationships: [];
      };
      bookmarks: {
        Row: {
          id: string;
          profile_id: string;
          target_type: "startup" | "job" | "founder";
          target_id: string;
          created_at: string;
        };
        Insert: {
          profile_id: string;
          target_type: "startup" | "job" | "founder";
          target_id: string;
        };
        Update: never;
        Relationships: [];
      };
      posts: {
        Row: {
          id: string;
          author_id: string;
          startup_id: string | null;
          content: string;
          media_urls: string[];
          type: "text" | "image" | "video" | "update" | "launch" | "hiring";
          is_public: boolean;
          likes_count: number;
          comments_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          author_id: string;
          startup_id?: string | null;
          content: string;
          media_urls?: string[];
          type?: "text" | "image" | "video" | "update" | "launch" | "hiring";
          is_public?: boolean;
        };
        Update: {
          content?: string;
          media_urls?: string[];
          type?: "text" | "image" | "video" | "update" | "launch" | "hiring";
          is_public?: boolean;
          likes_count?: number;
          comments_count?: number;
        };
        Relationships: [];
      };
      post_likes: {
        Row: { post_id: string; profile_id: string; created_at: string };
        Insert: { post_id: string; profile_id: string };
        Update: never;
        Relationships: [];
      };
      comments: {
        Row: {
          id: string;
          post_id: string;
          author_id: string;
          content: string;
          parent_id: string | null;
          likes_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          post_id: string;
          author_id: string;
          content: string;
          parent_id?: string | null;
        };
        Update: { content?: string; likes_count?: number };
        Relationships: [];
      };
      comment_likes: {
        Row: { comment_id: string; profile_id: string; created_at: string };
        Insert: { comment_id: string; profile_id: string };
        Update: never;
        Relationships: [];
      };
      repositories: {
        Row: {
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
        };
        Insert: {
          owner_id: string;
          name: string;
          slug: string;
          description?: string | null;
          github_url: string;
          demo_url?: string | null;
          tech_stack?: string[];
          is_featured?: boolean;
        };
        Update: {
          name?: string;
          description?: string | null;
          github_url?: string;
          demo_url?: string | null;
          tech_stack?: string[];
          stars_count?: number;
          forks_count?: number;
          language?: string | null;
          readme_content?: string | null;
          is_featured?: boolean;
        };
        Relationships: [];
      };
      launches: {
        Row: {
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
        };
        Insert: {
          startup_id: string;
          founder_id: string;
          title: string;
          tagline: string;
          description?: string | null;
          thumbnail_url?: string | null;
          video_url?: string | null;
          product_url?: string | null;
          launch_date?: string;
        };
        Update: {
          title?: string;
          tagline?: string;
          description?: string | null;
          votes_count?: number;
        };
        Relationships: [];
      };
      launch_votes: {
        Row: { launch_id: string; profile_id: string; created_at: string };
        Insert: { launch_id: string; profile_id: string };
        Update: never;
        Relationships: [];
      };
      milestones: {
        Row: {
          id: string;
          startup_id: string;
          title: string;
          description: string | null;
          type: "launch" | "hiring" | "revenue" | "funding" | "milestone";
          achieved_at: string;
          created_at: string;
        };
        Insert: {
          startup_id: string;
          title: string;
          description?: string | null;
          type?: "launch" | "hiring" | "revenue" | "funding" | "milestone";
          achieved_at?: string;
        };
        Update: {
          title?: string;
          description?: string | null;
          type?: "launch" | "hiring" | "revenue" | "funding" | "milestone";
          achieved_at?: string;
        };
        Relationships: [];
      };
      channels: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          category: string;
          is_private: boolean;
          created_at: string;
        };
        Insert: {
          name: string;
          slug: string;
          description?: string | null;
          category?: string;
          is_private?: boolean;
        };
        Update: {
          name?: string;
          description?: string | null;
          category?: string;
          is_private?: boolean;
        };
        Relationships: [];
      };
      channel_members: {
        Row: {
          channel_id: string;
          profile_id: string;
          role: "member" | "moderator" | "admin";
          created_at: string;
        };
        Insert: {
          channel_id: string;
          profile_id: string;
          role?: "member" | "moderator" | "admin";
        };
        Update: { role?: "member" | "moderator" | "admin" };
        Relationships: [];
      };
      channel_messages: {
        Row: {
          id: string;
          channel_id: string;
          sender_id: string;
          content: string;
          media_urls: string[];
          created_at: string;
        };
        Insert: {
          channel_id: string;
          sender_id: string;
          content: string;
          media_urls?: string[];
        };
        Update: { content?: string; media_urls?: string[] };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
  };
};
