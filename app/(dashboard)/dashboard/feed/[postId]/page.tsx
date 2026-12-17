import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { postRepository } from "@/src/config/dependencies";
import { PostCard } from "@/components/social/PostCard";
import { formatRelativeTime } from "@/lib/utils/helpers";
import { createClient } from "@/lib/supabase/server";
import { formatDistanceToNow } from "date-fns";
import { CommentForm } from "@/components/social/CommentForm";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface FeedPostDetailPageProps {
  params: Promise<{ postId: string }>;
}

export const metadata: Metadata = {
  title: "Post Details | StartupSync",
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
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-6 sm:py-8 animate-rise-in text-left">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground dark:text-zinc-500 uppercase tracking-wider">
          <Link href="/dashboard" className="hover:text-slate-700 dark:hover:text-zinc-300 transition-colors">Dashboard</Link>
          <span>/</span>
          <Link href="/dashboard/feed" className="hover:text-slate-700 dark:hover:text-zinc-300 transition-colors">Feed</Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white truncate max-w-[200px]">Post by @{post.author.username}</span>
        </div>

        <Link
          href="/dashboard/feed"
          className="group inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-muted-foreground hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
          Back to Feed
        </Link>
      </div>

      <div className="mt-2">
        <PostCard post={post} />
      </div>

      <section className="mt-6 rounded-2xl border border-border/80 bg-card/85 backdrop-blur-xl p-6 shadow-soft">
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-foreground">
          <MessageCircle className="h-5 w-5 text-indigo-500" /> Discussion ({comments.length})
        </h2>
        
        <CommentForm postId={postId} />
        {comments.length > 0 ? (
          <div className="space-y-3">
            {comments.map((comment) => (
              <div key={comment.id} className="rounded-xl border border-border/60 bg-background/50 p-4 transition-all hover:border-border">
                <div className="flex items-start gap-3">
                  <Link href={`/dashboard/founders/${comment.author.username}`} className="shrink-0">
                    <Avatar className="h-8 w-8 border border-border/60">
                      <AvatarImage src={comment.author.avatar_url || ""} />
                      <AvatarFallback className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold">
                        {(comment.author.full_name?.[0] || comment.author.username?.[0] || 'U').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-4">
                      <Link
                        href={`/dashboard/founders/${comment.author.username}`}
                        className="text-xs font-bold text-foreground hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors truncate"
                      >
                        {comment.author.full_name || `@${comment.author.username}`}
                      </Link>
                      <p className="text-[11px] text-muted-foreground shrink-0 font-medium">
                        {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                      </p>
                    </div>
                    <p className="text-sm text-foreground/90 leading-relaxed font-normal">{comment.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border/60 p-8 text-center bg-muted/20">
            <MessageCircle className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-xs font-semibold text-muted-foreground">No comments yet. Start the discussion!</p>
          </div>
        )}
      </section>
    </div>
  );
}
