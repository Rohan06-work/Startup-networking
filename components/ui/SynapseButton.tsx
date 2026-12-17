'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface SynapseButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'accent' | 'glass';
  className?: string;
}

export function SynapseButton({
  children,
  variant = 'primary',
  className = '',
  ...props
}: SynapseButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const rectRef = useRef<{ left: number; top: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const coordsRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseEnter = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    rectRef.current = { left: rect.left, top: rect.top };
    if (glowRef.current) glowRef.current.style.opacity = '0.5';
  }, []);

  const handleMouseLeave = useCallback(() => {
    rectRef.current = null;
    if (glowRef.current) glowRef.current.style.opacity = '0';
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    if (!rectRef.current && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      rectRef.current = { left: rect.left, top: rect.top };
    }
    const rect = rectRef.current;
    if (!rect) return;
    coordsRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      if (!glowRef.current) return;
      glowRef.current.style.setProperty('--btn-x', `${coordsRef.current.x}px`);
      glowRef.current.style.setProperty('--btn-y', `${coordsRef.current.y}px`);
    });
  }, []);

  const getVariantStyles = () => {
    switch (variant) {
      case 'accent':
        return 'bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-white font-bold shadow-orange-500/25 hover:shadow-orange-500/40 border border-orange-400/30';
      case 'secondary':
        return 'bg-muted dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-foreground border border-border/60 shadow-sm';
      case 'glass':
        return 'synapse-glass text-foreground border border-border/70 hover:border-primary/40 dark:border-white/20 dark:hover:border-white/40 shadow-xl';
      default:
        return 'bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 text-white font-bold shadow-blue-500/25 hover:shadow-blue-500/40 border border-blue-400/30';
    }
  };

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-xl px-5 py-3 font-semibold text-sm shadow-lg transition-[box-shadow,border-color,background-color] select-none cursor-pointer ${getVariantStyles()} ${className}`}
      {...props}
    >
      <span
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition-opacity duration-200"
        style={{
          background:
            'radial-gradient(140px circle at var(--btn-x, 50%) var(--btn-y, 50%), rgba(255,255,255,0.42), transparent 80%)',
        }}
      />
      <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
    </motion.button>
  );
}
