import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Zap, Eye, Calendar, Sparkles, Building2, User } from "lucide-react";
import { assetRepository } from "@/src/config/dependencies";

interface Props {
  params: Promise<{ id: string }>;
}

// Custom simple Markdown Parser
function parseMarkdown(md: string) {
  if (!md) return "";
  let html = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Headers
  html = html.replace(/^### (.*$)/gim, '<h4 class="text-base font-bold text-foreground mt-4 mb-2">$1</h4>');
  html = html.replace(/^## (.*$)/gim, '<h3 class="text-lg font-black text-foreground mt-5 mb-2.5">$1</h3>');
  html = html.replace(/^# (.*$)/gim, '<h2 class="text-2xl font-black text-gradient mt-6 mb-3">$1</h2>');

  // Bold / Italic
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-extrabold text-foreground">$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em class="italic text-muted-foreground">$1</em>');

  // Code block
  html = html.replace(/```([\s\S]*?)```/gm, '<pre class="bg-card dark:bg-zinc-950 text-zinc-150 p-4 rounded-xl font-mono text-xs my-4 overflow-x-auto border border-white/5">$1</pre>');
  html = html.replace(/`([^`]+)`/g, '<code class="bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded font-mono text-xs text-blue-600 dark:text-blue-400 border border-black/5 dark:border-white/5">$1</code>');

  // Bullet points
  html = html.replace(/^\s*-\s+(.*$)/gim, '<li class="ml-4 list-disc text-sm text-zinc-600 dark:text-zinc-300 mb-1">$1</li>');
  html = html.replace(/^\s*\*\s+(.*$)/gim, '<li class="ml-4 list-disc text-sm text-zinc-600 dark:text-zinc-300 mb-1">$1</li>');

  // Line breaks
  html = html.replace(/\n$/gim, "<br />");

  return html;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const asset = await assetRepository.getAssetById(id);
  if (!asset || !asset.is_public) return { title: "Not Found" };
  return {
    title: `${asset.title} — StartupSync Workspace`,
    description: `Public shared workspace asset from StartupSync. Draft of ${asset.tool}.`,
  };
}

export default async function PublicAssetPage({ params }: Props) {
  const { id } = await params;
  const asset = await assetRepository.getAssetById(id);

  if (!asset || !asset.is_public) notFound();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col justify-between">
      
      {/* Sleek background radial glow gradients */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_380px_at_50%_-10%,rgba(99,102,241,0.09),transparent_60%),radial-gradient(800px_350px_at_90%_80%,rgba(37,99,235,0.06),transparent_65%)]" />

      {/* Navigation Header */}
      <nav className="border-b relative z-10 bg-background/60 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-600">
              <Zap className="h-3 w-3 text-white fill-white" />
            </div>
            <span className="font-bold tracking-tight text-foreground">StartupSync</span>
          </Link>
          <Link 
            href="/signup" 
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors shadow-sm active:scale-95"
          >
            Create Your Startup OS
          </Link>
        </div>
      </nav>

      {/* Main Document Viewer Container */}
      <div className="mx-auto max-w-3xl px-6 py-12 relative z-10 flex-1 w-full text-left">
        
        {/* Document Title Banner */}
        <header className="mb-8 border-b border-border/80 pb-6">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="rounded bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 text-[9px] font-black uppercase text-blue-600 dark:text-blue-400 tracking-wide capitalize flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              {asset.tool}
            </span>
            <span className="rounded bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[9px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wide flex items-center gap-1">
              <Eye className="h-3 w-3" />
              Public Access
            </span>
          </div>
          
          <h1 className="font-display text-3xl font-black text-foreground mt-4 tracking-tight leading-tight">
            {asset.title}
          </h1>

          <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground font-semibold">
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              Published {new Date(asset.created_at).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              Founder Draft Outline
            </span>
          </div>
        </header>

        {/* Parsed Output Content */}
        <article className="prose prose-sm dark:prose-invert max-w-none bg-card/45 backdrop-blur-md rounded-3xl border p-6 sm:p-8 shadow-[0_12px_45px_-30px_rgba(0,0,0,0.1)]">
          <div 
            className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 break-words whitespace-pre-line prose-headings:font-display prose-headings:font-black"
            dangerouslySetInnerHTML={{ __html: parseMarkdown(asset.output) }}
          />
        </article>

        {/* Call To Action Footer Banner */}
        <footer className="mt-12 rounded-[2rem] border border-blue-500/20 bg-blue-500/[0.02] p-8 text-center backdrop-blur-md relative overflow-hidden shadow-[0_15px_40px_-30px_rgba(37,99,235,0.15)]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-2xl rounded-full" />
          <h3 className="text-lg font-black text-foreground">Want to build, refine, and ship like this?</h3>
          <p className="mt-2 text-xs text-muted-foreground font-semibold max-w-md mx-auto leading-relaxed">
            StartupSync is the live network and operating system for vibe coders and builders. Track streak scoring, match cofounders, post jobs, and generate asset portfolios.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link 
              href="/signup" 
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/10 active:scale-95"
            >
              Get Started Free <Zap className="h-3.5 w-3.5 text-white fill-white" />
            </Link>
          </div>
        </footer>

      </div>

      {/* Small copyright page footer */}
      <footer className="border-t py-6 text-center text-xs text-muted-foreground font-semibold relative z-10 bg-background/20 backdrop-blur-xs">
        <p>&copy; {new Date().getFullYear()} StartupSync. All rights reserved.</p>
      </footer>

    </div>
  );
}
