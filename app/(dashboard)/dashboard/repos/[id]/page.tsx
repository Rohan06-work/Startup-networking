import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Github, Globe, Star, GitFork } from "lucide-react";
import { projectRepository } from "@/src/config/dependencies";
import { Badge } from "@/components/shared/Badge";

interface RepoDetailPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Repository Details",
};

export default async function RepoDetailPage({ params }: RepoDetailPageProps) {
  const { id } = await params;
  const repo = await projectRepository.getProjectById(id);

  if (!repo) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <Link
        href="/dashboard/repos"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Repositories
      </Link>

      <div className="mt-6 rounded-[2rem] border border-white/10 bg-white/[0.02] p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{repo.name}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{repo.description || "No description provided."}</p>
            <Link
              href={`/dashboard/founders/${repo.owner.username}`}
              className="mt-4 inline-block text-sm font-medium text-brand-400 hover:text-brand-300"
            >
              by @{repo.owner.username}
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={repo.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-foreground hover:bg-white/5"
            >
              <Github className="h-4 w-4" /> GitHub
            </a>
            {repo.demo_url && (
              <a
                href={repo.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Globe className="h-4 w-4" /> Live Demo
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {repo.tech_stack.map((tech) => (
            <Badge key={tech} variant="outline">
              {tech}
            </Badge>
          ))}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Stars</p>
            <p className="mt-1 inline-flex items-center gap-2 text-xl font-bold text-foreground">
              <Star className="h-5 w-5 text-yellow-500" /> {repo.stars_count}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Forks</p>
            <p className="mt-1 inline-flex items-center gap-2 text-xl font-bold text-foreground">
              <GitFork className="h-5 w-5 text-brand-400" /> {repo.forks_count}
            </p>
          </div>
        </div>

        <a
          href={repo.github_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-brand-400 hover:text-brand-300"
        >
          Open Source Repository <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}
