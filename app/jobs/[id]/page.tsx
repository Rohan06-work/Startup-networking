import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { 
  Briefcase, MapPin, DollarSign, Zap, Clock, ArrowRight, 
  ChevronLeft, Share2,
  Rocket, Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { jobRepository } from "@/src/config/dependencies";
import { formatDistanceToNow } from "date-fns";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getUserApplication } from "@/lib/queries/job.queries";
import { Badge } from "@/components/shared/Badge";
import { ApplicationFormClient } from "@/components/jobs/ApplicationFormClient";

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;
  const job = await jobRepository.getJobById(id);

  if (!job) {
    notFound();
  }
  const user = await getCurrentUser();
  const existingApp = user ? await getUserApplication(id, user.id) : null;

  return (
    <div className="flex min-h-screen flex-col relative bg-background">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-brand-500/10 via-purple-500/5 to-background pointer-events-none" />
      <div className="absolute top-[-200px] left-[-100px] w-[600px] h-[600px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <Navbar />
      
      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-5xl px-6">
          {/* Back Button */}
          <div className="mb-10 text-left">
            <Link href="/jobs" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-white transition-colors group px-4 py-2 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10">
              <ChevronLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Back to all jobs
            </Link>
          </div>

          {/* Job Header */}
          <div className="flex flex-col lg:flex-row gap-8 items-start justify-between mb-16 p-8 md:p-10 rounded-[2.5rem] glass-panel relative overflow-hidden text-left">
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-br from-brand-500/20 to-transparent blur-[80px] rounded-full pointer-events-none" />
            
            <div className="flex flex-col md:flex-row gap-8 items-start relative z-10">
              <div className="h-24 w-24 rounded-[1.5rem] bg-white/5 border border-white/10 flex items-center justify-center shrink-0 shadow-xl overflow-hidden relative">
                {job.startup?.logo_url ? <Image src={job.startup.logo_url} alt={job.startup.name} fill className="object-cover" /> : <Rocket className="h-12 w-12 text-brand-400" />}
              </div>
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-bold uppercase tracking-widest mb-4">
                  Open Role
                </div>
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">{job.title}</h1>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link href={`/startups/${job.startup?.id}`} className="text-xl font-bold text-brand-400 hover:text-brand-300 transition-colors">{job.startup?.name}</Link>
                  <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                    <MapPin className="h-4 w-4 shrink-0" /> {job.location}
                  </span>
                  <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                    <Clock className="h-4 w-4 shrink-0" /> Posted {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto mt-4 lg:mt-0 relative z-10">
              <Link href="#easy-apply" className="flex-1 lg:flex-none">
                <Button size="lg" className="w-full rounded-xl px-10 bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/20 font-semibold h-14 text-lg">
                  <Zap className="mr-2 h-5 w-5" /> Easy Apply
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="rounded-xl px-6 h-14 border-white/10 hover:bg-white/5 text-white">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-8 rounded-[2rem] glass-card mb-16 border border-white/5 text-left">
            <div className="space-y-2">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2"><DollarSign className="h-4 w-4 text-brand-400" /> Salary Range</p>
              <p className="text-2xl font-bold text-white">
                {job.salary_min ? `$${job.salary_min / 1000}k` : 'Competitive'} 
                {job.salary_max ? ` - $${job.salary_max / 1000}k` : ''}
              </p>
            </div>
            <div className="space-y-2 md:border-l border-white/10 md:pl-6">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2"><Zap className="h-4 w-4 text-green-400" /> Equity Range</p>
              <p className="text-2xl font-bold text-green-400">
                {job.equity_min !== null ? `${job.equity_min}%` : '0%'}
                {job.equity_max !== null && job.equity_max !== job.equity_min ? ` - ${job.equity_max}%` : ''}
              </p>
            </div>
            <div className="space-y-2 md:border-l border-white/10 md:pl-6">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2"><Briefcase className="h-4 w-4 text-brand-400" /> Job Type</p>
              <p className="text-2xl font-bold text-white uppercase">{job.type}</p>
            </div>
            <div className="space-y-2 md:border-l border-white/10 md:pl-6">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2"><Users className="h-4 w-4 text-brand-400" /> Applications</p>
              <p className="text-2xl font-bold text-white">{job.application_count}</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-12">
            {/* Left Column: Description */}
            <div className="lg:col-span-2 space-y-12 text-left">
              <section className="prose prose-zinc dark:prose-invert max-w-none prose-p:text-lg prose-p:leading-relaxed text-muted-foreground">
                <h2 className="text-3xl font-bold mb-6 text-white">About the Role</h2>
                <p className="mb-8 whitespace-pre-wrap">{job.description}</p>
              </section>

              {/* Tags Section */}
              <section className="pt-8 border-t border-white/5">
                <h3 className="text-xl font-bold mb-6 text-white">Skills & Tags</h3>
                <div className="flex flex-wrap gap-3">
                  {job.tags?.map((tag: any) => (
                    <span key={tag.id} className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm font-medium text-white cursor-default hover:bg-white/10 transition-colors">
                      {tag.name}
                    </span>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Column: Sidebar */}
            <div className="space-y-8 text-left">
              <div id="easy-apply" className="p-8 rounded-[2rem] glass-panel sticky top-32 border border-brand-500/20">
                <h3 className="text-2xl font-bold mb-4 text-white">Apply for this role</h3>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Submit your application through StartupSync to get direct access to the hiring founders and skip the resume black hole.
                </p>
                {existingApp ? (
                  <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
                    You&apos;ve already applied.
                    <div className="mt-2 text-xs text-emerald-200/90">
                      Status:{" "}
                      <Badge
                        variant={
                          (existingApp as any).status === "accepted"
                            ? "success"
                            : (existingApp as any).status === "rejected"
                            ? "danger"
                            : "secondary"
                        }
                      >
                        {(existingApp as any).status}
                      </Badge>
                    </div>
                  </div>
                ) : user ? (
                  <ApplicationFormClient jobId={id} title="Quick Apply" />
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">Sign in for one-click Easy Apply.</p>
                    <Link href={`/login?next=/jobs/${id}#easy-apply`}>
                      <Button className="w-full h-12 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold">
                        <Zap className="mr-2 h-4 w-4" /> Sign in to apply
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
              
              {/* Company Section */}
              <div className="p-8 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:border-brand-500/20 transition-colors group">
                <div className="flex items-center gap-5 mb-6">
                  <div className="h-16 w-16 rounded-2xl bg-brand-500/10 flex items-center justify-center shrink-0 relative overflow-hidden">
                    {job.startup?.logo_url ? <Image src={job.startup.logo_url} alt={job.startup.name} fill className="object-cover" /> : <Rocket className="h-8 w-8 text-brand-400 group-hover:scale-110 transition-transform" />}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">{job.startup?.name}</h3>
                  </div>
                </div>
                <Link href={`/startups/${job.startup?.id}`}>
                  <Button variant="outline" className="w-full h-12 rounded-xl border-white/10 hover:bg-white/5 text-white">View Startup Profile</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
