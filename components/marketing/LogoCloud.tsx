"use client";

import { Building2 } from "lucide-react";

const companies = [
  "Y Combinator",
  "Stanford",
  "MIT",
  "Google",
  "Stripe",
  "Microsoft",
  "Harvard",
  "Meta",
  "Amazon",
  "Shopify",
  "Airbnb",
  "Tesla",
];

function CompanyChip({ name }: { name: string }) {
  return (
    <span className="group relative mx-2 inline-flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-foreground/80 backdrop-blur-md transition-all duration-300 hover:scale-[1.07] hover:border-white/20 hover:bg-white/10 hover:shadow-[0_0_20px_rgba(139,92,246,0.15)] dark:border-white/[0.06] dark:bg-white/[0.03] dark:hover:border-white/10 dark:hover:bg-white/[0.07]">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/20 to-blue-500/20 text-[10px] font-bold uppercase text-foreground/60 transition-colors group-hover:from-violet-500/30 group-hover:to-blue-500/30 group-hover:text-foreground/80">
        {name.charAt(0)}
      </span>
      <span className="whitespace-nowrap">{name}</span>
    </span>
  );
}

function MarqueeTrack({
  items,
  reverse = false,
}: {
  items: string[];
  reverse?: boolean;
}) {
  const doubled = [...items, ...items];

  return (
    <div className="flex w-max hover:[animation-play-state:paused]">
      <div
        className={`flex ${
          reverse
            ? "animate-marquee-right"
            : "animate-marquee-left"
        }`}
      >
        {doubled.map((name, i) => (
          <CompanyChip key={`${name}-${i}`} name={name} />
        ))}
      </div>
    </div>
  );
}

export function LogoCloud() {
  const firstHalf = companies.slice(0, Math.ceil(companies.length / 2));
  const secondHalf = companies.slice(Math.ceil(companies.length / 2));

  return (
    <section className="w-full py-14 overflow-hidden">
      <div className="mb-8 flex items-center justify-center gap-2 text-sm tracking-wide uppercase text-muted-foreground">
        <Building2 className="h-4 w-4" />
        <span>Trusted by builders from</span>
      </div>

      <div className="relative space-y-3">
        {/* Gradient edge masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-background to-transparent sm:w-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background to-transparent sm:w-40" />

        {/* Track 1 — scrolls left */}
        <div className="relative overflow-hidden">
          <MarqueeTrack items={[...firstHalf, ...secondHalf]} />
        </div>

        {/* Track 2 — scrolls right (reversed) */}
        <div className="relative overflow-hidden">
          <MarqueeTrack items={[...secondHalf, ...firstHalf]} reverse />
        </div>
      </div>
    </section>
  );
}
