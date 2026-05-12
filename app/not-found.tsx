"use client";

import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[80vh] items-center justify-center px-6 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 text-center glass-panel p-12 rounded-3xl max-w-lg w-full"
      >
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-brand-500/10 border border-brand-500/20 mb-8"
        >
          <Compass className="h-12 w-12 text-brand-400" />
        </motion.div>
        
        <h1 className="text-8xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-white/20 mb-4">
          404
        </h1>
        <h2 className="text-2xl font-semibold text-white mb-3">Page not found</h2>
        <p className="text-muted-foreground leading-relaxed mb-8">
          The startup you're looking for might have pivoted, or this page has simply vanished into the ether.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/">
            <Button className="w-full sm:w-auto rounded-xl px-8 bg-white text-zinc-950 hover:bg-zinc-200 shadow-lg font-semibold h-12">
              <ArrowLeft className="mr-2 h-5 w-5" />
              Return Home
            </Button>
          </Link>
          <Link href="/startups">
            <Button variant="outline" className="w-full sm:w-auto rounded-xl px-8 border-white/10 hover:bg-white/5 h-12">
              Discover Startups
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
