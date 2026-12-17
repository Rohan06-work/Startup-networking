export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          achievement_type: string
          awarded_at: string
          id: string
          metadata: Json
          profile_id: string
        }
        Insert: {
          achievement_type: string
          awarded_at?: string
          id?: string
          metadata?: Json
          profile_id: string
        }
        Update: {
          achievement_type?: string
          awarded_at?: string
          id?: string
          metadata?: Json
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "achievements_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_usage_logs: {
        Row: {
          created_at: string
          id: string
          profile_id: string | null
          tool_name: string
        }
        Insert: {
          created_at?: string
          id?: string
          profile_id?: string | null
          tool_name: string
        }
        Update: {
          created_at?: string
          id?: string
          profile_id?: string | null
          tool_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_usage_logs_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          answers: Json | null
          applicant_id: string
          cover_letter: string | null
          created_at: string | null
          id: string
          job_id: string
          resume_url: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          answers?: Json | null
          applicant_id: string
          cover_letter?: string | null
          created_at?: string | null
          id?: string
          job_id: string
          resume_url?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          answers?: Json | null
          applicant_id?: string
          cover_letter?: string | null
          created_at?: string | null
          id?: string
          job_id?: string
          resume_url?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "applications_applicant_id_fkey"
            columns: ["applicant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      autopilot_logs: {
        Row: {
          created_at: string | null
          id: string
          job_id: string
          logs: string[] | null
          outreach_email: string | null
          outreach_sent_to: string | null
          profile_id: string
          status: string | null
          tailored_resume_url: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          job_id: string
          logs?: string[] | null
          outreach_email?: string | null
          outreach_sent_to?: string | null
          profile_id: string
          status?: string | null
          tailored_resume_url?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          job_id?: string
          logs?: string[] | null
          outreach_email?: string | null
          outreach_sent_to?: string | null
          profile_id?: string
          status?: string | null
          tailored_resume_url?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "autopilot_logs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "autopilot_logs_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      autopilot_preferences: {
        Row: {
          created_at: string | null
          enable_outreach: boolean | null
          is_enabled: boolean | null
          is_remote_only: boolean | null
          job_titles: string[] | null
          outreach_tone: string | null
          profile_id: string
          resume_url: string | null
          salary_min: number | null
          target_locations: string[] | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          enable_outreach?: boolean | null
          is_enabled?: boolean | null
          is_remote_only?: boolean | null
          job_titles?: string[] | null
          outreach_tone?: string | null
          profile_id: string
          resume_url?: string | null
          salary_min?: number | null
          target_locations?: string[] | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          enable_outreach?: boolean | null
          is_enabled?: boolean | null
          is_remote_only?: boolean | null
          job_titles?: string[] | null
          outreach_tone?: string | null
          profile_id?: string
          resume_url?: string | null
          salary_min?: number | null
          target_locations?: string[] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "autopilot_preferences_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_events: {
        Row: {
          created_at: string
          error_message: string | null
          event_type: string
          payload: Json
          processed_at: string | null
          status: string
          stripe_event_id: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          event_type: string
          payload?: Json
          processed_at?: string | null
          status?: string
          stripe_event_id: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          event_type?: string
          payload?: Json
          processed_at?: string | null
          status?: string
          stripe_event_id?: string
        }
        Relationships: []
      }
      blogs: {
        Row: {
          author: string
          author_id: string | null
          category: string
          content: string[]
          created_at: string | null
          excerpt: string
          id: string
          image_url: string | null
          read_time: string
          title: string
          updated_at: string | null
          view_count: number
        }
        Insert: {
          author?: string
          author_id?: string | null
          category: string
          content: string[]
          created_at?: string | null
          excerpt: string
          id?: string
          image_url?: string | null
          read_time?: string
          title: string
          updated_at?: string | null
          view_count?: number
        }
        Update: {
          author?: string
          author_id?: string | null
          category?: string
          content?: string[]
          created_at?: string | null
          excerpt?: string
          id?: string
          image_url?: string | null
          read_time?: string
          title?: string
          updated_at?: string | null
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "blogs_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bookmarks: {
        Row: {
          created_at: string | null
          id: string
          item_id: string
          item_type: string
          profile_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          item_id: string
          item_type: string
          profile_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          item_id?: string
          item_type?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookmarks_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      build_logs: {
        Row: {
          body: string
          created_at: string | null
          id: string
          metric_name: string | null
          metric_value: number | null
          profile_id: string
          stage: string | null
          startup_id: string | null
          title: string
          updated_at: string | null
          visibility: string | null
        }
        Insert: {
          body: string
          created_at?: string | null
          id?: string
          metric_name?: string | null
          metric_value?: number | null
          profile_id: string
          stage?: string | null
          startup_id?: string | null
          title: string
          updated_at?: string | null
          visibility?: string | null
        }
        Update: {
          body?: string
          created_at?: string | null
          id?: string
          metric_name?: string | null
          metric_value?: number | null
          profile_id?: string
          stage?: string | null
          startup_id?: string | null
          title?: string
          updated_at?: string | null
          visibility?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "build_logs_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "build_logs_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      candidate_pipeline: {
        Row: {
          candidate_id: string
          created_at: string | null
          id: string
          job_id: string | null
          match_score: number | null
          notes: string | null
          stage: string | null
          startup_id: string
          updated_at: string | null
        }
        Insert: {
          candidate_id: string
          created_at?: string | null
          id?: string
          job_id?: string | null
          match_score?: number | null
          notes?: string | null
          stage?: string | null
          startup_id: string
          updated_at?: string | null
        }
        Update: {
          candidate_id?: string
          created_at?: string | null
          id?: string
          job_id?: string | null
          match_score?: number | null
          notes?: string | null
          stage?: string | null
          startup_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "candidate_pipeline_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "candidate_pipeline_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "candidate_pipeline_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_entries: {
        Row: {
          challenge_id: string
          created_at: string | null
          id: string
          notes: string | null
          profile_id: string
          score: number | null
          startup_id: string | null
          submission_url: string | null
        }
        Insert: {
          challenge_id: string
          created_at?: string | null
          id?: string
          notes?: string | null
          profile_id: string
          score?: number | null
          startup_id?: string | null
          submission_url?: string | null
        }
        Update: {
          challenge_id?: string
          created_at?: string | null
          id?: string
          notes?: string | null
          profile_id?: string
          score?: number | null
          startup_id?: string | null
          submission_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "challenge_entries_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_entries_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_entries_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          category: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          ends_at: string
          id: string
          is_active: boolean | null
          reward: string | null
          slug: string
          starts_at: string
          title: string
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          ends_at: string
          id?: string
          is_active?: boolean | null
          reward?: string | null
          slug: string
          starts_at: string
          title: string
        }
        Update: {
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          ends_at?: string
          id?: string
          is_active?: boolean | null
          reward?: string | null
          slug?: string
          starts_at?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenges_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_bookmarks: {
        Row: {
          channel_id: string
          created_at: string | null
          id: string
          message_id: string
          user_id: string
        }
        Insert: {
          channel_id: string
          created_at?: string | null
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          channel_id?: string
          created_at?: string | null
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_bookmarks_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_bookmarks_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "channel_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_bookmarks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_members: {
        Row: {
          channel_id: string
          created_at: string | null
          profile_id: string
          role: string | null
        }
        Insert: {
          channel_id: string
          created_at?: string | null
          profile_id: string
          role?: string | null
        }
        Update: {
          channel_id?: string
          created_at?: string | null
          profile_id?: string
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "channel_members_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_message_reactions: {
        Row: {
          created_at: string | null
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "channel_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_message_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_messages: {
        Row: {
          channel_id: string
          content: string
          created_at: string | null
          edited_at: string | null
          id: string
          is_edited: boolean | null
          media_urls: string[] | null
          parent_message_id: string | null
          pinned_at: string | null
          sender_id: string
        }
        Insert: {
          channel_id: string
          content: string
          created_at?: string | null
          edited_at?: string | null
          id?: string
          is_edited?: boolean | null
          media_urls?: string[] | null
          parent_message_id?: string | null
          pinned_at?: string | null
          sender_id: string
        }
        Update: {
          channel_id?: string
          content?: string
          created_at?: string | null
          edited_at?: string | null
          id?: string
          is_edited?: boolean | null
          media_urls?: string[] | null
          parent_message_id?: string | null
          pinned_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_messages_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_messages_parent_message_id_fkey"
            columns: ["parent_message_id"]
            isOneToOne: false
            referencedRelation: "channel_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_polls: {
        Row: {
          channel_id: string
          created_at: string | null
          creator_id: string
          expires_at: string | null
          id: string
          options: Json
          question: string
          votes: Json
        }
        Insert: {
          channel_id: string
          created_at?: string | null
          creator_id: string
          expires_at?: string | null
          id?: string
          options?: Json
          question: string
          votes?: Json
        }
        Update: {
          channel_id?: string
          created_at?: string | null
          creator_id?: string
          expires_at?: string | null
          id?: string
          options?: Json
          question?: string
          votes?: Json
        }
        Relationships: [
          {
            foreignKeyName: "channel_polls_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_polls_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      channels: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          is_private: boolean | null
          name: string
          slug: string
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_private?: boolean | null
          name: string
          slug: string
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_private?: boolean | null
          name?: string
          slug?: string
        }
        Relationships: []
      }
      circle_members: {
        Row: {
          circle_id: string
          created_at: string | null
          profile_id: string
          role: string | null
        }
        Insert: {
          circle_id: string
          created_at?: string | null
          profile_id: string
          role?: string | null
        }
        Update: {
          circle_id?: string
          created_at?: string | null
          profile_id?: string
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "circle_members_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      circles: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_private: boolean | null
          name: string
          niche: string | null
          owner_id: string
          slug: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_private?: boolean | null
          name: string
          niche?: string | null
          owner_id: string
          slug: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_private?: boolean | null
          name?: string
          niche?: string | null
          owner_id?: string
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "circles_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cofounder_trial_agreements: {
        Row: {
          content: string
          created_at: string
          creator_signed: boolean
          creator_signed_at: string | null
          id: string
          partner_signed: boolean
          partner_signed_at: string | null
          title: string
          trial_id: string
        }
        Insert: {
          content: string
          created_at?: string
          creator_signed?: boolean
          creator_signed_at?: string | null
          id?: string
          partner_signed?: boolean
          partner_signed_at?: string | null
          title: string
          trial_id: string
        }
        Update: {
          content?: string
          created_at?: string
          creator_signed?: boolean
          creator_signed_at?: string | null
          id?: string
          partner_signed?: boolean
          partner_signed_at?: string | null
          title?: string
          trial_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cofounder_trial_agreements_trial_id_fkey"
            columns: ["trial_id"]
            isOneToOne: false
            referencedRelation: "cofounder_trials"
            referencedColumns: ["id"]
          },
        ]
      }
      cofounder_trial_milestones: {
        Row: {
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          status: string | null
          title: string
          trial_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          status?: string | null
          title: string
          trial_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          status?: string | null
          title?: string
          trial_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cofounder_trial_milestones_trial_id_fkey"
            columns: ["trial_id"]
            isOneToOne: false
            referencedRelation: "cofounder_trials"
            referencedColumns: ["id"]
          },
        ]
      }
      cofounder_trials: {
        Row: {
          created_at: string
          creator_id: string
          ended_at: string | null
          feedback_creator: Json | null
          feedback_partner: Json | null
          id: string
          partner_id: string
          project_description: string | null
          project_name: string
          status: string | null
        }
        Insert: {
          created_at?: string
          creator_id: string
          ended_at?: string | null
          feedback_creator?: Json | null
          feedback_partner?: Json | null
          id?: string
          partner_id: string
          project_description?: string | null
          project_name: string
          status?: string | null
        }
        Update: {
          created_at?: string
          creator_id?: string
          ended_at?: string | null
          feedback_creator?: Json | null
          feedback_partner?: Json | null
          id?: string
          partner_id?: string
          project_description?: string | null
          project_name?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cofounder_trials_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cofounder_trials_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      comment_likes: {
        Row: {
          comment_id: string
          created_at: string | null
          profile_id: string
        }
        Insert: {
          comment_id: string
          created_at?: string | null
          profile_id: string
        }
        Update: {
          comment_id?: string
          created_at?: string | null
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comment_likes_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_likes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          author_id: string
          content: string
          created_at: string | null
          id: string
          likes_count: number | null
          parent_id: string | null
          post_id: string
          updated_at: string | null
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string | null
          id?: string
          likes_count?: number | null
          parent_id?: string | null
          post_id: string
          updated_at?: string | null
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string | null
          id?: string
          likes_count?: number | null
          parent_id?: string | null
          post_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      connections: {
        Row: {
          addressee_id: string
          created_at: string | null
          id: string
          requester_id: string
          status: string | null
        }
        Insert: {
          addressee_id: string
          created_at?: string | null
          id?: string
          requester_id: string
          status?: string | null
        }
        Update: {
          addressee_id?: string
          created_at?: string | null
          id?: string
          requester_id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "connections_addressee_id_fkey"
            columns: ["addressee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connections_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      distribution_campaigns: {
        Row: {
          channels: string[] | null
          content_angle: string | null
          created_at: string | null
          id: string
          profile_id: string
          scheduled_for: string | null
          startup_id: string | null
          status: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          channels?: string[] | null
          content_angle?: string | null
          created_at?: string | null
          id?: string
          profile_id: string
          scheduled_for?: string | null
          startup_id?: string | null
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          channels?: string[] | null
          content_angle?: string | null
          created_at?: string | null
          id?: string
          profile_id?: string
          scheduled_for?: string | null
          startup_id?: string | null
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "distribution_campaigns_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distribution_campaigns_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      endorsements: {
        Row: {
          created_at: string | null
          endorsee_id: string
          endorser_id: string
          id: string
          message: string | null
          skill: string
        }
        Insert: {
          created_at?: string | null
          endorsee_id: string
          endorser_id: string
          id?: string
          message?: string | null
          skill: string
        }
        Update: {
          created_at?: string | null
          endorsee_id?: string
          endorser_id?: string
          id?: string
          message?: string | null
          skill?: string
        }
        Relationships: [
          {
            foreignKeyName: "endorsements_endorsee_id_fkey"
            columns: ["endorsee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "endorsements_endorser_id_fkey"
            columns: ["endorser_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_rsvps: {
        Row: {
          attendee_visibility: string
          created_at: string
          event_id: string
          profile_id: string
          status: string
          updated_at: string
        }
        Insert: {
          attendee_visibility?: string
          created_at?: string
          event_id: string
          profile_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          attendee_visibility?: string
          created_at?: string
          event_id?: string
          profile_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_rsvps_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_rsvps_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number | null
          created_at: string
          description: string | null
          ends_at: string
          event_type: string
          format: string
          id: string
          location: string | null
          meeting_url: string | null
          organizer_id: string
          slug: string
          starts_at: string
          status: string
          title: string
          updated_at: string
          visibility: string
        }
        Insert: {
          capacity?: number | null
          created_at?: string
          description?: string | null
          ends_at: string
          event_type?: string
          format?: string
          id?: string
          location?: string | null
          meeting_url?: string | null
          organizer_id: string
          slug: string
          starts_at: string
          status?: string
          title: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          capacity?: number | null
          created_at?: string
          description?: string | null
          ends_at?: string
          event_type?: string
          format?: string
          id?: string
          location?: string | null
          meeting_url?: string | null
          organizer_id?: string
          slug?: string
          starts_at?: string
          status?: string
          title?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          audience: Json
          description: string | null
          enabled: boolean
          key: string
          updated_at: string
        }
        Insert: {
          audience?: Json
          description?: string | null
          enabled?: boolean
          key: string
          updated_at?: string
        }
        Update: {
          audience?: Json
          description?: string | null
          enabled?: boolean
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      follows: {
        Row: {
          created_at: string | null
          follower_id: string
          following_founder_id: string | null
          following_startup_id: string | null
          id: string
        }
        Insert: {
          created_at?: string | null
          follower_id: string
          following_founder_id?: string | null
          following_startup_id?: string | null
          id?: string
        }
        Update: {
          created_at?: string | null
          follower_id?: string
          following_founder_id?: string | null
          following_startup_id?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_following_founder_id_fkey"
            columns: ["following_founder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_following_startup_id_fkey"
            columns: ["following_startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      founder_assets: {
        Row: {
          context: string
          created_at: string | null
          id: string
          is_public: boolean
          output: string
          profile_id: string
          startup_id: string | null
          title: string
          tool: string
          updated_at: string | null
        }
        Insert: {
          context: string
          created_at?: string | null
          id?: string
          is_public?: boolean
          output: string
          profile_id: string
          startup_id?: string | null
          title: string
          tool: string
          updated_at?: string | null
        }
        Update: {
          context?: string
          created_at?: string | null
          id?: string
          is_public?: boolean
          output?: string
          profile_id?: string
          startup_id?: string | null
          title?: string
          tool?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "founder_assets_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "founder_assets_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      founder_endorsements: {
        Row: {
          created_at: string | null
          endorsed_id: string
          endorser_id: string
          id: string
          note: string | null
          skill_tag: string | null
        }
        Insert: {
          created_at?: string | null
          endorsed_id: string
          endorser_id: string
          id?: string
          note?: string | null
          skill_tag?: string | null
        }
        Update: {
          created_at?: string | null
          endorsed_id?: string
          endorser_id?: string
          id?: string
          note?: string | null
          skill_tag?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "founder_endorsements_endorsed_id_fkey"
            columns: ["endorsed_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "founder_endorsements_endorser_id_fkey"
            columns: ["endorser_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      founder_score_events: {
        Row: {
          created_at: string | null
          id: string
          metadata: Json | null
          points: number
          profile_id: string
          source: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          metadata?: Json | null
          points: number
          profile_id: string
          source: string
        }
        Update: {
          created_at?: string | null
          id?: string
          metadata?: Json | null
          points?: number
          profile_id?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "founder_score_events_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      founder_scores: {
        Row: {
          build_streak_days: number
          collaborations_count: number
          endorsements_count: number
          github_commits_count: number
          launches_count: number
          linear_tickets_completed: number
          open_source_points: number
          profile_id: string
          rank_label: string | null
          revenue_growth_rate: number
          score: number
          stripe_revenue_usd: number
          successful_hires_count: number
          updated_at: string | null
        }
        Insert: {
          build_streak_days?: number
          collaborations_count?: number
          endorsements_count?: number
          github_commits_count?: number
          launches_count?: number
          linear_tickets_completed?: number
          open_source_points?: number
          profile_id: string
          rank_label?: string | null
          revenue_growth_rate?: number
          score?: number
          stripe_revenue_usd?: number
          successful_hires_count?: number
          updated_at?: string | null
        }
        Update: {
          build_streak_days?: number
          collaborations_count?: number
          endorsements_count?: number
          github_commits_count?: number
          launches_count?: number
          linear_tickets_completed?: number
          open_source_points?: number
          profile_id?: string
          rank_label?: string | null
          revenue_growth_rate?: number
          score?: number
          stripe_revenue_usd?: number
          successful_hires_count?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "founder_scores_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_events: {
        Row: {
          created_at: string | null
          entity_id: string | null
          entity_type: string | null
          event_type: string
          id: string
          metadata: Json | null
          profile_id: string
        }
        Insert: {
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          event_type: string
          id?: string
          metadata?: Json | null
          profile_id: string
        }
        Update: {
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          event_type?: string
          id?: string
          metadata?: Json | null
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_events_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      job_tags: {
        Row: {
          created_at: string
          job_id: string
          tag_id: string
        }
        Insert: {
          created_at?: string
          job_id: string
          tag_id: string
        }
        Update: {
          created_at?: string
          job_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_tags_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          created_at: string | null
          description: string | null
          equity_max: number | null
          equity_min: number | null
          id: string
          is_remote: boolean | null
          location: string | null
          questionnaire: Json | null
          salary_max: number | null
          salary_min: number | null
          startup_id: string
          status: string | null
          title: string
          type: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          equity_max?: number | null
          equity_min?: number | null
          id?: string
          is_remote?: boolean | null
          location?: string | null
          questionnaire?: Json | null
          salary_max?: number | null
          salary_min?: number | null
          startup_id: string
          status?: string | null
          title: string
          type?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          equity_max?: number | null
          equity_min?: number | null
          id?: string
          is_remote?: boolean | null
          location?: string | null
          questionnaire?: Json | null
          salary_max?: number | null
          salary_min?: number | null
          startup_id?: string
          status?: string | null
          title?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "jobs_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      launch_comments: {
        Row: {
          content: string
          created_at: string | null
          id: string
          launch_id: string
          profile_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          launch_id: string
          profile_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          launch_id?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "launch_comments_launch_id_fkey"
            columns: ["launch_id"]
            isOneToOne: false
            referencedRelation: "launches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "launch_comments_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      launch_votes: {
        Row: {
          created_at: string | null
          launch_id: string
          profile_id: string
        }
        Insert: {
          created_at?: string | null
          launch_id: string
          profile_id: string
        }
        Update: {
          created_at?: string | null
          launch_id?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "launch_votes_launch_id_fkey"
            columns: ["launch_id"]
            isOneToOne: false
            referencedRelation: "launches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "launch_votes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      launches: {
        Row: {
          clicks_count: number | null
          created_at: string | null
          description: string | null
          founder_id: string
          id: string
          launch_date: string | null
          milestones_logs: Json | null
          product_url: string | null
          startup_id: string
          tagline: string
          thumbnail_url: string | null
          title: string
          video_url: string | null
          votes_count: number | null
        }
        Insert: {
          clicks_count?: number | null
          created_at?: string | null
          description?: string | null
          founder_id: string
          id?: string
          launch_date?: string | null
          milestones_logs?: Json | null
          product_url?: string | null
          startup_id: string
          tagline: string
          thumbnail_url?: string | null
          title: string
          video_url?: string | null
          votes_count?: number | null
        }
        Update: {
          clicks_count?: number | null
          created_at?: string | null
          description?: string | null
          founder_id?: string
          id?: string
          launch_date?: string | null
          milestones_logs?: Json | null
          product_url?: string | null
          startup_id?: string
          tagline?: string
          thumbnail_url?: string | null
          title?: string
          video_url?: string | null
          votes_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "launches_founder_id_fkey"
            columns: ["founder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "launches_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      match_recommendations: {
        Row: {
          created_at: string | null
          id: string
          match_feedback: string | null
          match_type: string
          profile_id: string
          reasons: string[] | null
          score: number
          status: string | null
          target_profile_id: string | null
          target_startup_id: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          match_feedback?: string | null
          match_type: string
          profile_id: string
          reasons?: string[] | null
          score: number
          status?: string | null
          target_profile_id?: string | null
          target_startup_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          match_feedback?: string | null
          match_type?: string
          profile_id?: string
          reasons?: string[] | null
          score?: number
          status?: string | null
          target_profile_id?: string | null
          target_startup_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_recommendations_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_recommendations_target_profile_id_fkey"
            columns: ["target_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_recommendations_target_startup_id_fkey"
            columns: ["target_startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      message_bookmarks: {
        Row: {
          created_at: string | null
          id: string
          message_id: string
          thread_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          message_id: string
          thread_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          message_id?: string
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_bookmarks_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_bookmarks_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_bookmarks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      message_drafts: {
        Row: {
          attachments: Json | null
          content: string | null
          id: string
          thread_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          attachments?: Json | null
          content?: string | null
          id?: string
          thread_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          attachments?: Json | null
          content?: string | null
          id?: string
          thread_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_drafts_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_drafts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      message_reactions: {
        Row: {
          created_at: string | null
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      message_threads: {
        Row: {
          created_at: string | null
          id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      messages: {
        Row: {
          attachments: Json | null
          body: string
          created_at: string | null
          edited_at: string | null
          id: string
          is_edited: boolean | null
          pinned_at: string | null
          read_at: string | null
          reply_to_id: string | null
          sender_id: string
          thread_id: string
        }
        Insert: {
          attachments?: Json | null
          body: string
          created_at?: string | null
          edited_at?: string | null
          id?: string
          is_edited?: boolean | null
          pinned_at?: string | null
          read_at?: string | null
          reply_to_id?: string | null
          sender_id: string
          thread_id: string
        }
        Update: {
          attachments?: Json | null
          body?: string
          created_at?: string | null
          edited_at?: string | null
          id?: string
          is_edited?: boolean | null
          pinned_at?: string | null
          read_at?: string | null
          reply_to_id?: string | null
          sender_id?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      milestones: {
        Row: {
          achieved_at: string | null
          created_at: string | null
          description: string | null
          id: string
          startup_id: string
          title: string
          type: string | null
        }
        Insert: {
          achieved_at?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          startup_id: string
          title: string
          type?: string | null
        }
        Update: {
          achieved_at?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          startup_id?: string
          title?: string
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "milestones_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          metadata: Json
          target_id: string | null
          target_type: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          metadata?: Json
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          metadata?: Json
          target_id?: string | null
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderation_audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          reason: string
          reporter_id: string
          resolution_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          target_id: string
          target_type: string
        }
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          reporter_id: string
          resolution_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          target_id: string
          target_type: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reporter_id?: string
          resolution_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          target_id?: string
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderation_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_reports_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          connections: boolean
          events: boolean
          jobs: boolean
          matches: boolean
          messages: boolean
          product_updates: boolean
          profile_id: string
          updated_at: string
        }
        Insert: {
          connections?: boolean
          events?: boolean
          jobs?: boolean
          matches?: boolean
          messages?: boolean
          product_updates?: boolean
          profile_id: string
          updated_at?: string
        }
        Update: {
          connections?: boolean
          events?: boolean
          jobs?: boolean
          matches?: boolean
          messages?: boolean
          product_updates?: boolean
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          payload: Json | null
          read_at: string | null
          recipient_id: string
          type: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          payload?: Json | null
          read_at?: string | null
          recipient_id: string
          type: string
        }
        Update: {
          created_at?: string | null
          id?: string
          payload?: Json | null
          read_at?: string | null
          recipient_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pitch_validations: {
        Row: {
          created_at: string
          description: string
          feedback: Json
          id: string
          idea_name: string
          industry: string | null
          pmf_score: number
          profile_id: string
          simulator_chat: Json | null
          simulator_session: Json | null
          tagline: string | null
          viability_score: number
        }
        Insert: {
          created_at?: string
          description: string
          feedback: Json
          id?: string
          idea_name: string
          industry?: string | null
          pmf_score: number
          profile_id: string
          simulator_chat?: Json | null
          simulator_session?: Json | null
          tagline?: string | null
          viability_score: number
        }
        Update: {
          created_at?: string
          description?: string
          feedback?: Json
          id?: string
          idea_name?: string
          industry?: string | null
          pmf_score?: number
          profile_id?: string
          simulator_chat?: Json | null
          simulator_session?: Json | null
          tagline?: string | null
          viability_score?: number
        }
        Relationships: [
          {
            foreignKeyName: "pitch_validations_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_items: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          link_url: string | null
          sort_order: number | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          link_url?: string | null
          sort_order?: number | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          link_url?: string | null
          sort_order?: number | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string | null
          post_id: string
          profile_id: string
        }
        Insert: {
          created_at?: string | null
          post_id: string
          profile_id: string
        }
        Update: {
          created_at?: string | null
          post_id?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          ai_demo_url: string | null
          ai_repo_url: string | null
          ai_stack_tags: string[] | null
          ai_tool_name: string | null
          ai_use_case: string | null
          author_id: string
          comments_count: number | null
          content: string
          created_at: string | null
          id: string
          is_public: boolean | null
          likes_count: number | null
          media_urls: string[] | null
          reposts_count: number | null
          startup_id: string | null
          type: string | null
          updated_at: string | null
          visibility: string
        }
        Insert: {
          ai_demo_url?: string | null
          ai_repo_url?: string | null
          ai_stack_tags?: string[] | null
          ai_tool_name?: string | null
          ai_use_case?: string | null
          author_id: string
          comments_count?: number | null
          content: string
          created_at?: string | null
          id?: string
          is_public?: boolean | null
          likes_count?: number | null
          media_urls?: string[] | null
          reposts_count?: number | null
          startup_id?: string | null
          type?: string | null
          updated_at?: string | null
          visibility?: string
        }
        Update: {
          ai_demo_url?: string | null
          ai_repo_url?: string | null
          ai_stack_tags?: string[] | null
          ai_tool_name?: string | null
          ai_use_case?: string | null
          author_id?: string
          comments_count?: number | null
          content?: string
          created_at?: string | null
          id?: string
          is_public?: boolean | null
          likes_count?: number | null
          media_urls?: string[] | null
          reposts_count?: number | null
          startup_id?: string | null
          type?: string | null
          updated_at?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      privacy_settings: {
        Row: {
          job_interest_visibility: string
          profile_id: string
          show_email: boolean
          show_github: boolean
          show_linkedin: boolean
          show_twitter: boolean
          show_website: boolean
          updated_at: string
        }
        Insert: {
          job_interest_visibility?: string
          profile_id: string
          show_email?: boolean
          show_github?: boolean
          show_linkedin?: boolean
          show_twitter?: boolean
          show_website?: boolean
          updated_at?: string
        }
        Update: {
          job_interest_visibility?: string
          profile_id?: string
          show_email?: boolean
          show_github?: boolean
          show_linkedin?: boolean
          show_twitter?: boolean
          show_website?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "privacy_settings_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      product_analytics: {
        Row: {
          created_at: string
          event_name: string
          id: string
          profile_id: string | null
          properties: Json
          session_id: string | null
        }
        Insert: {
          created_at?: string
          event_name: string
          id?: string
          profile_id?: string | null
          properties?: Json
          session_id?: string | null
        }
        Update: {
          created_at?: string
          event_name?: string
          id?: string
          profile_id?: string | null
          properties?: Json
          session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_analytics_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_badges: {
        Row: {
          badge_icon: string
          badge_name: string
          badge_type: string
          earned_at: string | null
          id: string
          metadata: Json | null
          user_id: string
        }
        Insert: {
          badge_icon: string
          badge_name: string
          badge_type: string
          earned_at?: string | null
          id?: string
          metadata?: Json | null
          user_id: string
        }
        Update: {
          badge_icon?: string
          badge_name?: string
          badge_type?: string
          earned_at?: string | null
          id?: string
          metadata?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_contact_methods: {
        Row: {
          method: string
          profile_id: string
          updated_at: string
          value: string
          visibility: string
        }
        Insert: {
          method: string
          profile_id: string
          updated_at?: string
          value: string
          visibility?: string
        }
        Update: {
          method?: string
          profile_id?: string
          updated_at?: string
          value?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_contact_methods_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_tags: {
        Row: {
          profile_id: string
          tag_id: string
        }
        Insert: {
          profile_id: string
          tag_id: string
        }
        Update: {
          profile_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_tags_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_views: {
        Row: {
          id: string
          profile_id: string
          viewed_at: string | null
          viewer_id: string | null
        }
        Insert: {
          id?: string
          profile_id: string
          viewed_at?: string | null
          viewer_id?: string | null
        }
        Update: {
          id?: string
          profile_id?: string
          viewed_at?: string | null
          viewer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profile_views_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_views_viewer_id_fkey"
            columns: ["viewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          availability_mode: string[] | null
          avatar_url: string | null
          billing_tier: string | null
          bio: string | null
          calendar_url: string | null
          city: string | null
          country: string | null
          cover_image_url: string | null
          created_at: string | null
          current_stage: string | null
          custom_status_emoji: string | null
          custom_status_text: string | null
          education_history: Json | null
          embedding: string | null
          full_name: string | null
          funding_raised: string | null
          github_stats: Json | null
          github_url: string | null
          id: string
          industry: string | null
          languages: string[] | null
          leaderboard_opt_in: boolean
          linkedin_url: string | null
          location: string | null
          looking_for: string[] | null
          onboarding_completed_at: string | null
          onboarding_goal: string | null
          onboarding_step: number
          open_to_connect: boolean | null
          personality_scores: Json | null
          personality_survey: Json | null
          personality_type: string | null
          portfolio_url: string | null
          previous_startups: string[] | null
          profile_visibility: string
          role: string
          skills: string[] | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_current_period_end: string | null
          subscription_status: string | null
          twitter_handle: string | null
          updated_at: string | null
          username: string
          verification_score: number
          verification_status: string
          website: string | null
        }
        Insert: {
          availability_mode?: string[] | null
          avatar_url?: string | null
          billing_tier?: string | null
          bio?: string | null
          calendar_url?: string | null
          city?: string | null
          country?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          current_stage?: string | null
          custom_status_emoji?: string | null
          custom_status_text?: string | null
          education_history?: Json | null
          embedding?: string | null
          full_name?: string | null
          funding_raised?: string | null
          github_stats?: Json | null
          github_url?: string | null
          id: string
          industry?: string | null
          languages?: string[] | null
          leaderboard_opt_in?: boolean
          linkedin_url?: string | null
          location?: string | null
          looking_for?: string[] | null
          onboarding_completed_at?: string | null
          onboarding_goal?: string | null
          onboarding_step?: number
          open_to_connect?: boolean | null
          personality_scores?: Json | null
          personality_survey?: Json | null
          personality_type?: string | null
          portfolio_url?: string | null
          previous_startups?: string[] | null
          profile_visibility?: string
          role?: string
          skills?: string[] | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_current_period_end?: string | null
          subscription_status?: string | null
          twitter_handle?: string | null
          updated_at?: string | null
          username: string
          verification_score?: number
          verification_status?: string
          website?: string | null
        }
        Update: {
          availability_mode?: string[] | null
          avatar_url?: string | null
          billing_tier?: string | null
          bio?: string | null
          calendar_url?: string | null
          city?: string | null
          country?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          current_stage?: string | null
          custom_status_emoji?: string | null
          custom_status_text?: string | null
          education_history?: Json | null
          embedding?: string | null
          full_name?: string | null
          funding_raised?: string | null
          github_stats?: Json | null
          github_url?: string | null
          id?: string
          industry?: string | null
          languages?: string[] | null
          leaderboard_opt_in?: boolean
          linkedin_url?: string | null
          location?: string | null
          looking_for?: string[] | null
          onboarding_completed_at?: string | null
          onboarding_goal?: string | null
          onboarding_step?: number
          open_to_connect?: boolean | null
          personality_scores?: Json | null
          personality_survey?: Json | null
          personality_type?: string | null
          portfolio_url?: string | null
          previous_startups?: string[] | null
          profile_visibility?: string
          role?: string
          skills?: string[] | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_current_period_end?: string | null
          subscription_status?: string | null
          twitter_handle?: string | null
          updated_at?: string | null
          username?: string
          verification_score?: number
          verification_status?: string
          website?: string | null
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          expires_at: string
          key: string
          request_count: number
          window_started_at: string
        }
        Insert: {
          expires_at: string
          key: string
          request_count?: number
          window_started_at: string
        }
        Update: {
          expires_at?: string
          key?: string
          request_count?: number
          window_started_at?: string
        }
        Relationships: []
      }
      repositories: {
        Row: {
          created_at: string | null
          demo_url: string | null
          description: string | null
          forks_count: number | null
          github_url: string
          id: string
          is_featured: boolean | null
          language: string | null
          name: string
          owner_id: string
          readme_content: string | null
          slug: string
          stars_count: number | null
          tech_stack: string[] | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          demo_url?: string | null
          description?: string | null
          forks_count?: number | null
          github_url: string
          id?: string
          is_featured?: boolean | null
          language?: string | null
          name: string
          owner_id: string
          readme_content?: string | null
          slug: string
          stars_count?: number | null
          tech_stack?: string[] | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          demo_url?: string | null
          description?: string | null
          forks_count?: number | null
          github_url?: string
          id?: string
          is_featured?: boolean | null
          language?: string | null
          name?: string
          owner_id?: string
          readme_content?: string | null
          slug?: string
          stars_count?: number | null
          tech_stack?: string[] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "repositories_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reposts: {
        Row: {
          created_at: string | null
          post_id: string
          profile_id: string
        }
        Insert: {
          created_at?: string | null
          post_id: string
          profile_id: string
        }
        Update: {
          created_at?: string | null
          post_id?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reposts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reposts_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      startup_members: {
        Row: {
          created_at: string | null
          id: string
          profile_id: string
          role: string
          startup_id: string
          title: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          profile_id: string
          role?: string
          startup_id: string
          title?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          profile_id?: string
          role?: string
          startup_id?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "startup_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "startup_members_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      startup_roadmap_items: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          owner_id: string
          startup_id: string
          status: string | null
          target_date: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          owner_id: string
          startup_id: string
          status?: string | null
          target_date?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          owner_id?: string
          startup_id?: string
          status?: string | null
          target_date?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "startup_roadmap_items_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "startup_roadmap_items_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      startup_tags: {
        Row: {
          startup_id: string
          tag_id: string
        }
        Insert: {
          startup_id: string
          tag_id: string
        }
        Update: {
          startup_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "startup_tags_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "startup_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      startups: {
        Row: {
          banner_url: string | null
          created_at: string | null
          description: string | null
          founded_at: string | null
          id: string
          industry: string | null
          is_published: boolean | null
          logo_url: string | null
          name: string
          owner_id: string
          slug: string
          stage: string | null
          tagline: string | null
          team_size: number | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          banner_url?: string | null
          created_at?: string | null
          description?: string | null
          founded_at?: string | null
          id?: string
          industry?: string | null
          is_published?: boolean | null
          logo_url?: string | null
          name: string
          owner_id: string
          slug: string
          stage?: string | null
          tagline?: string | null
          team_size?: number | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          banner_url?: string | null
          created_at?: string | null
          description?: string | null
          founded_at?: string | null
          id?: string
          industry?: string | null
          is_published?: boolean | null
          logo_url?: string | null
          name?: string
          owner_id?: string
          slug?: string
          stage?: string | null
          tagline?: string | null
          team_size?: number | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "startups_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      system_issues: {
        Row: {
          created_at: string
          description: string
          id: string
          reporter_id: string | null
          severity: Database["public"]["Enums"]["system_issue_severity"]
          status: Database["public"]["Enums"]["system_issue_status"]
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          reporter_id?: string | null
          severity?: Database["public"]["Enums"]["system_issue_severity"]
          status?: Database["public"]["Enums"]["system_issue_status"]
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          reporter_id?: string | null
          severity?: Database["public"]["Enums"]["system_issue_severity"]
          status?: Database["public"]["Enums"]["system_issue_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "system_issues_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tags: {
        Row: {
          created_at: string | null
          id: string
          name: string
          slug: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      telemetry_integrations: {
        Row: {
          created_at: string
          figma_file_id: string | null
          github_repo: string | null
          id: string
          is_active: boolean
          linear_project_id: string | null
          posthog_project_id: string | null
          profile_id: string
          stripe_account_id: string | null
        }
        Insert: {
          created_at?: string
          figma_file_id?: string | null
          github_repo?: string | null
          id?: string
          is_active?: boolean
          linear_project_id?: string | null
          posthog_project_id?: string | null
          profile_id: string
          stripe_account_id?: string | null
        }
        Update: {
          created_at?: string
          figma_file_id?: string | null
          github_repo?: string | null
          id?: string
          is_active?: boolean
          linear_project_id?: string | null
          posthog_project_id?: string | null
          profile_id?: string
          stripe_account_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "telemetry_integrations_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      test_verification: {
        Row: {
          id: number | null
        }
        Insert: {
          id?: number | null
        }
        Update: {
          id?: number | null
        }
        Relationships: []
      }
      thread_participants: {
        Row: {
          created_at: string | null
          deleted_at: string | null
          inbox_category: string
          profile_id: string
          thread_id: string
        }
        Insert: {
          created_at?: string | null
          deleted_at?: string | null
          inbox_category?: string
          profile_id: string
          thread_id: string
        }
        Update: {
          created_at?: string | null
          deleted_at?: string | null
          inbox_category?: string
          profile_id?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "thread_participants_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "thread_participants_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      user_api_keys: {
        Row: {
          created_at: string | null
          gemini_api_key: string | null
          openai_api_key: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          gemini_api_key?: string | null
          openai_api_key?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          gemini_api_key?: string | null
          openai_api_key?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          locale: string
          profile_id: string
          reduced_motion: boolean
          text_scale: string
          updated_at: string
        }
        Insert: {
          locale?: string
          profile_id: string
          reduced_motion?: boolean
          text_scale?: string
          updated_at?: string
        }
        Update: {
          locale?: string
          profile_id?: string
          reduced_motion?: boolean
          text_scale?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_security_logs: {
        Row: {
          created_at: string | null
          description: string
          event_type: string
          id: string
          ip_address: string | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          description: string
          event_type: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_status: {
        Row: {
          expires_at: string | null
          status_emoji: string | null
          status_text: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          expires_at?: string | null
          status_emoji?: string | null
          status_text?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          expires_at?: string | null
          status_emoji?: string | null
          status_text?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_status_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_reviews: {
        Row: {
          created_at: string
          evidence: Json
          id: string
          profile_id: string
          reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          evidence?: Json
          id?: string
          profile_id: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          evidence?: Json
          id?: string
          profile_id?: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "verification_reviews_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verification_reviews_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      warm_intro_bounties: {
        Row: {
          created_at: string | null
          description: string
          id: string
          job_id: string | null
          reward_amount: number | null
          startup_id: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description: string
          id?: string
          job_id?: string | null
          reward_amount?: number | null
          startup_id: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string
          id?: string
          job_id?: string | null
          reward_amount?: number | null
          startup_id?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "warm_intro_bounties_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warm_intro_bounties_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      warm_intros: {
        Row: {
          connector_id: string
          created_at: string | null
          id: string
          message: string
          metadata: Json | null
          requester_id: string
          status: string | null
          target_profile_id: string
          updated_at: string | null
        }
        Insert: {
          connector_id: string
          created_at?: string | null
          id?: string
          message: string
          metadata?: Json | null
          requester_id: string
          status?: string | null
          target_profile_id: string
          updated_at?: string | null
        }
        Update: {
          connector_id?: string
          created_at?: string | null
          id?: string
          message?: string
          metadata?: Json | null
          requester_id?: string
          status?: string | null
          target_profile_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "warm_intros_connector_id_fkey"
            columns: ["connector_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warm_intros_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warm_intros_target_profile_id_fkey"
            columns: ["target_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_intro_suggestions: {
        Row: {
          created_at: string | null
          id: string
          profile_id: string
          reason: string | null
          source_match_id: string | null
          status: string | null
          target_profile_id: string
          week_start: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          profile_id: string
          reason?: string | null
          source_match_id?: string | null
          status?: string | null
          target_profile_id: string
          week_start: string
        }
        Update: {
          created_at?: string | null
          id?: string
          profile_id?: string
          reason?: string | null
          source_match_id?: string | null
          status?: string | null
          target_profile_id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_intro_suggestions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_intro_suggestions_source_match_id_fkey"
            columns: ["source_match_id"]
            isOneToOne: false
            referencedRelation: "match_recommendations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_intro_suggestions_target_profile_id_fkey"
            columns: ["target_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      consume_rate_limit: {
        Args: { p_key: string; p_limit: number; p_window_seconds: number }
        Returns: {
          allowed: boolean
          request_count: number
          retry_after: number
        }[]
      }
      find_or_create_message_thread: {
        Args: { p_other_profile_id: string }
        Returns: string
      }
      get_my_channels: { Args: never; Returns: string[] }
      get_my_circles: { Args: never; Returns: string[] }
      get_my_threads: { Args: never; Returns: string[] }
      increment_blog_views: { Args: { blog_id: string }; Returns: number }
      is_startup_founder: {
        Args: { target_startup_id: string }
        Returns: boolean
      }
      match_profiles: {
        Args: {
          filter_role?: string
          match_count: number
          match_threshold: number
          query_embedding: string
        }
        Returns: {
          avatar_url: string
          bio: string
          current_stage: string
          full_name: string
          id: string
          industry: string
          location: string
          looking_for: string[]
          role: string
          similarity: number
          skills: string[]
          username: string
        }[]
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      system_issue_severity: "low" | "medium" | "high" | "critical"
      system_issue_status: "open" | "investigating" | "resolved"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      system_issue_severity: ["low", "medium", "high", "critical"],
      system_issue_status: ["open", "investigating", "resolved"],
    },
  },
} as const
