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
      applications: {
        Row: {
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
      ai_usage_logs: {
        Row: {
          id: string
          profile_id: string | null
          tool_name: string
          created_at: string
        }
        Insert: {
          id?: string
          profile_id?: string | null
          tool_name: string
          created_at?: string
        }
        Update: {
          id?: string
          profile_id?: string | null
          tool_name?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_usage_logs_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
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
      blogs: {
        Row: {
          author: string
          category: string
          content: string[]
          created_at: string | null
          excerpt: string
          id: string
          read_time: string
          title: string
          updated_at: string | null
        }
        Insert: {
          author?: string
          category: string
          content: string[]
          created_at?: string | null
          excerpt: string
          id?: string
          read_time?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          author?: string
          category?: string
          content?: string[]
          created_at?: string | null
          excerpt?: string
          id?: string
          read_time?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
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
      channel_messages: {
        Row: {
          channel_id: string
          content: string
          created_at: string | null
          id: string
          media_urls: string[] | null
          sender_id: string
        }
        Insert: {
          channel_id: string
          content: string
          created_at?: string | null
          id?: string
          media_urls?: string[] | null
          sender_id: string
        }
        Update: {
          channel_id?: string
          content?: string
          created_at?: string | null
          id?: string
          media_urls?: string[] | null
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
            foreignKeyName: "channel_messages_sender_id_fkey"
            columns: ["sender_id"]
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
          launches_count: number
          open_source_points: number
          profile_id: string
          rank_label: string | null
          score: number
          successful_hires_count: number
          updated_at: string | null
        }
        Insert: {
          build_streak_days?: number
          collaborations_count?: number
          endorsements_count?: number
          launches_count?: number
          open_source_points?: number
          profile_id: string
          rank_label?: string | null
          score?: number
          successful_hires_count?: number
          updated_at?: string | null
        }
        Update: {
          build_streak_days?: number
          collaborations_count?: number
          endorsements_count?: number
          launches_count?: number
          open_source_points?: number
          profile_id?: string
          rank_label?: string | null
          score?: number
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
          created_at: string | null
          description: string | null
          founder_id: string
          id: string
          launch_date: string | null
          product_url: string | null
          startup_id: string
          tagline: string
          thumbnail_url: string | null
          title: string
          video_url: string | null
          votes_count: number | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          founder_id: string
          id?: string
          launch_date?: string | null
          product_url?: string | null
          startup_id: string
          tagline: string
          thumbnail_url?: string | null
          title: string
          video_url?: string | null
          votes_count?: number | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          founder_id?: string
          id?: string
          launch_date?: string | null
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
          body: string
          created_at: string | null
          id: string
          read_at: string | null
          sender_id: string
          thread_id: string
        }
        Insert: {
          body: string
          created_at?: string | null
          id?: string
          read_at?: string | null
          sender_id: string
          thread_id: string
        }
        Update: {
          body?: string
          created_at?: string | null
          id?: string
          read_at?: string | null
          sender_id?: string
          thread_id?: string
        }
        Relationships: [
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
        }
        Insert: {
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
        }
        Update: {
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
      profiles: {
        Row: {
          avatar_url: string | null
          billing_tier: string | null
          bio: string | null
          created_at: string | null
          full_name: string | null
          id: string
          linkedin_url: string | null
          location: string | null
          onboarding_goal: string | null
          open_to_connect: boolean | null
          role: string
          twitter_handle: string | null
          updated_at: string | null
          username: string
          website: string | null
        }
        Insert: {
          avatar_url?: string | null
          billing_tier?: string | null
          bio?: string | null
          created_at?: string | null
          full_name?: string | null
          id: string
          linkedin_url?: string | null
          location?: string | null
          onboarding_goal?: string | null
          open_to_connect?: boolean | null
          role?: string
          twitter_handle?: string | null
          updated_at?: string | null
          username: string
          website?: string | null
        }
        Update: {
          avatar_url?: string | null
          billing_tier?: string | null
          bio?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string
          linkedin_url?: string | null
          location?: string | null
          onboarding_goal?: string | null
          open_to_connect?: boolean | null
          role?: string
          twitter_handle?: string | null
          updated_at?: string | null
          username?: string
          website?: string | null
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
          profile_id: string
          thread_id: string
        }
        Insert: {
          created_at?: string | null
          profile_id: string
          thread_id: string
        }
        Update: {
          created_at?: string | null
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
      warm_intros: {
        Row: {
          connector_id: string
          created_at: string | null
          id: string
          message: string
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
      get_my_channels: { Args: never; Returns: string[] }
      get_my_circles: { Args: never; Returns: string[] }
      get_my_threads: { Args: never; Returns: string[] }
      is_startup_founder: {
        Args: { target_startup_id: string }
        Returns: boolean
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
