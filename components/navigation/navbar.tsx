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
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={cn(
                    "relative rounded-full px-3 py-2 text-sm font-semibold transition-colors hover:bg-muted hover:text-foreground",
                    pathname === link.href ? "bg-blue-50 dark:bg-blue-950/45 text-blue-700 dark:text-blue-400" : "text-muted-foreground"
                  )}
                >
                  {link.name}
                  {pathname === link.href && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute -bottom-1 left-3 right-3 h-0.5 rounded-full bg-blue-600"
                    />
                  )}
                </Link>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <ThemeToggle />
              {user ? (
                <div className="flex items-center gap-3">
                  <Link href="/dashboard">
                    <Button variant="gradient" className="group rounded-full px-5">
                      Dashboard
                      <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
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
                  <Link href="/login">
                    <Button variant="ghost" className="rounded-full text-sm font-bold text-muted-foreground hover:bg-accent hover:text-foreground">
                      Log in
                    </Button>
                  </Link>
                  <Link href="/signup">
                    <Button variant="gradient" className="group rounded-full px-5">
                      Start Building
                      <Sparkles className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </>
              )}
            </div>

            <button
              className="rounded-2xl border border-border/70 bg-card/60 p-2 text-foreground transition-colors hover:bg-muted md:hidden"
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden border-t border-border/70 bg-background/95 backdrop-blur-2xl mt-3"
          >
            <div className="flex flex-col gap-3 p-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={cn(
                    "text-base font-semibold p-3 rounded-xl transition-colors",
                    pathname === link.href ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <hr className="border-border my-2" />
              <div className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/40">
                <span className="text-sm font-semibold text-muted-foreground">Appearance</span>
                <ThemeToggle />
              </div>
              {user ? (
                <>
                  <Link href="/dashboard" onClick={() => setIsOpen(false)}>
                    <Button variant="gradient" className="w-full rounded-xl py-6 text-base">
                      Dashboard
                    </Button>
                  </Link>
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
                  <Link href="/login" onClick={() => setIsOpen(false)}>
                    <Button variant="ghost" className="w-full text-base py-6 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground">
                      Log in
                    </Button>
                  </Link>
                  <Link href="/signup" onClick={() => setIsOpen(false)}>
                    <Button className="w-full rounded-xl py-6 text-base">
                      Start Building
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
