'use client';

import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Quote, Star, TrendingUp, Zap, Award } from 'lucide-react';
import { cn } from '@/lib/utils/helpers';

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'CTO',
    company: 'NeuralFlow',
    initial: 'S',
    color: 'from-blue-600 to-indigo-600',
    quote: 'StartupSync cut our hiring pipeline from 6 weeks to 11 days. The equity transparency filter alone saved us hundreds of misaligned conversations.',
    metric: '⚡ 3.2× faster hiring',
    rating: 5,
    featured: true,
  },
  {
    name: 'Marcus Rivera',
    role: 'Founder',
    company: 'Dataweave',
    initial: 'M',
    color: 'from-violet-600 to-purple-600',
    quote: 'I found my co-founder through the Synergy Engine. We matched on complementary skills and shipped our MVP in 3 weeks.',
    metric: '🚀 Co-founder matched in 72h',
    rating: 5,
    featured: false,
  },
  {
    name: 'Aisha Patel',
    role: 'VP Engineering',
    company: 'CloudKitchen',
    initial: 'A',
    color: 'from-emerald-600 to-teal-600',
    quote: 'The founder velocity signals are game-changing. We can see who is actually building vs. just talking about building.',
    metric: '📈 12 warm intros/month',
    rating: 5,
    featured: false,
  },
  {
    name: 'James Okafor',
    role: 'Angel Investor',
    company: 'Nexus Capital',
    initial: 'J',
    color: 'from-amber-600 to-orange-600',
    quote: 'I use StartupSync to discover pre-seed startups with real traction. The ecosystem map makes warm intros effortless.',
    metric: '💼 4 deals closed via platform',
    rating: 5,
    featured: false,
  },
  {
    name: 'Elena Vasquez',
    role: 'Head of Talent',
    company: 'Scalepoint',
    initial: 'E',
    color: 'from-rose-600 to-pink-600',
    quote: 'Finally a platform where candidates see real compensation data. Our offer acceptance rate jumped 40% after switching.',
    metric: '🎯 40% higher offer acceptance',
    rating: 5,
    featured: false,
  },
  {
    name: 'Kai Tanaka',
    role: 'Founder & CEO',
    company: 'Helios Labs',
    initial: 'K',
    color: 'from-cyan-600 to-blue-600',
    quote: 'The AI-powered pitch deck feedback feature gave us actionable improvements that directly led to our $1.2M pre-seed close.',
    metric: '💰 $1.2M raised post-feedback',
    rating: 5,
    featured: false,
  },
  {
    name: 'Priya Nair',
    role: 'Product Lead',
    company: 'StackBlast',
    initial: 'P',
    color: 'from-fuchsia-600 to-violet-600',
    quote: "StartupSync\u2019s community is the first online space where I get real, constructive feedback from people who have actually shipped products.",
    metric: '🌐 200+ community connections',
    rating: 5,
    featured: false,
  },
  {
    name: 'David Osei',
    role: 'Co-Founder',
    company: 'Verdant AI',
    initial: 'D',
    color: 'from-lime-600 to-emerald-600',
    quote: 'We went from zero visibility to being featured by three VCs within 60 days. The launchpad exposure is unlike anything else.',
    metric: '📣 Featured by 3 VCs in 60 days',
    rating: 5,
    featured: false,
  },
];

const ROTATION_INTERVAL = 6000;

