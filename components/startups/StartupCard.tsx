import Link from "next/link";
import Image from "next/image";
import { MapPin, Users, Briefcase, Zap } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { cn, truncate } from "@/lib/utils/helpers";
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
      href={`/dashboard/startups/${startup.id}`}
      className={cn(
        "group flex flex-col rounded-2xl border bg-card p-6 transition-all hover:shadow-md hover:-translate-y-0.5",
        className
      )}
    >
      <div className="flex items-start gap-4">
        {synergyScore !== undefined && (
          <div className="absolute top-4 right-4 flex flex-col items-end gap-1 z-10">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 backdrop-blur-md text-primary border border-primary/20 shadow-lg shadow-primary/5 group/synergy relative">
              <Zap className="h-3 w-3 fill-primary animate-pulse" />
              <span className="text-[11px] font-bold tracking-tight">{Math.round(synergyScore * 100)}%</span>
              
              {synergyReasons && synergyReasons.length > 0 && (
                <div className="absolute top-full right-0 mt-2 w-48 p-3 rounded-2xl bg-card/95 backdrop-blur-xl border border-primary/20 shadow-2xl opacity-0 scale-95 pointer-events-none group-hover/synergy:opacity-100 group-hover/synergy:scale-100 transition-all duration-200 origin-top-right z-50">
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
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border bg-muted">
          {startup.logo_url ? (
            <Image
              src={startup.logo_url}
              alt={startup.name}
              fill
              className="object-cover"
              sizes="56px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xl font-bold text-brand-600">
              {startup.name[0]}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-foreground group-hover:text-brand-600 transition-colors truncate">
              {startup.name}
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
        <p className="mt-4 text-sm text-muted-foreground leading-relaxed line-clamp-2">
          {truncate(startup.description, 160)}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between">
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
