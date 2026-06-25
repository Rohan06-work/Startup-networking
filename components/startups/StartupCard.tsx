import Link from "next/link";
import Image from "next/image";
import { MapPin, Users, Briefcase, Zap, BadgeCheck } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { cn, truncate, cleanImageSrc } from "@/lib/utils/helpers";
import type { StartupWithOwner } from "@/src/domain/entities/Startup";

const STAGE_LABELS: Record<string, string> = {
  idea: "Idea",
  "pre-seed": "Pre-seed",
  seed: "Seed",
  "series-a": "Series A",
  "series-b": "Series B",
  growth: "Growth",
};

interface StartupCardProps {
  startup: StartupWithOwner;
  synergyScore?: number;
  synergyReasons?: string[];
  className?: string;
}

export function StartupCard({ startup, synergyScore, synergyReasons, className }: StartupCardProps) {
  return (
    <Link
      href={`/startups/${startup.id}`}
      className={cn(
        "saas-card saas-card-hover group flex flex-col p-6 relative overflow-hidden",
        className
      )}
    >
      <div className="card-reflection" />
      <div className="flex items-start gap-4">
        {synergyScore !== undefined && (
          <div className="absolute right-4 top-4 z-10 flex flex-col items-end gap-1">
            <div className="group/synergy relative flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-blue-700 shadow-sm backdrop-blur-md">
              <Zap className="h-3 w-3 fill-primary animate-pulse" />
              <span className="text-[11px] font-bold tracking-tight">{Math.round(synergyScore * 100)}%</span>
              
              {synergyReasons && synergyReasons.length > 0 && (
                <div className="absolute top-full right-0 mt-2 w-48 p-3 rounded-2xl bg-card/95 backdrop-blur-xl border border-primary/20 shadow-[0_24px_70px_-48px_rgba(15,23,42,0.35)] opacity-0 scale-95 pointer-events-none group-hover/synergy:opacity-100 group-hover/synergy:scale-100 transition-all duration-200 origin-top-right z-50">
                  <p className="text-[10px] font-bold text-primary uppercase tracking-wider mb-2">Synergy Insights</p>
                  <ul className="space-y-1.5">
                    {synergyReasons.map((reason, i) => (
                      <li key={i} className="text-[10px] leading-tight text-muted-foreground flex gap-1.5">
                        <span className="text-primary mt-1">•</span>
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
        <div className="relative z-10 h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-muted shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          {startup.logo_url ? (
            <Image
              src={cleanImageSrc(startup.logo_url)}
              alt={startup.name}
              fill
              className="object-cover"
              sizes="56px"
              unoptimized={cleanImageSrc(startup.logo_url).startsWith("data:")}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-blue-50 text-xl font-black text-blue-700">
              {startup.name[0]}
            </div>
          )}
        </div>

        <div className="relative z-10 min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-lg font-black tracking-tight text-foreground transition-colors group-hover:text-blue-700 flex items-center gap-1.5">
              {startup.name}
              {startup.owner?.verification_status === "trusted" && (
                <span title="Trusted Startup" className="inline-flex shrink-0">
                  <BadgeCheck className="h-4.5 w-4.5 text-emerald-500 fill-emerald-500/10 shrink-0" />
                </span>
              )}
            </h3>
            {startup.stage && (
              <Badge variant="secondary" className="shrink-0">
                {STAGE_LABELS[startup.stage] ?? startup.stage}
              </Badge>
            )}
          </div>
          {startup.tagline && (
            <p className="mt-0.5 text-sm text-muted-foreground truncate">
              {startup.tagline}
            </p>
          )}
        </div>
      </div>

      {startup.description && (
        <p className="relative z-10 mt-4 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {truncate(startup.description, 160)}
        </p>
      )}

      <div className="relative z-10 mt-5 flex items-center justify-between border-t border-border/60 pt-4">
        <div className="flex flex-wrap gap-1.5">
          {startup.tags?.slice(0, 3).map((t: any) => {
            const tag = t.tag ?? t;
            return (
              <Badge key={tag.id} variant="outline" className="text-xs">
                {tag.name}
              </Badge>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground shrink-0 ml-2">
          {startup.open_jobs_count > 0 && (
            <span className="flex items-center gap-1">
              <Briefcase className="h-3 w-3" />
              {startup.open_jobs_count}
            </span>
          )}
          {startup.member_count > 0 && (
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {startup.member_count}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
