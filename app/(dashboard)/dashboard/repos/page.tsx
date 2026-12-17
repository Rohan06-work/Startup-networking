import { projectRepository } from "@/src/config/dependencies";
import { RepoCard } from "@/components/repos/RepoCard";
import { Code2, Github, Sparkles, Filter, Plus, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function ReposPage() {
  const { data: repos } = await projectRepository.getProjects({ limit: 12 });

  return (
    <div className="max-w-7xl mx-auto py-12 px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-[10px] font-bold uppercase tracking-widest mb-4">
            <Code2 className="h-4 w-4" /> Open Source Hub
          </div>
          <h1 className="text-4xl md:text-5xl font-[family-name:var(--font-display)] font-bold text-foreground mb-4">
            Discover <span className="brand-gradient">Vibe Coder</span> Projects
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
            The elite hub for AI agents, MCP servers, and SaaS boilerplates. Connect with builders and explore the next generation of open source.
          </p>
        </div>
        <div className="flex gap-4">
          <Button asChild variant="outline" className="rounded-xl border-white/5 bg-white/5 hover:bg-white/10 text-foreground font-bold h-12">
            <Link href="/dashboard/repos">
              <Filter className="mr-2 h-4 w-4" /> Filters
            </Link>
          </Button>
          <Button asChild className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 px-8 shadow-sm">
            <Link href="/dashboard/startups/new">
              <Plus className="mr-2 h-4 w-4" /> Submit Repo
            </Link>
          </Button>
        </div>
      </div>

      {/* Highlighted Proof-of-Execution Build (real DB repositories only) */}
      {repos.length > 0 && (
        <div className="glass-panel rounded-[2.5rem] p-8 md:p-12 mb-16 border border-brand-500/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-10 -rotate-12 group-hover:rotate-0 transition-transform duration-700">
            <Github className="h-64 w-64 text-brand-400" />
          </div>

          <div className="relative z-10 max-w-2xl">
            <div className="flex items-center gap-2 text-brand-400 font-bold text-xs uppercase tracking-widest mb-4">
              <ShieldCheck className="h-4 w-4" /> Verified Contribution Highlight
            </div>
            <h2 className="text-3xl font-bold text-foreground mb-3">{repos[0].name}</h2>
            <p className="text-muted-foreground text-base mb-6 leading-relaxed">
              {repos[0].description || "Active repository submitted with verifiable code and tech-stack evidence."}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild className="rounded-xl bg-white text-black hover:bg-zinc-200 font-bold px-8 h-12">
                <Link href={`/dashboard/repos/${repos[0].id}`}>Inspect Code &amp; Evidence</Link>
              </Button>
              <span className="text-xs font-semibold text-muted-foreground">
                Submitted by @{repos[0].owner.username}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Repos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {repos.map((repo) => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </div>

      {/* Empty State */}
      {repos.length === 0 && (
        <div className="text-center py-32 glass-panel rounded-[2.5rem] border border-white/5">
          <Code2 className="h-16 w-16 text-muted-foreground mx-auto mb-6 opacity-20" />
          <h3 className="text-xl font-bold text-foreground mb-2">No projects yet</h3>
          <p className="text-muted-foreground">Be the first to showcase your latest build!</p>
        </div>
      )}
    </div>
  );
}
