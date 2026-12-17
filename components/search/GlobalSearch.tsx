"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { AlertCircle, Search, Rocket, Users, MessageSquare, X, Zap, Briefcase, Sparkles } from "lucide-react";
import { globalSearch } from "@/lib/actions/search.actions";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import type { SearchResultItem } from "@/lib/search/contracts";
import { useDialogFocus } from "@/hooks/useDialogFocus";
import { getSearchDestination, getSearchFeedback } from "@/lib/search/experience";

export function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchRequestRef = useRef(0);
  const router = useRouter();
  const closeSearch = useCallback(() => setIsOpen(false), []);
  const dialogRef = useDialogFocus<HTMLDivElement>(isOpen, closeSearch);

  const handleSearch = useCallback(async (val: string) => {
    const normalizedQuery = val.trim();
    const requestId = searchRequestRef.current + 1;
    searchRequestRef.current = requestId;

    if (normalizedQuery.length < 2) {
      setResults([]);
      setActiveIndex(-1);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const result = await globalSearch({
        query: normalizedQuery,
        types: ["profile", "startup", "job", "post"],
        filters: {},
        limit: 12,
      });
      if (requestId !== searchRequestRef.current) return;

      const items = result.data?.items ?? [];
      setResults(items);
      setActiveIndex(items.length ? 0 : -1);
      setError(result.error);
    } catch {
      if (requestId === searchRequestRef.current) {
        setResults([]);
        setActiveIndex(-1);
        setError("Search is temporarily unavailable. Please try again.");
      }
    } finally {
      if (requestId === searchRequestRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => handleSearch(query), 300);
    return () => clearTimeout(timer);
  }, [query, handleSearch]);

  const onSelect = (item: SearchResultItem) => {
    setIsOpen(false);
    setQuery("");
    router.push(getSearchDestination(item));
  };

  const grouped = useMemo(() => {
    const groups: Record<string, SearchResultItem[]> = { startup: [], profile: [], job: [], post: [] };
    results.forEach((item) => {
      if (groups[item.type]) groups[item.type].push(item);
    });
    return groups;
  }, [results]);

  const flattened = useMemo(() => {
    return Object.entries(grouped).flatMap(([type, items]) =>
      items.map((item) => ({ ...item, _typeGroup: type }))
    );
  }, [grouped]);

  const activeItem = activeIndex >= 0 ? flattened[activeIndex] : null;
  const feedback = getSearchFeedback({
    query,
    isLoading,
    error,
    resultCount: results.length,
  });

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Search StartupSync"
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-border/80 bg-card/80 text-muted-foreground shadow-xs transition-all hover:border-primary/30 hover:bg-muted hover:text-foreground md:h-auto md:w-72 md:justify-start md:gap-3 md:rounded-2xl md:border-border/40 md:bg-card/45 md:px-4 md:py-2.5 md:text-sm md:shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] md:backdrop-blur-md active:scale-[0.98]"
      >
        <Search className="h-4 w-4 text-primary" />
        <span className="hidden font-medium md:inline">Search ecosystem...</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-card dark:bg-background/80 backdrop-blur-xl"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -16 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Search the StartupSync ecosystem"
              tabIndex={-1}
              className="relative w-full max-w-2xl overflow-hidden rounded-[2rem] border border-border/60 bg-background/95 dark:bg-background/80 backdrop-blur-2xl shadow-[0_32px_80px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.05)] outline-none"
            >
              <div className="flex items-center gap-4 border-b border-border/30 bg-muted/20 dark:bg-card/80 p-6">
                <Search className="h-6 w-6 text-primary" />
                <input
                  autoFocus
                  placeholder="Search for anything in the ecosystem..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (!flattened.length) return;
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setActiveIndex((prev) => (prev + 1) % flattened.length);
                    }
                    if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setActiveIndex((prev) => (prev <= 0 ? flattened.length - 1 : prev - 1));
                    }
                    if (e.key === "Enter" && activeItem) {
                      e.preventDefault();
                      onSelect(activeItem);
                    }
                    if (e.key === "Escape") {
                      e.preventDefault();
                      setIsOpen(false);
                    }
                  }}
                  className="flex-1 border-none bg-transparent text-lg text-foreground outline-none placeholder:text-muted-foreground"
                />
                <button type="button" aria-label="Close search" onClick={() => setIsOpen(false)} className="rounded-2xl border border-border/50 p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground active:scale-95">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="custom-scrollbar max-h-[60vh] space-y-4 overflow-y-auto p-4">
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="h-8 w-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                  </div>
                ) : results.length > 0 ? (
                  <div className="space-y-6">
                    {/* Results grouped by type */}
                    {Object.entries(grouped).map(([type, items]) => {
                      if (!items.length) return null;
                      return (
                        <div key={type}>
                          <p className="mb-2 px-2 text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground/80">
                            {type}s
                          </p>
                          <div className="space-y-2">
                            {items.map((item) => {
                              const listIndex = flattened.findIndex((v) => v.id === item.id && v.type === item.type);
                              const isActive = listIndex === activeIndex;
                              return (
                                <motion.button
                                  key={`${type}-${item.id}`}
                                  initial={{ opacity: 0, y: 8 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.16 }}
                                  onMouseEnter={() => setActiveIndex(listIndex)}
                                  onClick={() => onSelect(item)}
                                  className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left group ${
                                    isActive
                                      ? "border-primary/40 bg-primary/5 dark:bg-primary/15 shadow-[0_4px_20px_rgba(59,130,246,0.08)]"
                                      : "border-transparent hover:border-border/40 hover:bg-card/30 dark:hover:bg-card/80 dark:bg-card/20"
                                  }`}
                                >
                                  <div className={`flex h-10 w-10 items-center justify-center rounded-2xl border transition-all ${
                                    item.type === 'startup' ? "border-blue-500/20 bg-blue-500/5 text-blue-500 group-hover:bg-blue-500/10 group-hover:border-blue-500/40" :
                                    item.type === 'profile' ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-500 group-hover:bg-emerald-500/10 group-hover:border-emerald-500/40" :
                                    item.type === 'post' ? "border-pink-500/20 bg-pink-500/5 text-pink-500 group-hover:bg-pink-500/10 group-hover:border-pink-500/40" :
                                    "border-amber-500/20 bg-amber-500/5 text-amber-500 group-hover:bg-amber-500/10 group-hover:border-amber-500/40"
                                  }`}>
                                    {item.type === 'startup' && <Rocket className="h-5 w-5" />}
                                    {item.type === 'profile' && <Users className="h-5 w-5" />}
                                    {item.type === 'post' && <MessageSquare className="h-5 w-5" />}
                                    {item.type === 'job' && <Briefcase className="h-5 w-5" />}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-bold text-foreground transition-colors group-hover:text-primary truncate">
                                      {item.title}
                                    </p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                                        item.type === 'startup' ? "border-blue-500/20 bg-blue-500/10 text-blue-500 dark:text-blue-400" :
                                        item.type === 'profile' ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400" :
                                        item.type === 'post' ? "border-pink-500/20 bg-pink-500/10 text-pink-500 dark:text-pink-400" :
                                        "border-amber-500/20 bg-amber-500/10 text-amber-500 dark:text-amber-400"
                                      }`}>
                                        {item.type}
                                      </span>
                                      {typeof item.metadata.username === "string" && (
                                        <span className="text-[11px] text-muted-foreground font-semibold">
                                          @{item.metadata.username}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <Zap className={`h-4 w-4 text-amber-500 transition-opacity ${isActive ? "opacity-100 animate-pulse" : "opacity-0 group-hover:opacity-100"}`} />
                                </motion.button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : query.trim().length >= 2 ? (
                  <div className={`flex flex-col items-center py-12 text-center ${feedback.tone === "error" ? "text-destructive" : "text-muted-foreground"}`}>
                    {feedback.tone === "error" && <AlertCircle className="mb-3 h-6 w-6" />}
                    <p>{feedback.message}</p>
                    {feedback.tone === "error" && (
                      <button type="button" onClick={() => handleSearch(query)} className="mt-4 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-foreground hover:bg-muted">
                        Try again
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="py-8 px-4">
                    <div className="flex items-center gap-2 mb-6 px-2">
                      <Sparkles className="h-4 w-4 text-amber-500" />
                      <p className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest">Trending Ecosystem Focus</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { tag: '#AIAgents', desc: 'Autonomous intelligence & models', color: 'text-blue-500 border-blue-500/10 bg-blue-500/5' },
                        { tag: '#NextJS', desc: 'React 19 premium setups', color: 'text-violet-500 border-violet-500/10 bg-violet-500/5' },
                        { tag: '#SaaS', desc: 'Micro-MRR build-in-public logs', color: 'text-emerald-500 border-emerald-500/10 bg-emerald-500/5' },
                        { tag: '#VibeCoding', desc: 'Agent-driven software architecture', color: 'text-rose-500 border-rose-500/10 bg-rose-500/5' },
                      ].map(({ tag, desc, color }) => (
                        <motion.button
                          type="button"
                          key={tag} 
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            setQuery(tag);
                          }}
                          className="cursor-pointer rounded-2xl border bg-card/45 p-4 text-left transition-all hover:border-primary/30 hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:bg-card/20"
                        >
                          <p className={`text-sm font-bold ${color.split(' ')[0]}`}>{tag}</p>
                          <p className="text-[11px] text-muted-foreground mt-1 font-medium">{desc}</p>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex items-center justify-between border-t border-border/30 bg-muted/20 dark:bg-card/80 p-4 text-[9px] font-extrabold uppercase tracking-widest text-muted-foreground">
                <div className="flex gap-4">
                  <span className="flex items-center gap-1"><kbd className="rounded-md border border-border/60 bg-background/80 px-1.5 py-0.5 font-mono text-[9px]">↑↓</kbd> Navigate</span>
                  <span className="flex items-center gap-1"><kbd className="rounded-md border border-border/60 bg-background/80 px-1.5 py-0.5 font-mono text-[9px]">Enter</kbd> Select</span>
                  <span className="flex items-center gap-1"><kbd className="rounded-md border border-border/60 bg-background/80 px-1.5 py-0.5 font-mono text-[9px]">ESC</kbd> Close</span>
                </div>
                <div className="flex items-center gap-1.5 text-primary">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Sovereign Search v2.5</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
