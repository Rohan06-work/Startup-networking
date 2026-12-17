import Link from "next/link";
import { Sparkles, CheckCircle, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/helpers";
import type { Profile } from "@/types/app.types";

interface DashboardWelcomeHeaderProps {
  profile: Profile;
  billingTier: string;
  isAdmin: boolean;
  timeGreeting: string;
  todayDateFormatted: string;
  startupsCount?: number;
}

export function DashboardWelcomeHeader({
  profile,
  billingTier,
  isAdmin,
  timeGreeting,
  todayDateFormatted,
  startupsCount,
}: DashboardWelcomeHeaderProps) {
  const isPro = billingTier === "founder" || billingTier === "pro" || billingTier === "enterprise";
  const pulseLabel =
    typeof startupsCount === "number" && startupsCount > 0
      ? `Network Pulse: ${startupsCount.toLocaleString()} Active Startups`
      : "Network Pulse: Live Ecosystem";

  return (
    <header className="mb-8 relative overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between relative z-10">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-foreground">
              <span className="relative flex h-2 w-2">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              {profile.role === "investor" ? "Investor Dealroom" : profile.role === "candidate" ? "Builder Workspace" : "Founder Console"}
            </span>

            {profile.verification_status === "trusted" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <CheckCircle className="h-3.5 w-3.5" /> Verified
              </span>
            )}
          </div>
          
          <div>
            <h1 className="font-display text-3xl font-black tracking-tight text-foreground sm:text-4xl">
              {timeGreeting}, {profile.full_name?.split(" ")[0] || "Builder"}
            </h1>
            <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground mt-1">
              <span>{todayDateFormatted}</span>
              <span>•</span>
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {pulseLabel}
              </span>
            </div>
          </div>
          <p className="text-muted-foreground text-sm sm:text-base font-medium max-w-2xl leading-relaxed">
            {profile.role === "investor" 
              ? "Your dealflow queue and high-signal stealth launch metrics are indexed and updated in real time."
              : profile.role === "candidate"
              ? `Your verified proof-of-work and high-trust job matches are synchronized${typeof startupsCount === "number" && startupsCount > 0 ? ` across ${startupsCount.toLocaleString()} live startups.` : " across the live ecosystem."}`
              : "Ecosystem command dashboard is indexed and running. Verify warm outreach matches and metrics in real time."}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {profile.role === "investor" ? (
            <>
              <Link href="/dashboard/startups">
                <Button variant="outline" className="h-10 rounded-xl border-border bg-card px-5 font-semibold hover:bg-muted transition-colors">
                  Discover Dealflow
                </Button>
              </Link>
              <Link href="/dashboard/warm-intros">
                <Button className="h-10 rounded-xl px-5 font-semibold bg-foreground text-background hover:opacity-90 dark:bg-white dark:text-black transition-opacity">
                  Warm Intros Queue
                </Button>
              </Link>
            </>
          ) : profile.role === "candidate" ? (
            <>
              <Link href="/dashboard/jobs">
                <Button className="h-10 rounded-xl px-5 font-semibold bg-foreground text-background hover:opacity-90 dark:bg-white dark:text-black transition-opacity">
                  Browse Transparent Jobs
                </Button>
              </Link>
              <Link href="/dashboard/settings">
                <Button variant="outline" className="h-10 rounded-xl border-border bg-card px-5 font-semibold hover:bg-muted transition-colors">
                  Edit Profile
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/dashboard/jobs/new">
                <Button variant="outline" className="h-10 rounded-xl border-border bg-card px-5 font-semibold hover:bg-muted transition-colors">
                  Post a Job
                </Button>
              </Link>
              <Link href="/dashboard/startups/new">
                <Button className="h-10 rounded-xl px-5 font-semibold bg-foreground text-background hover:opacity-90 dark:bg-white dark:text-black transition-opacity">
                  Launch Startup
                </Button>
              </Link>
            </>
          )}
          {isAdmin && (
            <Link href="/dashboard/admin">
              <Button variant="outline" className="h-10 rounded-xl border-border bg-card font-semibold hover:bg-muted transition-colors">
                <Shield className="mr-2 h-4 w-4 text-muted-foreground" /> Admin Panel
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
