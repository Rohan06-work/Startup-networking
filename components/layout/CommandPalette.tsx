"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  Bell, Briefcase, Command, Cpu, Home, MessageSquare, Network, Search, 
  Settings, Sparkles, Users, Loader2 
} from "lucide-react";
import { useUIStore } from "@/stores/useUIStore";
import { useCallback } from "react";
import { useDialogFocus } from "@/hooks/useDialogFocus";
import { searchProfilesSemantically } from "@/lib/actions/ai.actions";

const commandItems = [
  { label: "Feed", href: "/dashboard/feed", keywords: "feed home updates", group: "Navigate", shortcut: "G F", icon: Home },
  { label: "Startups", href: "/dashboard/startups", keywords: "startups companies", group: "Navigate", shortcut: "G S", icon: Sparkles },
  { label: "Founders", href: "/dashboard/founders", keywords: "founders builders people", group: "Navigate", shortcut: "G U", icon: Users },
  { label: "Jobs", href: "/dashboard/jobs", keywords: "jobs hiring roles", group: "Navigate", shortcut: "G J", icon: Briefcase },
  { label: "Messages", href: "/dashboard/messages", keywords: "messages chat inbox", group: "Navigate", shortcut: "G M", icon: MessageSquare },
  { label: "Notifications", href: "/dashboard/notifications", keywords: "notifications alerts", group: "Navigate", shortcut: "G N", icon: Bell },
  { label: "AI Shipyard", href: "/dashboard/ai-shipyard", keywords: "ai shipyard builds repos", group: "Navigate", shortcut: "G A", icon: Cpu },
  { label: "Network Map", href: "/dashboard/network-map", keywords: "network map graph cluster", group: "Navigate", shortcut: "G K", icon: Network },
  { label: "Settings", href: "/dashboard/settings", keywords: "settings profile account", group: "Navigate", shortcut: "G ,", icon: Settings },
  { label: "New Startup", href: "/dashboard/startups/new", keywords: "create startup new", group: "Create", shortcut: "N S", icon: Sparkles },
  { label: "New Job", href: "/dashboard/jobs/new", keywords: "create job new", group: "Create", shortcut: "N J", icon: Briefcase },
];

