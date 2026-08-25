import type { Metadata } from "next";
import Link from "next/link";
import { Search, Clock, BookOpen, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { getBlogPosts } from "@/lib/actions/blog.actions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "StartupSync Blog",
  description:
    "Insights on startup growth, hiring, fundraising, and builder workflows from the StartupSync ecosystem.",
  alternates: { canonical: "/blog" },
};

const categories = [
  "Startup Growth", "Fundraising", "AI Tools", "Hiring", "Remote Work", "Founder Stories", "Security", "UI Design"
];

interface PageProps {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function BlogPage(props: PageProps) {
  const searchParams = await props.searchParams;
  const category = searchParams.category;
  const q = searchParams.q || "";

  const { data: allPosts } = await getBlogPosts();
  
  // Auth check for Create Post button routing
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const createPostHref = user 
    ? "/dashboard/blogs?create=true"
    : `/login?next=${encodeURIComponent("/dashboard/blogs?create=true")}`;

  // Filter by category
  let filteredPosts = allPosts || [];
  if (category) {
    filteredPosts = filteredPosts.filter(
      (post) => post.category.toLowerCase() === category.toLowerCase()
    );
  }

  // Filter by search query
  if (q) {
    const query = q.toLowerCase();
    filteredPosts = filteredPosts.filter(
      (post) =>
        post.title.toLowerCase().includes(query) ||
        post.excerpt.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query) ||
        post.author.toLowerCase().includes(query)
    );
  }

  // Determine if we show a featured post
  const showFeatured = filteredPosts.length > 0 && !category && !q;
  const featuredPost = showFeatured ? filteredPosts[0] : null;
  const gridPosts = showFeatured ? filteredPosts.slice(1) : filteredPosts;

