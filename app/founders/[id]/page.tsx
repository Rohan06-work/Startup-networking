import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Code2,
  Lock,
  Rocket,
  ShieldCheck,
  Trophy,
  GitPullRequest,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { profileRepository, platformIntelligenceService } from "@/src/config/dependencies";
import { Badge } from "@/components/shared/Badge";
import { formatDate, cleanImageSrc } from "@/lib/utils/helpers";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getConnectionStatus } from "@/lib/queries/founder.queries";
import { createClient } from "@/lib/supabase/server";
import { SynergyWidget } from "@/components/founders/SynergyWidget";
import { Button } from "@/components/ui/button";
import { MomentumGraph } from "@/components/dashboard/MomentumGraph";
import { getProfileMomentum } from "@/lib/actions/ai.actions";
import { PublicFounderHero } from "@/components/founders/PublicFounderHero";
import { ProofOfVelocityBento } from "@/components/founders/ProofOfVelocityBento";
import { ProfileViewTracker } from "@/components/founders/ProfileViewTracker";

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
  const [
    { data: rawScoreData },
    momentumDates,
    { data: acceptedBounties }
  ] = await Promise.all([
    supabase
      .from("founder_scores")
      .select("*")
      .eq("profile_id", profile.id)
      .maybeSingle(),
    getProfileMomentum(profile.id),
    (supabase as any)
      .from("bounty_submissions")
      .select("*, bounty:bounties(*)")
      .eq("user_id", profile.id)
      .eq("status", "accepted")
      .limit(3)
  ]);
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
          <ProfileViewTracker profileId={profile.id} />
          {/* Back Navigation */}
          <div className="mb-8">
            <Link
              href={currentUser ? "/dashboard/founders" : "/founders"}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/10 bg-white/40 px-4 py-2 text-[11px] font-black uppercase tracking-widest text-slate-500 transition-all hover:border-indigo-500/30 hover:bg-white/60 hover:text-indigo-600 dark:bg-card/40 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-indigo-400 backdrop-blur-md"
            >
              <ArrowRight className="h-3.5 w-3.5 rotate-180" />
              {currentUser ? "Founders Hub" : "Directory"}
            </Link>
          </div>

          <PublicFounderHero
            profile={profile}
            scoreData={scoreData}
            startupsCount={startups.length}
            isOwnProfile={Boolean(isOwnProfile)}
            isAuthenticated={Boolean(currentUser)}
            connectionStatus={connectionStatus}
          />


          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-6">
              <section className={sectionClass}>
                <SectionHeader eyebrow="Profile" title="Narrative" />
                <p className="mt-5 text-base leading-relaxed text-slate-600 dark:text-zinc-300 font-medium">
                  {profile.bio || "This builder hasn't published their ecosystem narrative yet."}
                </p>
              </section>

              <div className="relative z-10">
                <MomentumGraph dates={momentumDates} />
              </div>

              <section className={sectionClass}>
                <SectionHeader eyebrow="Portfolio" title="Active Ventures" />
                <div className="mt-6 space-y-4">
                  {startups.length > 0 ? (
                    startups.map((s: any) => (
                      <Link
                        key={s.id}
                        href={`/startups/${s.id}`}
                        className="group flex items-start gap-5 rounded-2xl border border-slate-200/50 bg-white/40 p-5 transition-all hover:border-indigo-500/30 hover:bg-indigo-500/5 hover:shadow-md dark:border-border/50 dark:bg-card/40"
                      >
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm transition-transform group-hover:scale-105">
                          {s.logo_url ? (
                            <Image
                              src={cleanImageSrc(s.logo_url)}
                              alt={s.name}
                              fill
                              className="object-cover"
                              unoptimized={cleanImageSrc(s.logo_url).startsWith("data:")}
                            />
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
                        <ArrowRight className="mt-2 h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                      </Link>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800 bg-slate-50/50 dark:bg-card/20">
                      <Rocket className="h-8 w-8 text-muted-foreground mb-2 opacity-50" />
                      <p className="text-sm font-bold text-slate-500">No active ventures listed.</p>
                    </div>
                  )}
                </div>
              </section>

              <ProofOfVelocityBento
                username={profile.username}
                fullName={profile.full_name || profile.username}
                trustScore={scoreData?.score ? Math.round(scoreData.score) : 0}
                buildStreakDays={scoreData?.build_streak_days ?? 0}
                totalCommitsLast90Days={scoreData?.github_commits_30d ?? 0}
                skills={Array.isArray(profile.skills) ? profile.skills : []}
                verificationStatus={profile.verification_status}
                openToConnect={Boolean(profile.open_to_connect)}
                pinnedProjects={startups.slice(0, 2).map((s: any) => ({
                  title: s.name,
                  description: s.tagline || s.description || "",
                  liveUrl: s.website || null,
                  repoUrl: null,
                  stack: [s.industry, s.stage].filter(Boolean),
                }))}
                bountiesCompleted={acceptedBounties?.length || 0}
              />

              <section className={sectionClass}>
                <SectionHeader eyebrow="Caliber" title="Proof-of-Execution" />
                <div className="mt-5 space-y-3">
                  {acceptedBounties && acceptedBounties.length > 0 ? (
                    acceptedBounties.map((sub: any) => (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between p-4 rounded-2xl bg-white/40 dark:bg-card/40 border border-slate-200/50 dark:border-border/50 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                            <GitPullRequest className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="font-bold text-foreground block">
                              {sub.bounty?.title || "Engineering Bounty Solved"}
                            </span>
                            <span className="text-muted-foreground text-[11px]">
                              Verified PR Merge{sub.bounty?.reward_amount ? ` · ${sub.bounty.reward_currency || "USD"} ${sub.bounty.reward_amount.toLocaleString()}` : ""}
                            </span>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400">
                          +250 XP
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/30 dark:bg-card/30 border border-border/50 text-xs text-muted-foreground">
                      <ShieldCheck className="h-4 w-4 text-blue-500 shrink-0" />
                      <span>Verified StartupSync builder standing • Ready for Proof-of-Execution challenges</span>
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
                      <Badge key={t.id} variant="outline" className="rounded-lg px-2.5 py-1 text-[10px] font-bold border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-card/50">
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

const sectionClass = "rounded-3xl border border-white/40 bg-white/30 p-6 sm:p-8 backdrop-blur-2xl shadow-sm dark:border-border/50 dark:bg-card/30 transition-all hover:bg-white/40 dark:hover:bg-card/80 dark:bg-card/50";
const sideClass = "rounded-3xl border border-white/40 bg-white/30 p-6 backdrop-blur-2xl shadow-sm dark:border-border/50 dark:bg-card/30";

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

function LockedPanel({ href, title, text, cta }: { href: string; title: string; text: string; cta: string }) {
  return (
    <section className="rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 p-6 backdrop-blur-2xl relative overflow-hidden group text-left">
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

