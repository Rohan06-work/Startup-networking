import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Globe, MapPin, Users, Calendar, Briefcase, ExternalLink } from "lucide-react";
import { getStartupById } from "@/lib/queries/startup.queries";
import { getJobsByStartup } from "@/lib/queries/job.queries";
import { Badge } from "@/components/shared/Badge";
import { Avatar } from "@/components/shared/Avatar";
import { formatDate } from "@/lib/utils/helpers";

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const startup = await getStartupById(id);
  if (!startup) return { title: "Not Found" };
  return { title: startup.name, description: startup.tagline ?? startup.description?.slice(0, 160) };
}

export default async function StartupDetailPage({ params }: Props) {
  const { id } = await params;
  const startup = await getStartupById(id);
  if (!startup) notFound();

  const jobs = await getJobsByStartup(startup.id);

  const STAGE_LABELS: Record<string, string> = { idea: "Idea", "pre-seed": "Pre-seed", seed: "Seed", "series-a": "Series A", "series-b": "Series B", growth: "Growth" };

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      {/* Header */}
      <div className="flex items-start gap-5">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border bg-muted">
          {startup.logo_url ? <Image src={startup.logo_url} alt={startup.name} fill className="object-cover" sizes="80px" /> : <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-brand-600">{startup.name[0]}</div>}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">{startup.name}</h1>
              {startup.tagline && <p className="mt-1 text-muted-foreground">{startup.tagline}</p>}
            </div>
            {startup.stage && <Badge variant="secondary">{STAGE_LABELS[startup.stage] ?? startup.stage}</Badge>}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {startup.industry && <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{startup.industry}</span>}
            {startup.team_size && <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{startup.team_size} team</span>}
            {startup.website && <a href={startup.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-foreground transition-colors"><Globe className="h-3.5 w-3.5" />Website<ExternalLink className="h-3 w-3" /></a>}
            <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />Joined {formatDate(startup.created_at)}</span>
          </div>
        </div>
      </div>

      {/* Founder */}
      <div className="mt-8 flex items-center gap-3 rounded-xl border bg-card p-4">
        <Avatar src={startup.owner?.avatar_url} name={startup.owner?.full_name} size="md" />
        <div>
          <p className="text-sm font-medium">{startup.owner?.full_name}</p>
          <Link href={`/founders/${startup.owner?.username}`} className="text-xs text-brand-600 hover:text-brand-700">@{startup.owner?.username}</Link>
        </div>
        <span className="ml-auto text-xs text-muted-foreground">Founder</span>
      </div>

      {/* Description */}
      {startup.description && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold">About</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">{startup.description}</p>
        </div>
      )}

      {/* Open Roles */}
      {jobs.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-semibold">Open Roles ({jobs.length})</h2>
          <div className="mt-4 space-y-3">
            {jobs.filter((j) => j.status === "open").map((job) => (
              <Link key={job.id} href={`/jobs/${job.id}`} className="flex items-center justify-between rounded-xl border bg-card p-4 hover:bg-muted/50 transition-colors">
                <div>
                  <p className="text-sm font-medium">{job.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{job.type} · {job.is_remote ? "Remote" : job.location}</p>
                </div>
                <ArrowIcon />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ArrowIcon() {
  return <svg className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>;
}
