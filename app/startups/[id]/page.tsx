import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Lock,
  MapPin,
  Rocket,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { startupRepository, platformIntelligenceService, profileRepository, launchRepository } from "@/src/config/dependencies";
import { Badge } from "@/components/shared/Badge";
import { formatDate, cn, cleanImageSrc } from "@/lib/utils/helpers";
import { createClient } from "@/lib/supabase/server";
import { getJobsByStartup } from "@/lib/queries/job.queries";
import { StartupFollowButton } from "@/components/startups/StartupFollowButton";
import { StartupSynergyWidget } from "@/components/startups/StartupSynergyWidget";
import { ShareButton } from "@/components/shared/ShareButton";
import { StartupPartnershipModal } from "@/components/startups/StartupPartnershipModal";
import { StartupPartnershipSection } from "@/components/startups/StartupPartnershipSection";
import { StartupProgressFeed } from "@/components/startups/StartupProgressFeed";
import { getStartupPartnerships } from "@/lib/actions/partnership.actions";
import { Handshake, Play } from "lucide-react";

interface StartupDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: StartupDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const startup = await startupRepository.getStartupById(id);
  if (!startup) return { title: "Startup Not Found" };
  return {
    title: startup.name,
    description:
      startup.tagline ||
      startup.description?.slice(0, 155) ||
      `${startup.name} profile on StartupSync.`,
    alternates: { canonical: `/startups/${startup.slug || startup.id}` },
  };
}

