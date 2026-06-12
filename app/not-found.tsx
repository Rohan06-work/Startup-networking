"use client";

import Link from "next/link";
import { ArrowLeft, Compass, Home, Briefcase, Rocket, Users, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 relative overflow-hidden bg-background">
      {/* Ambient background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-blue-500/10 blur-[130px] animate-float-orb-1" />
        <div className="absolute top-[20%] right-[10%] h-[400px] w-[400px] rounded-full bg-violet-500/8 blur-[100px] animate-float-orb-2" />
        <div className="absolute bottom-[20%] left-[10%] h-[500px] w-[500px] rounded-full bg-emerald-500/5 blur-[120px] animate-float-orb-1" />
        
        <div className="absolute inset-0 bg-[linear-gradient(hsl(var(--border)/0.18)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.18)_1px,transparent_1px)] bg-[size:36px_36px]" />
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-2xl"
      >
        <div className="saas-card p-10 sm:p-14 text-center">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-500/30 mb-8 shadow-xl shadow-blue-500/10"
          >
            <Compass className="h-10 w-10 text-blue-600 dark:text-blue-400" />
          </motion.div>
          
          <h1 className="text-8xl sm:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 mb-6 drop-shadow-sm">
            404
          </h1>
          <h2 className="text-3xl font-bold text-foreground mb-4">This page has launched into orbit</h2>
          <p className="text-lg text-muted-foreground leading-relaxed mb-10 max-w-md mx-auto">
            The startup you're looking for might have pivoted, or this page has simply vanished into the ether.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/">
              <Button className="w-full sm:w-auto h-12 rounded-xl px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/25 font-bold transition-all">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Return Home
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="ghost" className="w-full sm:w-auto h-12 rounded-xl px-8 font-bold hover:bg-muted/50">
                Contact Support
              </Button>
            </Link>
          </div>

          <div className="border-t border-border/50 pt-8">
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-6">Quick Links</p>
            <div className="flex flex-wrap justify-center gap-3">
              {[
                { name: "Home", icon: Home, href: "/" },
                { name: "Jobs", icon: Briefcase, href: "/jobs" },
                { name: "Startups", icon: Rocket, href: "/startups" },
                { name: "Founders", icon: Users, href: "/founders" },
                { name: "Blog", icon: BookOpen, href: "/blog" },
              ].map((link) => (
                <Link key={link.name} href={link.href}>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-border/60 bg-muted/20 hover:bg-muted/50 hover:border-blue-500/30 text-sm font-semibold text-foreground transition-all">
                    <link.icon className="h-4 w-4 text-muted-foreground" />
                    {link.name}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
