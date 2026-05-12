import { createClient } from "@/lib/supabase/server";
import { IPostRepository } from "../../domain/ports/IPostRepository";
import { Post, PostWithAuthor, CommentWithAuthor, Comment } from "../../domain/entities/Post";
import { PaginatedResult, FilterParams } from "../../domain/types";

const POST_SELECT = `
  *,
  author:profiles!posts_author_id_fkey(id, username, full_name, avatar_url),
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

    return {
      data: (data ?? []) as unknown as PostWithAuthor[],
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
    return data as unknown as PostWithAuthor;
  }

  async createPost(data: Partial<Post>): Promise<Post> {
    const supabase = await createClient();
    const { data: post, error } = await supabase
      .from("posts")
      .insert(data as any)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return post as Post;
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
        author:profiles!comments_author_id_fkey(id, username, full_name, avatar_url)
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
        author:profiles!comments_author_id_fkey(id, username, full_name, avatar_url)
      `)
      .single();

    if (error) throw new Error(error.message);
    return comment as unknown as CommentWithAuthor;
  }
}
