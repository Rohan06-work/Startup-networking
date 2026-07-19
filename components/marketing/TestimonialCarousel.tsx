'use client';

import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Quote, Star } from 'lucide-react';
import { cn } from '@/lib/utils/helpers';

const testimonials = [
  { name: 'Sarah Chen', role: 'CTO', company: 'NeuralFlow', initial: 'S', quote: 'StartupSync cut our hiring pipeline from 6 weeks to 11 days. The equity transparency filter alone saved us hundreds of misaligned conversations.', rating: 5 },
  { name: 'Marcus Rivera', role: 'Founder', company: 'Dataweave', initial: 'M', quote: 'I found my co-founder through the Synergy Engine. We matched on complementary skills and shipped our MVP in 3 weeks.', rating: 5 },
  { name: 'Aisha Patel', role: 'VP Engineering', company: 'CloudKitchen', initial: 'A', quote: 'The founder velocity signals are game-changing. We can see who is actually building vs. just talking about building.', rating: 5 },
  { name: 'James Okafor', role: 'Angel Investor', company: '', initial: 'J', quote: 'I use StartupSync to discover pre-seed startups with real traction. The ecosystem map makes warm intros effortless.', rating: 5 },
  { name: 'Elena Vasquez', role: 'Head of Talent', company: 'Scalepoint', initial: 'E', quote: 'Finally a platform where candidates see real compensation data. Our offer acceptance rate jumped 40% after switching.', rating: 5 },
];

const ROTATION_INTERVAL = 6000;

const cardVariants = {
  initial: { opacity: 0, scale: 0.92, filter: 'blur(8px)' },
  animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
  exit: { opacity: 0, scale: 1.04, filter: 'blur(6px)' },
};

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

  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/50 bg-muted/60 px-4 py-1.5 text-sm font-medium text-muted-foreground backdrop-blur-sm">
          <Quote className="h-4 w-4" />
          Community Voices
        </div>
        <h2 className="font-display text-gradient text-3xl font-black tracking-tight sm:text-5xl leading-tight">
          What builders are saying
        </h2>
        <div className="mx-auto mt-16 max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              variants={cardVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="premium-glass-card rounded-[2.5rem] p-10 relative overflow-hidden"
            >
              {/* Animated quote mark with spring */}
              <motion.span
                initial={{ opacity: 0, scale: 0.3, rotate: -12 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.15 }}
                className="block text-left text-6xl leading-none text-blue-500/20 font-serif select-none"
              >
                &ldquo;
              </motion.span>

              <p className="mt-2 text-lg font-semibold leading-relaxed text-foreground">{active.quote}</p>

              {/* Star rating */}
              <div className="mt-4 flex items-center justify-center gap-1">
                {Array.from({ length: active.rating }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.07, type: 'spring', stiffness: 300, damping: 15 }}
                  >
                    <Star className="h-4.5 w-4.5 fill-amber-400 text-amber-400" />
                  </motion.div>
                ))}
              </div>

              <div className="mt-8 flex items-center justify-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-violet-600">
                  <span className="text-white font-bold text-lg">{active.initial}</span>
                </div>
                <div className="text-left">
                  <p className="font-black text-foreground">{active.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {active.role}
                    {active.company && `, ${active.company}`}
                  </p>
                </div>
              </div>

              {/* Animated progress bar */}
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/5">
                <motion.div
                  key={progressKey}
                  className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: ROTATION_INTERVAL / 1000, ease: 'linear' }}
                />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Enhanced dot navigation with pill-shape active state */}
          <div className="mt-8 flex items-center justify-center gap-2.5">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                aria-label={`Go to testimonial ${idx + 1}`}
                onClick={() => goToIndex(idx)}
                className={cn(
                  'h-2.5 rounded-full transition-all duration-500 ease-out',
                  idx === activeIndex
                    ? 'w-8 bg-gradient-to-r from-blue-500 to-violet-500'
                    : 'w-2.5 bg-border hover:bg-muted-foreground/40 cursor-pointer',
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