export function CommandPalette() {
  const pathname = usePathname();
  const router = useRouter();
  const { commandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const [query, setQuery] = useState("");
  const [semanticResults, setSemanticResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const closePalette = useCallback(
    () => setCommandPaletteOpen(false),
    [setCommandPaletteOpen],
  );
  const dialogRef = useDialogFocus<HTMLDivElement>(
    commandPaletteOpen,
    closePalette,
  );

  // Keyboard shortcut listener: Cmd/Ctrl + K (standard)
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const isK = event.key.toLowerCase() === "k";
      if ((event.metaKey || event.ctrlKey) && isK) {
        event.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      } else if (event.key === "Escape") {
        setCommandPaletteOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  useEffect(() => {
    if (!commandPaletteOpen) {
      setQuery("");
      setSemanticResults([]);
    }
  }, [commandPaletteOpen]);

  // Debounced search logic for pgvector semantic lookup
  useEffect(() => {
    if (!query.trim() || query.length < 3) {
      setSemanticResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await searchProfilesSemantically(query);
        if (res.data) {
          setSemanticResults(res.data);
        }
      } catch (err) {
        console.error("Command palette semantic search failed:", err);
      } finally {
        setLoading(false);
      }
    }, 450); // 450ms debounce

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commandItems;
    return commandItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q)
    );
  }, [query]);

  const groupedResults = useMemo(() => {
    return results.reduce<Record<string, typeof results>>((acc, item) => {
      const key = item.group || "Other";
      acc[key] = acc[key] || [];
      acc[key].push(item);
      return acc;
    }, {});
  }, [results]);

  if (!commandPaletteOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] bg-background/75 backdrop-blur-sm"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div className="mx-auto mt-[10vh] w-full max-w-2xl px-4 animate-scale-in">
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation command palette"
          tabIndex={-1}
          className="overflow-hidden rounded-3xl border border-white/10 bg-card/95 shadow-[0_40px_80px_-35px_rgba(0,0,0,0.95)]"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-center gap-2 border-b border-border/80 px-4 py-3">
            <Search className="h-4 w-4 text-brand-400" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search features, or find founders semantically (e.g. 'Fintech pre-seed developer')..."
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <span className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-0.5 text-[9px] text-muted-foreground uppercase font-mono font-bold">
              <Command className="h-2.5 w-2.5" />
              <span>K</span>
            </span>
          </div>
          
          <div className="max-h-[56vh] overflow-y-auto p-2 space-y-3">
            {/* Semantic Loader */}
            {loading && (
              <div className="flex items-center justify-center py-4 gap-2 text-xs font-black text-brand-400 uppercase tracking-widest">
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching Ecosystem...
              </div>
            )}

            {/* Semantic Matches Group */}
            {semanticResults.length > 0 && (
              <div className="border-b border-border/50 pb-2.5">
                <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-brand-400 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" /> Ecosystem Matches (AI)
                </p>
                <div className="space-y-1">
                  {semanticResults.map((profile) => (
                    <button
                      key={profile.id}
                      onClick={() => {
                        setCommandPaletteOpen(false);
                        router.push(`/dashboard/founders/${profile.username}`);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-muted border border-transparent transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border/70 bg-background/60 overflow-hidden shrink-0">
                          {profile.avatar_url ? (
                            <img src={profile.avatar_url} className="w-full h-full object-cover" alt="" />
                          ) : (
                            <Users className="h-4 w-4 text-muted-foreground" />
                          )}
                        </span>
                        <div className="min-w-0 text-left">
                          <p className="font-semibold truncate">{profile.full_name}</p>
                          <p className="text-[11px] text-muted-foreground truncate max-w-sm">{profile.bio}</p>
                        </div>
                      </div>
                      <span className="rounded-md border border-brand-500/20 bg-brand-500/10 px-2 py-0.5 text-[9px] text-brand-400 font-black flex items-center gap-0.5 shrink-0">
                        <Sparkles className="h-3 w-3" /> {Math.round(profile.similarity * 100)}% Match
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {results.length > 0 ? (
              Object.entries(groupedResults).map(([group, items]) => (
                <div key={group} className="mb-3">
                  <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    {group}
                  </p>
                  <div className="space-y-1">
                    {items.map((item) => {
                      const active = pathname.startsWith(item.href);
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.href}
                          onClick={() => {
                            setCommandPaletteOpen(false);
                            router.push(item.href);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-all ${
                            active
                              ? "bg-brand-500/15 text-brand-300 border border-brand-500/25"
                              : "text-foreground hover:bg-muted border border-transparent"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border/70 bg-background/60">
                              <Icon className="h-4 w-4 text-muted-foreground" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-semibold">{item.label}</p>
                              <p className="truncate text-[11px] text-muted-foreground">{item.href}</p>
                            </div>
                          </div>
                          <span className="rounded-md border border-border bg-background/60 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                            {item.shortcut}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            ) : (
              semanticResults.length === 0 && (
                <div className="px-3 py-8 text-center animate-fade-in">
                  <p className="text-sm text-foreground">No matches found</p>
                  <p className="mt-1 text-xs text-muted-foreground">Try searching for pages, features, or founders.</p>
                </div>
              )
            )}
          </div>
          <div className="flex items-center justify-between border-t border-border/80 px-4 py-2 text-[11px] text-muted-foreground">
            <p>Tip: Press Cmd/Ctrl + K anytime</p>
            <Link href="/dashboard/feed" onClick={() => setCommandPaletteOpen(false)} className="hover:text-foreground">
              Go to Feed
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
