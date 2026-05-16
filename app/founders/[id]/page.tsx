import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { 
  MapPin, Briefcase, ArrowRight, Award,
  Twitter, Linkedin, Globe, Calendar, Code2, 
  Rocket, Star, CheckCircle2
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

  if (!profile) {
    notFound();
  }

  const startups = await startupRepository.getStartupsByOwner(id);
  const currentUser = await getCurrentUser();
  const isOwnProfile = currentUser?.id === profile.id;
  const connectionStatus =
    currentUser && !isOwnProfile
      ? await getConnectionStatus(currentUser.id, profile.id)
      : "none";

  return (
    <div className="flex min-h-screen flex-col bg-background relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-brand-500/10 via-purple-500/5 to-transparent pointer-events-none" />
      <div className="absolute top-[-200px] left-[-100px] w-[800px] h-[800px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <Navbar />
      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-5xl px-6">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row gap-10 items-start mb-16">
            <div className="relative group shrink-0">
              <div className="absolute -inset-1 bg-gradient-to-br from-brand-500 to-purple-600 rounded-[2.5rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
              <div className="relative h-40 w-40 rounded-3xl bg-background border border-white/10 flex items-center justify-center shrink-0 glass-panel overflow-hidden p-2">
                {profile.avatar_url ? (
                  <Image src={profile.avatar_url} alt={profile.full_name || ""} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full rounded-2xl bg-gradient-to-br from-brand-500/20 to-purple-600/20 flex items-center justify-center">
                    <span className="text-5xl font-bold text-white">{profile.username?.[0].toUpperCase()}</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex-1 w-full pt-2 text-left">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white flex items-center gap-3">
                    {profile.full_name}
                    <Award className="h-8 w-8 text-brand-400" />
                  </h1>
                  <p className="text-xl text-brand-300 mt-2 font-medium">@{profile.username}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8">
                {profile.location && <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {profile.location}</span>}
                <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> Joined {formatDate(profile.created_at)}</span>
              </div>
              
              <div className="flex flex-wrap items-center gap-4">
                <FounderActionButtons
                  founderId={profile.id}
                  isOwnProfile={Boolean(isOwnProfile)}
                  initialConnectionStatus={connectionStatus}
                />
                <div className="ml-auto md:ml-4 flex items-center gap-2">
                  {profile.twitter_handle && (
                    <a
                      href={`https://x.com/${profile.twitter_handle}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-12 w-12 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-all interactive-scale"
                      aria-label="X profile"
                    >
                      <Twitter className="h-5 w-5" />
                    </a>
                  )}
                  {profile.linkedin_url && (
                    <a
                      href={profile.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-12 w-12 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-all interactive-scale"
                      aria-label="LinkedIn profile"
                    >
                      <Linkedin className="h-5 w-5" />
                    </a>
                  )}
                  {profile.website && (
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-12 w-12 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-all interactive-scale"
                      aria-label="Website"
                    >
                      <Globe className="h-5 w-5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Left Column */}
            <div className="md:col-span-2 space-y-8">
              {/* About Section */}
              <section className="p-8 rounded-[2rem] glass-panel text-left">
                <h2 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
                  <Star className="h-5 w-5 text-brand-400" /> Bio
                </h2>
                <div className="prose prose-zinc dark:prose-invert max-w-none text-muted-foreground leading-relaxed text-lg">
                  <p>{profile.bio || "No bio provided yet."}</p>
                </div>
              </section>

              {/* Startup Experience */}
              <section className="p-8 rounded-[2rem] glass-panel text-left">
                <h2 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
                  <Rocket className="h-5 w-5 text-brand-400" /> Startups
                </h2>
                {startups.length > 0 ? (
                  <div className="space-y-4">
                    {startups.map((s) => (
                      <Link key={s.id} href={`/dashboard/startups/${s.id}`} className="group block p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-brand-500/30 transition-all">
                        <div className="flex items-start gap-5">
                          <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-brand-500/20 to-purple-600/20 border border-brand-500/30 flex items-center justify-center shrink-0 relative overflow-hidden">
                            {s.logo_url ? <Image src={s.logo_url} alt={s.name} fill className="object-cover" /> : <Rocket className="h-8 w-8 text-brand-400 group-hover:scale-110 transition-transform" />}
                          </div>
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-white group-hover:text-brand-400 transition-colors">{s.name}</h3>
                            <p className="text-sm font-medium text-brand-400 mb-3 capitalize">{s.stage} Stage</p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground italic">No startups linked to this profile yet.</p>
                )}
              </section>
            </div>

            {/* Right Column */}
            <div className="space-y-8 text-left">
              {/* Looking For Card */}
              <div className="p-8 rounded-[2rem] bg-gradient-to-br from-brand-500/10 to-purple-600/5 border border-brand-500/20">
                <h3 className="text-lg font-bold mb-5 text-white flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-brand-400" /> Looking For
                </h3>
                <div className="space-y-3">
                  {["Collaborations", "Mentorship", "Opportunities"].map((item) => (
                    <div key={item} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                      <CheckCircle2 className="h-4 w-4 text-brand-400 shrink-0" />
                      <span className="text-sm font-medium text-white">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skills Tags */}
              <div className="p-8 rounded-[2rem] glass-panel">
                <h3 className="text-lg font-bold mb-5 text-white flex items-center gap-2">
                  <Code2 className="h-5 w-5 text-brand-400" /> Expertise
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {["Fullstack", "Product Design", "AI", "Strategy"].map((skill) => (
                    <span key={skill} className="px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/5 text-sm font-medium text-white hover:bg-brand-500/20 hover:border-brand-500/30 transition-colors cursor-default">
                      {skill}
                    </span>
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
