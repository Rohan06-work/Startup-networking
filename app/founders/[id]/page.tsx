import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin, Briefcase, ArrowRight, Award,
  Twitter, Linkedin, Globe, Calendar, Code2,
  Rocket, Star, CheckCircle2, Users, Zap, TrendingUp
} from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { profileRepository, startupRepository } from "@/src/config/dependencies";
import { Badge } from "@/components/shared/Badge";
import { formatDate } from "@/lib/utils/helpers";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getConnectionStatus } from "@/lib/queries/founder.queries";
import { FounderActionButtons } from "@/components/founders/FounderActionButtons";

interface FounderProfilePageProps {
  params: Promise<{ id: string }>;
}

export default async function FounderProfilePage({ params }: FounderProfilePageProps) {
  const { id } = await params;
  const profile = await profileRepository.getProfileById(id);

  if (!profile) notFound();

  const startups = await startupRepository.getStartupsByOwner(id);
  const currentUser = await getCurrentUser();
  const isOwnProfile = currentUser?.id === profile.id;
  const connectionStatus =
    currentUser && !isOwnProfile
      ? await getConnectionStatus(currentUser.id, profile.id)
      : "none";

  const socialLinks = [
    { href: profile.twitter_handle ? `https://x.com/${profile.twitter_handle}` : null, icon: Twitter, label: "X / Twitter" },
    { href: profile.linkedin_url ?? null, icon: Linkedin, label: "LinkedIn" },
    { href: profile.website ?? null, icon: Globe, label: "Website" },
  ].filter((s) => s.href);

  return (
    <div className="relative flex min-h-screen flex-col bg-background overflow-hidden">
      {/* Ambient */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 inset-x-0 h-[600px] bg-gradient-to-b from-violet-50/70 via-blue-50/20 to-transparent dark:from-violet-950/20 dark:via-blue-950/5 dark:to-transparent" />
        <div className="absolute -top-40 -left-40 h-[700px] w-[700px] rounded-full bg-violet-400/10 blur-[150px] dark:bg-violet-500/8" />
        <div className="absolute top-60 -right-40 h-[500px] w-[500px] rounded-full bg-indigo-400/8 blur-[130px]" />
      </div>

      <Navbar />

      <main className="flex-1 pt-28 pb-24 relative z-10">
        <div className="mx-auto max-w-5xl px-6">

          {/* ── Hero Header ─────────────────────────────────────────────── */}
          <div className="rounded-[2.5rem] border border-border/70 dark:border-white/10 bg-card/70 dark:bg-white/[0.03] backdrop-blur-xl p-8 md:p-12 mb-8 relative overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-50/50 via-transparent to-indigo-50/30 dark:from-violet-950/20 dark:via-transparent dark:to-indigo-950/10" />
            <div className="pointer-events-none absolute top-0 right-0 h-60 w-60 rounded-full bg-violet-400/10 blur-[80px]" />

            <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="absolute -inset-2 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-[2.5rem] blur opacity-20" />
                <div className="relative h-40 w-40 rounded-3xl border-2 border-violet-500/30 overflow-hidden">
                  {profile.avatar_url ? (
                    <Image src={profile.avatar_url} alt={profile.full_name || ""} fill className="object-cover" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                      <span className="text-5xl font-black text-white">{profile.username?.[0]?.toUpperCase()}</span>
                    </div>
                  )}
                </div>
                {/* Verified badge */}
                <div className="absolute -bottom-2 -right-2 h-10 w-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center border-2 border-background shadow-lg">
                  <Award className="h-5 w-5 text-white" />
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 pt-2">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white mb-1">
                      {profile.full_name}
                    </h1>
                    <p className="text-lg font-bold text-violet-600 dark:text-violet-400">@{profile.username}</p>
                    {profile.role && (
                      <p className="text-base text-muted-foreground mt-1 capitalize font-medium">{profile.role}</p>
                    )}
                  </div>
                  {/* Social icons */}
                  <div className="flex items-center gap-2">
                    {socialLinks.map(({ href, icon: Icon, label }) => (
                      <a
                        key={label}
                        href={href!}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="h-11 w-11 flex items-center justify-center rounded-xl border border-border/80 dark:border-white/10 bg-white/60 dark:bg-white/5 text-muted-foreground hover:text-violet-600 dark:hover:text-violet-400 hover:border-violet-500/40 transition-all"
                      >
                        <Icon className="h-5 w-5" />
                      </a>
                    ))}
                  </div>
                </div>

                {/* Meta */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
                  {profile.location && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-violet-500" /> {profile.location}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-violet-500" /> Joined {formatDate(profile.created_at)}
                  </span>
                  {startups.length > 0 && (
                    <span className="flex items-center gap-1.5">
                      <Rocket className="h-4 w-4 text-violet-500" /> {startups.length} startup{startups.length > 1 ? "s" : ""}
                    </span>
                  )}
                </div>

                {/* Action buttons */}
                <FounderActionButtons
                  founderId={profile.id}
                  isOwnProfile={Boolean(isOwnProfile)}
                  initialConnectionStatus={connectionStatus}
                />
              </div>
            </div>
          </div>

          {/* ── Content grid ─────────────────────────────────────────────── */}
          <div className="grid md:grid-cols-3 gap-6">
            {/* Left: Bio + Startups */}
            <div className="md:col-span-2 space-y-6">

              {/* Bio */}
              <section className="rounded-[2rem] border border-border/70 dark:border-white/10 bg-card/60 dark:bg-white/[0.02] p-8 backdrop-blur-xl">
                <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 mb-5">
                  <Star className="h-5 w-5 text-amber-500" /> About
                </h2>
                <p className="text-muted-foreground leading-relaxed text-base">
                  {profile.bio || "No bio provided yet. This founder is busy building! 🚀"}
                </p>
              </section>

              {/* Startups */}
              <section className="rounded-[2rem] border border-border/70 dark:border-white/10 bg-card/60 dark:bg-white/[0.02] p-8 backdrop-blur-xl">
                <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 mb-5">
                  <Rocket className="h-5 w-5 text-violet-500" /> Startups
                </h2>
                {startups.length > 0 ? (
                  <div className="space-y-4">
                    {startups.map((s) => (
                      <Link
                        key={s.id}
                        href={`/startups/${s.id}`}
                        className="group flex items-start gap-5 p-5 rounded-2xl border border-border/70 dark:border-white/8 bg-muted/20 dark:bg-white/[0.02] hover:border-violet-500/40 hover:bg-violet-50/30 dark:hover:bg-violet-950/20 transition-all"
                      >
                        <div className="h-16 w-16 rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/40 dark:to-indigo-950/40 flex items-center justify-center shrink-0 relative overflow-hidden">
                          {s.logo_url ? (
                            <Image src={s.logo_url} alt={s.name} fill className="object-cover" />
                          ) : (
                            <Rocket className="h-7 w-7 text-violet-500 group-hover:scale-110 transition-transform" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                            {s.name}
                          </h3>
                          <p className="text-sm font-semibold text-violet-600 dark:text-violet-400 capitalize mb-2">{s.stage} Stage</p>
                          {s.tagline && <p className="text-sm text-muted-foreground line-clamp-2">{s.tagline}</p>}
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-violet-500 group-hover:translate-x-1 transition-all mt-1 shrink-0" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground italic">No startups linked yet.</p>
                )}
              </section>
            </div>

            {/* Right: Sidebar */}
            <div className="space-y-6">
              {/* Looking For */}
              <div className="rounded-[2rem] border border-violet-200/50 dark:border-violet-800/20 bg-gradient-to-br from-violet-50/60 to-indigo-50/40 dark:from-violet-950/20 dark:to-indigo-950/15 p-7">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 mb-5">
                  <Briefcase className="h-5 w-5 text-violet-500" /> Looking For
                </h3>
                <div className="space-y-3">
                  {["Collaborations", "Mentorship", "Opportunities"].map((item) => (
                    <div key={item} className="flex items-center gap-3 p-3 rounded-xl bg-white/70 dark:bg-white/5 border border-violet-100/60 dark:border-white/5">
                      <CheckCircle2 className="h-4 w-4 text-violet-500 shrink-0" />
                      <span className="text-sm font-semibold text-slate-800 dark:text-white">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Expertise Tags */}
              <div className="rounded-[2rem] border border-border/70 dark:border-white/10 bg-card/60 dark:bg-white/[0.02] p-7">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 mb-5">
                  <Code2 className="h-5 w-5 text-violet-500" /> Expertise
                </h3>
                <div className="flex flex-wrap gap-2">
                  {["Fullstack", "Product Design", "AI/ML", "Strategy", "Growth"].map((skill: string) => (
                    <span
                      key={skill}
                      className="px-3.5 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200/50 dark:border-violet-800/30 text-sm font-semibold text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-900/40 transition-colors cursor-default"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Activity Stats */}
              <div className="rounded-[2rem] border border-border/70 dark:border-white/10 bg-card/60 dark:bg-white/[0.02] p-7 space-y-4">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-violet-500" /> Activity
                </h3>
                {[
                  { icon: Rocket, label: "Startups", value: startups.length },
                  { icon: Users, label: "Network", value: "Growing" },
                  { icon: Zap, label: "Status", value: "Active" },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Icon className="h-4 w-4 text-violet-500" /> {label}
                    </span>
                    <span className="font-black text-slate-900 dark:text-white">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
