import { Post, PostWithAuthor, CommentWithAuthor, Comment } from "../entities/Post";
import { PaginatedResult, FilterParams } from "../types";

export interface IPostRepository {
  getPosts(filters: FilterParams, currentUserId?: string): Promise<PaginatedResult<PostWithAuthor>>;
  getPostById(id: string, currentUserId?: string): Promise<PostWithAuthor | null>;
  createPost(data: Partial<Post>): Promise<Post>;
  likePost(postId: string, profileId: string): Promise<void>;
  unlikePost(postId: string, profileId: string): Promise<void>;
  getComments(postId: string): Promise<CommentWithAuthor[]>;
  createComment(data: Partial<Comment>): Promise<CommentWithAuthor>;
  getTrendingHashtags(limit?: number): Promise<Array<{ tag: string; count: number }>>;
}
