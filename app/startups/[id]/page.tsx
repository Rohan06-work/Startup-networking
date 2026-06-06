import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { 
  Rocket, MapPin, Users, Briefcase, ArrowRight, CheckCircle2,
  Calendar, Zap, TrendingUp, Share2, ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { startupRepository } from "@/src/config/dependencies";
import { Badge } from "@/components/shared/Badge";
import { formatDate } from "@/lib/utils/helpers";
import { createClient } from "@/lib/supabase/server";
import { getJobsByStartup } from "@/lib/queries/job.queries";
import { StartupFollowButton } from "@/components/startups/StartupFollowButton";

interface StartupDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function StartupDetailPage({ params }: StartupDetailPageProps) {
  const { id } = await params;
  const startup = await startupRepository.getStartupById(id);

  if (!startup) {
    notFound();
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const jobs = await getJobsByStartup(startup.id);
  let initialFollowing = false;
  if (user) {
    const { data: following } = await supabase
      .from("follows")
      .select("id")
      .eq("follower_id", user.id)
      .eq("following_startup_id", startup.id)
      .maybeSingle();
    initialFollowing = Boolean(following);
  }

  const timeline = [
    { date: "May 2026", title: "Reached 10,000 active users", type: "growth" },
    { date: "Mar 2026", title: "Raised $2.5M Seed Funding", type: "funding" },
    { date: "Jan 2026", title: "Launched Public Beta", type: "product" },
    { date: "Nov 2025", title: "First 100 paying customers", type: "growth" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background relative overflow-hidden signature-surface">
      {/* Dynamic Glow Gradients */}
      <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-amber-500/5 via-orange-500/5 to-transparent pointer-events-none" />
      <div className="absolute top-[-200px] right-[-100px] w-[800px] h-[800px] bg-amber-500/10 blur-[130px] rounded-full pointer-events-none animate-float-soft" />
      <div className="absolute bottom-[10%] left-[-200px] w-[600px] h-[600px] bg-orange-500/5 blur-[120px] rounded-full pointer-events-none" />
      
      <Navbar />
      <main className="flex-1 pt-32 pb-24 relative z-10 animate-rise-in">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Main Startup Identity Banner */}
          <div className="flex flex-col lg:flex-row gap-8 items-start mb-16 p-8 rounded-3xl premium-card text-left">
            <div className="relative group">
              <div className="absolute -inset-1.5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-[2.2rem] blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
              <div className="relative h-32 w-32 rounded-[2rem] bg-white dark:bg-card border border-border/80 dark:border-white/10 flex items-center justify-center shrink-0 glass-panel overflow-hidden transition-transform duration-300 group-hover:scale-105">
                {startup.logo_url ? (
                  <Image src={startup.logo_url} alt={startup.name} fill className="object-cover" sizes="128px" />
                ) : (
                  <Rocket className="h-14 w-14 text-amber-500 dark:text-amber-400 group-hover:rotate-12 transition-transform duration-300" />
                )}
              </div>
            </div>
            
            <div className="flex-1 w-full text-left">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white font-display">{startup.name}</h1>
                  <span className="rounded-full bg-emerald-500/10 px-3.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5 shadow-[0_2px_12px_rgba(16,185,129,0.06)]">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    Hiring
                  </span>
                  <span className="rounded-full bg-blue-500/10 px-3.5 py-1 text-xs font-bold text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center gap-1.5 shadow-[0_2px_12px_rgba(59,130,246,0.06)]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                </div>
                <Button variant="ghost" size="icon" className="rounded-full hover:bg-muted dark:hover:bg-white/5 text-muted-foreground hover:text-slate-900 dark:hover:text-white transition-colors">
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>
              
              <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mb-6 leading-relaxed font-medium">
                {startup.tagline || startup.description}
              </p>
              
              <div className="flex flex-wrap items-center gap-3">
                {user ? (
                  <StartupFollowButton startupId={startup.id} initialFollowing={initialFollowing} />
                ) : (
                  <Link href={`/login?next=/startups/${startup.id}`}>
                    <Button size="lg" className="rounded-xl px-6 bg-amber-500 hover:bg-amber-600 text-white shadow-lg hover:shadow-amber-500/20 transition-all font-bold">
                      Follow Startup
                    </Button>
                  </Link>
                )}
                {startup.website && (
                  <Button size="lg" variant="outline" className="rounded-xl px-6 border-border/80 dark:border-white/10 hover:bg-muted dark:hover:bg-white/5 text-slate-800 dark:text-white bg-white/50 dark:bg-transparent font-bold" asChild>
                    <a href={startup.website} target="_blank" rel="noopener noreferrer">
                      Visit Website <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                )}
                {startup.owner && (
                  <Link
                    href={`/dashboard/founders/${startup.owner.username}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-border/80 dark:border-white/10 bg-card/60 dark:bg-white/5 px-4 py-3 text-sm font-bold text-slate-800 dark:text-white transition-all hover:bg-muted dark:hover:bg-white/10 hover:border-amber-500/20"
                  >
                    Founder Profile <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column: Details & Timeline */}
            <div className="lg:col-span-2 space-y-8">
              {/* About Section */}
              <section className="p-8 md:p-10 rounded-3xl premium-card relative overflow-hidden group text-left">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                <h2 className="text-2xl font-black mb-6 text-slate-900 dark:text-white font-display">About the Startup</h2>
                <div className="prose prose-zinc dark:prose-invert max-w-none text-muted-foreground leading-relaxed text-left text-base sm:text-lg">
                  <p className="mb-6 font-medium">
                    {startup.description}
                  </p>
                </div>
              </section>

              {/* Building in Public Timeline */}
              <section className="p-8 md:p-10 rounded-3xl premium-card text-left relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 blur-[80px] rounded-full pointer-events-none" />
                <div className="flex items-center justify-between mb-10 relative z-10">
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white font-display">Building in Public</h2>
                  <div className="h-10 w-10 rounded-full bg-amber-500/10 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-amber-500 dark:text-amber-400" />
                  </div>
                </div>
                <div className="relative space-y-8 before:absolute before:inset-y-1 before:left-[1.35rem] before:w-[2px] before:bg-gradient-to-b before:from-amber-500 before:via-orange-500 before:to-transparent text-left relative z-10">
                  {timeline.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="relative flex items-start gap-6 pl-12 group"
                    >
                      <div className="absolute left-0 flex h-11 w-11 items-center justify-center rounded-full bg-background border-[3px] border-amber-500 group-hover:scale-110 transition-all duration-300 shadow-[0_0_12px_rgba(245,158,11,0.25)]">
                        <div className="h-2.5 w-2.5 rounded-full bg-amber-500 dark:bg-amber-400" />
                      </div>
                      <div className="flex-1 pt-0.5">
                        <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest font-display">{item.date}</span>
                        <h4 className="text-lg sm:text-xl font-bold mt-1 text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors">{item.title}</h4>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Team Section */}
              <section className="p-8 md:p-10 rounded-3xl premium-card text-left">
                <h2 className="text-2xl font-black mb-6 text-slate-900 dark:text-white font-display">Founders & Team</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {startup.owner && (
                    <Link href={`/dashboard/founders/${startup.owner.username}`} className="group flex items-center gap-4 p-4 rounded-2xl bg-card border border-border/80 dark:border-white/5 hover:border-amber-500/25 transition-all text-left">
                      <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 overflow-hidden relative border border-border/50">
                        {startup.owner.avatar_url && <Image src={startup.owner.avatar_url} alt={startup.owner.full_name || ""} fill className="object-cover" />}
                      </div>
                      <div>
                        <p className="font-bold text-base text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors">{startup.owner.full_name || startup.owner.username}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 font-semibold">Founder</p>
                      </div>
                      <ArrowRight className="ml-auto h-4.5 w-4.5 text-muted-foreground group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
                    </Link>
                  )}
                </div>
              </section>
            </div>

            {/* Right Column: Stats & Jobs */}
            <div className="space-y-8">
              {/* Stats Card */}
              <div className="p-8 rounded-3xl premium-card relative overflow-hidden text-left">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-[45px] rounded-full pointer-events-none" />
                <h3 className="text-xl font-bold mb-6 text-slate-900 dark:text-white font-display">Startup Metrics</h3>
                <div className="space-y-4 relative z-10 text-sm font-semibold">
                  <div className="flex items-center justify-between pb-3 border-b border-border/50 dark:border-white/5">
                    <span className="text-muted-foreground flex items-center gap-2.5">
                      <Zap className="h-4 w-4 text-amber-500 dark:text-amber-400" /> Stage
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white bg-muted dark:bg-white/5 px-2.5 py-0.5 rounded-lg uppercase text-xs">{startup.stage}</span>
                  </div>
                  <div className="flex items-center justify-between pb-3 border-b border-border/50 dark:border-white/5">
                    <span className="text-muted-foreground flex items-center gap-2.5">
                      <Users className="h-4 w-4 text-amber-500 dark:text-amber-400" /> Team Size
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">{startup.member_count} Builders</span>
                  </div>
                  <div className="flex items-center justify-between pb-3 border-b border-border/50 dark:border-white/5">
                    <span className="text-muted-foreground flex items-center gap-2.5">
                      <MapPin className="h-4 w-4 text-amber-500 dark:text-amber-400" /> Industry
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white text-right">{startup.industry}</span>
                  </div>
                  <div className="flex items-center justify-between pb-1">
                    <span className="text-muted-foreground flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 text-amber-500 dark:text-amber-400" /> Founded
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">{formatDate(startup.created_at)}</span>
                  </div>
                </div>
              </div>

              {/* Hiring Card */}
              <div className="p-8 rounded-3xl border border-amber-500/20 bg-amber-500/[0.02] dark:bg-amber-950/[0.04] relative overflow-hidden group text-left shadow-[0_12px_45px_-30px_rgba(245,158,11,0.2)]">
                <div className="absolute inset-0 bg-amber-500/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                <div className="flex items-center gap-2.5 mb-6 text-amber-600 dark:text-amber-400 relative z-10">
                  <Briefcase className="h-5 w-5" />
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">Open Roles</h3>
                </div>
                <div className="space-y-3 relative z-10">
                  {jobs.length > 0 ? (
                    jobs.slice(0, 3).map((job) => (
                      <Link
                        key={job.id}
                        href={`/dashboard/jobs/${job.id}`}
                        className="block rounded-xl border border-border/70 dark:border-white/5 bg-background/50 dark:bg-card px-4 py-3 hover:border-amber-500/20 transition-all"
                      >
                        <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors">{job.title}</p>
                        <p className="text-[11px] text-muted-foreground mt-1 font-semibold uppercase tracking-wider">
                          {job.type} • {job.is_remote ? "Remote" : job.location || "Onsite"}
                        </p>
                      </Link>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground italic font-medium">No open roles currently listed.</p>
                  )}
                </div>
                <Link href="/dashboard/jobs">
                  <Button className="w-full mt-6 rounded-xl bg-amber-500 hover:bg-amber-600 text-white shadow-md font-bold relative z-10">
                    Explore All Jobs
                  </Button>
                </Link>
              </div>

              {/* Tags */}
              <div className="p-8 rounded-3xl premium-card text-left">
                <h3 className="text-xl font-bold mb-5 text-slate-900 dark:text-white font-display">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {startup.tags?.map((t: any) => (
                    <Badge key={t.id} variant="outline" className="px-3 py-1.5 rounded-xl text-slate-800 dark:text-white border-border/80 dark:border-white/10 bg-muted/30 dark:bg-white/5 font-semibold text-xs">
                      {t.name}
                    </Badge>
                  ))}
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
