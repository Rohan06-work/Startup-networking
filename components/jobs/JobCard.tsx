import Link from "next/link";
import Image from "next/image";
import { MapPin, Clock, Banknote } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { formatSalary, formatRelativeTime, cn } from "@/lib/utils/helpers";
import type { JobWithStartup } from "@/types/app.types";

const JOB_TYPE_LABELS: Record<string, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  contract: "Contract",
  internship: "Internship",
};

interface JobCardProps {
  job: JobWithStartup;
  className?: string;
}

export function JobCard({ job, className }: JobCardProps) {
  const salary = formatSalary(job.salary_min, job.salary_max);

  return (
    <Link
      href={`/jobs/${job.id}`}
      className={cn(
        "group flex gap-4 rounded-2xl border bg-card p-5 transition-all hover:shadow-md hover:-translate-y-0.5",
        className
      )}
    >
      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border bg-muted">
        {job.startup?.logo_url ? (
          <Image
            src={job.startup.logo_url}
            alt={job.startup.name}
            fill
            className="object-cover"
            sizes="44px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm font-bold text-brand-600">
            {job.startup?.name?.[0]}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-foreground group-hover:text-brand-600 transition-colors">
              {job.title}
            </h3>
            <p className="text-sm text-muted-foreground">{job.startup?.name}</p>
          </div>
          <Badge variant="secondary" className="shrink-0 text-xs">
            {JOB_TYPE_LABELS[job.type] ?? job.type}
          </Badge>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {(job.location || job.is_remote) && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {job.is_remote ? "Remote" : job.location}
            </span>
          )}
          {salary !== "Undisclosed" && (
            <span className="flex items-center gap-1">
              <Banknote className="h-3 w-3" />
              {salary}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatRelativeTime(job.created_at)}
          </span>
        </div>

        {job.tags?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {job.tags.slice(0, 4).map((t: { tag: { id: string; name: string } }) => (
              <Badge key={t.tag.id} variant="outline" className="text-xs">
                {t.tag.name}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
