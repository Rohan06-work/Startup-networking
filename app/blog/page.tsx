import Link from "next/link";
import { Search, Clock, ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";

const posts = [
  {
    id: "1",
    title: "How to find your first 10 core hires as a solo founder",
    excerpt: "Scaling a team is hard. Finding the right cultural fit is even harder. Here's our guide to early-stage hiring.",
    category: "Hiring",
    author: "Sarah Chen",
    date: "May 10, 2026",
    readTime: "8 min read",
  },
  {
    id: "2",
    title: "The state of decentralized AI in 2026",
    excerpt: "Where is the industry heading? We dive deep into the latest trends in sovereign AI and neural networks.",
    category: "AI Tools",
    author: "Dr. Alex Rivera",
    date: "May 8, 2026",
    readTime: "12 min read",
  },
  {
    id: "3",
    title: "Why 'Building in Public' is your best marketing strategy",
    excerpt: "Transparency builds trust. Learn how to share your journey and attract a loyal community from day zero.",
    category: "Growth",
    author: "James Wilson",
    date: "May 5, 2026",
    readTime: "6 min read",
  },
];

const categories = [
  "Startup Growth", "Fundraising", "AI Tools", "Hiring", "Remote Work", "Founder Stories"
];

export default function BlogPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-6">
          {/* Header */}
          <div className="max-w-3xl mb-12">
            <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight mb-4">
              Insights for <span className="brand-gradient">builders</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Deep dives into startup growth, hiring, and the future of technology.
            </p>
          </div>

          {/* Featured Post */}
          <section className="mb-20">
            <Link href="/blog/1" className="group block relative overflow-hidden rounded-[2.5rem] border bg-card glass-dark hover:shadow-2xl transition-all">
              <div className="grid lg:grid-cols-2">
                <div className="aspect-[16/10] bg-muted relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-brand-500/20" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <BookOpen className="h-20 w-20 text-primary/20" />
                  </div>
                </div>
                <div className="p-8 lg:p-12 flex flex-col justify-center">
                  <span className="text-sm font-bold text-primary uppercase tracking-widest mb-4">Featured Post</span>
                  <h2 className="text-3xl font-bold mb-6 group-hover:text-primary transition-colors">
                    {posts[0].title}
                  </h2>
                  <p className="text-lg text-muted-foreground mb-8 line-clamp-2">
                    {posts[0].excerpt}
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-muted" />
                    <div>
                      <p className="text-sm font-bold">{posts[0].author}</p>
                      <p className="text-xs text-muted-foreground">{posts[0].date} • {posts[0].readTime}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </section>

          <div className="grid lg:grid-cols-4 gap-12">
            {/* Sidebar Filters */}
            <div className="lg:col-span-1 space-y-8">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Search</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input className="pl-10 rounded-xl bg-muted/50 border-none" placeholder="Search articles..." />
                </div>
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Categories</h3>
                <div className="flex flex-col gap-2">
                  {categories.map((cat) => (
                    <Link key={cat} href={`/blog?category=${cat}`} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Post Grid */}
            <div className="lg:col-span-3">
              <div className="grid sm:grid-cols-2 gap-8">
                {posts.slice(1).map((post) => (
                  <Link key={post.id} href={`/blog/${post.id}`} className="group block">
                    <div className="h-full flex flex-col rounded-3xl border bg-card p-6 transition-all hover:shadow-xl hover:-translate-y-1 glass-dark">
                      <div className="aspect-video rounded-2xl bg-muted mb-6 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-brand-500/10" />
                      </div>
                      <span className="text-xs font-bold text-primary uppercase tracking-widest mb-3">{post.category}</span>
                      <h3 className="text-xl font-bold mb-4 group-hover:text-primary transition-colors leading-snug">
                        {post.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-6 line-clamp-2">
                        {post.excerpt}
                      </p>
                      <div className="mt-auto pt-6 border-t flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{post.readTime}</span>
                        </div>
                        <span className="text-xs font-bold">{post.date}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Newsletter CTA */}
              <div className="mt-16 p-8 rounded-[2rem] bg-primary/5 border border-primary/20 text-center">
                <h3 className="text-2xl font-bold mb-4">Get the best of StartupSync</h3>
                <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                  Join 12,000+ founders receiving our weekly insights on building and scaling startups.
                </p>
                <div className="flex max-w-sm mx-auto gap-2">
                  <Input className="rounded-xl h-12 bg-background border-muted" placeholder="you@startup.com" />
                  <Button className="h-12 rounded-xl px-6">Subscribe</Button>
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
