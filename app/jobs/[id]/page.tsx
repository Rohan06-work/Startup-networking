import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Briefcase, MapPin, DollarSign, Zap, Clock,
  ChevronLeft, Share2, Rocket, Users, CheckCircle2,
  Building2, TrendingUp, ArrowRight
} from "lucide-react";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { jobRepository } from "@/src/config/dependencies";
import { formatDistanceToNow } from "date-fns";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getUserApplication } from "@/lib/queries/job.queries";
import { EasyApplyModal } from "@/components/jobs/EasyApplyModal";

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

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;
  const job = await jobRepository.getJobById(id);
  if (!job) notFound();

  const user = await getCurrentUser();
  const existingApp = user ? await getUserApplication(id, user.id) : null;
  const descriptionSections = parseJobSections(job.description || "");
  const hasEquity = (job.equity_max ?? 0) > 0 || (job.equity_min ?? 0) > 0;

  return (
    <div className="relative flex min-h-screen flex-col bg-background overflow-hidden">
      {/* Ambient */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 inset-x-0 h-[700px] bg-gradient-to-b from-cyan-50/50 via-blue-50/20 to-transparent dark:from-cyan-950/20 dark:via-blue-950/5 dark:to-transparent" />
        <div className="absolute -top-40 -left-40 h-[700px] w-[700px] rounded-full bg-cyan-400/10 blur-[140px] dark:bg-cyan-500/8" />
        <div className="absolute top-60 -right-40 h-[500px] w-[500px] rounded-full bg-blue-400/8 blur-[120px]" />
      </div>

      <Navbar />

      <main className="flex-1 pt-28 pb-24 relative z-10">
        <div className="mx-auto max-w-6xl px-6">

          {/* ── Back button ──────────────────────────────────────────── */}
          <div className="mb-8">
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 rounded-xl border border-border/70 dark:border-white/10 bg-card/60 dark:bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:border-cyan-500/40 hover:bg-cyan-50/30 dark:hover:bg-cyan-950/20 hover:text-cyan-700 dark:hover:text-cyan-400 transition-all group"
            >
              <ChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
              All jobs
            </Link>
          </div>

          {/* ── Hero Header Card ─────────────────────────────────────── */}
          <div className="relative mb-8 overflow-hidden rounded-[2.5rem] border border-border/70 dark:border-white/10 bg-card/70 dark:bg-white/[0.03] backdrop-blur-xl p-8 md:p-10 shadow-2xl">
            <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-cyan-400/10 blur-[80px]" />
            <div className="pointer-events-none absolute bottom-0 left-0 h-60 w-60 rounded-full bg-blue-500/8 blur-[70px]" />
            <div className="pointer-events-none absolute inset-0 opacity-[0.05] [background:radial-gradient(circle_at_1px_1px,currentColor_1px,transparent_0)] [background-size:20px_20px]" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-start gap-8">
              {/* Left: info */}
              <div className="flex flex-col sm:flex-row gap-6 items-start flex-1">
                {/* Company logo */}
                <div className="h-20 w-20 shrink-0 rounded-2xl border-2 border-border/60 dark:border-white/10 bg-white/60 dark:bg-white/5 flex items-center justify-center overflow-hidden relative shadow-xl">
                  {job.startup?.logo_url ? (
                    <Image src={job.startup.logo_url} alt={job.startup.name} fill className="object-cover" />
                  ) : (
                    <Rocket className="h-9 w-9 text-cyan-600 dark:text-cyan-400" />
                  )}
                </div>

                <div>
                  {/* Status badge */}
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-green-200 dark:border-green-800/30 bg-green-50 dark:bg-green-950/30 px-3.5 py-1 text-xs font-black text-green-700 dark:text-green-400 uppercase tracking-widest">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                    Actively Hiring
                  </div>

                  <h1 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white mb-3 leading-tight">
                    {job.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/startups/${job.startup?.id}`}
                      className="flex items-center gap-2 text-base font-bold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 transition-colors"
                    >
                      <Building2 className="h-4 w-4" />
                      {job.startup?.name}
                    </Link>

                    {job.location && (
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground bg-muted/40 dark:bg-white/5 px-3 py-1.5 rounded-xl border border-border/60 dark:border-white/8">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {job.is_remote ? "Remote" : job.location}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5 text-sm text-muted-foreground bg-muted/40 dark:bg-white/5 px-3 py-1.5 rounded-xl border border-border/60 dark:border-white/8">
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                    </span>
                    <span className="flex items-center gap-1.5 text-sm text-muted-foreground bg-muted/40 dark:bg-white/5 px-3 py-1.5 rounded-xl border border-border/60 dark:border-white/8 capitalize">
                      <Briefcase className="h-3.5 w-3.5 shrink-0" />
                      {job.type}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Apply CTA */}
              <div className="flex flex-col gap-3 lg:min-w-[220px]">
                <EasyApplyModal
                  jobId={id}
                  isAuthenticated={Boolean(user)}
                  existingApplicationStatus={(existingApp as any)?.status ?? null}
                  loginHref={`/login?next=/jobs/${id}`}
                  jobTitle={job.title}
                  companyName={job.startup?.name}
                  applicationCount={job.application_count}
                />
                <button className="flex items-center justify-center gap-2 rounded-2xl border border-border/70 dark:border-white/10 bg-white/40 dark:bg-white/5 hover:bg-white/60 dark:hover:bg-white/8 px-5 py-3 text-sm font-semibold text-slate-700 dark:text-white transition-all">
                  <Share2 className="h-4 w-4" />
                  Share role
                </button>
              </div>
            </div>
          </div>

          {/* ── Compensation cards ───────────────────────────────────── */}
          <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              {
                icon: DollarSign,
                label: "Salary",
                value: job.salary_min ? `$${job.salary_min / 1000}k${job.salary_max ? ` – ${job.salary_max / 1000}k` : "+"}` : "Competitive",
                accent: "text-blue-600 dark:text-blue-400",
                bg: "from-blue-50 dark:from-blue-950/30",
              },
              {
                icon: Zap,
                label: "Equity",
                value: hasEquity ? `${job.equity_min ?? 0}%${job.equity_max && job.equity_max !== job.equity_min ? ` – ${job.equity_max}%` : ""}` : "No equity",
                accent: "text-green-600 dark:text-green-400",
                bg: "from-green-50 dark:from-green-950/30",
              },
              {
                icon: Briefcase,
                label: "Type",
                value: job.type,
                accent: "text-violet-600 dark:text-violet-400",
                bg: "from-violet-50 dark:from-violet-950/30",
              },
              {
                icon: Users,
                label: "Applicants",
                value: `${job.application_count}`,
                accent: "text-amber-600 dark:text-amber-400",
                bg: "from-amber-50 dark:from-amber-950/30",
              },
            ].map(({ icon: Icon, label, value, accent, bg }) => (
              <div
                key={label}
                className={`relative overflow-hidden rounded-2xl border border-border/70 dark:border-white/10 bg-gradient-to-br ${bg} to-transparent dark:to-transparent p-5`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon className={`h-4 w-4 ${accent}`} />
                  <p className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">{label}</p>
                </div>
                <p className={`text-xl font-black ${accent} capitalize`}>{value}</p>
              </div>
            ))}
          </div>

          {/* ── Two-column layout ────────────────────────────────────── */}
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left: Description */}
            <div className="lg:col-span-2 space-y-6">
              {descriptionSections.map((section, i) => (
                <div
                  key={section.title}
                  className="rounded-[2rem] border border-border/70 dark:border-white/10 bg-card/60 dark:bg-white/[0.02] p-7 sm:p-9 text-left"
                >
                  <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-cyan-100 dark:bg-cyan-900/30 text-xs font-black text-cyan-700 dark:text-cyan-300">
                      {i + 1}
                    </span>
                    {section.title}
                  </h2>
                  <p className="whitespace-pre-wrap text-sm leading-8 text-muted-foreground">
                    {section.content}
                  </p>
                </div>
              ))}

              {/* Tags */}
              {job.tags?.length > 0 && (
                <div className="rounded-[2rem] border border-border/70 dark:border-white/10 bg-card/60 dark:bg-white/[0.02] p-7 sm:p-9 text-left">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white mb-5">Skills & Tags</h3>
                  <div className="flex flex-wrap gap-3">
                    {job.tags.map((tag: any) => (
                      <span
                        key={tag.id}
                        className="rounded-xl border border-border dark:border-white/10 bg-muted/40 dark:bg-white/5 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:border-cyan-500/40 hover:bg-cyan-50/30 dark:hover:bg-cyan-950/20 transition-colors cursor-default"
                      >
                        {tag.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Sticky sidebar */}
            <div className="space-y-5">
              <div className="lg:sticky lg:top-28 space-y-5">
                {/* Apply card */}
                <div className="rounded-[2rem] border border-cyan-200/50 dark:border-cyan-800/20 bg-gradient-to-br from-cyan-50/60 via-blue-50/30 to-transparent dark:from-cyan-950/20 dark:via-blue-950/15 dark:to-transparent p-7">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">Ready to apply?</h3>
                  <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
                    Submit directly on StartupSync. Your profile is shared instantly — no extra forms.
                  </p>
                  <div className="space-y-3">
                    {[
                      "Direct founder review",
                      "Instant profile sharing",
                      "Track application status",
                    ].map((point) => (
                      <div key={point} className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="h-4 w-4 text-cyan-500 shrink-0" />
                        {point}
                      </div>
                    ))}
                  </div>
                  <div className="mt-5">
                    <EasyApplyModal
                      jobId={id}
                      isAuthenticated={Boolean(user)}
                      existingApplicationStatus={(existingApp as any)?.status ?? null}
                      loginHref={`/login?next=/jobs/${id}`}
                      jobTitle={job.title}
                      companyName={job.startup?.name}
                      applicationCount={job.application_count}
                    />
                  </div>
                </div>

                {/* Company card */}
                <div className="rounded-[2rem] border border-border/70 dark:border-white/10 bg-card/60 dark:bg-white/[0.02] p-7 group hover:border-cyan-500/30 transition-colors">
                  <div className="flex items-center gap-4 mb-5">
                    <div className="h-14 w-14 shrink-0 rounded-2xl border border-border dark:border-white/10 bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950/40 dark:to-blue-950/40 flex items-center justify-center relative overflow-hidden">
                      {job.startup?.logo_url ? (
                        <Image src={job.startup.logo_url} alt={job.startup.name} fill className="object-cover" />
                      ) : (
                        <Rocket className="h-6 w-6 text-cyan-600 dark:text-cyan-400 group-hover:scale-110 transition-transform" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 dark:text-white text-base group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                        {job.startup?.name}
                      </h3>
                      <p className="text-xs text-muted-foreground">View full company profile</p>
                    </div>
                  </div>
                  <Link href={`/startups/${job.startup?.id}`}>
                    <div className="flex items-center justify-between rounded-2xl border border-border/70 dark:border-white/10 bg-muted/30 dark:bg-white/5 hover:bg-muted/50 dark:hover:bg-white/8 px-4 py-3 text-sm font-bold text-slate-700 dark:text-white transition-all group/btn">
                      <span>View Startup Profile</span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover/btn:translate-x-1 group-hover/btn:text-cyan-500 transition-all" />
                    </div>
                  </Link>
                </div>

                {/* More jobs CTA */}
                <div className="rounded-[2rem] border border-border/70 dark:border-white/10 bg-card/40 dark:bg-white/[0.01] p-6 text-center">
                  <TrendingUp className="h-7 w-7 text-muted-foreground/50 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-800 dark:text-white mb-1">Exploring more roles?</p>
                  <p className="text-xs text-muted-foreground mb-4">Browse all equity-transparent startup jobs</p>
                  <Link href="/jobs" className="inline-flex items-center gap-2 rounded-xl bg-muted/60 dark:bg-white/8 hover:bg-muted dark:hover:bg-white/12 border border-border/60 dark:border-white/10 px-4 py-2.5 text-sm font-bold text-slate-700 dark:text-white transition-all">
                    Browse all jobs <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
