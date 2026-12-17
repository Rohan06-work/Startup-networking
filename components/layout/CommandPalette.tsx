"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Calculator,
  CalendarDays,
  Command,
  Cpu,
  Handshake,
  Hash,
  Home,
  LayoutDashboard,
  Loader2,
  Lightbulb,
  Map,
  MessageSquare,
  Network,
  PenSquare,
  Rocket,
  Search,
  Settings,
  Sparkles,
  SunMoon,
  Trophy,
  Users,
  Shield,
  UserPlus,
  Zap,
} from "lucide-react";
import { useUIStore } from "@/stores/useUIStore";
import { useDialogFocus } from "@/hooks/useDialogFocus";
import { searchProfilesSemantically } from "@/lib/actions/ai.actions";
import { globalSearch } from "@/lib/actions/search.actions";
import { getSearchDestination } from "@/lib/search/experience";
import type { SearchResultItem } from "@/lib/search/contracts";

type CommandActionItem = {
  id: string;
  label: string;
  href?: string;
  action?: "toggle-theme" | "toggle-dock";
  keywords: string;
  group: "Quick Actions" | "Navigate" | "Execution OS" | "Opportunities" | "Create";
  shortcut: string;
  icon: React.ComponentType<{ className?: string }>;
};

const commandItems: CommandActionItem[] = [
  { id: "act-theme", label: "Toggle Light / Dark Theme", action: "toggle-theme", keywords: "theme dark light mode appearance", group: "Quick Actions", shortcut: "T", icon: SunMoon },
  { id: "act-dock", label: "Toggle Quick Action Dock", action: "toggle-dock", keywords: "dock quick actions bar show hide", group: "Quick Actions", shortcut: "Q", icon: Zap },
  { id: "nav-dash", label: "Dashboard Console", href: "/dashboard", keywords: "dashboard home overview telemetry", group: "Navigate", shortcut: "G D", icon: LayoutDashboard },
  { id: "nav-feed", label: "Feed & Signal", href: "/dashboard/feed", keywords: "feed home updates signal", group: "Navigate", shortcut: "G F", icon: Home },
  { id: "nav-search", label: "Ecosystem Search", href: "/dashboard/search", keywords: "discover search filter explore", group: "Navigate", shortcut: "G E", icon: Search },
  { id: "nav-startups", label: "Startups & Launchpad", href: "/dashboard/startups", keywords: "startups companies launchpad portfolio", group: "Navigate", shortcut: "G S", icon: Rocket },
  { id: "nav-founders", label: "Founders Directory", href: "/dashboard/founders", keywords: "founders builders people talent network", group: "Navigate", shortcut: "G U", icon: Users },
  { id: "nav-jobs", label: "Jobs & Equity", href: "/dashboard/jobs", keywords: "jobs hiring roles equity salary", group: "Navigate", shortcut: "G J", icon: Briefcase },
  { id: "nav-messages", label: "Direct Messages", href: "/dashboard/messages", keywords: "messages chat inbox dealroom", group: "Navigate", shortcut: "G M", icon: MessageSquare },
  { id: "nav-notifs", label: "Notifications", href: "/dashboard/notifications", keywords: "notifications alerts pings", group: "Navigate", shortcut: "G N", icon: Bell },
  { id: "nav-map", label: "Network Graph", href: "/dashboard/network-map", keywords: "network map graph cluster synergy", group: "Navigate", shortcut: "G K", icon: Network },
  { id: "nav-settings", label: "Account Settings", href: "/dashboard/settings", keywords: "settings profile account api credentials", group: "Navigate", shortcut: "G ,", icon: Settings },
  { id: "os-runway", label: "Runway & Equity Studio", href: "/dashboard/runway", keywords: "runway burn rate dilution safe equity calculator studio", group: "Execution OS", shortcut: "G R", icon: Calculator },
  { id: "os-pitch", label: "Pitch AI & Deal Memo", href: "/dashboard/pitch-validator", keywords: "pitch validator deck deal memo ai", group: "Execution OS", shortcut: "G P", icon: Lightbulb },
  { id: "os-hiring", label: "Hiring Room", href: "/dashboard/recruiting", keywords: "recruiting hiring candidates jobs kanban", group: "Execution OS", shortcut: "G H", icon: UserPlus },
  { id: "os-intros", label: "Warm Intros & Dealflow", href: "/dashboard/warm-intros", keywords: "warm intros syndicate investors dealflow", group: "Execution OS", shortcut: "G W", icon: Handshake },
  { id: "os-synergy", label: "Co-Founder Trial Sandbox", href: "/dashboard/sandbox", keywords: "synergy sandbox cofounder trial compatibility", group: "Execution OS", shortcut: "G Y", icon: Sparkles },
  { id: "opp-bounties", label: "Bounty Arena", href: "/dashboard/bounties", keywords: "bounties rewards tasks build", group: "Opportunities", shortcut: "G B", icon: Shield },
  { id: "opp-matches", label: "Co-Founder Matches", href: "/dashboard/matches", keywords: "matches cofounder compatibility", group: "Opportunities", shortcut: "G X", icon: Sparkles },
  { id: "opp-events", label: "Events & Office Hours", href: "/dashboard/events", keywords: "events office hours ama workshops", group: "Opportunities", shortcut: "G V", icon: CalendarDays },
  { id: "opp-community", label: "Community Circles", href: "/dashboard/community", keywords: "community circles channels discussions", group: "Opportunities", shortcut: "G L", icon: Hash },
  { id: "opp-leaderboards", label: "Leaderboards", href: "/dashboard/leaderboards", keywords: "leaderboards rankings builders", group: "Opportunities", shortcut: "G T", icon: Trophy },
  { id: "create-post", label: "Compose New Post", href: "/dashboard/feed?compose=true", keywords: "create post share update launch", group: "Create", shortcut: "N P", icon: PenSquare },
  { id: "create-startup", label: "New Startup", href: "/dashboard/startups/new", keywords: "create startup new venture", group: "Create", shortcut: "N S", icon: Sparkles },
  { id: "create-job", label: "New Job Requisition", href: "/dashboard/jobs/new", keywords: "create job new role hiring", group: "Create", shortcut: "N J", icon: Briefcase },
];

