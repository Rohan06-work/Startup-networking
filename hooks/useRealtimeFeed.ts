"use client";

import { useEffect, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import type { PostWithAuthor, PostType } from "@/src/domain/entities/Post";
import type { Database } from "@/types/database.types";

type PostRow = Database["public"]["Tables"]["posts"]["Row"];
type PostLikeRow = Database["public"]["Tables"]["post_likes"]["Row"];
type CommentRow = Database["public"]["Tables"]["comments"]["Row"];

const POST_SELECT = `
  *,
  author:profiles!posts_author_id_fkey(id, username, full_name, avatar_url),
  startup:startups(id, name, logo_url)
` as const;

interface RealtimeFeedHandlers {
  onPostInsert: (post: PostWithAuthor) => void;
  onPostUpdate: (postId: string, patch: Partial<PostWithAuthor>) => void;
  onPostDelete: (postId: string) => void;
  onLikeDelta: (postId: string, delta: number) => void;
  onCommentDelta: (postId: string, delta: number) => void;
}

export function useRealtimeFeed(currentUserId: string | undefined, handlers: RealtimeFeedHandlers) {
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    const fetchPostById = async (postId: string) => {
      const { data } = await (supabase.from("posts") as any)
        .select(POST_SELECT)
        .eq("id", postId)
        .single();

      if (!data) return null;
      return data as PostWithAuthor;
    };

    let active = true;
    let channel: any = null;

    const setup = async () => {
      await supabase.auth.getSession();

      if (!active) return;

      // Clean up any existing channel with the same name to prevent duplicate subscription error
      const existingChannels = supabase.getChannels();
      const duplicateChannel = existingChannels.find(
        (c) => c.topic === "feed:realtime" || c.topic.includes("feed:realtime")
      );
      if (duplicateChannel) {
        await supabase.removeChannel(duplicateChannel);
      }

      if (!active) return;

      channel = supabase
        .channel("feed:realtime")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "posts" },
          async (payload) => {
            const row = payload.new as PostRow;
            if (!row.is_public) return;
            const fullPost = await fetchPostById(row.id);
            if (fullPost) handlers.onPostInsert(fullPost);
          }
        )
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "posts" },
          (payload) => {
            const row = payload.new as PostRow;
            if (!row.is_public) {
              handlers.onPostDelete(row.id);
              return;
            }
            handlers.onPostUpdate(row.id, {
              content: row.content,
              media_urls: row.media_urls ?? undefined,
              type: (row.type as PostType) ?? undefined,
              likes_count: row.likes_count ?? undefined,
              comments_count: row.comments_count ?? undefined,
              updated_at: row.updated_at ?? undefined,
            });
          }
        )
        .on(
          "postgres_changes",
          { event: "DELETE", schema: "public", table: "posts" },
          (payload) => {
            const row = payload.old as Pick<PostRow, "id">;
            handlers.onPostDelete(row.id);
          }
        )
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "post_likes" },
          (payload) => {
            const row = payload.new as PostLikeRow;
            if (row.profile_id === currentUserId) return;
            handlers.onLikeDelta(row.post_id, 1);
          }
        )
        .on(
          "postgres_changes",
          { event: "DELETE", schema: "public", table: "post_likes" },
          (payload) => {
            const row = payload.old as PostLikeRow;
            if (row.profile_id === currentUserId) return;
            handlers.onLikeDelta(row.post_id, -1);
          }
        )
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "comments" },
          (payload) => {
            const row = payload.new as CommentRow;
            handlers.onCommentDelta(row.post_id, 1);
          }
        )
        .on(
          "postgres_changes",
          { event: "DELETE", schema: "public", table: "comments" },
          (payload) => {
            const row = payload.old as CommentRow;
            handlers.onCommentDelta(row.post_id, -1);
          }
        )
        .subscribe();
    };

    setup();

    return () => {
      active = false;
      if (channel) {
        supabase.removeChannel(channel);
      } else {
        const existing = supabase.getChannels().find(
          (c) => c.topic === "feed:realtime" || c.topic.includes("feed:realtime")
        );
        if (existing) {
          supabase.removeChannel(existing);
        }
      }
    };
  }, [currentUserId, handlers, supabase]);
}

