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
    <div className="flex min-h-screen flex-col bg-background relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-brand-500/10 via-purple-500/5 to-transparent pointer-events-none" />
      <div className="absolute top-[-200px] right-[-100px] w-[800px] h-[800px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <Navbar />
      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-7xl px-6">
          {/* Header Section */}
          <div className="flex flex-col lg:flex-row gap-10 items-start mb-20">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-500 to-purple-600 rounded-[2rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
              <div className="relative h-36 w-36 rounded-3xl bg-background border border-white/10 flex items-center justify-center shrink-0 glass-panel overflow-hidden">
                {startup.logo_url ? (
                  <Image src={startup.logo_url} alt={startup.name} fill className="object-cover" sizes="144px" />
                ) : (
                  <Rocket className="h-16 w-16 text-brand-400 group-hover:scale-110 transition-transform duration-300" />
                )}
              </div>
            </div>
            
            <div className="flex-1 w-full text-left">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div className="flex flex-wrap items-center gap-4">
                  <h1 className="text-5xl font-bold tracking-tight text-white">{startup.name}</h1>
                  <span className="rounded-full bg-green-500/10 px-4 py-1 text-sm font-semibold text-green-400 border border-green-500/20">
                    Hiring
                  </span>
                  <span className="rounded-full bg-blue-500/10 px-4 py-1 text-sm font-semibold text-blue-400 border border-blue-500/20 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Verified
                  </span>
                </div>
                <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/5 text-muted-foreground hover:text-white transition-colors">
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>
              
              <p className="text-xl text-muted-foreground max-w-3xl mb-8 leading-relaxed">
                {startup.tagline || startup.description}
              </p>
              
              <div className="flex flex-wrap items-center gap-4">
                {user ? (
                  <StartupFollowButton startupId={startup.id} initialFollowing={initialFollowing} />
                ) : (
                  <Link href={`/login?next=/startups/${startup.id}`}>
                    <Button size="lg" className="rounded-xl px-8 bg-white text-zinc-950 hover:bg-zinc-200 shadow-lg hover:shadow-white/20 transition-all font-semibold">
                      Sign in to Follow
                    </Button>
                  </Link>
                )}
                {startup.website && (
                  <Button size="lg" variant="outline" className="rounded-xl px-8 border-white/10 hover:bg-white/5 text-white" asChild>
                    <a href={startup.website} target="_blank" rel="noopener noreferrer">
                      Visit Website <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                )}
                {startup.owner && (
                  <Link
                    href={`/dashboard/founders/${startup.owner.username}`}
                    className="ml-auto lg:ml-4 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10 hover:border-white/20"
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
              <section className="p-8 md:p-10 rounded-[2.5rem] glass-panel relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <h2 className="text-2xl font-bold mb-6 text-white relative z-10">About the Startup</h2>
                <div className="prose prose-zinc dark:prose-invert max-w-none text-muted-foreground leading-relaxed relative z-10 text-left">
                  <p className="mb-6 text-lg">
                    {startup.description}
                  </p>
                </div>
              </section>

              {/* Building in Public Timeline */}
              <section className="p-8 md:p-10 rounded-[2.5rem] glass-panel">
                <div className="flex items-center justify-between mb-10">
                  <h2 className="text-2xl font-bold text-white">Building in Public</h2>
                  <div className="h-10 w-10 rounded-full bg-brand-500/10 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-brand-400" />
                  </div>
                </div>
                <div className="relative space-y-10 before:absolute before:inset-0 before:ml-[1.4rem] before:h-full before:w-[2px] before:bg-gradient-to-b before:from-brand-500/50 before:to-transparent text-left">
                  {timeline.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="relative flex items-start gap-8 pl-14 group"
                    >
                      <div className="absolute left-0 flex h-12 w-12 items-center justify-center rounded-full bg-background border-[3px] border-brand-500 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                        <div className="h-3 w-3 rounded-full bg-brand-400" />
                      </div>
                      <div className="flex-1 pt-1">
                        <span className="text-sm font-bold text-brand-400 uppercase tracking-wider">{item.date}</span>
                        <h4 className="text-xl font-bold mt-2 text-white group-hover:text-brand-300 transition-colors">{item.title}</h4>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Team Section */}
              <section className="p-8 md:p-10 rounded-[2.5rem] glass-panel">
                <h2 className="text-2xl font-bold mb-8 text-white">Founders & Team</h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  {startup.owner && (
                    <Link href={`/dashboard/founders/${startup.owner.username}`} className="group flex items-center gap-4 p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-white/10 transition-all text-left">
                      <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-brand-500/20 to-purple-500/20 overflow-hidden relative">
                        {startup.owner.avatar_url && <Image src={startup.owner.avatar_url} alt={startup.owner.full_name || ""} fill className="object-cover" />}
                      </div>
                      <div>
                        <p className="font-bold text-lg text-white group-hover:text-brand-400 transition-colors">{startup.owner.full_name || startup.owner.username}</p>
                        <p className="text-sm text-muted-foreground mt-1">Founder</p>
                      </div>
                      <ArrowRight className="ml-auto h-5 w-5 text-muted-foreground group-hover:text-white group-hover:translate-x-1 transition-all" />
                    </Link>
                  )}
                </div>
              </section>
            </div>

            {/* Right Column: Stats & Jobs */}
            <div className="space-y-8">
              {/* Stats Card */}
              <div className="p-8 rounded-[2rem] glass-panel relative overflow-hidden text-left">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 blur-[50px] rounded-full" />
                <h3 className="text-xl font-bold mb-8 text-white">Startup Metrics</h3>
                <div className="space-y-6 relative z-10">
                  <div className="flex items-center justify-between pb-4 border-b border-white/5">
                    <span className="text-muted-foreground flex items-center gap-3">
                      <Zap className="h-4 w-4 text-brand-400" /> Stage
                    </span>
                    <span className="font-semibold text-white bg-white/5 px-3 py-1 rounded-lg uppercase">{startup.stage}</span>
                  </div>
                  <div className="flex items-center justify-between pb-4 border-b border-white/5">
                    <span className="text-muted-foreground flex items-center gap-3">
                      <Users className="h-4 w-4 text-brand-400" /> Team Size
                    </span>
                    <span className="font-semibold text-white">{startup.member_count} Builders</span>
                  </div>
                  <div className="flex items-center justify-between pb-4 border-b border-white/5">
                    <span className="text-muted-foreground flex items-center gap-3">
                      <MapPin className="h-4 w-4 text-brand-400" /> Industry
                    </span>
                    <span className="font-semibold text-white text-right">{startup.industry}</span>
                  </div>
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-muted-foreground flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-brand-400" /> Founded
                    </span>
                    <span className="font-semibold text-white">{formatDate(startup.created_at)}</span>
                  </div>
                </div>
              </div>

              {/* Hiring Card */}
              <div className="p-8 rounded-[2rem] bg-gradient-to-br from-brand-500/10 to-purple-600/5 border border-brand-500/20 relative overflow-hidden group text-left">
                <div className="absolute inset-0 bg-brand-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="flex items-center gap-3 mb-8 text-brand-400 relative z-10">
                  <Briefcase className="h-6 w-6" />
                  <h3 className="text-xl font-bold text-white">Open Roles</h3>
                </div>
                <div className="space-y-4 relative z-10">
                  {jobs.length > 0 ? (
                    jobs.slice(0, 3).map((job) => (
                      <Link
                        key={job.id}
                        href={`/dashboard/jobs/${job.id}`}
                        className="block rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 hover:bg-white/[0.06] transition-colors"
                      >
                        <p className="text-sm font-semibold text-white">{job.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {job.type} • {job.is_remote ? "Remote" : job.location || "Onsite"}
                        </p>
                      </Link>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No open roles currently listed.</p>
                  )}
                </div>
                <Link href="/dashboard/jobs">
                  <Button className="w-full mt-6 rounded-xl bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/20 font-semibold relative z-10">
                    Explore All Jobs
                  </Button>
                </Link>
              </div>

              {/* Tags */}
              <div className="p-8 rounded-[2rem] glass-panel text-left">
                <h3 className="text-xl font-bold mb-6 text-white">Tags</h3>
                <div className="flex flex-wrap gap-2.5">
                  {startup.tags?.map((t: any) => (
                    <Badge key={t.id} variant="outline" className="px-4 py-2 rounded-xl text-white">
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
