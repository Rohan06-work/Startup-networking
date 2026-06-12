import type { Metadata } from "next";
import Link from "next/link";
import { Search, Clock, BookOpen, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { getBlogPosts } from "@/lib/actions/blog.actions";

export const metadata: Metadata = {
  title: "StartupSync Blog",
  description:
    "Insights on startup growth, hiring, fundraising, and builder workflows from the StartupSync ecosystem.",
  alternates: { canonical: "/blog" },
};

const categories = [
  "Startup Growth", "Fundraising", "AI Tools", "Hiring", "Remote Work", "Founder Stories"
];

export default async function BlogPage() {
  const { data: posts } = await getBlogPosts();

  return (
    <div className="relative flex min-h-screen flex-col bg-background overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[10%] right-[10%] h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[130px] animate-pulse-glow" />
        <div className="absolute inset-0 bg-[linear-gradient(hsl(var(--border)/0.18)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.18)_1px,transparent_1px)] bg-[size:36px_36px]" />
      </div>

      <Navbar />
      <main className="flex-1 pt-32 pb-20 relative z-10">
        <div className="mx-auto max-w-7xl px-6">
          {/* Header */}
          <div className="max-w-3xl mb-12 text-center md:text-left">
            <h1 className="font-display text-5xl md:text-6xl font-black tracking-tight mb-6">
              Insights for <span className="text-gradient">builders</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Deep dives into startup growth, hiring, and the future of technology from founders who have been there.
            </p>
          </div>

          {/* Featured Post */}
          <section className="mb-24">
            <Link href={`/blog/${posts[0]?.id}`} className="group block relative overflow-hidden rounded-[2.5rem] saas-card saas-card-hover border-border/50">
              <div className="grid lg:grid-cols-2">
                <div className="aspect-[16/10] bg-muted relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600/30 to-violet-600/30 group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <BookOpen className="h-20 w-20 text-white/20" />
                  </div>
                </div>
                <div className="p-8 lg:p-12 flex flex-col justify-center bg-card/50 backdrop-blur-md">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                      Featured
                    </span>
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{posts[0]?.category}</span>
                  </div>
                  <h2 className="font-display text-3xl md:text-4xl font-bold mb-6 group-hover:text-blue-500 transition-colors leading-tight">
                    {posts[0]?.title}
                  </h2>
                  <p className="text-lg text-muted-foreground mb-8 line-clamp-2 leading-relaxed">
                    {posts[0]?.excerpt}
                  </p>
                  <div className="flex items-center gap-4 mt-auto">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md">
                      {posts[0]?.author.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">{posts[0]?.author}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                        <span>{posts[0]?.date}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {posts[0]?.readTime}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </section>

          <div className="grid lg:grid-cols-4 gap-12">
            {/* Sidebar Filters */}
            <div className="lg:col-span-1 space-y-10">
              <div className="saas-card p-6 border-border/40">
                <h3 className="font-display text-sm font-black uppercase tracking-widest mb-4">Search</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input className="pl-10 h-12 rounded-xl bg-muted/50 border-border/50 focus:border-blue-500 transition-colors" placeholder="Search articles..." />
                </div>
              </div>
              <div className="saas-card p-6 border-border/40">
                <h3 className="font-display text-sm font-black uppercase tracking-widest mb-4">Categories</h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <Link key={cat} href={`/blog?category=${cat}`} className="inline-flex rounded-lg border border-border/50 bg-muted/30 px-3 py-2 text-xs font-semibold text-muted-foreground hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/30 transition-all">
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Post Grid */}
            <div className="lg:col-span-3">
              <div className="grid sm:grid-cols-2 gap-8">
                {posts.slice(1).map((post, i) => (
                  <Link key={post.id} href={`/blog/${post.id}`} className="group block h-full">
                    <div className="h-full flex flex-col saas-card saas-card-hover p-6 border-border/40">
                      <div className="aspect-video rounded-2xl bg-muted mb-6 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-violet-600/10 group-hover:scale-105 transition-transform duration-500" />
                        {i < 2 && (
                          <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-background/90 backdrop-blur-md px-2 py-1 text-[10px] font-bold text-foreground shadow-sm">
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
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                          <Clock className="h-3.5 w-3.5" /> {post.readTime}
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
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
