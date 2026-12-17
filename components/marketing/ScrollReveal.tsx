"use client";

import React from "react";
import { motion, type Variants } from "framer-motion";

type AnimationVariant =
  | "slide-up"
  | "slide-left"
  | "slide-right"
  | "scale-in"
  | "blur-in"
  | "fade-in";

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: AnimationVariant;
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
  stagger?: boolean;
}

// GPU-only opacity + transform transitions (avoids expensive per-frame CSS blur rasterization)
const variantMap: Record<AnimationVariant, Variants> = {
  "slide-up": {
    hidden: { opacity: 0, y: 24, scale: 0.985 },
    visible: { opacity: 1, y: 0, scale: 1 },
  },
  "slide-left": {
    hidden: { opacity: 0, x: 28, scale: 0.985 },
    visible: { opacity: 1, x: 0, scale: 1 },
  },
  "slide-right": {
    hidden: { opacity: 0, x: -28, scale: 0.985 },
    visible: { opacity: 1, x: 0, scale: 1 },
  },
  "scale-in": {
    hidden: { opacity: 0, scale: 0.95, y: 12 },
    visible: { opacity: 1, scale: 1, y: 0 },
  },
  "blur-in": {
    hidden: { opacity: 0, scale: 0.97, y: 10 },
    visible: { opacity: 1, scale: 1, y: 0 },
  },
  "fade-in": {
    hidden: { opacity: 0, y: 8 },
    visible: { opacity: 1, y: 0 },
  },
};

export function ScrollReveal({
  children,
  variant = "slide-up",
  delay = 0,
  duration = 0.32,
  className,
  once = true,
  stagger = false,
}: ScrollRevealProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: "some" }}
      variants={variantMap[variant]}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
        ...(stagger && { staggerChildren: 0.06, delayChildren: delay }),
      }}
      className={className ? `relative ${className}` : "relative"}
    >
      {children}
    </motion.div>
  );
}

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
}

export function FadeIn({
  children,
  delay = 0,
  duration = 0.45,
  className,
  once = true,
}: FadeInProps) {
  return (
    <ScrollReveal
      variant="fade-in"
      delay={delay}
      duration={duration}
      className={className}
      once={once}
    >
      {children}
    </ScrollReveal>
  );
}
