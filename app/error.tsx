"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle, RotateCcw, Home } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center px-6 relative overflow-hidden bg-background">
      {/* Ambient background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-red-500/10 blur-[130px] animate-float-orb-1" />
        <div className="absolute top-[20%] right-[10%] h-[400px] w-[400px] rounded-full bg-orange-500/5 blur-[100px] animate-float-orb-2" />
        
        <div className="absolute inset-0 bg-[linear-gradient(hsl(var(--border)/0.18)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.18)_1px,transparent_1px)] bg-[size:36px_36px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="saas-card p-10 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-red-500/20 to-orange-500/20 border border-red-500/30 mb-8 shadow-xl shadow-red-500/10">
            <AlertCircle className="h-10 w-10 text-red-600 dark:text-red-400" />
          </div>
          
          <h2 className="text-3xl font-black tracking-tight text-foreground mb-4">
            Something went wrong
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed mb-6 font-medium">
            We encountered an unexpected error while trying to process your request. 
            Our team has been notified.
          </p>
          
          {error.digest && (
            <div className="mb-8 inline-block rounded-lg bg-muted/50 px-3 py-1.5 text-xs font-mono text-muted-foreground border border-border/50">
              Error ID: {error.digest}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={() => reset()}
              className="w-full sm:w-auto h-12 rounded-xl px-8 bg-foreground text-background hover:bg-foreground/90 font-bold transition-all shadow-lg"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Try again
            </Button>
            <Link href="/">
              <Button
                variant="ghost"
                className="w-full sm:w-auto h-12 rounded-xl px-8 font-bold hover:bg-muted/50"
              >
                <Home className="mr-2 h-4 w-4" />
                Return Home
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
