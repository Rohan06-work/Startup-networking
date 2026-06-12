import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  Code2,
  Flame,
  Github,
  Globe,
  Linkedin,
  Lock,
  MapPin,
  Rocket,
  Star,
  Twitter,
  Users,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { profileRepository, platformIntelligenceService } from "@/src/config/dependencies";
import { Badge } from "@/components/shared/Badge";
import { formatDate, cn } from "@/lib/utils/helpers";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getConnectionStatus } from "@/lib/queries/founder.queries";
import { FounderActionButtons } from "@/components/founders/FounderActionButtons";
import { createClient } from "@/lib/supabase/server";
import { SynergyWidget } from "@/components/founders/SynergyWidget";
import { Button } from "@/components/ui/button";

interface FounderProfilePageProps {
  params: Promise<{ id: string }>;
}

export default async function FounderProfilePage({ params }: FounderProfilePageProps) {
  const { id } = await params;
  const profile = await profileRepository.getFounderDetails(id);

  if (!profile) notFound();

  const startups = profile.startups || [];
  const currentUser = await getCurrentUser();
  const isOwnProfile = currentUser?.id === profile.id;
  const connectionStatus =
    currentUser && !isOwnProfile ? await getConnectionStatus(currentUser.id, profile.id) : "none";

  const supabase = await createClient();
  const { data: rawScoreData } = await supabase
    .from("founder_scores")
    .select("*")
    .eq("profile_id", profile.id)
    .maybeSingle();
  const scoreData = rawScoreData as any;

  let matchResult = null;
  const currentUserProfile = currentUser ? await profileRepository.getFounderDetails(currentUser.id) : null;

  if (currentUserProfile && !isOwnProfile) {
    matchResult = platformIntelligenceService.scoreFounderMatch(
      {
        id: currentUserProfile.id,
        role: currentUserProfile.role as any,
        bio: currentUserProfile.bio,
        location: currentUserProfile.location,
        open_to_connect: currentUserProfile.open_to_connect,
        tags: currentUserProfile.tags?.map((t: any) => t.name) || [],
      },
      {
        id: profile.id,
        role: profile.role as any,
        bio: profile.bio,
        location: profile.location,
        open_to_connect: profile.open_to_connect,
        tags: profile.tags?.map((t: any) => t.name) || [],
      }
    );
  }

  const heatmapDays = [
    { active: true, count: 2 }, { active: true, count: 4 }, { active: false, count: 0 },
    { active: true, count: 1 }, { active: true, count: 3 }, { active: true, count: 2 },
    { active: true, count: 5 }, { active: false, count: 0 }, { active: true, count: 1 },
    { active: true, count: 2 }, { active: true, count: 4 }, { active: true, count: 3 },
    { active: true, count: 2 }, { active: true, count: 1 }, { active: false, count: 0 },
    { active: true, count: 2 },
  ];

  const socialLinks = [
    { href: (profile as any).github_url ?? null, icon: Github, label: "GitHub" },
    { href: profile.twitter_handle ? `https://x.com/${profile.twitter_handle}` : null, icon: Twitter, label: "X" },
    { href: profile.linkedin_url ?? null, icon: Linkedin, label: "LinkedIn" },
    { href: profile.website ?? null, icon: Globe, label: "Website" },
  ].filter((s) => s.href);

  const displayName = profile.full_name || profile.username;
  const score = scoreData?.score ? Math.round(scoreData.score) : 42;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-[#0A0A0A] selection:bg-indigo-500/30">
      <Navbar />
      <main className="flex-1 pt-28 pb-20 relative overflow-hidden">
        {/* Dynamic Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden flex justify-center">
          <div className="absolute -top-[20%] w-[800px] h-[800px] bg-indigo-500/10 dark:bg-indigo-500/5 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
          <div className="absolute top-[20%] -left-[10%] w-[600px] h-[600px] bg-purple-500/10 dark:bg-purple-500/5 blur-[100px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
          <div className="absolute top-[40%] -right-[10%] w-[500px] h-[500px] bg-blue-500/10 dark:bg-blue-500/5 blur-[100px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-5 dark:opacity-[0.02]" />
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 relative z-10 animate-rise-in">
          {/* Back Navigation */}
          <div className="mb-8">
            <Link
              href="/dashboard/founders"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/10 bg-white/40 px-4 py-2 text-[11px] font-black uppercase tracking-widest text-slate-500 transition-all hover:border-indigo-500/30 hover:bg-white/60 hover:text-indigo-600 dark:bg-zinc-900/40 dark:text-zinc-400 dark:hover:bg-zinc-900/60 dark:hover:text-indigo-400 backdrop-blur-md"
            >
              <ArrowRight className="h-3.5 w-3.5 rotate-180" />
              Directory
            </Link>
          </div>

          {/* Hero Profile Card */}
          <section className="mb-10 rounded-3xl border border-white/50 bg-white/40 p-6 sm:p-8 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-zinc-800/50 dark:bg-zinc-900/40 relative overflow-hidden group">
            {/* Inner Glow */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-indigo-500/5 to-transparent dark:from-indigo-500/10 opacity-50 group-hover:opacity-100 transition-opacity duration-700" />
            
            <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-center relative z-10">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border-4 border-white/60 bg-white shadow-xl dark:border-zinc-800/80 dark:bg-zinc-950 sm:h-36 sm:w-36 group-hover:scale-[1.02] transition-transform duration-500">
                  {profile.avatar_url ? (
                    <Image
                      src={profile.avatar_url}
                      alt={displayName || ""}
                      fill
                      className="object-cover"
                      unoptimized={isSvgImage(profile.avatar_url)}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-500/10 to-purple-500/10 dark:from-indigo-500/20 dark:to-purple-500/20">
                      <span className="font-display text-5xl font-black text-indigo-600 dark:text-indigo-400">
                        {profile.username?.[0]?.toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="absolute bottom-2 right-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 p-2 text-white shadow-lg shadow-indigo-500/20">
                    <Award className="h-4 w-4" />
                  </div>
                </div>

                <div className="min-w-0 flex-1 pt-2">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    {profile.role && (
                      <Badge variant="default" className="rounded-lg px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-slate-900 dark:bg-white text-white dark:text-slate-900">
                        {profile.role}
                      </Badge>
                    )}
                    {profile.open_to_connect && (
                      <Badge variant="success" className="rounded-lg px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400">
                        Open to connect
                      </Badge>
                    )}
                    {((profile as any).availability_mode || []).map((mode: string) => (
                      <Badge key={mode} variant="outline" className="rounded-lg px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider border-amber-500/30 text-amber-600 bg-amber-500/5 dark:text-amber-400">
                        {mode.replace("_", " ")}
                      </Badge>
                    ))}
                    <Badge variant="outline" className="rounded-lg px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider border-indigo-500/30 text-indigo-600 bg-indigo-500/5 dark:text-indigo-400">
                      Score {score}
                    </Badge>
                  </div>

                  <h1 className="font-display text-4xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                    {displayName}
                  </h1>
                  <p className="mt-1 text-lg font-black text-indigo-600 dark:text-indigo-400">@{profile.username}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-4 text-[13px] font-bold text-slate-500 dark:text-zinc-400">
                    {profile.location && (
                      <span className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-1 rounded-md">
                        <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                        {profile.location}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-1 rounded-md">
                      <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                      Joined {formatDate(profile.created_at)}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <FounderActionButtons
                      founderId={profile.id}
                      isOwnProfile={Boolean(isOwnProfile)}
                      initialConnectionStatus={connectionStatus}
                    />
                    {socialLinks.map(({ href, icon: Icon, label }) => (
                      <a
                        key={label}
                        href={href!}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/60 bg-white/50 text-slate-500 transition-all hover:scale-105 hover:border-indigo-500/30 hover:bg-indigo-500/5 hover:text-indigo-600 dark:border-zinc-800/60 dark:bg-zinc-900/50 dark:text-zinc-400 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-400 shadow-sm"
                      >
                        <Icon className="h-4 w-4" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <Metric icon={Award} label="Score" value={`${score}`} tone="indigo" />
                <Metric icon={Flame} label="Streak" value={`${scoreData?.build_streak_days ?? 0} days`} tone="orange" />
                <Metric icon={Rocket} label="Startups" value={`${startups.length}`} tone="blue" />
                <Metric icon={Users} label="Collaborations" value={`${scoreData?.collaborations_count ?? 0}`} tone="emerald" />
              </div>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-6">
              <section className={sectionClass}>
                <SectionHeader eyebrow="Profile" title="Narrative" />
                <p className="mt-5 text-base leading-relaxed text-slate-600 dark:text-zinc-300 font-medium">
                  {profile.bio || "This builder hasn't published their ecosystem narrative yet."}
                </p>
              </section>

              <section className={sectionClass}>
                <SectionHeader eyebrow="Momentum" title="Execution Velocity" />
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-zinc-500">
                      Product Shipping Cadence
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full border border-orange-500/20 bg-orange-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-orange-600 dark:text-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.1)]">
                      <Flame className="h-3.5 w-3.5 text-orange-500" /> Active Streak
                    </span>
                  </div>
                  <div className="rounded-2xl border border-slate-200/50 bg-white/30 p-4 backdrop-blur-xl dark:border-zinc-800/50 dark:bg-zinc-900/30">
                    <div className="grid grid-cols-8 gap-2 sm:grid-cols-16">
                      {heatmapDays.map((day, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            "group relative h-8 rounded-md border transition-all duration-300 cursor-crosshair",
                            day.active
                              ? day.count >= 4
                                ? "border-indigo-400/50 bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.5)] hover:scale-125 hover:z-10 hover:shadow-[0_0_20px_rgba(99,102,241,0.8)]"
                                : "border-indigo-400/40 bg-indigo-400/80 hover:scale-110 hover:z-10 hover:bg-indigo-400 hover:shadow-[0_0_15px_rgba(99,102,241,0.4)]"
                              : "border-slate-200/80 bg-slate-100/60 dark:border-zinc-800/80 dark:bg-zinc-800/40 hover:bg-slate-200 dark:hover:bg-zinc-700"
                          )}
                          title={`${day.count} updates shipped`}
                        >
                          {/* Tooltip on hover */}
                          <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-1.5 text-[10px] font-bold tracking-wide text-white opacity-0 transition-opacity group-hover:opacity-100 dark:bg-white dark:text-slate-900 whitespace-nowrap shadow-xl">
                            {day.count} updates
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              <section className={sectionClass}>
                <SectionHeader eyebrow="Portfolio" title="Active Ventures" />
                <div className="mt-6 space-y-4">
                  {startups.length > 0 ? (
                    startups.map((s) => (
                      <Link
                        key={s.id}
                        href={`/startups/${s.id}`}
                        className="group flex items-start gap-5 rounded-2xl border border-slate-200/50 bg-white/40 p-5 transition-all hover:border-indigo-500/30 hover:bg-indigo-500/5 hover:shadow-md dark:border-zinc-800/50 dark:bg-zinc-900/40"
                      >
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm transition-transform group-hover:scale-105">
                          {s.logo_url ? (
                            <Image src={s.logo_url} alt={s.name} fill className="object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-500/10 to-purple-500/10">
                              <Rocket className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-lg font-black text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                            {s.name}
                          </h3>
                          <div className="mt-1 flex items-center gap-2">
                            <Badge variant="outline" className="text-[9px] uppercase tracking-wider px-2 py-0 border-indigo-500/20 text-indigo-600 bg-indigo-500/5 dark:text-indigo-400">
                              {s.stage}
                            </Badge>
                          </div>
                          {s.tagline && <p className="mt-2.5 line-clamp-2 text-sm font-medium leading-relaxed text-slate-500 dark:text-zinc-400">{s.tagline}</p>}
                        </div>
                        <ArrowRight className="mt-2 h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1" />
                      </Link>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/20">
                      <Rocket className="h-8 w-8 text-slate-400 mb-2 opacity-50" />
                      <p className="text-sm font-bold text-slate-500">No active ventures listed.</p>
                    </div>
                  )}
                </div>
              </section>
            </div>

            <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
              {!isOwnProfile && currentUser && matchResult && currentUserProfile && (
                <SynergyWidget
                  score={matchResult.score}
                  reasons={matchResult.reasons}
                  userRole={currentUserProfile.role}
                  otherRole={profile.role}
                  userTags={currentUserProfile.tags?.map((t: any) => t.name) || []}
                  otherTags={profile.tags?.map((t: any) => t.name) || []}
                  userLocation={currentUserProfile.location}
                  otherLocation={profile.location}
                  otherOpenToConnect={profile.open_to_connect}
                />
              )}

              {!currentUser && (
                <LockedPanel
                  href={`/login?next=/founders/${profile.id}`}
                  title="Synergy Alignment"
                  text="Sign in to calculate skill overlap, location fit, and role compatibility with this founder."
                  cta="Unlock telemetry"
                />
              )}

              <section className={sideClass}>
                <SectionHeader eyebrow="Expertise" title="Core Signals" compact />
                <div className="mt-5 flex flex-wrap gap-2">
                  {profile.tags?.length ? (
                    profile.tags.map((t: any) => (
                      <Badge key={t.id} variant="outline" className="rounded-lg px-2.5 py-1 text-[10px] font-bold border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50">
                        <Code2 className="mr-1.5 h-3 w-3 text-indigo-500" />
                        {t.name}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-xs font-semibold text-slate-500">No signals broadcasted.</p>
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

const sectionClass = "rounded-3xl border border-white/40 bg-white/30 p-6 sm:p-8 backdrop-blur-2xl shadow-sm dark:border-zinc-800/50 dark:bg-zinc-900/30 transition-all hover:bg-white/40 dark:hover:bg-zinc-900/50";
const sideClass = "rounded-3xl border border-white/40 bg-white/30 p-6 backdrop-blur-2xl shadow-sm dark:border-zinc-800/50 dark:bg-zinc-900/30";

function SectionHeader({ eyebrow, title, compact = false }: { eyebrow: string; title: string; compact?: boolean }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="h-6 w-1 rounded-full bg-indigo-500" />
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">{eyebrow}</p>
        <h2 className={`${compact ? "text-lg" : "text-2xl"} font-display font-black tracking-tight text-slate-900 dark:text-white`}>
          {title}
        </h2>
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value, tone }: { icon: any; label: string; value: string; tone: "indigo" | "emerald" | "orange" | "blue" }) {
  const tones = {
    indigo: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    emerald: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    orange: "text-orange-600 dark:text-orange-400 bg-orange-500/10 border-orange-500/20",
    blue: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
  };
  
  return (
    <div className="rounded-2xl border border-slate-200/50 bg-white/50 p-3.5 dark:border-zinc-800/50 dark:bg-zinc-900/50 backdrop-blur-md shadow-sm transition-transform hover:scale-105">
      <div className={cn("inline-flex p-2 rounded-xl border mb-2", tones[tone])}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-[9px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400">{label}</p>
      <p className="mt-0.5 truncate text-sm font-black text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}

function LockedPanel({ href, title, text, cta }: { href: string; title: string; text: string; cta: string }) {
  return (
    <section className="rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 p-6 backdrop-blur-2xl relative overflow-hidden group">
      <div className="absolute -right-10 -top-10 h-32 w-32 bg-indigo-500/20 blur-[50px] rounded-full group-hover:bg-indigo-500/30 transition-colors" />
      <div className="mb-4 flex items-center gap-3 relative z-10">
        <div className="rounded-xl bg-indigo-500/10 p-2.5 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
          <Lock className="h-4 w-4" />
        </div>
        <h2 className="font-display text-lg font-black text-slate-900 dark:text-white">{title}</h2>
      </div>
      <p className="text-xs font-semibold leading-relaxed text-slate-600 dark:text-zinc-400 relative z-10">{text}</p>
      <Button asChild className="mt-5 w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/10 relative z-10">
        <Link href={href}>{cta}</Link>
      </Button>
    </section>
  );
}

function isSvgImage(src?: string | null) {
  return !!src && (src.includes(".svg") || src.includes("/svg?"));
}

