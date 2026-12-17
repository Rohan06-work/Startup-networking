import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronLeft,
  Clock,
  DollarSign,
  MapPin,
  Rocket,
  Share2,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { cleanImageSrc, formatSalary } from "@/lib/utils/helpers";
import { inferCurrencyFromLocation } from "@/lib/money/compensation";
import { authHref, startupHref } from "@/lib/routes/safe-redirect";
import { Footer } from "@/components/navigation/footer";
import { jobRepository } from "@/src/config/dependencies";
import { formatDistanceToNow } from "date-fns";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getUserApplication } from "@/lib/queries/job.queries";
import { EasyApplyModal } from "@/components/jobs/EasyApplyModal";
import { Button } from "@/components/ui/button";
import { JobQualityScore } from "@/components/jobs/JobQualityScore";
import { EquityFairnessCalculator } from "@/components/jobs/EquityFairnessCalculator";

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
}

function parseJobSections(description: string) {
  const text = description?.trim() ?? "";
  if (!text.startsWith("## ")) return [{ title: "About the Role", content: text }];
  const sections = text
    .split(/\n(?=##\s)/g)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => {
      const [heading, ...rest] = b.split("\n");
      return { title: heading.replace(/^##\s*/, "").trim(), content: rest.join("\n").trim() };
    })
    .filter((s) => s.content);
  return sections.length ? sections : [{ title: "About the Role", content: text }];
}

export async function generateMetadata({ params }: JobDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const job = await jobRepository.getJobById(id);
  if (!job) return { title: "Role Not Found" };
  const company = job.startup?.name || "Startup";
  const salaryText = formatSalary(job.salary_min, job.salary_max, job.location);
  return {
    title: `${job.title} at ${company}`,
    description: `${job.title} (${salaryText}) at ${company} — ${job.is_remote ? "Remote" : job.location || "Flexible"} on StartupSync.`,
    alternates: { canonical: `/jobs/${id}` },
  };
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;
  const job = await jobRepository.getJobById(id);
  if (!job) notFound();

  const user = await getCurrentUser();
  const existingApp = user ? await getUserApplication(id, user.id) : null;
  const descriptionSections = parseJobSections(job.description || "");
  const hasEquity = (job.equity_max ?? 0) > 0 || (job.equity_min ?? 0) > 0;
  const salaryLabel = formatSalary(job.salary_min, job.salary_max, job.location);
  const equityLabel = hasEquity
    ? `${job.equity_min ?? 0}%${job.equity_max && job.equity_max !== job.equity_min ? ` - ${job.equity_max}%` : ""}`
    : "None";

  const isOpen = !job.status || job.status === "open";
  const currencyCode = inferCurrencyFromLocation(job.location);
  const jobJsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description || `${job.title} at ${job.startup?.name || "Startup"}`,
    datePosted: job.created_at,
    employmentType:
      job.type === "full-time"
        ? "FULL_TIME"
        : job.type === "part-time"
        ? "PART_TIME"
        : job.type === "contract"
        ? "CONTRACTOR"
        : "INTERN",
    hiringOrganization: {
      "@type": "Organization",
      name: job.startup?.name || "Startup",
    },
    ...(job.is_remote
      ? { jobLocationType: "TELECOMMUTE" }
      : job.location
      ? {
          jobLocation: {
            "@type": "Place",
            address: { "@type": "PostalAddress", addressLocality: job.location },
          },
        }
      : {}),
    ...(job.salary_min || job.salary_max
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: currencyCode,
            value: {
              "@type": "QuantitativeValue",
              ...(job.salary_min ? { minValue: job.salary_min } : {}),
              ...(job.salary_max ? { maxValue: job.salary_max } : {}),
              unitText: "YEAR",
            },
          },
        }
      : {}),
  };

  const renderApplyModal = (triggerClassName?: string) => (
    <EasyApplyModal
      jobId={id}
      isAuthenticated={Boolean(user)}
      existingApplicationStatus={(existingApp as any)?.status ?? null}
      loginHref={authHref("login", `/jobs/${id}`)}
      jobTitle={job.title}
      companyName={job.startup?.name}
      applicationCount={job.application_count}
      questionnaire={job.questionnaire}
      triggerClassName={triggerClassName}
    />
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jobJsonLd).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <main className="flex-1 pt-28 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between gap-3">
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-card/60 px-4 py-2.5 text-sm font-bold text-muted-foreground transition-colors hover:border-cyan-500/30 hover:text-cyan-600 dark:bg-white/[0.02]"
            >
              <ChevronLeft className="h-4 w-4" />
              All jobs
            </Link>
            <Button variant="ghost" size="icon" className="rounded-xl" aria-label="Share role">
              <Share2 className="h-5 w-5" />
            </Button>
          </div>

          <section className="mb-10 border-b border-border/70 pb-8">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-border bg-card shadow-sm sm:h-28 sm:w-28">
                  {job.startup?.logo_url ? (
                    <Image
                      src={cleanImageSrc(job.startup.logo_url)}
                      alt={job.startup.name}
                      fill
                      className="object-cover"
                      sizes="112px"
                      unoptimized={cleanImageSrc(job.startup.logo_url).startsWith("data:")}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-cyan-500/10">
                      <Rocket className="h-10 w-10 text-cyan-600 dark:text-cyan-400" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="mb-4 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1 text-xs font-black uppercase tracking-wider ${
                        isOpen
                          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${isOpen ? "bg-emerald-500" : "bg-amber-500"}`} />
                      {isOpen ? "Actively hiring" : `Role ${job.status}`}
                    </span>
                    <span className="rounded-lg border border-border bg-card px-3 py-1 text-xs font-black uppercase tracking-wider text-muted-foreground">
                      {job.type}
                    </span>
                    <JobQualityScore 
                      salaryMin={job.salary_min}
                      salaryMax={job.salary_max}
                      equityMin={job.equity_min ? Number(job.equity_min) : null}
                      equityMax={job.equity_max ? Number(job.equity_max) : null}
                      descriptionLength={job.description?.length || 0}
                      tagsCount={job.tags?.length || 0}
                    />
                  </div>

                  <h1 className="max-w-4xl text-balance font-display text-4xl font-black tracking-tight text-slate-950 dark:text-white sm:text-5xl">
                    {job.title}
                  </h1>

                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-muted-foreground">
                    <Link
                      href={startupHref(job.startup?.id)}
                      className="inline-flex items-center gap-1.5 font-bold text-cyan-700 transition-colors hover:text-cyan-600 dark:text-cyan-400"
                    >
                      <Building2 className="h-4 w-4" />
                      {job.startup?.name}
                    </Link>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                      {job.is_remote ? "Remote" : job.location || "Onsite"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                      Posted {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                    </span>
                  </div>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                    {renderApplyModal("group relative inline-flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-xl bg-cyan-600 px-6 py-3 text-sm font-black text-foreground shadow-lg shadow-cyan-600/20 transition-all hover:-translate-y-0.5 hover:bg-cyan-500")}
                    <Button asChild variant="outline" className="h-12 rounded-xl px-5">
                      <Link href={startupHref(job.startup?.id)}>
                        View startup <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 self-stretch lg:w-[360px]">
                <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border/70 bg-card/60 p-4 dark:bg-white/[0.02]">
                  <Metric icon={DollarSign} label="Salary" value={salaryLabel} />
                  <Metric icon={Zap} label="Equity" value={equityLabel} />
                  <Metric icon={Briefcase} label="Type" value={job.type} />
                  <Metric icon={Users} label="Applicants" value={`${job.application_count}`} />
                </div>
                
                <EquityFairnessCalculator 
                  equityMin={job.equity_min ? Number(job.equity_min) : null} 
                  equityMax={job.equity_max ? Number(job.equity_max) : null} 
                  salaryMax={job.salary_max} 
                  stage={job.startup?.stage} 
                  roleType={job.type} 
                  jobTitle={job.title}
                  location={job.location}
                />
              </div>
            </div>
          </section>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
            <div className="space-y-8">
              {descriptionSections.map((section, index) => (
                <section key={section.title} className={sectionClass}>
                  <div className="grid gap-4 sm:grid-cols-[40px_minmax(0,1fr)]">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-sm font-black text-cyan-700 dark:text-cyan-400">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <SectionHeader eyebrow="Role brief" title={section.title} />
                      <p className="mt-5 whitespace-pre-wrap text-sm leading-8 text-muted-foreground">{section.content}</p>
                    </div>
                  </div>
                </section>
              ))}

              {job.tags?.length > 0 && (
                <section className={sectionClass}>
                  <SectionHeader eyebrow="Requirements" title="Skills & Tags" />
                  <div className="mt-5 flex flex-wrap gap-2">
                    {job.tags.map((tag: any) => (
                      <span
                        key={tag.id}
                        className="rounded-lg border border-border bg-muted/30 px-3 py-1.5 text-sm font-bold text-slate-700 dark:bg-white/[0.03] dark:text-slate-300"
                      >
                        {tag.name}
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
              <section className="rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.03] p-6 text-left">
                <SectionHeader eyebrow="Apply" title="Ready to apply?" compact />
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  Submit directly on StartupSync. Your profile is shared with the team instantly.
                </p>
                <div className="mt-5 space-y-3">
                  {["Direct founder review", "Instant profile sharing", "Application status tracking"].map((point) => (
                    <div key={point} className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                      {point}
                    </div>
                  ))}
                </div>
                <div className="mt-5">
                  {renderApplyModal("group relative flex min-h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-cyan-600 px-5 py-3 text-sm font-black text-foreground shadow-lg shadow-cyan-600/20 transition-all hover:-translate-y-0.5 hover:bg-cyan-500")}
                </div>
              </section>

              <section className={sideClass}>
                <SectionHeader eyebrow="Company" title={job.startup?.name || "Startup"} compact />
                <div className="mt-5 grid grid-cols-[56px_minmax(0,1fr)] gap-4">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-card">
                    {job.startup?.logo_url ? (
                      <Image src={cleanImageSrc(job.startup.logo_url)} alt={job.startup.name} fill className="object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-cyan-500/10">
                        <Rocket className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
                      </div>
                    )}
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Review the company profile before applying and understand the team, traction, and open roles.
                  </p>
                </div>
                <Button asChild variant="outline" className="mt-5 h-11 w-full rounded-xl">
                  <Link href={startupHref(job.startup?.id)}>
                    View startup profile <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </section>

              <section className={sideClass}>
                <TrendingUp className="mb-3 h-6 w-6 text-muted-foreground" />
                <p className="font-display text-lg font-black text-slate-950 dark:text-white">Explore more roles</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">Browse equity-transparent jobs across the StartupSync network.</p>
                <Button asChild variant="ghost" className="mt-4 h-11 rounded-xl">
                  <Link href="/jobs">
                    Browse jobs <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </section>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

const sectionClass = "rounded-2xl border border-border/70 bg-card/60 p-6 text-left dark:bg-white/[0.02] sm:p-8";
const sideClass = "rounded-2xl border border-border/70 bg-card/60 p-6 text-left dark:bg-white/[0.02]";

function SectionHeader({ eyebrow, title, compact = false }: { eyebrow: string; title: string; compact?: boolean }) {
  return (
    <div>
      <p className="text-[11px] font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-400">{eyebrow}</p>
      <h2 className={`${compact ? "text-lg" : "text-2xl"} mt-1 font-display font-black tracking-tight text-slate-950 dark:text-white`}>
        {title}
      </h2>
    </div>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof Briefcase; label: string; value: string }) {
  return (
    <div className="flex min-h-[94px] flex-col justify-between rounded-xl border border-border/60 bg-background/60 p-3 dark:bg-white/[0.02]">
      <Icon className="mb-2 h-4 w-4 text-cyan-700 dark:text-cyan-400" />
      <div>
        <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="mt-1 break-words text-sm font-black capitalize leading-tight text-slate-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}