export function TestimonialCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [progressKey, setProgressKey] = useState(0);

  const goToNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
    setProgressKey((k) => k + 1);
  }, []);

  const goToIndex = useCallback((idx: number) => {
    setActiveIndex(idx);
    setProgressKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const interval = setInterval(goToNext, ROTATION_INTERVAL);
    return () => clearInterval(interval);
  }, [goToNext]);

  const active = testimonials[activeIndex];

  // Grid testimonials — everything except the currently active one shown at top
  const gridItems = testimonials.filter((_, i) => i !== 0).slice(0, 6);

  return (
    <section className="relative py-24 sm:py-32 overflow-hidden" aria-label="Testimonials">
      {/* Section ambient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-50/30 to-transparent dark:via-violet-950/10 pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-violet-400/20 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50/80 dark:border-violet-900/40 dark:bg-violet-950/40 px-3 py-1.5 text-xs font-bold text-violet-700 dark:text-violet-400 uppercase tracking-widest">
            <Award className="h-3.5 w-3.5" />
            Community Voices
          </span>
          <h2 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl leading-tight">
            Trusted by builders who ship
          </h2>
          <p className="mt-3 text-sm text-muted-foreground font-semibold max-w-lg mx-auto">
            Real founders, real metrics. No marketing fluff.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] items-start">
          {/* ── Featured rotating quote (left / top on mobile) ── */}
          <div className="flex flex-col gap-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative rounded-[2.5rem] border border-border/80 bg-card/85 p-8 sm:p-10 shadow-xl overflow-hidden group hover:shadow-[0_30px_70px_-30px_rgba(139,92,246,0.18)] transition-shadow duration-500"
              >
                {/* Avatar gradient background */}
                <div className={cn("absolute top-0 right-0 w-48 h-48 rounded-full blur-[80px] opacity-20 bg-gradient-to-br pointer-events-none", active.color)} />

                {/* Quote icon */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.3, rotate: -12 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
                  className="mb-6"
                >
                  <Quote className="h-9 w-9 text-violet-500/30" />
                </motion.div>

                <p className="text-xl font-semibold leading-relaxed text-foreground mb-6">
                  &ldquo;{active.quote}&rdquo;
                </p>

                {/* Metric badge */}
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {active.metric}
                </div>

                {/* Stars */}
                <div className="flex items-center gap-1 mb-6">
                  {Array.from({ length: active.rating }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 + i * 0.07, type: 'spring', stiffness: 300, damping: 15 }}
                    >
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    </motion.div>
                  ))}
                </div>

                {/* Author */}
                <div className="flex items-center gap-4 pt-6 border-t border-border/40">
                  <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br shadow-lg", active.color)}>
                    <span className="text-white font-bold text-lg">{active.initial}</span>
                  </div>
                  <div>
                    <p className="font-black text-foreground">{active.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {active.role}{active.company && `, ${active.company}`}
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/5">
                  <motion.div
                    key={progressKey}
                    className="h-full bg-gradient-to-r from-violet-500 to-blue-500 rounded-full"
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: ROTATION_INTERVAL / 1000, ease: 'linear' }}
                  />
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Dot navigation */}
            <div className="flex items-center gap-2.5 pl-2">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  aria-label={`View testimonial from ${testimonials[idx].name}`}
                  onClick={() => goToIndex(idx)}
                  className={cn(
                    'h-2 rounded-full transition-all duration-500 ease-out',
                    idx === activeIndex
                      ? 'w-8 bg-gradient-to-r from-violet-500 to-blue-500'
                      : 'w-2 bg-border hover:bg-muted-foreground/40 cursor-pointer',
                  )}
                />
              ))}
            </div>
          </div>

          {/* ── Masonry-style grid (right side) ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
            {gridItems.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 + 0.1, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => goToIndex(testimonials.indexOf(t))}
                className={cn(
                  "group cursor-pointer rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-0.5 relative overflow-hidden",
                  testimonials.indexOf(t) === activeIndex
                    ? "border-violet-500/40 bg-violet-500/[0.04] shadow-[0_12px_30px_-20px_rgba(139,92,246,0.2)]"
                    : "border-border/70 bg-card/75 hover:border-violet-500/25 hover:shadow-md"
                )}
              >
                {/* Subtle avatar glow */}
                <div className={cn("absolute top-0 right-0 w-24 h-24 rounded-full blur-[50px] opacity-10 bg-gradient-to-br pointer-events-none transition-opacity duration-300 group-hover:opacity-20", t.color)} />

                {/* Stars row */}
                <div className="flex items-center gap-0.5 mb-3">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="h-3 w-3 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                <p className="text-xs font-semibold leading-relaxed text-foreground/80 line-clamp-3 mb-4">
                  &ldquo;{t.quote}&rdquo;
                </p>

                <div className="flex items-center gap-2.5 pt-3 border-t border-border/40">
                  <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[11px] font-bold text-white shadow-sm", t.color)}>
                    {t.initial}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-foreground truncate">{t.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{t.role}{t.company && `, ${t.company}`}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom trust strip */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground/70 font-semibold">
          <span className="flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
            4.9/5 avg rating across 500+ reviews
          </span>
          <span className="w-1 h-1 rounded-full bg-border" />
          <span className="flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            Used by founders from 40+ countries
          </span>
          <span className="w-1 h-1 rounded-full bg-border" />
          <span className="flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 text-blue-500" />
            #1 startup networking platform 2025
          </span>
        </div>
      </div>
    </section>
  );
}
