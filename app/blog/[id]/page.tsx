"use client";

import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, Share2, Twitter, Linkedin, Link2, User, ChevronRight, ThumbsUp, Bookmark, Check, Sparkles } from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { getBlogPostById, incrementBlogViews } from "@/lib/actions/blog.actions";
import { posts } from "@/app/blog/posts";
import { useEffect, useState, use } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 origin-left z-[100]"
      style={{ scaleX }}
    />
  );
}

export default function BlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [likes, setLikes] = useState(24);
  const [hasLiked, setHasLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function loadPost() {
      const { data } = await getBlogPostById(resolvedParams.id);
      if (!data) notFound();
      setPost(data);
      setLoading(false);

      // Increment view count on load and update page state
      try {
        const { data: updatedCount, error } = await incrementBlogViews(resolvedParams.id);
        if (!error && updatedCount !== null && updatedCount !== undefined) {
          setPost((prev: any) => prev ? { ...prev, viewCount: updatedCount } : null);
        }
      } catch (err) {
        console.error("Failed to increment view count:", err);
      }
    }
    loadPost();
  }, [resolvedParams.id]);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleShareTwitter = () => {
    if (typeof window !== "undefined" && post) {
      const text = encodeURIComponent(`"${post.title}" via @StartupSync`);
      const url = encodeURIComponent(window.location.href);
      window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank");
    }
  };

  const handleShareLinkedIn = () => {
    if (typeof window !== "undefined") {
      const url = encodeURIComponent(window.location.href);
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, "_blank");
    }
  };

  const handleToggleLike = () => {
    if (hasLiked) {
      setLikes(prev => prev - 1);
      setHasLiked(false);
    } else {
      setLikes(prev => prev + 1);
      setHasLiked(true);
    }
  };

  if (loading || !post) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="h-8 w-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" /></div>;

  const relatedPosts = posts.filter(p => p.id !== post.id).slice(0, 3);

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <ReadingProgress />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[5%] left-[10%] h-[400px] w-[400px] rounded-full bg-blue-500/10 blur-[130px]" />
        <div className="absolute top-[20%] right-[10%] h-[400px] w-[400px] rounded-full bg-violet-500/8 blur-[120px]" />
      </div>

      <Navbar />
      <main className="flex-1 pt-32 pb-24 relative z-10">
        <article className="mx-auto max-w-3xl px-6 text-left">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-blue-500 mb-10"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Blog
          </Link>

          <div className="flex items-center justify-between gap-4 mb-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
              {post.category}
            </span>
            <button
              onClick={() => setSaved(!saved)}
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${
                saved
                  ? "border-blue-500/40 bg-blue-500/10 text-blue-500"
                  : "border-border/60 text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} />
              {saved ? "Bookmarked" : "Bookmark"}
            </button>
          </div>
          
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-foreground leading-[1.1] mb-8">
            {post.title}
          </h1>
          
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-muted-foreground pb-8 border-b border-border/50 mb-10">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black shadow-sm">
                {post.author.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-foreground text-sm leading-tight">{post.author}</p>
                <p className="text-[11px] text-muted-foreground font-semibold">StartupSync Contributor</p>
              </div>
            </div>
            <span className="hidden sm:inline">•</span>
            <span className="font-medium">{post.date}</span>
            <span className="hidden sm:inline">•</span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Clock className="h-4 w-4" /> {post.readTime}
            </span>
            {post.viewCount !== undefined && (
              <>
                <span className="hidden sm:inline">•</span>
                <span className="font-medium">{post.viewCount} views</span>
              </>
            )}
            <div className="flex items-center gap-2 ml-auto">
              <button 
                onClick={handleShareTwitter}
                title="Share on X (Twitter)" 
                className="h-8 w-8 rounded-full bg-muted/70 flex items-center justify-center hover:bg-blue-500/15 hover:text-blue-500 transition-colors"
              >
                <Twitter className="h-3.5 w-3.5" />
              </button>
              <button 
                onClick={handleShareLinkedIn}
                title="Share on LinkedIn" 
                className="h-8 w-8 rounded-full bg-muted/70 flex items-center justify-center hover:bg-blue-500/15 hover:text-blue-500 transition-colors"
              >
                <Linkedin className="h-3.5 w-3.5" />
              </button>
              <button 
                onClick={handleCopyLink}
                title="Copy Link" 
                className={`h-8 w-8 rounded-full flex items-center justify-center transition-colors ${
                  copied 
                    ? "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30" 
                    : "bg-muted/70 hover:bg-blue-500/15 hover:text-blue-500"
                }`}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* Quick Summary / Takeaways Box */}
          {post.excerpt && (
            <div className="mb-10 rounded-2xl border border-blue-500/20 bg-blue-500/5 dark:bg-blue-950/20 p-5 sm:p-6 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2 text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                <Sparkles className="h-4 w-4" />
                Key Takeaway
              </div>
              <p className="text-sm sm:text-base font-medium text-foreground/90 leading-relaxed italic">
                "{post.excerpt}"
              </p>
            </div>
          )}

          {post.imageUrl && (
            <div className="mb-12 aspect-video w-full overflow-hidden rounded-[2rem] border border-border/50 bg-muted relative shadow-lg">
              <img 
                src={post.imageUrl} 
                alt={post.title} 
                className="h-full w-full object-cover" 
              />
            </div>
          )}

          <div className="space-y-8 text-lg md:text-xl leading-relaxed text-foreground/85 font-medium">
            {post.content.map((paragraph: string, idx: number) => (
              <p key={idx} className="tracking-wide leading-relaxed">{paragraph}</p>
            ))}
          </div>

          {/* Engagement Reaction Bar */}
          <div className="mt-12 flex items-center justify-between p-4 rounded-2xl border border-border/70 bg-card/60 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleLike}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs transition-all ${
                  hasLiked 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20 scale-105" 
                    : "border border-border bg-background/60 hover:bg-muted text-foreground"
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                <span>{hasLiked ? "Applauded" : "Applaud"}</span>
                <span className="ml-1 opacity-80">({likes})</span>
              </button>
              {copied && (
                <span className="text-xs text-emerald-500 font-bold ml-2 animate-fade-in flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" /> Link copied!
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground mr-1 hidden sm:inline">Share:</span>
              <button 
                onClick={handleShareTwitter}
                className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-blue-500 transition-colors"
              >
                <Twitter className="h-4 w-4" />
              </button>
              <button 
                onClick={handleShareLinkedIn}
                className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-blue-500 transition-colors"
              >
                <Linkedin className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-border/50">
            <div className="saas-card p-6 flex items-start sm:items-center gap-6 border-border/40">
              <div className="h-16 w-16 shrink-0 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-xl text-white font-black shadow-md">
                {post.author.charAt(0)}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg mb-1 text-foreground">Written by {post.author}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Building and scaling products for the next generation of founders. Passionate about startups, culture, and high-leverage tools.
                </p>
              </div>
            </div>
          </div>
        </article>

        {/* Related Posts */}
        <div className="mx-auto max-w-5xl px-6 mt-24">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-2xl font-black">Related Reading</h2>
            <Link href="/blog" className="text-sm font-semibold text-blue-500 hover:text-blue-600 flex items-center gap-1">
              View all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {relatedPosts.map((relatedPost) => (
              <Link key={relatedPost.id} href={`/blog/${relatedPost.id}`} className="group block h-full">
                <div className="h-full flex flex-col saas-card saas-card-hover p-5 border-border/40">
                  {relatedPost.imageUrl && (
                    <div className="aspect-video rounded-xl bg-muted mb-4 overflow-hidden relative">
                      <img 
                        src={relatedPost.imageUrl} 
                        alt={relatedPost.title} 
                        className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-3">{relatedPost.category}</span>
                  <h3 className="font-display text-lg font-bold mb-3 group-hover:text-blue-500 transition-colors leading-tight line-clamp-2">
                    {relatedPost.title}
                  </h3>
                  <div className="mt-auto pt-4 flex items-center justify-between text-xs text-muted-foreground font-medium border-t border-border/50">
                    <span>{relatedPost.date}</span>
                    <span>{relatedPost.readTime}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
