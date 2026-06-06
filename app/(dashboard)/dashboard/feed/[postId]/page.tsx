import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { postRepository } from "@/src/config/dependencies";
import { PostCard } from "@/components/social/PostCard";
import { formatRelativeTime } from "@/lib/utils/helpers";
import { createClient } from "@/lib/supabase/server";
import { CommentForm } from "@/components/social/CommentForm";

interface FeedPostDetailPageProps {
  params: Promise<{ postId: string }>;
}

export const metadata: Metadata = {
  title: "Post Details",
};

export default async function FeedPostDetailPage({ params }: FeedPostDetailPageProps) {
  const { postId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const currentUserId = user?.id;

  const post = await postRepository.getPostById(postId, currentUserId);

  if (!post) {
    notFound();
  }

  const comments = await postRepository.getComments(postId);

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <Link
        href="/dashboard/feed"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Feed
      </Link>

      <div className="mt-6">
        <PostCard post={post} />
      </div>

      <section className="mt-6 rounded-3xl border border-white/10 bg-white/[0.02] p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
          <MessageCircle className="h-5 w-5 text-brand-400" /> Comments ({comments.length})
        </h2>
        
        <CommentForm postId={postId} />
        {comments.length > 0 ? (
          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm font-semibold text-white">
                    {comment.author.full_name || `@${comment.author.username}`}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatRelativeTime(comment.created_at)}</p>
                </div>
                <p className="mt-2 text-sm text-zinc-300">{comment.content}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No comments yet. Start the discussion from the feed.</p>
        )}
      </section>
    </div>
  );
}
