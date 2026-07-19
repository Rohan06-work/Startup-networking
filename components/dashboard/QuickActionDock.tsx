"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { PenSquare, Search, Zap, Briefcase, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function QuickActionDock() {
  const [isEnabled, setIsEnabled] = useState(true);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("startupsync-quick-dock-enabled");
    if (stored === "false") {
      setIsEnabled(false);
    }
  }, []);

  // Listen for storage changes from settings page
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "startupsync-quick-dock-enabled") {
        setIsEnabled(e.newValue !== "false");
      }
    };
    window.addEventListener("storage", handleStorageChange);
    // Custom event for same-tab updates
    const handleCustomChange = () => {
      const stored = localStorage.getItem("startupsync-quick-dock-enabled");
      setIsEnabled(stored !== "false");
    };
    window.addEventListener("startupsync-dock-toggled", handleCustomChange);
    
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("startupsync-dock-toggled", handleCustomChange);
    };
  }, []);

  if (!mounted || !isEnabled || pathname?.startsWith("/dashboard/messages")) return null;

  const actions = [
    { label: "New Post", icon: PenSquare, href: "/dashboard/feed?compose=true", color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-500/10 group-hover:bg-blue-500/20" },
    { label: "Find Co-founder", icon: Search, href: "/dashboard/matches", color: "text-violet-600 dark:text-violet-400", bg: "bg-violet-500/10 group-hover:bg-violet-500/20" },
    { label: "Post Job", icon: Briefcase, href: "/dashboard/jobs/new", color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/10 group-hover:bg-emerald-500/20" },
    { label: "Synergy Room", icon: Zap, href: "/dashboard/sandbox/synergy-room", color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-500/10 group-hover:bg-amber-500/20" },
  ];

  const handleDismiss = () => {
    setIsEnabled(false);
    localStorage.setItem("startupsync-quick-dock-enabled", "false");
    window.dispatchEvent(new Event("startupsync-dock-toggled"));
  };

  return (
    <div className="fixed bottom-6 lg:bottom-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="flex items-center gap-1.5 p-2 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-zinc-800/50 rounded-full shadow-2xl pointer-events-auto shadow-blue-500/5"
        >
          {actions.map((action) => (
            <Link key={action.label} href={action.href}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group flex items-center gap-2 px-3.5 py-2.5 rounded-full hover:bg-white dark:hover:bg-black/40 transition-colors cursor-pointer"
              >
                <div className={cn("p-1.5 rounded-full transition-all duration-300", action.bg, action.color)}>
                  <action.icon className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                  {action.label}
                </span>
              </motion.div>
            </Link>
          ))}
          
          <div className="w-px h-8 bg-slate-200 dark:bg-zinc-800 mx-1" />
          
          <button 
            onClick={handleDismiss}
            className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors group"
            title="Hide Quick Actions"
          >
            <X className="h-4 w-4 group-hover:scale-110 transition-transform" />
          </button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
