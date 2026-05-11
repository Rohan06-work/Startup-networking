import Link from "next/link";
import Image from "next/image";
import { MapPin, Users, Briefcase } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { cn, truncate } from "@/lib/utils/helpers";
import type { StartupWithOwner } from "@/types/app.types";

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
  className?: string;
}

export function StartupCard({ startup, className }: StartupCardProps) {
  return (
    <Link
      href={`/dashboard/startups/${startup.id}`}
      className={cn(
        "group flex flex-col rounded-2xl border bg-card p-6 transition-all hover:shadow-md hover:-translate-y-0.5",
        className
      )}
    >
      <div className="flex items-start gap-4">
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
          {startup.tags?.slice(0, 3).map((t: { tag: { id: string; name: string } }) => (
            <Badge key={t.tag.id} variant="outline" className="text-xs">
              {t.tag.name}
            </Badge>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground shrink-0 ml-2">
          {((startup as any).open_jobs?.[0]?.count ?? 0) > 0 && (
            <span className="flex items-center gap-1">
              <Briefcase className="h-3 w-3" />
              {(startup as any).open_jobs[0].count}
            </span>
          )}
          {((startup as any).members?.[0]?.count ?? 0) > 0 && (
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {(startup as any).members[0].count}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
