"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertCircle, RotateCcw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-background font-sans text-foreground antialiased">
        <div className="flex min-h-screen items-center justify-center px-6 relative overflow-hidden">
          <div className="w-full max-w-md text-center p-8 border rounded-2xl bg-card shadow-xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 border border-red-500/20 mb-6">
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
            
            <h1 className="text-2xl font-bold tracking-tight mb-2">
              Critical Error Occurred
            </h1>
            <p className="text-sm text-muted-foreground mb-6">
              An unexpected system error interrupted execution.
            </p>
            
            {error.digest && (
              <div className="mb-6 rounded-lg bg-muted px-3 py-1.5 text-xs font-mono text-muted-foreground border">
                Digest: {error.digest}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={() => reset()}
                className="w-full sm:w-auto font-semibold"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Try again
              </Button>
              <Link href="/">
                <Button variant="outline" className="w-full sm:w-auto font-semibold">
                  <Home className="mr-2 h-4 w-4" />
                  Return Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
