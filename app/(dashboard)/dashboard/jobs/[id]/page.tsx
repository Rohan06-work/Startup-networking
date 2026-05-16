import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Clock, Banknote, ArrowLeft } from "lucide-react";
import { getJobById, getUserApplication } from "@/lib/queries/job.queries";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { Badge } from "@/components/shared/Badge";
import { formatSalary, formatEquity, formatDate } from "@/lib/utils/helpers";
import { ApplicationFormClient } from "./application-form";

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const job = await getJobById(id);
  if (!job) return { title: "Not Found" };
  return { title: `${job.title} at ${job.startup?.name}` };
}

export default async function JobDetailPage({ params }: Props) {
  const { id } = await params;
  const job = await getJobById(id);
  if (!job) notFound();

  const user = await getCurrentUser();
  const existingApp = user ? await getUserApplication(id, user.id) : null;
  const salary = formatSalary(job.salary_min, job.salary_max);
  const equity = formatEquity(job.equity_min, job.equity_max);

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <Link href="/dashboard/jobs" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to jobs
      </Link>

      <div className="flex items-start gap-4">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border bg-muted">
          {job.startup?.logo_url ? <Image src={job.startup.logo_url} alt={job.startup.name} fill className="object-cover" sizes="56px" /> : <div className="flex h-full w-full items-center justify-center text-lg font-bold text-brand-600">{job.startup?.name?.[0]}</div>}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{job.title}</h1>
          <Link href={`/dashboard/startups/${job.startup?.id}`} className="mt-1 text-sm text-brand-600 hover:text-brand-700">{job.startup?.name}</Link>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Badge variant="secondary">{job.type.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())}</Badge>
        {job.is_remote && <Badge variant="success">Remote</Badge>}
        {job.location && !job.is_remote && <Badge variant="outline"><MapPin className="mr-1 h-3 w-3" />{job.location}</Badge>}
        {salary !== "Undisclosed" && <Badge variant="outline"><Banknote className="mr-1 h-3 w-3" />{salary}</Badge>}
        {equity && <Badge variant="outline">{equity} equity</Badge>}
      </div>

      <div className="mt-1 text-xs text-muted-foreground">Posted {formatDate(job.created_at)}</div>

      {job.description && (
        <div className="mt-8 prose prose-sm max-w-none text-muted-foreground">
          <h2 className="text-lg font-semibold text-foreground">Description</h2>
          <p className="mt-3 whitespace-pre-wrap leading-relaxed">{job.description}</p>
        </div>
      )}

      {/* Application Section */}
      <div className="mt-10 rounded-2xl border bg-card p-6">
        {existingApp ? (
          <div className="text-center py-4">
            <p className="text-sm font-medium">You&apos;ve already applied</p>
            <p className="mt-1 text-xs text-muted-foreground">Status: <Badge variant={(existingApp as any).status === "accepted" ? "success" : (existingApp as any).status === "rejected" ? "danger" : "secondary"}>{(existingApp as any).status}</Badge></p>
          </div>
        ) : user ? (
          <ApplicationFormClient jobId={id} />
        ) : (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">Sign in to apply for this role</p>
            <Link href={`/login?next=/dashboard/jobs/${id}`} className="mt-3 inline-block rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-700">Sign in</Link>
          </div>
        )}
      </div>
    </div>
  );
}
