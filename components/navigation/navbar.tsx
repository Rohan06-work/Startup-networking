"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap, Menu, X, ChevronRight, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";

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
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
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
          ? "border-b border-border/80 bg-background/70 backdrop-blur-2xl py-3 shadow-[0_18px_44px_-34px_rgba(0,0,0,0.8)]"
          : "bg-transparent py-4"
      )}
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="rounded-2xl border border-border/70 bg-background/30 px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-emerald-400 to-amber-400 shadow-[0_20px_34px_-18px_rgba(20,184,166,0.8)] transition-transform group-hover:scale-105">
                <Zap className="h-5 w-5 text-slate-950 fill-slate-950" />
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight text-foreground">StartupSync</span>
                <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Founder Operating System</p>
              </div>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={cn(
                    "relative text-sm font-semibold transition-colors hover:text-foreground",
                    pathname === link.href ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {link.name}
                  {pathname === link.href && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute -bottom-1 left-0 h-0.5 w-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-400"
                    />
                  )}
                </Link>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <div className="flex items-center gap-3">
                  <Link href="/dashboard/feed">
                    <Button className="rounded-xl px-5 bg-gradient-to-r from-cyan-500 via-emerald-500 to-amber-400 text-slate-950 hover:brightness-105 font-bold group">
                      Command Center
                      <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    onClick={handleSignOut}
                    className="text-xs font-medium text-muted-foreground hover:text-foreground rounded-xl"
                  >
                    Log out
                  </Button>
                </div>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="ghost" className="text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-accent rounded-xl">
                      Log in
                    </Button>
                  </Link>
                  <Link href="/signup">
                    <Button className="rounded-xl px-5 bg-gradient-to-r from-cyan-500 via-emerald-500 to-amber-400 text-slate-950 hover:brightness-105 transition-all font-bold group">
                      Start Building
                      <Sparkles className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </>
              )}
            </div>

            <button
              className="md:hidden text-foreground hover:bg-muted p-2 rounded-lg transition-colors"
              onClick={() => setIsOpen(!isOpen)}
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
              <Link href="/login" onClick={() => setIsOpen(false)}>
                <Button variant="ghost" className="w-full text-base py-6 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground">
                  Log in
                </Button>
              </Link>
              <Link href="/signup" onClick={() => setIsOpen(false)}>
                <Button className="w-full text-base py-6 rounded-xl bg-gradient-to-r from-cyan-500 via-emerald-500 to-amber-400 text-slate-950 font-bold hover:brightness-105">
                  Start Building
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
