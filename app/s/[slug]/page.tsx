import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Globe, Users, Calendar, Briefcase, ArrowRight, Zap } from "lucide-react";
import { getStartupBySlug } from "@/lib/queries/startup.queries";
import { getJobsByStartup } from "@/lib/queries/job.queries";
import { Badge } from "@/components/shared/Badge";
import { Avatar } from "@/components/shared/Avatar";
import { formatDate, formatSalary, cleanImageSrc } from "@/lib/utils/helpers";

interface Props { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const startup = await getStartupBySlug(slug);
  if (!startup) return { title: "Not Found" };
  return {
    title: `${startup.name} — StartupSync`,
    description: startup.tagline ?? startup.description?.slice(0, 160),
    openGraph: { title: startup.name, description: startup.tagline ?? undefined, type: "website" },
  };
}

export default async function PublicStartupPage({ params }: Props) {
  const { slug } = await params;
  const startup = await getStartupBySlug(slug);
  if (!startup || !startup.is_published) notFound();

  const jobs = await getJobsByStartup(startup.id);
  const openJobs = jobs.filter((j) => j.status === "open");
  const STAGE_LABELS: Record<string, string> = { idea: "Idea", "pre-seed": "Pre-seed", seed: "Seed", "series-a": "Series A", "series-b": "Series B", growth: "Growth" };

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-600"><Zap className="h-3 w-3 text-white" /></div>
            StartupSync
          </Link>
          <Link href="/signup" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors">Join</Link>
        </div>
      </nav>

      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="flex items-start gap-5">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border bg-muted">
            {startup.logo_url ? (
              <Image
                src={cleanImageSrc(startup.logo_url)}
                alt={startup.name}
                fill
                className="object-cover"
                sizes="80px"
                unoptimized={cleanImageSrc(startup.logo_url).startsWith("data:")}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-brand-600">
                {startup.name[0]}
              </div>
            )}
          </div>
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">{startup.name}</h1>
            {startup.tagline && <p className="mt-2 text-lg text-muted-foreground">{startup.tagline}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {startup.stage && <Badge variant="secondary">{STAGE_LABELS[startup.stage]}</Badge>}
              {startup.industry && <Badge variant="outline">{startup.industry}</Badge>}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
          {startup.website && <a href={startup.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-foreground"><Globe className="h-3.5 w-3.5" />Website</a>}
          {startup.team_size && <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{startup.team_size} team</span>}
          <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />Since {formatDate(startup.created_at)}</span>
        </div>

        {/* Founder */}
        <div className="mt-8 flex items-center gap-3">
          <Avatar src={startup.owner?.avatar_url} name={startup.owner?.full_name} size="md" />
          <div>
            <p className="text-sm font-medium">{startup.owner?.full_name}</p>
            <p className="text-xs text-muted-foreground">Founder</p>
          </div>
        </div>

        {startup.description && (
          <div className="mt-10">
            <h2 className="text-xl font-semibold">About</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed whitespace-pre-wrap">{startup.description}</p>
          </div>
        )}

        {openJobs.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-semibold">Open Roles ({openJobs.length})</h2>
            <div className="mt-4 space-y-3">
              {openJobs.map((job) => (
                <Link key={job.id} href={`/jobs/${job.id}`} className="flex items-center justify-between rounded-xl border p-5 hover:bg-muted/50 transition-colors group">
                  <div>
                    <p className="font-medium group-hover:text-brand-600 transition-colors">{job.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{job.type} · {job.is_remote ? "Remote" : job.location} · {formatSalary(job.salary_min, job.salary_max, job.location)}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-16 rounded-2xl border bg-card p-8 text-center">
          <h3 className="text-lg font-semibold">Interested in {startup.name}?</h3>
          <p className="mt-2 text-sm text-muted-foreground">Join StartupSync to connect with the team and apply for open roles.</p>
          <Link href="/signup" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
            Get started <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
