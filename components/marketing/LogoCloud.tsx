"use client";

import { motion } from "framer-motion";

interface Company {
  name: string;
  color: string;
  textColor: string;
}

const companies: Company[] = [
  { name: "Y Combinator", color: "from-orange-500/15 to-orange-600/10", textColor: "text-orange-600 dark:text-orange-400" },
  { name: "Stanford", color: "from-red-500/15 to-red-600/10", textColor: "text-red-600 dark:text-red-400" },
  { name: "MIT", color: "from-red-700/15 to-red-800/10", textColor: "text-red-700 dark:text-red-500" },
  { name: "Google", color: "from-blue-500/15 to-blue-600/10", textColor: "text-blue-600 dark:text-blue-400" },
  { name: "Stripe", color: "from-violet-500/15 to-violet-600/10", textColor: "text-violet-600 dark:text-violet-400" },
  { name: "Microsoft", color: "from-sky-500/15 to-sky-600/10", textColor: "text-sky-600 dark:text-sky-400" },
  { name: "Harvard", color: "from-rose-600/15 to-rose-700/10", textColor: "text-rose-700 dark:text-rose-500" },
  { name: "Meta", color: "from-blue-600/15 to-blue-700/10", textColor: "text-blue-700 dark:text-blue-500" },
  { name: "Amazon", color: "from-amber-500/15 to-amber-600/10", textColor: "text-amber-600 dark:text-amber-400" },
  { name: "Shopify", color: "from-emerald-500/15 to-emerald-600/10", textColor: "text-emerald-600 dark:text-emerald-400" },
  { name: "Airbnb", color: "from-pink-500/15 to-pink-600/10", textColor: "text-pink-600 dark:text-pink-400" },
  { name: "Tesla", color: "from-red-500/15 to-red-600/10", textColor: "text-red-600 dark:text-red-400" },
  { name: "Sequoia", color: "from-indigo-500/15 to-indigo-600/10", textColor: "text-indigo-600 dark:text-indigo-400" },
  { name: "a16z", color: "from-slate-500/15 to-slate-600/10", textColor: "text-slate-600 dark:text-slate-400" },
  { name: "OpenAI", color: "from-teal-500/15 to-teal-600/10", textColor: "text-teal-600 dark:text-teal-400" },
  { name: "Figma", color: "from-fuchsia-500/15 to-fuchsia-600/10", textColor: "text-fuchsia-600 dark:text-fuchsia-400" },
];

function CompanyChip({ company }: { company: Company }) {
  return (
    <span className={`group relative mx-2 inline-flex items-center gap-2.5 rounded-2xl border border-white/10 bg-gradient-to-br ${company.color} px-5 py-2.5 text-sm font-bold backdrop-blur-md transition-all duration-300 hover:scale-[1.07] hover:shadow-md dark:border-white/[0.06] cursor-default select-none`}>
      {/* Colored initial dot */}
      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black uppercase bg-white/20 dark:bg-white/10 ${company.textColor}`}>
        {company.name.charAt(0)}
      </span>
      <span className={`whitespace-nowrap ${company.textColor} font-semibold text-sm`}>{company.name}</span>
    </span>
  );
}

function MarqueeTrack({
  items,
  reverse = false,
}: {
  items: Company[];
  reverse?: boolean;
}) {
  const doubled = [...items, ...items];

  return (
    <div className="flex w-max hover:[animation-play-state:paused]">
      <div
        className={`flex ${
          reverse ? "animate-marquee-right" : "animate-marquee-left"
        }`}
      >
        {doubled.map((company, i) => (
          <CompanyChip key={`${company.name}-${i}`} company={company} />
        ))}
      </div>
    </div>
  );
}

export function LogoCloud() {
  const firstHalf = companies.slice(0, Math.ceil(companies.length / 2));
  const secondHalf = companies.slice(Math.ceil(companies.length / 2));

  return (
    <section className="w-full py-16 overflow-hidden" aria-label="Trusted organizations">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mb-8 flex flex-col items-center gap-2 text-center"
      >
        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">
          Trusted by builders from world-class organizations
        </p>
        <div className="flex items-center gap-2">
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-border" />
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-500/60" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-border" />
        </div>
      </motion.div>

      <div className="relative space-y-3">
        {/* Gradient edge masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-background to-transparent sm:w-48" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background to-transparent sm:w-48" />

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
