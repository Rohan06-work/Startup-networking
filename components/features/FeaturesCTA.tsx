"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FeaturesCTA() {
  return (
    <section className="rounded-[2.5rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 p-8 sm:p-14 text-center text-white shadow-2xl shadow-blue-500/25 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-60 h-60 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto">
        <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4">
          Ready to Experience StartupSync?
        </h2>
        <p className="text-blue-100 text-sm sm:text-base font-semibold mb-8 leading-relaxed">
          Join thousands of founders and builders matching, hiring team members, and shipping products today.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Link href="/signup">
            <Button className="h-13 rounded-full bg-white hover:bg-slate-100 text-blue-700 font-black px-9 text-sm shadow-xl">
              Create Free Account
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
          <Link href="/pricing">
            <Button
              variant="outline"
              className="h-13 rounded-full border-white/30 bg-white/10 hover:bg-white/20 text-white font-extrabold px-8 backdrop-blur-md text-sm"
            >
              View Pricing & Plans
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
