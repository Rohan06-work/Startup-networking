"use client";

import { useEffect, useMemo, useState, useRef } from "react";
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
  const [activeIndex, setActiveIndex] = useState(0);
  const [recents, setRecents] = useState<string[]>([]);

  const closePalette = useCallback(
    () => setCommandPaletteOpen(false),
    [setCommandPaletteOpen],
  );
  const dialogRef = useDialogFocus<HTMLDivElement>(
    commandPaletteOpen,
    closePalette,
  );

  // Load recents from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("sync:recent_searches");
      if (stored) setRecents(JSON.parse(stored));
    }
  }, []);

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
      setActiveIndex(0);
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
          setActiveIndex(0);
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

  const allItems = useMemo(() => {
    const formattedSemantics = semanticResults.map((p) => ({
      label: p.full_name,
      href: `/dashboard/founders/${p.username}`,
      type: "semantic",
      subtitle: p.bio,
      match: Math.round(p.similarity * 100),
      avatar: p.avatar_url,
    }));
    const formattedItems = results.map((item) => ({
      label: item.label,
      href: item.href,
      type: "nav",
      icon: item.icon,
      shortcut: item.shortcut,
      group: item.group,
    }));
    return [...formattedSemantics, ...formattedItems];
  }, [semanticResults, results]);

  const groupedResults = useMemo(() => {
    return results.reduce<Record<string, typeof results>>((acc, item) => {
      const key = item.group || "Other";
      acc[key] = acc[key] || [];
      acc[key].push(item);
      return acc;
    }, {});
  }, [results]);

  // Keyboard navigation listener
  useEffect(() => {
    if (!commandPaletteOpen || allItems.length === 0) return;

    function handleNav(e: KeyboardEvent) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % allItems.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + allItems.length) % allItems.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const selected = allItems[activeIndex];
        if (selected) {
          // Save search query if it was typed
          if (query.trim()) {
            const updated = [query.trim(), ...recents.filter((r) => r !== query.trim())].slice(0, 5);
            setRecents(updated);
            localStorage.setItem("sync:recent_searches", JSON.stringify(updated));
          }
          setCommandPaletteOpen(false);
          router.push(selected.href);
        }
      }
    }

    window.addEventListener("keydown", handleNav);
    return () => window.removeEventListener("keydown", handleNav);
  }, [commandPaletteOpen, allItems, activeIndex, router, setCommandPaletteOpen, query, recents]);

  if (!commandPaletteOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] bg-background/75 backdrop-blur-sm"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div className="mx-auto mt-[10vh] w-full max-w-2xl px-4 animate-scale-in text-left">
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation command palette"
          tabIndex={-1}
          className="overflow-hidden rounded-3xl border border-white/10 bg-card/95 shadow-[0_40px_80px_-35px_rgba(0,0,0,0.95)]"
          onClick={(event) => event.stopPropagation()}
        >
          {/* Header Search Input */}
          <div className="flex items-center gap-2 border-b border-border/80 px-4 py-3">
            <Search className="h-4 w-4 text-brand-400" />
            <input
              autoFocus
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              placeholder="Search features, or find founders semantically (e.g. 'Fintech pre-seed developer')..."
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <span className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-0.5 text-[9px] text-muted-foreground uppercase font-mono font-bold">
              <Command className="h-2.5 w-2.5" />
              <span>K</span>
            </span>
          </div>
          
          <div className="max-h-[56vh] overflow-y-auto p-2 space-y-3">
            {/* Recents list if query is empty */}
            {!query && recents.length > 0 && (
              <div className="px-3 py-1">
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 block mb-2">Recent Searches</span>
                <div className="flex flex-wrap gap-2">
                  {recents.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => setQuery(item)}
                      className="text-[10px] font-bold border border-border/80 bg-background/55 hover:bg-secondary/40 rounded-full px-3 py-1 text-muted-foreground transition-all"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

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
                  {semanticResults.map((profile, sIdx) => {
                    const globalIdx = sIdx;
                    const isSelected = activeIndex === globalIdx;
                    return (
                      <button
                        key={profile.id}
                        onClick={() => {
                          setCommandPaletteOpen(false);
                          router.push(`/dashboard/founders/${profile.username}`);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-all border ${
                          isSelected
                            ? "bg-brand-500/15 border-brand-500/25 text-brand-300"
                            : "hover:bg-muted border-transparent"
                        }`}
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
                    );
                  })}
                </div>
              </div>
            )}

            {/* Standard Nav Commands */}
            {results.length > 0 ? (
              Object.entries(groupedResults).map(([group, items]) => (
                <div key={group} className="mb-3">
                  <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    {group}
                  </p>
                  <div className="space-y-1">
                    {items.map((item, itemIdx) => {
                      const globalIdx = semanticResults.length + results.indexOf(item);
                      const isSelected = activeIndex === globalIdx;
                      const active = pathname.startsWith(item.href);
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.href}
                          onClick={() => {
                            setCommandPaletteOpen(false);
                            router.push(item.href);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-all border ${
                            isSelected
                              ? "bg-brand-500/15 border-brand-500/25 text-brand-300"
                              : active
                              ? "bg-brand-500/10 text-brand-400/90 border-transparent"
                              : "text-foreground hover:bg-muted border-transparent"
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
          {/* Footer controls instruction */}
          <div className="flex items-center justify-between border-t border-border/80 px-4 py-2 text-[11px] text-muted-foreground">
            <p>Use ↑↓ arrows to navigate, Enter to select</p>
            <Link href="/dashboard/feed" onClick={() => setCommandPaletteOpen(false)} className="hover:text-foreground">
              Go to Feed
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