const CHORD_ROUTES: Record<string, string> = {
  d: "/dashboard",
  f: "/dashboard/feed",
  m: "/dashboard/messages",
  j: "/dashboard/jobs",
  s: "/dashboard/startups",
  r: "/dashboard/runway",
  n: "/dashboard/notifications",
  p: "/dashboard/pitch-validator",
  h: "/dashboard/recruiting",
  u: "/dashboard/founders",
  e: "/dashboard/search",
  y: "/dashboard/sandbox",
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
}

export function CommandPalette() {
  const pathname = usePathname();
  const router = useRouter();
  const { commandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const [query, setQuery] = useState("");
  const [semanticResults, setSemanticResults] = useState<any[]>([]);
  const [entityResults, setEntityResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [recents, setRecents] = useState<string[]>([]);
  const [chordPending, setChordPending] = useState(false);
  const requestIdRef = useRef(0);

  const closePalette = useCallback(() => setCommandPaletteOpen(false), [setCommandPaletteOpen]);
  const dialogRef = useDialogFocus<HTMLDivElement>(commandPaletteOpen, closePalette);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("sync:recent_searches");
        if (stored) setRecents(JSON.parse(stored));
      } catch {}
    }
  }, []);

  // Global keyboard shortcuts: Cmd/Ctrl + K and G-chords
  useEffect(() => {
    let chordTimer: ReturnType<typeof setTimeout> | null = null;
    let waitingForSecondKey = false;

    function onKeyDown(event: KeyboardEvent) {
      const isK = event.key.toLowerCase() === "k";
      if ((event.metaKey || event.ctrlKey) && isK) {
        event.preventDefault();
        waitingForSecondKey = false;
        setChordPending(false);
        setCommandPaletteOpen(!commandPaletteOpen);
        return;
      }

      if (event.key === "Escape") {
        waitingForSecondKey = false;
        setChordPending(false);
        setCommandPaletteOpen(false);
        return;
      }

      if (commandPaletteOpen || event.metaKey || event.ctrlKey || event.altKey || isEditableTarget(event.target)) {
        return;
      }

      const key = event.key.toLowerCase();
      if (waitingForSecondKey) {
        waitingForSecondKey = false;
        setChordPending(false);
        if (chordTimer) clearTimeout(chordTimer);
        const destination = CHORD_ROUTES[key];
        if (destination) {
          event.preventDefault();
          router.push(destination);
        }
        return;
      }

      if (key === "g") {
        waitingForSecondKey = true;
        setChordPending(true);
        if (chordTimer) clearTimeout(chordTimer);
        chordTimer = setTimeout(() => {
          waitingForSecondKey = false;
          setChordPending(false);
        }, 1500);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (chordTimer) clearTimeout(chordTimer);
    };
  }, [commandPaletteOpen, router, setCommandPaletteOpen]);

  useEffect(() => {
    if (!commandPaletteOpen) {
      setQuery("");
      setSemanticResults([]);
      setEntityResults([]);
      setActiveIndex(0);
    }
  }, [commandPaletteOpen]);

  // Unified debounced search: semantic founders + live ecosystem entities
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSemanticResults([]);
      setEntityResults([]);
      setLoading(false);
      return;
    }

    const reqId = requestIdRef.current + 1;
    requestIdRef.current = reqId;
    setLoading(true);

    const timer = setTimeout(async () => {
      try {
        const [entityRes, semanticRes] = await Promise.all([
          globalSearch({
            query: trimmed,
            types: ["startup", "job", "profile", "post"],
            filters: {},
            limit: 6,
          }).catch(() => ({ data: null })),
          trimmed.length >= 3
            ? searchProfilesSemantically(trimmed).catch(() => ({ data: null }))
            : Promise.resolve({ data: null }),
        ]);

        if (requestIdRef.current !== reqId) return;
        setEntityResults(entityRes.data?.items ?? []);
        setSemanticResults(semanticRes.data ?? []);
        setActiveIndex(0);
      } finally {
        if (requestIdRef.current === reqId) setLoading(false);
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [query]);

  const executeCommand = useCallback(
    (item: { href?: string; action?: "toggle-theme" | "toggle-dock" }) => {
      if (query.trim()) {
        const updated = [query.trim(), ...recents.filter((r) => r !== query.trim())].slice(0, 5);
        setRecents(updated);
        try {
          localStorage.setItem("sync:recent_searches", JSON.stringify(updated));
        } catch {}
      }

      if (item.action === "toggle-theme") {
        const root = document.documentElement;
        const isDark = root.classList.contains("dark");
        const next = isDark ? "light" : "dark";
        root.classList.toggle("light", next === "light");
        root.classList.toggle("dark", next === "dark");
        try {
          localStorage.setItem("theme", next);
        } catch {}
        setCommandPaletteOpen(false);
        return;
      }

      if (item.action === "toggle-dock") {
        try {
          const current = localStorage.getItem("startupsync-quick-dock-enabled") !== "false";
          localStorage.setItem("startupsync-quick-dock-enabled", current ? "false" : "true");
          window.dispatchEvent(new Event("startupsync-dock-toggled"));
        } catch {}
        setCommandPaletteOpen(false);
        return;
      }

      if (item.href) {
        setCommandPaletteOpen(false);
        router.push(item.href);
      }
    },
    [query, recents, router, setCommandPaletteOpen],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commandItems;
    return commandItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        (item.href && item.href.toLowerCase().includes(q)),
    );
  }, [query]);

  const allItems = useMemo(() => {
    const formattedEntities = entityResults.map((item) => ({
      href: getSearchDestination(item),
      label: item.title,
    }));
    const formattedSemantics = semanticResults.map((p) => ({
      href: `/dashboard/founders/${p.username}`,
      label: p.full_name,
    }));
    const formattedCommands = results.map((item) => ({
      href: item.href,
      action: item.action,
      label: item.label,
    }));
    return [...formattedEntities, ...formattedSemantics, ...formattedCommands];
  }, [entityResults, semanticResults, results]);

  const groupedResults = useMemo(() => {
    return results.reduce<Record<string, typeof results>>((acc, item) => {
      const key = item.group || "Other";
      acc[key] = acc[key] || [];
      acc[key].push(item);
      return acc;
    }, {});
  }, [results]);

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
        if (selected) executeCommand(selected);
      }
    }

    window.addEventListener("keydown", handleNav);
    return () => window.removeEventListener("keydown", handleNav);
  }, [commandPaletteOpen, allItems, activeIndex, executeCommand]);

  return (
    <>
      {chordPending && (
        <div
          role="status"
          className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-[90] flex items-center gap-2.5 rounded-full border border-border/80 bg-card/95 px-4 py-2 text-[11px] font-bold text-foreground shadow-2xl backdrop-blur-md animate-fade-in"
        >
          <span className="rounded bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] font-black text-primary">G</span>
          <span className="text-muted-foreground">Jump:</span>
          <span className="hidden sm:inline font-mono text-[10px] text-foreground/85">
            D Dash · F Feed · M Chat · J Jobs · S Startups · R Runway · C Grants
          </span>
        </div>
      )}

      {commandPaletteOpen && (
        <div
          className="fixed inset-0 z-[80] bg-background/75 backdrop-blur-sm"
          onClick={() => setCommandPaletteOpen(false)}
        >
          <div className="mx-auto mt-[9vh] w-full max-w-2xl px-4 animate-scale-in text-left">
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation command palette"
              tabIndex={-1}
              className="overflow-hidden rounded-3xl border border-border/80 bg-card/98 dark:border-white/[0.08] dark:bg-[#0B0E14]/98 shadow-[0_40px_80px_-35px_rgba(15,23,42,0.45)] dark:shadow-[0_40px_80px_-35px_rgba(0,0,0,0.95)] backdrop-blur-md"
              onClick={(event) => event.stopPropagation()}
            >
              {/* Header Search Input */}
              <div className="flex items-center gap-2.5 border-b border-border/80 dark:border-white/[0.08] px-4 py-3.5 bg-muted/50 dark:bg-[#111622]/70">
                <Search className="h-4 w-4 text-primary dark:text-amber-400 shrink-0" />
                <input
                  autoFocus
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder="Search startups, jobs, founders, commands, or press G + key..."
                  className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/70"
                />
                <span className="inline-flex items-center gap-1 rounded-lg border border-border/80 bg-background/80 dark:border-white/[0.08] dark:bg-[#1C2333] px-2 py-0.5 text-[9px] text-muted-foreground uppercase font-mono font-bold shrink-0">
                  <Command className="h-2.5 w-2.5" />
                  <span>K</span>
                </span>
              </div>

              <div className="max-h-[58vh] overflow-y-auto p-2.5 space-y-3">
                {/* Recents */}
                {!query && recents.length > 0 && (
                  <div className="px-2 py-1">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/70 block mb-2">
                      Recent Searches
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {recents.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setQuery(item)}
                          className="text-[10px] font-bold border border-border/80 bg-muted/50 hover:bg-muted rounded-full px-3 py-1 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Loader */}
                {loading && (
                  <div className="flex items-center justify-center py-3 gap-2 text-xs font-black text-primary uppercase tracking-widest">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Searching Ecosystem...
                  </div>
                )}

                {/* Live Entity Results */}
                {entityResults.length > 0 && (
                  <div className="border-b border-border/60 pb-2.5">
                    <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <Zap className="h-3.5 w-3.5" /> Live Ecosystem Results
                    </p>
                    <div className="space-y-1">
                      {entityResults.map((item, idx) => {
                        const isSelected = activeIndex === idx;
                        return (
                          <button
                            key={`${item.type}-${item.id}`}
                            type="button"
                            onClick={() => executeCommand({ href: getSearchDestination(item) })}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors border ${
                              isSelected
                                ? "bg-primary/10 border-primary/30 text-primary font-bold"
                                : "hover:bg-muted/70 border-transparent text-foreground"
                            }`}
                          >
                            <div className="min-w-0 pr-3">
                              <p className="truncate font-bold text-xs">{item.title}</p>
                              {item.subtitle && (
                                <p className="truncate text-[10px] text-muted-foreground">{item.subtitle}</p>
                              )}
                            </div>
                            <span className="shrink-0 rounded-md border border-border/70 bg-muted/60 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-muted-foreground">
                              {item.type}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Semantic Founder Matches */}
                {semanticResults.length > 0 && (
                  <div className="border-b border-border/60 pb-2.5">
                    <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5" /> Semantic Founder Matches (AI)
                    </p>
                    <div className="space-y-1">
                      {semanticResults.map((profile, sIdx) => {
                        const globalIdx = entityResults.length + sIdx;
                        const isSelected = activeIndex === globalIdx;
                        return (
                          <button
                            key={profile.id}
                            type="button"
                            onClick={() =>
                              executeCommand({ href: `/dashboard/founders/${profile.username}` })
                            }
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors border ${
                              isSelected
                                ? "bg-primary/10 border-primary/30 text-primary"
                                : "hover:bg-muted/70 border-transparent"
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
                                <p className="font-semibold truncate text-xs text-foreground">{profile.full_name}</p>
                                <p className="text-[11px] text-muted-foreground truncate max-w-sm">{profile.bio}</p>
                              </div>
                            </div>
                            <span className="rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[9px] text-primary font-black flex items-center gap-0.5 shrink-0">
                              <Sparkles className="h-3 w-3" /> {Math.round(profile.similarity * 100)}% Match
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Commands & Navigation */}
                {results.length > 0 ? (
                  Object.entries(groupedResults).map(([group, items]) => (
                    <div key={group} className="mb-2">
                      <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        {group}
                      </p>
                      <div className="space-y-1">
                        {items.map((item) => {
                          const globalIdx =
                            entityResults.length + semanticResults.length + results.indexOf(item);
                          const isSelected = activeIndex === globalIdx;
                          const active = item.href ? pathname === item.href : false;
                          const Icon = item.icon;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => executeCommand(item)}
                              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors border ${
                                isSelected
                                  ? "bg-primary/10 border-primary/30 text-primary dark:bg-[#1C2333] dark:border-indigo-500/40 dark:text-amber-400 font-bold shadow-xs"
                                  : active
                                  ? "bg-muted/80 text-foreground border-border/80 dark:bg-[#111622] dark:border-white/[0.08]"
                                  : "text-muted-foreground hover:text-foreground hover:bg-muted/60 dark:hover:bg-[#111622] border-transparent"
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-muted/60 dark:border-white/[0.06] dark:bg-white/[0.04] text-indigo-600 dark:text-indigo-400">
                                  <Icon className="h-4 w-4" />
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate font-bold text-xs text-foreground">{item.label}</p>
                                  <p className="truncate text-[10px] text-muted-foreground/80">
                                    {item.href || "Instant workspace action"}
                                  </p>
                                </div>
                              </div>
                              <span className="rounded-lg border border-border/70 bg-muted/60 dark:border-white/[0.08] dark:bg-[#0B0E14] px-2 py-0.5 text-[9px] font-mono font-bold text-muted-foreground shrink-0">
                                {item.shortcut}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                ) : (
                  entityResults.length === 0 &&
                  semanticResults.length === 0 && (
                    <div className="px-3 py-8 text-center animate-fade-in">
                      <p className="text-sm font-bold text-foreground">No matches found</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Try searching for pages, startups, jobs, or founders.
                      </p>
                    </div>
                  )
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between border-t border-border/80 bg-muted/40 dark:border-white/[0.08] dark:bg-[#111622]/50 px-4 py-2.5 text-[10px] font-medium text-muted-foreground">
                <p className="flex items-center gap-2">
                  <span>
                    <kbd className="px-1.5 py-0.5 rounded bg-background dark:bg-white/[0.06] border border-border/70 dark:border-transparent font-mono text-[9px]">↑</kbd>{" "}
                    <kbd className="px-1.5 py-0.5 rounded bg-background dark:bg-white/[0.06] border border-border/70 dark:border-transparent font-mono text-[9px]">↓</kbd> navigate
                  </span>
                  <span>
                    • <kbd className="px-1.5 py-0.5 rounded bg-background dark:bg-white/[0.06] border border-border/70 dark:border-transparent font-mono text-[9px]">↵</kbd> open
                  </span>
                  <span className="hidden sm:inline">
                    • <kbd className="px-1.5 py-0.5 rounded bg-background dark:bg-white/[0.06] border border-border/70 dark:border-transparent font-mono text-[9px]">G</kbd> chords
                  </span>
                </p>
                <Link
                  href="/dashboard/runway"
                  onClick={() => setCommandPaletteOpen(false)}
                  className="text-primary dark:text-amber-400 hover:underline font-bold"
                >
                  Runway Studio &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