export default async function StartupDetailPage({ params }: StartupDetailPageProps) {
  const { id } = await params;
  const startup = await startupRepository.getStartupById(id);

  if (!startup) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const jobs = await getJobsByStartup(startup.id);
  const currentUserProfile = user ? await profileRepository.getFounderDetails(user.id) : null;
  const tags = startup.tags?.map((t: any) => t.name).filter(Boolean) || [];

  let matchResult = null;
  if (currentUserProfile) {
    matchResult = platformIntelligenceService.scoreStartupMatch(
      {
        id: currentUserProfile.id,
        role: currentUserProfile.role as any,
        bio: currentUserProfile.bio,
        location: currentUserProfile.location,
        open_to_connect: currentUserProfile.open_to_connect,
        tags: currentUserProfile.tags?.map((t: any) => t.name) || [],
      },
      {
        id: startup.id,
        name: startup.name,
        tagline: startup.tagline,
        description: startup.description,
        industry: startup.industry,
        stage: startup.stage as any,
        location: "Remote",
        tags,
        open_jobs_count: jobs.length,
        member_count: startup.member_count ?? 1,
      }
    );
  }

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

  const milestones = await launchRepository.getMilestones(startup.id);

  let myStartups: any[] = [];
  if (user) {
    const { data: userStartups } = await supabase
      .from("startups")
      .select("id, name, slug, logo_url")
      .eq("owner_id", user.id);
    myStartups = userStartups || [];
  }

  const isOwner = Boolean(user && startup.owner_id === user.id);
  const partnerships = await getStartupPartnerships(startup.id);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-[#0A0A0A] selection:bg-blue-500/30">
      <Navbar />
      <main className="flex-1 pt-28 pb-20 relative overflow-hidden">
        {/* Dynamic Ambient Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden flex justify-center">
          <div className="absolute -top-[10%] w-[800px] h-[800px] bg-blue-500/10 dark:bg-blue-500/5 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
          <div className="absolute top-[30%] -right-[10%] w-[600px] h-[600px] bg-indigo-500/10 dark:bg-indigo-500/5 blur-[100px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-5 dark:opacity-[0.02]" />
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 relative z-10 animate-rise-in">
          {/* Back Navigation */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/startups"
              className="inline-flex items-center gap-2 rounded-xl border border-blue-500/10 bg-white/40 px-4 py-2 text-[11px] font-black uppercase tracking-widest text-slate-500 transition-all hover:border-blue-500/30 hover:bg-white/60 hover:text-blue-600 dark:bg-card/40 dark:text-zinc-400 dark:hover:bg-card/80 dark:bg-card/60 dark:hover:text-blue-600 dark:text-blue-400 backdrop-blur-md"
            >
              <ArrowRight className="h-3.5 w-3.5 rotate-180" />
              Startup directory
            </Link>
            <ShareButton
              title={`${startup.name} on StartupSync`}
              path={`/startups/${startup.id}`}
              label="Share startup"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/50 bg-white/50 text-slate-500 shadow-sm transition-all hover:scale-105 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-border/50 dark:bg-card/50 dark:text-zinc-400 dark:hover:text-blue-600 dark:text-blue-400"
            />
          </div>

          {/* Hero Profile Card */}
          <section className="mb-10 rounded-3xl border border-white/50 bg-white/40 p-6 sm:p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-border/50 dark:bg-card/40 relative overflow-hidden group">
            {/* Inner Glow */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-blue-500/5 to-transparent dark:from-blue-500/10 opacity-50 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            
            <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-center relative z-10">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border-4 border-white/60 bg-white shadow-xl dark:border-border/80 dark:bg-zinc-950 sm:h-36 sm:w-36 group-hover:scale-[1.02] transition-transform duration-500">
                  {startup.logo_url ? (
                    <Image
                      src={cleanImageSrc(startup.logo_url)}
                      alt={startup.name}
                      fill
                      className="object-cover"
                      sizes="144px"
                      unoptimized={cleanImageSrc(startup.logo_url).startsWith("data:")}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500/10 to-indigo-500/10 dark:from-blue-500/20 dark:to-indigo-500/20">
                      <Rocket className="h-12 w-12 text-blue-600 dark:text-blue-400" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 pt-2">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <Badge variant="warning" className="rounded-lg px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400">
                      {startup.stage}
                    </Badge>
                    {jobs.length > 0 && (
                      <Badge variant="success" className="rounded-lg px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400">
                        Hiring {jobs.length}
                      </Badge>
                    )}
                    {startup.owner?.verification_status === "trusted" && (
                      <Badge variant="outline" className="rounded-lg px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider border-emerald-500/30 text-emerald-600 bg-emerald-500/5 dark:text-emerald-400">
                        <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 inline text-emerald-500" />
                        Verified
                      </Badge>
                    )}
                  </div>

                  <h1 className="font-display text-4xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                    {startup.name}
                  </h1>
                  <p className="mt-4 max-w-2xl text-base font-semibold leading-relaxed text-slate-500 dark:text-zinc-400 sm:text-lg">
                    {startup.tagline || startup.description}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    {user ? (
                      <StartupFollowButton startupId={startup.id} initialFollowing={initialFollowing} />
                    ) : (
                      <Button asChild className="rounded-xl bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/10">
                        <Link href={`/login?next=/startups/${startup.id}`}>Follow Startup</Link>
                      </Button>
                    )}
                    {startup.website && (
                      <Button asChild variant="outline" className="rounded-xl border-slate-200/60 bg-white/50 text-slate-600 hover:bg-slate-100 dark:border-border/60 dark:bg-card/50 dark:text-zinc-300">
                        <a href={startup.website} target="_blank" rel="noopener noreferrer">
                          Visit website <ExternalLink className="ml-2 h-4 w-4" />
                        </a>
                      </Button>
                    )}
                    {startup.owner && (
                      <Button asChild variant="ghost" className="rounded-xl text-slate-600 hover:bg-blue-50 hover:text-blue-600 dark:text-zinc-400 dark:hover:bg-blue-500/10 dark:hover:text-blue-600 dark:text-blue-400">
                        <Link href={`/dashboard/founders/${startup.owner.username}`}>
                          Founder profile <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                    {!isOwner && (
                      <StartupPartnershipModal
                        targetStartupId={startup.id}
                        targetStartupName={startup.name}
                        myStartups={myStartups}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <Metric icon={Zap} label="Stage" value={startup.stage || "Unlisted"} tone="amber" />
                <Metric icon={Users} label="Team" value={`${startup.member_count ?? 1} builders`} tone="blue" />
                <Metric icon={Briefcase} label="Roles" value={`${jobs.length} open`} tone="emerald" />
                <Metric icon={Calendar} label="Founded" value={formatDate(startup.created_at)} tone="indigo" />
              </div>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-6">
              <section className={sectionClass}>
                <SectionHeader eyebrow="Company" title="Mission & Market" />
                <p className="mt-5 text-base leading-relaxed text-slate-600 dark:text-zinc-300 font-medium">
                  {startup.description}
                </p>
              </section>

              {/* Build in Public & Progress Changelog */}
              <section className={sectionClass}>
                <StartupProgressFeed
                  startupId={startup.id}
                  startupName={startup.name}
                  isOwner={isOwner}
                />
              </section>

              {/* Startup-to-Startup Partnerships & Collaboration Network */}
              <section className={sectionClass}>
                <StartupPartnershipSection
                  startupId={startup.id}
                  startupName={startup.name}
                  isOwner={isOwner}
                  myStartups={myStartups}
                  initialPartnerships={partnerships}
                />
              </section>

              <section className={sectionClass}>
                <SectionHeader eyebrow="Momentum" title="Building in Public" />
                {milestones.length > 0 ? (
                  <div className="relative mt-7 space-y-6 before:absolute before:bottom-2 before:left-[19px] before:top-2 before:w-px before:bg-slate-200 dark:before:bg-zinc-800">
                  {milestones.slice(0, 6).map((item: any, idx: number) => (
                    <div key={item.title} className="relative flex gap-5 pl-12 group">
                      <span className={cn(
                        "absolute left-0 top-0.5 flex h-10 w-10 items-center justify-center rounded-xl border shadow-sm transition-transform duration-300 group-hover:scale-110",
                        idx === 0 
                          ? "border-blue-500/30 bg-blue-50 dark:bg-blue-500/10" 
                          : "border-slate-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
                      )}>
                        <TrendingUp className={cn("h-4 w-4", idx === 0 ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground")} />
                      </span>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">{formatDate(item.achieved_at || item.created_at)}</p>
                        <p className="mt-1 text-base font-bold text-slate-900 dark:text-white leading-tight">{item.title}</p>
                        {item.description && <p className="mt-1 text-sm font-medium leading-relaxed text-slate-500 dark:text-zinc-400">{item.description}</p>}
                      </div>
                    </div>
                  ))}
                  </div>
                ) : (
                  <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-5 py-8 text-center dark:border-zinc-800 dark:bg-card/20">
                    <TrendingUp className="mx-auto h-7 w-7 text-muted-foreground" />
                    <p className="mt-3 text-sm font-bold text-slate-600 dark:text-zinc-300">No milestones shared yet</p>
                    <p className="mt-1 text-xs font-medium text-slate-500 dark:text-zinc-400">Follow this venture to catch its next update.</p>
                  </div>
                )}
              </section>

              <section className={sectionClass}>
                <SectionHeader eyebrow="People" title="Founders & Team" />
                {startup.owner ? (
                  <Link
                    href={`/dashboard/founders/${startup.owner.username}`}
                    className="mt-6 flex items-center gap-5 rounded-2xl border border-slate-200/50 bg-white/40 p-5 transition-all hover:border-blue-500/30 hover:bg-blue-500/5 hover:shadow-md dark:border-border/50 dark:bg-card/40"
                  >
                    <div className="relative h-14 w-14 overflow-hidden rounded-xl border-2 border-white/60 bg-white shadow-sm dark:border-border/80 dark:bg-zinc-950">
                      {startup.owner.avatar_url ? (
                        <Image
                          src={startup.owner.avatar_url}
                          alt={startup.owner.full_name || ""}
                          fill
                          className="object-cover"
                          unoptimized={isSvgImage(startup.owner.avatar_url)}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500/10 to-indigo-500/10 text-xl font-black text-blue-600">
                          {(startup.owner.full_name || startup.owner.username || "F").charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-lg font-black text-slate-900 dark:text-white">{startup.owner.full_name || startup.owner.username}</p>
                      <p className="text-sm font-semibold text-slate-500 dark:text-zinc-400">Founder</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                ) : (
                  <p className="mt-5 text-sm font-semibold text-slate-500">No founder profile linked yet.</p>
                )}
              </section>
            </div>

            <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
              {startup.website && (
                <section className={sideClass}>
                  <SectionHeader eyebrow="Product" title="Live Sandbox" compact />
                  <div className="mt-4 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 text-center">
                    <p className="text-xs text-muted-foreground mb-3">
                      Experience the live production application and test the product workflow.
                    </p>
                    <Button asChild size="sm" className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-blue-500/20">
                      <a href={startup.website} target="_blank" rel="noopener noreferrer">
                        <Play className="h-3.5 w-3.5 mr-1.5 fill-current" />
                        Launch Live App
                        <ExternalLink className="h-3.5 w-3.5 ml-1.5" />
                      </a>
                    </Button>
                  </div>
                </section>
              )}

              {user ? (
                matchResult && currentUserProfile && (
                  <StartupSynergyWidget
                    score={matchResult.score}
                    reasons={matchResult.reasons}
                    userRole={currentUserProfile.role}
                    userTags={currentUserProfile.tags?.map((t: any) => t.name) || []}
                    startupTags={tags}
                    startupStage={startup.stage}
                    startupLocation="Remote"
                    userLocation={currentUserProfile.location}
                    openJobsCount={jobs.length}
                  />
                )
              ) : (
                <LockedPanel
                  href={`/login?next=/startups/${startup.id}`}
                  title="Venture Synergy"
                  text="Sign in to calculate your role fit, skill overlap, and startup compatibility."
                  cta="Unlock startup match"
                />
              )}

              <section className={sideClass}>
                <SectionHeader eyebrow="Hiring" title="Open Roles" compact />
                <div className="mt-5 space-y-3">
                  {jobs.length > 0 ? (
                    jobs.slice(0, 3).map((job) => (
                      <Link
                        key={job.id}
                        href={`/dashboard/jobs/${job.id}`}
                        className="group block rounded-2xl border border-slate-200/50 bg-white/40 p-4 transition-all hover:border-emerald-500/30 hover:bg-emerald-500/5 hover:shadow-md dark:border-border/50 dark:bg-card/40"
                      >
                        <p className="font-display font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-600 dark:text-emerald-400 transition-colors">{job.title}</p>
                        <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-zinc-400">
                          {job.type} / {job.is_remote ? "Remote" : job.location || "Onsite"}
                        </p>
                      </Link>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-6 rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800 bg-slate-50/50 dark:bg-card/20">
                      <p className="text-sm font-bold text-slate-500">No open roles currently listed.</p>
                    </div>
                  )}
                </div>
                {jobs.length > 0 && (
                  <Button asChild variant="outline" className="mt-5 w-full rounded-xl border-slate-200/80 bg-white/50 text-slate-700 hover:bg-slate-100 dark:border-border/80 dark:bg-card/50 dark:text-zinc-300 font-bold">
                    <Link href="/jobs">Explore jobs</Link>
                  </Button>
                )}
              </section>

              <section className={sideClass}>
                <SectionHeader eyebrow="Signal" title="Tech & Stack" compact />
                <div className="mt-5 flex flex-wrap gap-2">
                  {startup.tags?.length ? (
                    startup.tags.map((t: any) => (
                      <Badge key={t.id} variant="outline" className="rounded-lg px-2.5 py-1 text-[10px] font-bold border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-card/50">
                        {t.name}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-xs font-semibold text-slate-500">No stack tags added yet.</p>
                  )}
                </div>
              </section>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

const sectionClass = "rounded-3xl border border-white/40 bg-white/30 p-6 sm:p-8 backdrop-blur-2xl shadow-sm dark:border-border/50 dark:bg-card/30 transition-all hover:bg-white/40 dark:hover:bg-card/80 dark:bg-card/50";
const sideClass = "rounded-3xl border border-white/40 bg-white/30 p-6 backdrop-blur-2xl shadow-sm dark:border-border/50 dark:bg-card/30";

function SectionHeader({ eyebrow, title, compact = false }: { eyebrow: string; title: string; compact?: boolean }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="h-6 w-1 rounded-full bg-blue-500" />
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">{eyebrow}</p>
        <h2 className={`${compact ? "text-lg" : "text-2xl"} font-display font-black tracking-tight text-slate-900 dark:text-white`}>
          {title}
        </h2>
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value, tone }: { icon: any; label: string; value: string; tone: "amber" | "blue" | "emerald" | "indigo" }) {
  const tones = {
    amber: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    blue: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
    emerald: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    indigo: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  };
  
  return (
    <div className="rounded-2xl border border-slate-200/50 bg-white/50 p-3.5 dark:border-border/50 dark:bg-card/50 backdrop-blur-md shadow-sm transition-transform hover:scale-105">
      <div className={cn("inline-flex p-2 rounded-xl border mb-2", tones[tone])}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-[9px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400">{label}</p>
      <p className="mt-0.5 truncate text-sm font-black text-slate-900 dark:text-white capitalize">{value}</p>
    </div>
  );
}

function LockedPanel({ href, title, text, cta }: { href: string; title: string; text: string; cta: string }) {
  return (
    <section className="rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 p-6 backdrop-blur-2xl relative overflow-hidden group">
      <div className="absolute -right-10 -top-10 h-32 w-32 bg-blue-500/20 blur-[50px] rounded-full group-hover:bg-blue-500/30 transition-colors" />
      <div className="mb-4 flex items-center gap-3 relative z-10">
        <div className="rounded-xl bg-blue-500/10 p-2.5 text-blue-600 dark:text-blue-400 border border-blue-500/20">
          <Lock className="h-4 w-4" />
        </div>
        <h2 className="font-display text-lg font-black text-slate-900 dark:text-white">{title}</h2>
      </div>
      <p className="text-xs font-semibold leading-relaxed text-slate-600 dark:text-zinc-400 relative z-10">{text}</p>
      <Button asChild className="mt-5 w-full rounded-xl bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/10 relative z-10">
        <Link href={href}>{cta}</Link>
      </Button>
    </section>
  );
}

function isSvgImage(src?: string | null) {
  return !!src && (src.includes(".svg") || src.includes("/svg?"));
}