  return (
    <div className="page-shell relative flex min-h-screen flex-col bg-background overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[10%] right-[10%] h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[130px] animate-pulse-glow" />
        <div className="absolute inset-0 bg-[linear-gradient(hsl(var(--border)/0.18)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.18)_1px,transparent_1px)] bg-[size:36px_36px]" />
      </div>

      <Navbar />
      <main className="flex-1 pt-32 pb-20 relative z-10">
        <div className="mx-auto max-w-7xl px-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-border/10 pb-8">
            <div className="max-w-3xl text-center md:text-left">
              <h1 className="font-display text-5xl md:text-6xl font-black tracking-tight mb-6">
                Insights for <span className="text-gradient">builders</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Deep dives into startup growth, hiring, and the future of technology from founders who have been there.
              </p>
            </div>
            <div className="flex justify-center md:justify-end">
              <Button asChild className="rounded-xl px-6 py-6 font-bold btn-shine-effect shadow-lg shadow-blue-500/20 text-sm">
                <Link href={createPostHref}>
                  Create Post
                </Link>
              </Button>
            </div>
          </div>

          {/* Featured Post */}
          {showFeatured && featuredPost && (
            <section className="mb-24">
              <Link href={`/blog/${featuredPost.id}`} className="group block relative overflow-hidden rounded-[2.5rem] saas-card saas-card-hover border-border/50">
                <div className="grid lg:grid-cols-2">
                  <div className="aspect-[16/10] bg-muted relative overflow-hidden">
                    {featuredPost.imageUrl ? (
                      <img 
                        src={featuredPost.imageUrl} 
                        alt={featuredPost.title} 
                        className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/30 to-violet-600/30 group-hover:scale-105 transition-transform duration-700" />
                        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <BookOpen className="h-20 w-20 text-white/20" />
                        </div>
                      </>
                    )}
                  </div>
                  <div className="p-8 lg:p-12 flex flex-col justify-center bg-card/50 backdrop-blur-md">
                    <div className="flex items-center gap-3 mb-6">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                        Featured
                      </span>
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{featuredPost.category}</span>
                    </div>
                    <h2 className="font-display text-3xl md:text-4xl font-bold mb-6 group-hover:text-blue-500 transition-colors leading-tight">
                      {featuredPost.title}
                    </h2>
                    <p className="text-lg text-muted-foreground mb-8 line-clamp-2 leading-relaxed">
                      {featuredPost.excerpt}
                    </p>
                    <div className="flex items-center gap-4 mt-auto">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md">
                        {featuredPost.author.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">{featuredPost.author}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                          <span>{featuredPost.date}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {featuredPost.readTime}</span>
                          {featuredPost.viewCount !== undefined && (
                            <>
                              <span>•</span>
                              <span>{featuredPost.viewCount} views</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </section>
          )}

          <div className="grid lg:grid-cols-4 gap-12">
            {/* Sidebar Filters */}
            <div className="lg:col-span-1 space-y-10">
              <div className="saas-card p-6 border-border/40">
                <h3 className="font-display text-sm font-black uppercase tracking-widest mb-4">Search</h3>
                <form method="GET" action="/blog" className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    name="q" 
                    defaultValue={q} 
                    className="pl-10 h-12 rounded-xl bg-muted/50 border-border/50 focus:border-blue-500 transition-colors" 
                    placeholder="Search articles..." 
                  />
                  {category && <input type="hidden" name="category" value={category} />}
                </form>
              </div>
              <div className="saas-card p-6 border-border/40">
                <h3 className="font-display text-sm font-black uppercase tracking-widest mb-4">Categories</h3>
                <div className="flex flex-wrap gap-2">
                  <Link 
                    href={q ? `/blog?q=${encodeURIComponent(q)}` : "/blog"} 
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all duration-300 hover:scale-[1.03] select-none ${
                      !category 
                        ? "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400 shadow-[0_4px_12px_rgba(59,130,246,0.12)]" 
                        : "border-border/60 bg-white/50 dark:bg-zinc-900/30 text-muted-foreground hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/30 hover:shadow-sm"
                    }`}
                  >
                    All
                  </Link>
                  {categories.map((cat) => {
                    const isSelected = category?.toLowerCase() === cat.toLowerCase();
                    const href = isSelected 
                      ? (q ? `/blog?q=${encodeURIComponent(q)}` : "/blog") 
                      : `/blog?category=${encodeURIComponent(cat)}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

                    // Simple deterministic color map for categories
                    const getColor = (name: string) => {
                      const lowercase = name.toLowerCase();
                      if (lowercase.includes("growth")) return "bg-emerald-500";
                      if (lowercase.includes("fund")) return "bg-amber-500";
                      if (lowercase.includes("ai")) return "bg-violet-500";
                      if (lowercase.includes("hiring")) return "bg-blue-500";
                      if (lowercase.includes("remote")) return "bg-cyan-500";
                      return "bg-rose-500";
                    };

                    const dotColor = getColor(cat);

                    return (
                      <Link 
                        key={cat} 
                        href={href} 
                        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all duration-300 hover:scale-[1.03] select-none ${
                          isSelected 
                            ? "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400 shadow-[0_4px_12px_rgba(59,130,246,0.12)]" 
                            : "border-border/60 bg-white/50 dark:bg-zinc-900/30 text-muted-foreground hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/30 hover:shadow-sm"
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                        {cat}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Post Grid */}
            <div className="lg:col-span-3">
              {filteredPosts.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-border rounded-[2.5rem] bg-card/20 backdrop-blur-md">
                  <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-display text-2xl font-bold mb-2">No articles found</h3>
                  <p className="text-muted-foreground mb-6">
                    We couldn't find any articles matching "{q}" {category && `in ${category}`}.
                  </p>
                  <Button asChild className="rounded-xl px-6">
                    <Link href="/blog">Reset Filters</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-16">
                  <div className="grid sm:grid-cols-2 gap-8">
                    {gridPosts.map((post, i) => (
                      <Link key={post.id} href={`/blog/${post.id}`} className="group block h-full">
                        <div className="h-full flex flex-col saas-card saas-card-hover p-6 border-border/40">
                          <div className="aspect-video rounded-2xl bg-muted mb-6 relative overflow-hidden">
                            {post.imageUrl ? (
                              <img 
                                src={post.imageUrl} 
                                alt={post.title} 
                                className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            ) : (
                              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-violet-600/10 group-hover:scale-105 transition-transform duration-500" />
                            )}
                            {i < 2 && !category && !q && (
                              <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-background/90 backdrop-blur-md px-2 py-1 text-[10px] font-bold text-foreground shadow-sm z-10">
                                <TrendingUp className="h-3 w-3 text-emerald-500" /> Trending
                              </div>
                            )}
                          </div>
                          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-3">{post.category}</span>
                          <h3 className="font-display text-xl font-bold mb-3 group-hover:text-blue-500 transition-colors leading-snug">
                            {post.title}
                          </h3>
                          <p className="text-sm text-muted-foreground mb-6 line-clamp-2 leading-relaxed">
                            {post.excerpt}
                          </p>
                          <div className="mt-auto pt-6 border-t border-border/50 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="h-6 w-6 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                                {post.author.charAt(0)}
                              </div>
                              <span className="text-xs font-medium text-muted-foreground">{post.author}</span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
                              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {post.readTime}</span>
                              {post.viewCount !== undefined && (
                                <span className="flex items-center gap-1">
                                  <span>•</span>
                                  <span>{post.viewCount} views</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {/* Newsletter CTA */}
                  <div className="mt-16 p-10 rounded-[2.5rem] bg-gradient-to-br from-blue-900/10 to-violet-900/10 border border-blue-500/20 text-center backdrop-blur-md relative overflow-hidden">
                    <div className="absolute right-0 top-0 h-64 w-64 translate-x-1/3 -translate-y-1/3 rounded-full bg-blue-500/10 blur-[80px]" />
                    <div className="relative z-10">
                      <h3 className="font-display text-3xl font-black mb-4">Get the best of StartupSync</h3>
                      <p className="text-muted-foreground mb-8 max-w-md mx-auto leading-relaxed">
                        Join 12,000+ founders receiving our weekly insights on building and scaling startups.
                      </p>
                      <div className="flex flex-col sm:flex-row max-w-md mx-auto gap-3">
                        <Input className="rounded-xl h-12 bg-background border-border/50 focus:border-blue-500 text-sm flex-1" placeholder="you@startup.com" />
                        <Button className="h-12 rounded-xl px-8 font-bold btn-shine-effect shadow-lg shadow-blue-500/20">Subscribe</Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
