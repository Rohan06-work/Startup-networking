import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Search, MapPin, MessageSquare, Award, Users,
  BriefcaseBusiness, Sparkles, ArrowRight, Star,
  TrendingUp, Zap, Filter, BadgeCheck
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { getFounders } from "@/lib/queries/founder.queries";
import type { FounderWithDetails } from "@/src/domain/entities/Profile";
import { cn } from "@/lib/utils/helpers";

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

  const { data: founders } = await getFounders({
    search: query || undefined,
    location: location || undefined,
    open: openOnly ? true : undefined,
    startup: hasStartup ? true : undefined,
    tag: tag || undefined,
    sort: sort || undefined,
    limit: 50,
  });

  const profiles = [...founders].sort((a, b) => {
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
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-[#0A0A0A] selection:bg-blue-500/30">
      <Navbar />

      <main className="flex-1 pt-28 pb-20 relative overflow-hidden">
        {/* Dynamic Ambient Background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden flex justify-center -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 dark:opacity-40" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 animate-rise-in">

          {/* ── Hero ─────────────────────────────────────────────────────── */}
          <div className="mb-14 text-center md:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 dark:bg-blue-500/20 px-4 py-1.5 text-sm font-bold text-blue-700 dark:text-blue-400 mb-6 shadow-sm">
              <Users className="h-4 w-4" />
              {profiles.length} founders & builders discovered
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-black tracking-tight leading-[1.05] mb-5 text-slate-900 dark:text-white">
              Connect with <span className="text-blue-600 dark:text-blue-500">visionaries</span>
            </h1>
            <p className="text-xl text-slate-600 dark:text-zinc-400 font-semibold leading-relaxed max-w-2xl mx-auto md:mx-0">
              Find co-founders, early hires, advisors, or investors. Build your inner circle with the world's top startup builders.
            </p>
          </div>

          {/* ── Quick Stats ──────────────────────────────────────────────── */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-10">
            {[
              { label: `${openCount} open to connect`, color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" },
              { label: `${withStartupCount} have startups`, color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" },
              { label: `${profiles.length} total builders`, color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20" },
            ].map(({ label, color }) => (
              <span key={label} className={cn("inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-black", color)}>
                <span className="h-2 w-2 rounded-full bg-current opacity-80" />
                {label}
              </span>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            {/* ── Sidebar ─────────────────────────────────────────────── */}
            <aside className="h-fit rounded-3xl border border-white/50 bg-white/40 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-border/50 dark:bg-card/40 lg:sticky lg:top-28">
              <div className="flex items-center gap-2 mb-5 pb-4 border-b border-slate-200/50 dark:border-border/50">
                <Filter className="h-4 w-4 text-blue-500" />
                <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">Filters</h2>
              </div>
              <form action="/founders" className="space-y-4">
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
                  <Input
                    name="q"
                    defaultValue={query}
                    className="pl-10 h-11 rounded-xl border-slate-200/80 dark:border-border/80 bg-white/50 dark:bg-background/80 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-500 focus-visible:ring-blue-500/50 focus-visible:border-blue-500/50"
                    placeholder="Search founders..."
                  />
                </div>
                <Input
                  name="location"
                  defaultValue={location}
                  placeholder="📍 Location"
                  className="h-11 rounded-xl border-slate-200/80 dark:border-border/80 bg-white/50 dark:bg-background/80 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-500 focus-visible:ring-blue-500/50 focus-visible:border-blue-500/50"
                />
                <Input
                  name="tag"
                  defaultValue={tag}
                  placeholder="🏷 Skill tag"
                  className="h-11 rounded-xl border-slate-200/80 dark:border-border/80 bg-white/50 dark:bg-background/80 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-500 focus-visible:ring-blue-500/50 focus-visible:border-blue-500/50"
                />
                <div className="space-y-3 pt-3">
                  {[
                    { name: "open", value: "1", checked: openOnly, label: "Open to connect" },
                    { name: "startup", value: "1", checked: hasStartup, label: "Has startup" },
                  ].map(({ name, value, checked, label }) => (
                    <label key={name} className="flex items-center gap-3 text-sm text-slate-700 dark:text-zinc-300 font-bold cursor-pointer group/cb">
                      <input
                        type="checkbox"
                        name={name}
                        value={value}
                        defaultChecked={checked}
                        className="h-4 w-4 rounded border-slate-300 dark:border-zinc-700 text-blue-600 focus:ring-blue-600 dark:focus:ring-blue-500 dark:bg-zinc-900"
                      />
                      {label}
                    </label>
                  ))}
                </div>
                <div className="space-y-2 pt-3">
                  <label htmlFor="sort-select" className="block text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-zinc-400">Sort by</label>
                  <select
                    id="sort-select"
                    name="sort"
                    defaultValue={sort}
                    className="h-11 w-full rounded-xl border border-slate-200/80 dark:border-border/80 bg-white/50 dark:bg-background/80 px-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
                  >
                    <option value="relevant">Most relevant</option>
                    <option value="open">Open to connect first</option>
                    <option value="startups">Most startups</option>
                    <option value="new">Newest profiles</option>
                  </select>
                </div>
                <div className="flex gap-2 pt-3">
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-sm font-black text-white shadow-md shadow-blue-500/20 transition-all"
                  >
                    Apply Filters
                  </button>
                  <Link
                    href="/founders"
                    className="rounded-xl border border-slate-200/80 dark:border-border/80 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-white/80 dark:text-zinc-300 dark:hover:bg-card/80 dark:bg-card/50 transition-colors bg-white/40 dark:bg-card/40"
                  >
                    Reset
                  </Link>
                </div>
              </form>
            </aside>

            {/* ── Founder Cards ────────────────────────────────────────── */}
            <section>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200/50 dark:border-border/50">
                <p className="text-sm font-semibold text-slate-500 dark:text-zinc-400">
                  Showing <span className="font-black text-slate-900 dark:text-white">{profiles.length}</span> founders
                </p>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    {openCount} open
                  </span>
                </div>
              </div>

              {/* Quick Tag Pills */}
              <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {["All", "AI", "SaaS", "Next.js", "TypeScript", "Fintech", "Rust", "Web3"].map((chip) => {
                  const isActive = (!tag && chip === "All") || tag.toLowerCase() === chip.toLowerCase();
                  return (
                    <Link
                      key={chip}
                      href={chip === "All" ? "/founders" : `/founders?tag=${encodeURIComponent(chip)}`}
                      className={cn(
                        "px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border",
                        isActive
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-white/40 dark:bg-card/40 border-slate-200/70 dark:border-border/60 text-slate-600 dark:text-zinc-300 hover:border-blue-400"
                      )}
                    >
                      {chip}
                    </Link>
                  );
                })}
              </div>

              <div className="grid gap-4">
                {profiles.map((founder: FounderWithDetails, idx: number) => (
                  <Link key={founder.id} href={`/founders/${founder.id}`} className="block group">
                    <div className="relative rounded-3xl border border-border/60 bg-white/30 p-5 sm:p-6 backdrop-blur-2xl shadow-sm dark:border-border/60 dark:bg-card/40 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-900/5 flex flex-col md:flex-row gap-5 overflow-hidden">

                      {/* Avatar */}
                      <div className="relative z-10 shrink-0">
                        <div className="relative h-20 w-20 rounded-2xl overflow-hidden border-2 border-white/60 bg-white shadow-sm dark:border-border/80 dark:bg-zinc-950 group-hover:scale-105 transition-transform duration-300">
                          {founder.avatar_url ? (
                            <Image src={founder.avatar_url} alt={founder.full_name || ""} fill className="object-cover" />
                          ) : (
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 dark:from-blue-500/20 dark:to-indigo-500/20 flex items-center justify-center text-2xl font-black text-blue-600 dark:text-blue-400 uppercase">
                              {(founder.full_name || founder.username || "F").charAt(0)}
                            </div>
                          )}
                        </div>
                        {founder.open_to_connect && (
                          <span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-950 flex items-center justify-center">
                            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                          </span>
                        )}
                      </div>

                      {/* Content */}
                      <div className="relative z-10 flex-1 text-left">
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                          <div>
                            <h3 className="font-display text-lg font-black text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center gap-2">
                              {founder.full_name || founder.username}
                              {founder.verification_status === "trusted" && (
                                <span title="Trusted Founder" className="inline-flex shrink-0">
                                  <BadgeCheck className="h-5 w-5 text-emerald-500 fill-emerald-500/10 shrink-0" />
                                </span>
                              )}
                              {idx < 3 && <Award className="h-4 w-4 text-amber-500" />}
                            </h3>
                            <p className="text-sm font-bold text-blue-600 dark:text-blue-400 capitalize">{founder.role}</p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {(founder as any).reputation_score !== undefined && (founder as any).reputation_score > 0 && (
                              <span className="rounded-lg bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400">
                                {(founder as any).reputation_score} XP
                              </span>
                            )}
                            {founder.open_to_connect && (
                              <span className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[10px] uppercase tracking-wider font-black text-emerald-600 dark:text-emerald-400">
                                Open to Connect
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400 font-semibold line-clamp-2 leading-relaxed mb-3">
                          {founder.bio || "Building the next big thing on StartupSync."}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-4">
                          {(founder.tags?.slice(0, 4) || []).map((skill: any) => (
                            <span key={skill.id} className="px-2.5 py-1 rounded-lg bg-white/50 dark:bg-card/50 border border-slate-200/50 dark:border-border/50 text-xs font-bold text-slate-700 dark:text-zinc-300 shadow-sm">
                              {skill.name}
                            </span>
                          ))}
                          {(!founder.tags || founder.tags.length === 0) && (
                            <span className="px-2.5 py-1 rounded-lg bg-white/30 dark:bg-card/30 border border-slate-200/50 dark:border-border/50 text-xs font-semibold text-slate-500">
                              <Sparkles className="mr-1 inline h-3 w-3" />No tags yet
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-200/50 dark:border-border/50">
                          <div className="flex items-center gap-4 text-xs font-bold text-slate-500 dark:text-zinc-400">
                            {founder.location && (
                              <span className="flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 text-blue-500" />
                                {founder.location}
                              </span>
                            )}
                            {(founder.startups?.length || 0) > 0 && (
                              <span className="flex items-center gap-1.5">
                                <BriefcaseBusiness className="h-3.5 w-3.5 text-indigo-500" />
                                {founder.startups.length} startup{founder.startups.length > 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                          <span className="flex items-center gap-1.5 rounded-xl bg-blue-500/10 px-4 py-2 text-sm font-black text-blue-600 dark:text-blue-400 group-hover:bg-blue-500/20 transition-colors">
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
                  <div className="h-20 w-20 rounded-2xl bg-blue-500/5 flex items-center justify-center mx-auto mb-5 border border-blue-500/10">
                    <Users className="h-10 w-10 text-blue-600/50" />
                  </div>
                  <p className="text-slate-600 dark:text-zinc-400 text-lg font-bold">No visionaries found matching your search.</p>
                  <Link href="/founders" className="inline-flex items-center gap-2 mt-4 text-blue-600 dark:text-blue-400 font-black tracking-wide hover:underline">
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
