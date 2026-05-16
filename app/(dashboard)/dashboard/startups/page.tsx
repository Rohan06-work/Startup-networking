import { Rocket, Plus, Globe, Users, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import * as motion from "framer-motion/m";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { startupRepository } from "@/src/config/dependencies";
import Image from "next/image";

export default async function DashboardStartupsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const startups = await startupRepository.getStartupsByOwner(user.id);

  return (
    <div className="max-w-6xl mx-auto py-8 px-6 lg:px-8">
      <div className="flex items-center justify-between mb-8">
        <div className="text-left">
          <h1 className="text-3xl font-bold text-white tracking-tight">My Startups</h1>
          <p className="text-muted-foreground mt-1">Manage and track your startup ventures.</p>
        </div>
        <Link href="/dashboard/startups/new">
          <Button className="rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold shadow-lg shadow-brand-500/20 interactive-scale">
            <Plus className="mr-2 h-4 w-4" /> Create Startup
          </Button>
        </Link>
      </div>

      {startups.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2">
          {startups.map((startup) => (
            <div
              key={startup.id}
              className="glass-panel rounded-3xl p-6 border border-white/5 hover:border-brand-500/30 transition-all group text-left"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="h-16 w-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-brand-500/10 group-hover:border-brand-500/30 transition-all overflow-hidden relative">
                  {startup.logo_url ? <Image src={startup.logo_url} alt={startup.name} fill className="object-cover" /> : <Rocket className="h-8 w-8 text-brand-400" />}
                </div>
                <div className="flex gap-2">
                  <Link href={`/dashboard/startups/${startup.id}`}>
                    <Button variant="ghost" size="icon" className="rounded-xl hover:bg-white/5 text-muted-foreground">
                      <Globe className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
              
              <h3 className="text-2xl font-bold text-white group-hover:text-brand-400 transition-colors">{startup.name}</h3>
              <p className="text-muted-foreground mt-2 line-clamp-2 text-sm">{startup.tagline || startup.description}</p>
              
              <div className="mt-6 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> {startup.member_count} Members</span>
                <span className="flex items-center gap-1.5 capitalize">{startup.stage} Stage</span>
              </div>
              
              <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between">
                <Link href={`/dashboard/startups/${startup.id}`} className="text-sm font-bold text-brand-400 hover:text-brand-300 flex items-center gap-1">
                  Manage Startup <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-12">
          <EmptyState
            icon={<Rocket className="h-12 w-12 text-brand-400" />}
            title="No startups yet"
            description="You haven't created any startups. Launch your first mission today!"
            action={
              <Link href="/dashboard/startups/new">
                <Button className="mt-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white px-8">
                  Get Started
                </Button>
              </Link>
            }
          />
        </div>
      )}
    </div>
  );
}
