"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Rocket, Users, Code2, MessageSquare, X, Zap } from "lucide-react";
import { globalSearch } from "@/lib/actions/search.actions";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

export function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Shortcut to open search
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleSearch = useCallback(async (val: string) => {
    if (val.length < 2) {
      setResults([]);
      return;
    }
    setIsLoading(true);
    const { results } = await globalSearch(val);
    setResults(results || []);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => handleSearch(query), 300);
    return () => clearTimeout(timer);
  }, [query, handleSearch]);

  const onSelect = (item: any) => {
    setIsOpen(false);
    setQuery("");
    if (item.type === 'startup') router.push(`/dashboard/startups/${item.id}`);
    if (item.type === 'profile') router.push(`/dashboard/founders/${item.username ?? item.id}`);
    if (item.type === 'job') router.push(`/dashboard/jobs/${item.id}`);
    if (item.type === 'repo') router.push(`/dashboard/repos/${item.id}`);
    if (item.type === 'post') router.push(`/dashboard/feed/${item.id}`);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="hidden md:flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-muted-foreground hover:bg-white/10 hover:border-white/10 transition-all w-64 text-sm"
      >
        <Search className="h-4 w-4" />
        <span>Search startups...</span>
        <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              className="relative w-full max-w-2xl glass-panel rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden bg-zinc-900/90"
            >
              <div className="flex items-center gap-4 p-6 border-b border-white/5">
                <Search className="h-6 w-6 text-brand-400" />
                <input
                  autoFocus
                  placeholder="Search for anything in the ecosystem..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="flex-1 bg-transparent border-none focus:ring-0 text-white text-lg placeholder:text-muted-foreground"
                />
                <button onClick={() => setIsOpen(false)} className="p-2 rounded-xl hover:bg-white/5 text-muted-foreground transition-all">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="h-8 w-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
                  </div>
                ) : results.length > 0 ? (
                  <div className="space-y-6">
                    {/* Results grouped by type */}
                    <div className="space-y-2">
                      {results.map((item, i) => (
                        <button
                          key={i}
                          onClick={() => onSelect(item)}
                          className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-brand-500/10 border border-transparent hover:border-brand-500/20 transition-all text-left group"
                        >
                          <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/5 group-hover:bg-brand-500/10 group-hover:border-brand-500/30 transition-all">
                            {item.type === 'startup' && <Rocket className="h-5 w-5 text-brand-400" />}
                            {item.type === 'profile' && <Users className="h-5 w-5 text-purple-400" />}
                            {item.type === 'repo' && <Code2 className="h-5 w-5 text-blue-400" />}
                            {item.type === 'post' && <MessageSquare className="h-5 w-5 text-zinc-400" />}
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-white group-hover:text-brand-400 transition-colors">
                              {item.name || item.full_name || item.content.substring(0, 40) + '...'}
                            </p>
                            <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">
                              {item.type} {item.username && `• @${item.username}`}
                            </p>
                          </div>
                          <Zap className="h-4 w-4 text-brand-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : query.length > 1 ? (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">No results found for "{query}"</p>
                  </div>
                ) : (
                  <div className="py-12 px-4">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-6">Suggestions</p>
                    <div className="grid grid-cols-2 gap-4">
                      {['#AIAgents', '#NextJS', '#Saas', '#VibeCoding'].map(tag => (
                        <div key={tag} className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-brand-500/20 cursor-pointer transition-all">
                          <p className="text-sm font-bold text-white">{tag}</p>
                          <p className="text-[10px] text-muted-foreground">Trending in ecosystem</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="p-4 bg-white/5 border-t border-white/5 flex items-center justify-between text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                <div className="flex gap-4">
                  <span><kbd className="border bg-zinc-800 px-1 rounded">↑↓</kbd> Navigate</span>
                  <span><kbd className="border bg-zinc-800 px-1 rounded">Enter</kbd> Select</span>
                </div>
                <span>StartupSync Search v2.0</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
