import type { Metadata } from "next";
import Link from "next/link";
import { Search, MapPin, MessageSquare, ChevronDown, Award, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { profileRepository } from "@/src/config/dependencies";
import Image from "next/image";
import type { Profile } from "@/src/domain/entities/Profile";

export const metadata: Metadata = {
  title: "Founders Directory",
  description:
    "Connect with founders, builders, and startup operators. Discover profiles by role, skills, and location.",
  alternates: { canonical: "/founders" },
};

export default async function FoundersDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q : "";

  // Get all profiles (filtering by role=founder could be added to repo)
  const { data: profiles } = await profileRepository.getProfiles({
    search: query,
    limit: 12
  });

  const filters = [
    "Role", "Location", "Skills", "Looking For"
  ];

  return (
    <div className="flex min-h-screen flex-col relative bg-background">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-brand-500/5 via-background to-background pointer-events-none" />
      <div className="absolute top-[-200px] left-[-100px] w-[600px] h-[600px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <Navbar />
      
      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-7xl px-6">
          {/* Header */}
          <div className="max-w-3xl mb-16 text-left">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 text-white">
              Connect with <span className="text-brand-400">visionaries</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Find co-founders, early hires, or investors. Build your network with the world's top builders.
            </p>
          </div>

          {/* Search & Filters */}
          <form action="/founders" className="flex flex-col lg:flex-row gap-4 mb-12">
            <div className="relative flex-1 group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
              <Input 
                name="q"
                defaultValue={query}
                className="pl-14 h-16 rounded-2xl glass-panel border-white/10 text-lg text-white placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-brand-500 transition-all" 
                placeholder="Search founders by name, startup, or skills..." 
              />
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 lg:pb-0 hide-scrollbar items-center">
              {filters.map((filter) => (
                <button 
                  key={filter} 
                  type="button"
                  className="flex items-center gap-2 h-16 px-6 rounded-2xl glass-panel border border-white/5 hover:border-white/20 hover:bg-white/5 text-sm font-medium text-white whitespace-nowrap transition-all interactive-scale"
                >
                  {filter} <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          </form>

          {/* Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2">
            {profiles.map((founder: Profile) => (
              <Link key={founder.id} href={`/founders/${founder.id}`} className="block h-full group">
                <div className="h-full rounded-3xl glass-card p-8 flex flex-col md:flex-row gap-6 relative overflow-hidden transition-all duration-300 border border-white/5 hover:border-brand-500/30 hover:shadow-[0_0_40px_rgba(99,102,241,0.1)]">
                  {/* Hover Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  
                  {/* Avatar */}
                  <div className="shrink-0 relative z-10">
                    <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-brand-500/20 to-purple-600/20 border border-brand-500/30 p-1">
                      <div className="w-full h-full rounded-xl bg-background overflow-hidden relative">
                         {founder.avatar_url ? (
                           <Image src={founder.avatar_url} alt={founder.full_name || ""} fill className="object-cover" />
                         ) : (
                           <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-white bg-white/5 uppercase">
                             {founder.username?.[0]}
                           </div>
                         )}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 relative z-10 text-left">
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="text-2xl font-bold text-white group-hover:text-brand-400 transition-colors flex items-center gap-2">
                          {founder.full_name || founder.username}
                          <Award className="h-5 w-5 text-brand-400" />
                        </h3>
                        <p className="text-brand-300 font-medium capitalize">{founder.role}</p>
                      </div>
                    </div>

                    <p className="mt-3 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                      {founder.bio || "Building the next big thing on StartupSync."}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {["Product", "Engineering", "Design"].map((skill) => (
                        <span key={skill} className="px-3 py-1 rounded-lg bg-white/5 border border-white/5 text-xs font-medium text-white">
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6 pt-5 border-t border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4 shrink-0 text-brand-400" />
                        <span>{founder.location || "Global"}</span>
                      </div>
                      <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 text-sm font-semibold transition-colors">
                        <MessageSquare className="h-4 w-4" /> Connect
                      </button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {profiles.length === 0 && (
            <div className="py-20 text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <p className="text-muted-foreground">No visionaries found matching your search.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
