import { createClient } from "@/lib/supabase/server";
import { IPostRepository } from "../../domain/ports/IPostRepository";
import { Post, PostWithAuthor, CommentWithAuthor, Comment } from "../../domain/entities/Post";
import { PaginatedResult, FilterParams } from "../../domain/types";

const POST_SELECT = `
  *,
  author:profiles!posts_author_id_fkey(id, username, full_name, avatar_url, verification_status),
  startup:startups(id, name, logo_url)
` as const;

export class SupabasePostRepository implements IPostRepository {
  async getPosts(filters: FilterParams, currentUserId?: string): Promise<PaginatedResult<PostWithAuthor>> {
    const supabase = await createClient();
    const { page = 1, limit = 20, type } = filters;
    const from = (page - 1) * limit;

    let query = (supabase.from("posts") as any)
      .select(POST_SELECT, { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, from + limit - 1);

    if (type) query = query.eq("type", type);

    const { data, error, count } = await query;
    if (error) throw new Error(error.message);

    const posts = (data ?? []) as unknown as PostWithAuthor[];

    if (currentUserId && posts.length > 0) {
      const postIds = posts.map(p => p.id);
      
      const { data: likes } = await (supabase.from("post_likes") as any)
        .select("post_id")
        .eq("profile_id", currentUserId)
        .in("post_id", postIds);

      const { data: reposts } = await (supabase.from("reposts") as any)
        .select("post_id")
        .eq("profile_id", currentUserId)
        .in("post_id", postIds);

      const likedSet = new Set(likes?.map((l: any) => l.post_id) ?? []);
      const repostedSet = new Set(reposts?.map((r: any) => r.post_id) ?? []);

      posts.forEach(post => {
        post.has_liked = likedSet.has(post.id);
        post.has_reposted = repostedSet.has(post.id);
        post.views_count = post.views_count ?? 0;
      });
    }

    return {
      data: posts,
      count: count ?? 0,
      hasMore: from + limit < (count ?? 0),
    };
  }

  async getPostById(id: string, currentUserId?: string): Promise<PostWithAuthor | null> {
    const supabase = await createClient();
    const { data, error } = await (supabase.from("posts") as any)
      .select(POST_SELECT)
      .eq("id", id)
      .single();

    if (error || !data) return null;
    const post = data as unknown as PostWithAuthor;

    if (currentUserId) {
      const { data: likeData } = await (supabase.from("post_likes") as any)
        .select("post_id")
        .eq("post_id", id)
        .eq("profile_id", currentUserId)
        .maybeSingle();

      const { data: repostData } = await (supabase.from("reposts") as any)
        .select("post_id")
        .eq("post_id", id)
        .eq("profile_id", currentUserId)
        .maybeSingle();

      post.has_liked = !!likeData;
      post.has_reposted = !!repostData;
    }

    post.views_count = post.views_count ?? 0;
    return post;
  }

  async createPost(data: Partial<Post>): Promise<Post> {
    const supabase = await createClient();
    const { data: post, error } = await supabase
      .from("posts")
      .insert(data as any)
      .select()
      .single();

    if (error) {
      const message = error.message || "";
      const missingAiColumn =
        message.includes("ai_demo_url") ||
        message.includes("ai_repo_url") ||
        message.includes("ai_tool_name") ||
        message.includes("ai_use_case") ||
        message.includes("ai_stack_tags");
      const invalidAiType =
        error.code === "23514" ||
        message.includes("posts_type_check") ||
        message.includes("type");

      if (missingAiColumn || invalidAiType) {
        const {
          ai_demo_url: _aiDemo,
          ai_repo_url: _aiRepo,
          ai_tool_name: _aiTool,
          ai_use_case: _aiUseCase,
          ai_stack_tags: _aiTags,
          ...fallbackPayload
        } = (data as any) || {};

        if (fallbackPayload.type === "ai_build") {
          fallbackPayload.type = "text";
        }

        const { data: fallbackPost, error: fallbackError } = await supabase
          .from("posts")
          .insert(fallbackPayload)
          .select()
          .single();

        if (fallbackError) throw new Error(fallbackError.message);
        this.triggerPostNotification(fallbackPost);
        return fallbackPost as Post;
      }
      throw new Error(error.message);
    }
    this.triggerPostNotification(post);
    return post as Post;
  }

  private async triggerPostNotification(post: any) {
    if (!post || !post.author_id) return;
    if (post.visibility === "private") return;
    try {
      const supabase = await createClient();
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, username, avatar_url")
        .eq("id", post.author_id)
        .single();

      const { data: followers } = await supabase
        .from("follows")
        .select("follower_id")
        .eq("following_founder_id", post.author_id);

      if (followers && followers.length > 0) {
        const notifications = followers.map((f: any) => ({
          recipient_id: f.follower_id,
          type: "new_post",
          payload: {
            actor_name: profile?.full_name,
            actor_username: profile?.username,
            actor_avatar: profile?.avatar_url,
            post_id: post.id,
            excerpt: post.content ? post.content.substring(0, 60) : "",
          },
        }));
        const { createNotifications } = await import("@/lib/actions/notification.actions");
        await createNotifications(notifications as any);
      }
    } catch (err) {
      console.error("Failed to generate new_post notifications:", err);
    }
  }

  async likePost(postId: string, profileId: string): Promise<void> {
    const supabase = await createClient();
    await (supabase.from("post_likes") as any).insert({ post_id: postId, profile_id: profileId } as any);
  }

  async unlikePost(postId: string, profileId: string): Promise<void> {
    const supabase = await createClient();
    await (supabase.from("post_likes") as any).delete().eq("post_id", postId).eq("profile_id", profileId);
  }

  async getComments(postId: string): Promise<CommentWithAuthor[]> {
    const supabase = await createClient();
    const { data, error } = await (supabase.from("comments") as any)
      .select(`
        *,
        author:profiles!comments_author_id_fkey(id, username, full_name, avatar_url, verification_status)
      `)
      .eq("post_id", postId)
      .order("created_at", { ascending: true });

    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as CommentWithAuthor[];
  }

  async createComment(data: Partial<Comment>): Promise<CommentWithAuthor> {
    const supabase = await createClient();
    const { data: comment, error } = await supabase
      .from("comments")
      .insert(data as any)
      .select(`
        *,
        author:profiles!comments_author_id_fkey(id, username, full_name, avatar_url, verification_status)
      `)
      .single();

    if (error) throw new Error(error.message);
    return comment as unknown as CommentWithAuthor;
  }

  async getTrendingHashtags(limit = 5): Promise<Array<{ tag: string; count: number }>> {
    const supabase = await createClient();
    const { data: trendingPosts, error } = await supabase
      .from("posts")
      .select("content")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) throw new Error(error.message);

    const tagMap = new Map<string, number>();
    for (const row of trendingPosts || []) {
      const content = (row as any).content || "";
      const matches = content.match(/#([a-zA-Z0-9_]+)/g) || [];
      for (const tag of matches) {
        tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
      }
    }

    return [...tagMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([tag, count]) => ({ tag, count }));
  }
}
