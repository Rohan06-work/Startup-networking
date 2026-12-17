import type { Metadata } from "next";
import Link from "next/link";
import { Search, Clock, BookOpen, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { getBlogPosts } from "@/lib/actions/blog.actions";
import { createClient } from "@/lib/supabase/server";
import { ScrollReveal } from "@/components/marketing/ScrollReveal";
import { cn } from "@/lib/utils/helpers";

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
    <div className="flex min-h-screen flex-col bg-background text-foreground relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-1/2 left-1/4 h-[600px] w-[600px] rounded-full bg-blue-500/10 blur-[130px]" />
        <div className="absolute top-1/3 right-1/4 h-[500px] w-[500px] rounded-full bg-violet-500/8 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-[400px] w-[400px] rounded-full bg-fuchsia-500/8 blur-[100px]" />
      </div>
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <ScrollReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-border/50 pb-8">
              <div className="max-w-3xl text-center md:text-left">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-black uppercase tracking-widest text-primary mb-4 shadow-sm">
                  <BookOpen className="h-3.5 w-3.5" />
                  ECOSYSTEM ARTICLES & GUIDES
                </span>
                <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-foreground leading-tight">
                  Insights for <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-500 bg-clip-text text-transparent">Builders</span>
                </h1>
                <p className="mt-3 text-lg text-muted-foreground leading-relaxed font-medium">
                  Deep dives into startup growth, hiring, fundraising, and shipping velocity from operators who have been there.
                </p>
              </div>
              <div className="flex justify-center md:justify-end">
                <Button asChild className="rounded-full px-6 h-11 font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20 text-sm hover:-translate-y-0.5 transition-all duration-300">
                  <Link href={createPostHref}>
                    Create Post
                  </Link>
                </Button>
              </div>
            </div>
          </ScrollReveal>

          {/* Featured Post */}
          {showFeatured && featuredPost && (
            <ScrollReveal className="mb-16">
              <Link href={`/blog/${featuredPost.id}`} className="group block relative overflow-hidden rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl shadow-xl hover:shadow-2xl hover:shadow-blue-500/10 hover:-translate-y-1 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-violet-500/5 pointer-events-none" />
                <div className="grid lg:grid-cols-2 relative z-10">
                  <div className="aspect-[16/10] bg-muted relative overflow-hidden">
                    {featuredPost.imageUrl ? (
                      <img 
                        src={featuredPost.imageUrl} 
                        alt={featuredPost.title} 
                        className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/30 to-indigo-600/30 group-hover:scale-105 transition-transform duration-700" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <BookOpen className="h-20 w-20 text-muted-foreground/50" />
                        </div>
                      </>
                    )}
                  </div>
                  <div className="p-8 lg:p-12 flex flex-col justify-center">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-black uppercase tracking-widest text-primary">
                        Featured Article
                      </span>
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{featuredPost.category}</span>
                    </div>
                    <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-foreground mb-4 group-hover:text-blue-500 transition-colors leading-tight">
                      {featuredPost.title}
                    </h2>
                    <p className="text-base text-muted-foreground mb-6 line-clamp-3 leading-relaxed font-medium">
                      {featuredPost.excerpt}
                    </p>
                    <div className="flex items-center gap-3.5 mt-auto pt-4 border-t border-border/50">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-md">
                        {featuredPost.author.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">{featuredPost.author}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mt-0.5">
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
            </ScrollReveal>
          )}

          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar Filters */}
            <div className="lg:col-span-1 space-y-6">
              <ScrollReveal>
                <div className="rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl p-6 shadow-xl relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent pointer-events-none" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-foreground mb-4 relative">Search Articles</h3>
                  <form method="GET" action="/blog" className="relative z-10">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      name="q" 
                      defaultValue={q} 
                      className="pl-10 h-11 rounded-full bg-background/50 backdrop-blur-sm border-border text-sm focus:border-primary transition-colors" 
                      placeholder="Search by topic or author..." 
                    />
                    {category && <input type="hidden" name="category" value={category} />}
                  </form>
                </div>
              </ScrollReveal>

              <ScrollReveal>
                <div className="rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl p-6 shadow-xl relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 to-transparent pointer-events-none" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-foreground mb-4 relative">Categories</h3>
                  <div className="flex flex-wrap gap-2 relative z-10">
                    <Link 
                      href={q ? `/blog?q=${encodeURIComponent(q)}` : "/blog"} 
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all duration-300",
                        !category 
                          ? "border-primary bg-primary text-primary-foreground shadow-sm hover:-translate-y-0.5" 
                          : "border-border bg-background/50 text-muted-foreground hover:border-primary/50 hover:text-primary hover:-translate-y-0.5"
                      )}
                    >
                      All
                    </Link>
                    {categories.map((cat) => {
                      const isSelected = category?.toLowerCase() === cat.toLowerCase();
                      const href = isSelected 
                        ? (q ? `/blog?q=${encodeURIComponent(q)}` : "/blog") 
                        : `/blog?category=${encodeURIComponent(cat)}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

                      return (
                        <Link 
                          key={cat} 
                          href={href} 
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all duration-300",
                            isSelected 
                              ? "border-primary bg-primary text-primary-foreground shadow-sm hover:-translate-y-0.5" 
                              : "border-border bg-background/50 text-muted-foreground hover:border-primary/50 hover:text-primary hover:-translate-y-0.5"
                          )}
                        >
                          {cat}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </ScrollReveal>
            </div>

            {/* Post Grid */}
            <div className="lg:col-span-3">
              {filteredPosts.length === 0 ? (
                <ScrollReveal>
                  <div className="text-center py-20 border border-dashed border-border rounded-3xl bg-card/50 backdrop-blur-md">
                    <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-black text-foreground mb-2">No articles found</h3>
                    <p className="text-muted-foreground mb-6 font-medium text-sm">
                      We couldn't find any articles matching "{q}" {category && `in ${category}`}.
                    </p>
                    <Button asChild className="rounded-full px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs h-10 shadow-sm hover:-translate-y-0.5 transition-all">
                      <Link href="/blog">Reset Filters</Link>
                    </Button>
                  </div>
                </ScrollReveal>
              ) : (
                <div className="space-y-12">
                  <div className="grid sm:grid-cols-2 gap-6">
                    {gridPosts.map((post, i) => (
                      <ScrollReveal key={post.id} className="h-full">
                        <Link href={`/blog/${post.id}`} className="group block h-full">
                          <div className="h-full flex flex-col rounded-3xl border border-border/80 bg-card/75 backdrop-blur-xl p-6 shadow-xl hover:shadow-2xl hover:shadow-blue-500/10 hover:border-blue-500/50 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                            <div className="aspect-video rounded-2xl bg-muted mb-5 relative overflow-hidden z-10">
                              {post.imageUrl ? (
                                <img 
                                  src={post.imageUrl} 
                                  alt={post.title} 
                                  className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                              ) : (
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-indigo-600/10 group-hover:scale-105 transition-transform duration-500" />
                              )}
                              {i < 2 && !category && !q && (
                                <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-background/90 backdrop-blur-md border border-border/50 px-2.5 py-1 text-[10px] font-bold text-foreground shadow-sm z-10">
                                  <TrendingUp className="h-3 w-3 text-emerald-500" /> Trending
                                </div>
                              )}
                            </div>
                            <span className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-2 z-10">{post.category}</span>
                            <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-blue-500 transition-colors leading-snug z-10">
                              {post.title}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-6 line-clamp-2 leading-relaxed font-medium z-10">
                              {post.excerpt}
                            </p>
                            <div className="mt-auto pt-4 border-t border-border/50 flex items-center justify-between z-10">
                              <div className="flex items-center gap-2.5">
                                <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-[11px] font-black text-white shadow-sm">
                                  {post.author.charAt(0)}
                                </div>
                                <span className="text-xs font-bold text-foreground">{post.author}</span>
                              </div>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {post.readTime}</span>
                                {post.viewCount !== undefined && (
                                  <span className="hidden sm:inline-flex items-center gap-1">
                                    <span>•</span>
                                    <span>{post.viewCount} views</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </Link>
                      </ScrollReveal>
                    ))}
                  </div>

                  {/* Newsletter CTA */}
                  <ScrollReveal>
                    <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden text-center hover:-translate-y-0.5 transition-transform duration-300">
                      <div className="absolute right-0 top-0 h-64 w-64 translate-x-1/3 -translate-y-1/3 rounded-full bg-white/10 blur-[80px]" />
                      <div className="absolute left-0 bottom-0 h-48 w-48 -translate-x-1/4 translate-y-1/4 rounded-full bg-white/10 blur-[60px]" />
                      <div className="relative z-10 max-w-xl mx-auto">
                        <h3 className="text-3xl font-black mb-3 text-white">Get the Best of StartupSync</h3>
                        <p className="text-blue-100 mb-6 font-medium text-sm sm:text-base leading-relaxed">
                          Receive curated insights on building, fundraising, and scaling directly from our editorial team.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <Input className="rounded-full h-11 bg-white/10 border-white/20 text-white placeholder:text-blue-100/70 focus:border-white text-sm flex-1 backdrop-blur-sm" placeholder="Enter your email..." />
                          <Button className="h-11 rounded-full px-7 font-black bg-white hover:bg-slate-100 text-blue-700 shadow-md transition-all hover:scale-105">Subscribe Free</Button>
                        </div>
                      </div>
                    </div>
                  </ScrollReveal>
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
