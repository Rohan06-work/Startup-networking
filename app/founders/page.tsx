import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Search, MapPin, MessageSquare, Award, Users,
  BriefcaseBusiness, Sparkles, ArrowRight, Star,
  TrendingUp, Zap, Filter
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { getFounders } from "@/lib/queries/founder.queries";
import type { FounderWithDetails } from "@/src/domain/entities/Profile";

export const metadata: Metadata = {
  title: "Founders Directory | StartupSync",
  description: "Connect with founders, builders, and startup operators. Discover profiles by role, skills, and location.",
  alternates: { canonical: "/founders" },
};

export default async function FoundersDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const location = typeof params.location === "string" ? params.location : "";
  const openOnly = typeof params.open === "string" ? params.open === "1" : false;
  const hasStartup = typeof params.startup === "string" ? params.startup === "1" : false;
  const tag = typeof params.tag === "string" ? params.tag : "";
  const sort = typeof params.sort === "string" ? params.sort : "relevant";

  const { data: founders } = await getFounders({ search: query, limit: 24 });

  const filtered = founders.filter((founder) => {
    if (location && !(founder.location || "").toLowerCase().includes(location.toLowerCase())) return false;
    if (openOnly && !founder.open_to_connect) return false;
    if (hasStartup && !(founder.startups?.length > 0)) return false;
    if (tag) {
      const hasMatchingTag = (founder.tags || []).some((t) => t.name.toLowerCase().includes(tag.toLowerCase()));
      if (!hasMatchingTag) return false;
    }
    return true;
  });

  const profiles = [...filtered].sort((a, b) => {
    if (sort === "open") return Number(b.open_to_connect) - Number(a.open_to_connect);
    if (sort === "startups") return (b.startups?.length || 0) - (a.startups?.length || 0);
    if (sort === "new") return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    const aScore = (a.tags?.length || 0) + (a.open_to_connect ? 1 : 0) + (a.startups?.length || 0);
    const bScore = (b.tags?.length || 0) + (b.open_to_connect ? 1 : 0) + (b.startups?.length || 0);
    return bScore - aScore;
  });

  const openCount = profiles.filter((p) => p.open_to_connect).length;
  const withStartupCount = profiles.filter((p) => (p.startups?.length || 0) > 0).length;

  return (
    <div className="relative flex min-h-screen flex-col bg-background overflow-hidden">
      {/* Ambient */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 inset-x-0 h-[600px] bg-gradient-to-b from-violet-50/70 via-purple-50/20 to-transparent dark:from-violet-950/20 dark:via-purple-950/5 dark:to-transparent" />
        <div className="absolute -top-40 -left-40 h-[700px] w-[700px] rounded-full bg-violet-400/10 blur-[150px] dark:bg-violet-500/8" />
        <div className="absolute top-60 -right-40 h-[500px] w-[500px] rounded-full bg-blue-400/10 blur-[130px]" />
      </div>

      <Navbar />

      <main className="flex-1 pt-28 pb-24 relative z-10">
        <div className="mx-auto max-w-7xl px-6">

          {/* ── Hero ─────────────────────────────────────────────────────── */}
          <div className="mb-14">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-violet-50 dark:bg-violet-950/40 dark:border-violet-800/30 px-4 py-1.5 text-sm font-bold text-violet-700 dark:text-violet-300 mb-6 shadow-sm">
              <Users className="h-4 w-4" />
              {profiles.length} founders & builders discovered
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.05] mb-5">
              <span className="text-slate-900 dark:text-white">Connect with </span>
              <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
                visionaries
              </span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl">
              Find co-founders, early hires, advisors, or investors. Build your inner circle with the world's top startup builders.
            </p>
          </div>

          {/* ── Quick Stats ──────────────────────────────────────────────── */}
          <div className="flex flex-wrap gap-4 mb-10">
            {[
              { label: `${openCount} open to connect`, color: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200/60 dark:border-green-800/30" },
              { label: `${withStartupCount} have startups`, color: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200/60 dark:border-blue-800/30" },
              { label: `${profiles.length} total builders`, color: "bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 border-violet-200/60 dark:border-violet-800/30" },
            ].map(({ label, color }) => (
              <span key={label} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold ${color}`}>
                <span className="h-2 w-2 rounded-full bg-current opacity-60" />
                {label}
              </span>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            {/* ── Sidebar ─────────────────────────────────────────────── */}
            <aside className="h-fit rounded-[2rem] border border-border/80 dark:border-white/10 bg-card/70 dark:bg-white/[0.03] backdrop-blur-xl p-6 shadow-xl lg:sticky lg:top-28">
              <div className="flex items-center gap-2 mb-5">
                <Filter className="h-4 w-4 text-violet-500" />
                <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">Filters</h2>
              </div>
              <form action="/founders" className="space-y-4">
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-violet-500 transition-colors" />
                  <Input
                    name="q"
                    defaultValue={query}
                    className="pl-10 h-11 rounded-xl border-border/80 dark:border-white/10 bg-white/60 dark:bg-white/5 text-sm text-slate-900 dark:text-white placeholder:text-muted-foreground focus-visible:ring-violet-500/50"
                    placeholder="Search founders..."
                  />
                </div>
                <Input
                  name="location"
                  defaultValue={location}
                  placeholder="📍 Location"
                  className="h-11 rounded-xl border-border/80 dark:border-white/10 bg-white/60 dark:bg-white/5 text-sm text-slate-900 dark:text-white placeholder:text-muted-foreground focus-visible:ring-violet-500/50"
                />
                <Input
                  name="tag"
                  defaultValue={tag}
                  placeholder="🏷 Skill tag"
                  className="h-11 rounded-xl border-border/80 dark:border-white/10 bg-white/60 dark:bg-white/5 text-sm text-slate-900 dark:text-white placeholder:text-muted-foreground focus-visible:ring-violet-500/50"
                />
                <div className="space-y-3 pt-1">
                  {[
                    { name: "open", value: "1", checked: openOnly, label: "Open to connect" },
                    { name: "startup", value: "1", checked: hasStartup, label: "Has startup" },
                  ].map(({ name, value, checked, label }) => (
                    <label key={name} className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 font-medium cursor-pointer group/cb">
                      <input
                        type="checkbox"
                        name={name}
                        value={value}
                        defaultChecked={checked}
                        className="h-4 w-4 rounded border-border accent-violet-600"
                      />
                      {label}
                    </label>
                  ))}
                </div>
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">Sort by</p>
                  <select
                    name="sort"
                    defaultValue={sort}
                    className="h-11 w-full rounded-xl border border-border/80 dark:border-white/10 bg-white/60 dark:bg-background/60 px-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  >
                    <option value="relevant">Most relevant</option>
                    <option value="open">Open to connect first</option>
                    <option value="startups">Most startups</option>
                    <option value="new">Newest profiles</option>
                  </select>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-violet-500/25 transition-all"
                  >
                    Apply Filters
                  </button>
                  <Link
                    href="/founders"
                    className="rounded-xl border border-border/80 dark:border-white/10 px-4 py-2.5 text-sm font-bold text-muted-foreground hover:bg-muted/60 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Reset
                  </Link>
                </div>
              </form>
            </aside>

            {/* ── Founder Cards ────────────────────────────────────────── */}
            <section>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border/60 dark:border-white/8">
                <p className="text-sm text-muted-foreground">
                  Showing <span className="font-black text-slate-900 dark:text-white">{profiles.length}</span> founders
                </p>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 text-xs text-green-700 dark:text-green-400 font-bold">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    {openCount} open
                  </span>
                </div>
              </div>

              <div className="grid gap-4">
                {profiles.map((founder: FounderWithDetails, idx: number) => (
                  <Link key={founder.id} href={`/founders/${founder.id}`} className="block group">
                    <div className="relative rounded-[1.5rem] border border-border/70 dark:border-white/8 bg-card/60 dark:bg-white/[0.02] overflow-hidden transition-all duration-400 hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-[0_16px_48px_-16px_rgba(139,92,246,0.2)] p-5 sm:p-6 flex flex-col md:flex-row gap-5">
                      {/* Hover gradient */}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-50/50 via-transparent to-purple-50/30 dark:from-violet-950/15 dark:via-transparent dark:to-purple-950/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                      {/* Avatar */}
                      <div className="relative z-10 shrink-0">
                        <div className="relative h-20 w-20 rounded-2xl overflow-hidden border-2 border-border dark:border-violet-500/30 group-hover:border-violet-500/50 transition-colors">
                          {founder.avatar_url ? (
                            <Image src={founder.avatar_url} alt={founder.full_name || ""} fill className="object-cover" />
                          ) : (
                            <div className="absolute inset-0 bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-2xl font-black text-white uppercase">
                              {founder.username?.[0]}
                            </div>
                          )}
                        </div>
                        {founder.open_to_connect && (
                          <span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-green-500 border-2 border-background flex items-center justify-center">
                            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                          </span>
                        )}
                      </div>

                      {/* Content */}
                      <div className="relative z-10 flex-1 text-left">
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                          <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors flex items-center gap-2">
                              {founder.full_name || founder.username}
                              {idx < 3 && <Award className="h-4 w-4 text-amber-500" />}
                            </h3>
                            <p className="text-sm font-semibold text-violet-600 dark:text-violet-300 capitalize">{founder.role}</p>
                          </div>
                          {founder.open_to_connect && (
                            <span className="rounded-full bg-green-100 dark:bg-green-900/30 border border-green-200/60 dark:border-green-800/30 px-3 py-1 text-xs font-black text-green-700 dark:text-green-400">
                              Open to Connect
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-sm text-muted-foreground line-clamp-2 leading-relaxed mb-3">
                          {founder.bio || "Building the next big thing on StartupSync."}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-4">
                          {(founder.tags?.slice(0, 4) || []).map((skill) => (
                            <span key={skill.id} className="px-3 py-1 rounded-lg bg-violet-50 dark:bg-violet-950/30 border border-violet-200/50 dark:border-violet-800/30 text-xs font-semibold text-violet-700 dark:text-violet-300">
                              {skill.name}
                            </span>
                          ))}
                          {(!founder.tags || founder.tags.length === 0) && (
                            <span className="px-3 py-1 rounded-lg bg-muted/40 dark:bg-white/5 border border-border text-xs text-muted-foreground">
                              <Sparkles className="mr-1 inline h-3 w-3" />No tags yet
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-border/60 dark:border-white/5">
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            {founder.location && (
                              <span className="flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 text-violet-500" />
                                {founder.location}
                              </span>
                            )}
                            {(founder.startups?.length || 0) > 0 && (
                              <span className="flex items-center gap-1.5">
                                <BriefcaseBusiness className="h-3.5 w-3.5" />
                                {founder.startups.length} startup{founder.startups.length > 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                          <span className="flex items-center gap-1.5 rounded-xl bg-violet-500/10 px-4 py-2 text-sm font-black text-violet-600 dark:text-violet-400 group-hover:bg-violet-500/20 transition-colors">
                            <MessageSquare className="h-4 w-4" />
                            Connect
                            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {profiles.length === 0 && (
                <div className="py-24 text-center">
                  <div className="h-20 w-20 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-5">
                    <Users className="h-10 w-10 text-muted-foreground opacity-30" />
                  </div>
                  <p className="text-muted-foreground text-lg font-medium">No visionaries found matching your search.</p>
                  <Link href="/founders" className="inline-flex items-center gap-2 mt-4 text-violet-600 dark:text-violet-400 font-bold hover:underline">
                    Clear filters <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
