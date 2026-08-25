"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap, Menu, X, ChevronRight, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Logo } from "@/components/shared/Logo";
import { isRouteActive } from "@/lib/navigation/experience";

const navLinks = [
  { name: "Feed", href: "/dashboard/feed" },
  { name: "Startups", href: "/startups" },
  { name: "Founders", href: "/founders" },
  { name: "Jobs", href: "/jobs" },
  { name: "Pricing", href: "/pricing" },
];

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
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
    if (!isOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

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
          ? "border-b border-border/80 bg-background/80 py-3 shadow-[0_14px_30px_-26px_rgba(15,23,42,0.22)] backdrop-blur-xl"
          : "bg-transparent py-4"
      )}
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="rounded-2xl border border-border/80 bg-card/80 px-4 py-3 shadow-[0_14px_34px_-30px_rgba(15,23,42,0.25)] backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <Link href="/" className="block group">
              <Logo />
            </Link>

            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => {
                const isActive = isRouteActive(pathname, link.href);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "relative rounded-full px-3 py-2 text-sm font-semibold transition-colors hover:bg-muted hover:text-foreground",
                      isActive ? "bg-blue-50 text-blue-700 dark:bg-blue-950/45 dark:text-blue-400" : "text-muted-foreground"
                    )}
                  >
                    {link.name}
                    {isActive && (
                      <motion.div
                        layoutId="navbar-indicator"
                        className="absolute -bottom-1 left-3 right-3 h-0.5 rounded-full bg-blue-600"
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <ThemeToggle />
              {user ? (
                <div className="flex items-center gap-3">
                  <Button asChild variant="gradient" className="group rounded-full px-5">
                    <Link href="/dashboard">
                      Dashboard
                      <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={handleSignOut}
                    className="rounded-full text-xs font-bold text-muted-foreground hover:text-foreground"
                  >
                    Log out
                  </Button>
                </div>
              ) : (
                <>
                  <Button asChild variant="ghost" className="rounded-full text-sm font-bold text-muted-foreground hover:bg-accent hover:text-foreground">
                    <Link href="/login">
                      Log in
                    </Link>
                  </Button>
                  <Button asChild variant="gradient" className="group rounded-full px-5">
                    <Link href="/signup">
                      Start Building
                      <Sparkles className="w-4 h-4 ml-1" />
                    </Link>
                  </Button>
                </>
              )}
            </div>

            <button
              className="rounded-2xl border border-border/70 bg-card/60 p-2 text-foreground transition-colors hover:bg-muted md:hidden"
              onClick={() => setIsOpen((open) => !open)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden border-t border-border/70 bg-background/95 backdrop-blur-2xl mt-3"
          >
            <div className="flex flex-col gap-3 p-6">
              {navLinks.map((link) => {
                const isActive = isRouteActive(pathname, link.href);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "text-base font-semibold p-3 rounded-xl transition-colors",
                      isActive ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                    onClick={() => setIsOpen(false)}
                  >
                    {link.name}
                  </Link>
                );
              })}
              <hr className="border-border my-2" />
              <div className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/40">
                <span className="text-sm font-semibold text-muted-foreground">Appearance</span>
                <ThemeToggle />
              </div>
              {user ? (
                <>
                  <Button asChild variant="gradient" className="w-full rounded-xl py-6 text-base">
                    <Link href="/dashboard" onClick={() => setIsOpen(false)}>
                      Dashboard
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      handleSignOut();
                      setIsOpen(false);
                    }}
                    className="w-full text-base py-6 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground font-bold"
                  >
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild variant="ghost" className="w-full text-base py-6 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground">
                    <Link href="/login" onClick={() => setIsOpen(false)}>
                      Log in
                    </Link>
                  </Button>
                  <Button asChild className="w-full rounded-xl py-6 text-base">
                    <Link href="/signup" onClick={() => setIsOpen(false)}>
                      Start Building
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
