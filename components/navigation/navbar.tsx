"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Menu,
  X,
  PlusCircle,
  Briefcase,
  Sparkles,
  Flame,
  Layers,
  Trophy,
  Users2,
  ChevronRight,
  BookOpen,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }: any) => {
      setUser(data?.user || null);
    });
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    window.location.reload();
  };

  return (
    <motion.nav
      className={cn(
        "fixed top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "border-b border-slate-200/80 bg-white/95 dark:bg-background/80 py-2.5 shadow-sm backdrop-blur-xl dark:border-border/80"
          : "bg-white/90 dark:bg-background/80 py-3.5 backdrop-blur-md border-b border-slate-100 dark:border-zinc-900"
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4" ref={dropdownRef}>
          {/* Brand Logo */}
          <div className="flex items-center gap-6">
            <Link href="/" className="block group select-none">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black tracking-tight text-blue-600 dark:text-blue-500 font-display lowercase">
                  startupsync
                </span>
                <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse" />
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-1 xl:gap-2">
              {/* Products Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setActiveDropdown(activeDropdown === "products" ? null : "products")}
                  className={cn(
                    "flex items-center gap-1 px-3 py-1.5 text-sm font-semibold rounded-full transition-colors",
                    activeDropdown === "products"
                      ? "bg-slate-100 text-blue-600 dark:bg-zinc-800 dark:text-blue-400"
                      : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-foreground"
                  )}
                >
                  Products <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", activeDropdown === "products" && "rotate-180")} />
                </button>

                <AnimatePresence>
                  {activeDropdown === "products" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute top-full left-0 mt-2 w-72 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 z-50"
                    >
                      <div className="space-y-1">
                        <Link
                          href="/startups"
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors"
                        >
                          <div className="p-2 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                            <Layers className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white">Startup Launchpad</div>
                            <div className="text-[11px] text-muted-foreground">Discover high-signal vetted ventures</div>
                          </div>
                        </Link>
                        <Link
                          href="/founders"
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors"
                        >
                          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
                            <Users2 className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white">Founder Matching</div>
                            <div className="text-[11px] text-muted-foreground">Match with complementary co-founders</div>
                          </div>
                        </Link>
                        <Link
                          href="/jobs"
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors"
                        >
                          <div className="p-2 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                            <Briefcase className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white">Bounties & Roles</div>
                            <div className="text-[11px] text-muted-foreground">Milestone bounties and equity jobs</div>
                          </div>
                        </Link>
                        <Link
                          href="/features"
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors"
                        >
                          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                            <Sparkles className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white">AI Pitch &amp; Match Suite</div>
                            <div className="text-[11px] text-muted-foreground">Pitch coach, synergy scoring, and runway tools</div>
                          </div>
                        </Link>
                        <Link
                          href="/resources"
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors"
                        >
                          <div className="p-2 rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400">
                            <Layers className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white">Founder Value Hub</div>
                            <div className="text-[11px] text-muted-foreground">Playbooks, tools, and execution templates</div>
                          </div>
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Resources Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setActiveDropdown(activeDropdown === "resources" ? null : "resources")}
                  className={cn(
                    "flex items-center gap-1 px-3 py-1.5 text-sm font-semibold rounded-full transition-colors",
                    activeDropdown === "resources"
                      ? "bg-slate-100 text-blue-600 dark:bg-zinc-800 dark:text-blue-400"
                      : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-foreground"
                  )}
                >
                  Resources <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", activeDropdown === "resources" && "rotate-180")} />
                </button>

                <AnimatePresence>
                  {activeDropdown === "resources" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute top-full left-0 mt-2 w-64 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 z-50"
                    >
                      <div className="space-y-1">
                        <Link
                          href="/community"
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors text-xs font-bold text-slate-800 dark:text-zinc-200"
                        >
                          <Trophy className="h-4 w-4 text-amber-500" /> Founder Community
                        </Link>
                        <Link
                          href="/events"
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors text-xs font-bold text-slate-800 dark:text-zinc-200"
                        >
                          <Flame className="h-4 w-4 text-orange-500" /> Demo Days &amp; Events
                        </Link>
                        <Link
                          href="/blog"
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors text-xs font-bold text-slate-800 dark:text-zinc-200"
                        >
                          <BookOpen className="h-4 w-4 text-violet-500" /> Blog & Insights
                        </Link>
                        <Link
                          href="/pricing"
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors text-xs font-bold text-slate-800 dark:text-zinc-200"
                        >
                          <Layers className="h-4 w-4 text-blue-500" /> Membership & Pricing
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Direct Links */}
              <Link
                href="/startups"
                className={cn(
                  "px-3 py-1.5 text-sm font-semibold transition-colors",
                  pathname.startsWith("/startups")
                    ? "text-foreground"
                    : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-foreground",
                )}
              >
                Startups
              </Link>

              <Link
                href="/#how-it-works"
                className="px-3 py-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-foreground transition-colors"
              >
                How It Works
              </Link>

              <Link
                href="/jobs"
                className={cn(
                  "px-3 py-1.5 text-sm font-semibold transition-colors",
                  pathname.startsWith("/jobs")
                    ? "text-foreground"
                    : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-foreground",
                )}
              >
                Hire Talent
              </Link>
            </div>
          </div>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Auth / Action Cluster */}
            {user ? (
              <div className="flex items-center gap-2.5">
                <Button asChild variant="outline" size="sm" className="rounded-full border-border/80 bg-background/80 hover:bg-card text-foreground font-bold text-xs px-4 h-9 backdrop-blur-md">
                  <Link href="/dashboard">
                    Dashboard
                    <ChevronRight className="w-3.5 h-3.5 ml-1" />
                  </Link>
                </Button>
                <Button asChild size="sm" className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold px-5 text-xs h-9 shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-95">
                  <Link href="/startups/new">
                    <PlusCircle className="h-3.5 w-3.5 mr-1.5" />
                    Launch Venture
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSignOut}
                  className="rounded-full text-xs font-semibold text-muted-foreground hover:text-foreground hidden xl:inline-flex"
                >
                  Log out
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button asChild variant="ghost" size="sm" className="rounded-full font-bold text-xs text-foreground hover:bg-muted">
                  <Link href="/login">
                    Login
                  </Link>
                </Button>
                <Button asChild size="sm" className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold px-5 text-xs h-9 shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-95">
                  <Link href="/signup">
                    Get Started
                  </Link>
                </Button>
              </div>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              className="rounded-xl border border-slate-200 dark:border-zinc-800 p-2 text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 lg:hidden"
              onClick={() => setIsOpen((open) => !open)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 mt-2.5 px-6 py-5 shadow-2xl"
          >
            <div className="flex flex-col gap-2">
              <Link
                href="/startups"
                className="p-3 text-sm font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/70 text-slate-800 dark:text-zinc-200 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                🚀 Startup Launchpad
              </Link>
              <Link
                href="/founders"
                className="p-3 text-sm font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/70 text-slate-800 dark:text-zinc-200 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                👥 Founder Directory
              </Link>
              <Link
                href="/jobs"
                className="p-3 text-sm font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/70 text-slate-800 dark:text-zinc-200 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                💼 Bounties & Jobs
              </Link>
              <Link
                href="/features"
                className="p-3 text-sm font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/70 text-slate-800 dark:text-zinc-200 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                ✨ All Features
              </Link>
              <Link
                href="/blog"
                className="p-3 text-sm font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/70 text-slate-800 dark:text-zinc-200 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                📝 Blog & Insights
              </Link>
              <Link
                href="/community"
                className="p-3 text-sm font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/70 text-slate-800 dark:text-zinc-200 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Founder Community
              </Link>
              <Link
                href="/pricing"
                className="p-3 text-sm font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/70 text-slate-800 dark:text-zinc-200 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Pricing &amp; Plans
              </Link>

              <hr className="my-2 border-slate-100 dark:border-zinc-800" />

              {user ? (
                <div className="flex gap-2">
                  <Button asChild className="flex-1 rounded-full font-bold text-sm">
                    <Link href="/dashboard" onClick={() => setIsOpen(false)}>
                      Dashboard
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="flex-1 rounded-full font-bold text-sm">
                    <Link href="/startups/new" onClick={() => setIsOpen(false)}>
                      Launch Venture
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Button asChild className="flex-1 rounded-full font-bold text-sm">
                    <Link href="/signup" onClick={() => setIsOpen(false)}>
                      Get Started
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="flex-1 rounded-full font-bold text-sm">
                    <Link href="/login" onClick={() => setIsOpen(false)}>
                      Sign In
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
