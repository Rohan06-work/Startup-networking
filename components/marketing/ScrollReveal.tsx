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

const variantMap: Record<AnimationVariant, Variants> = {
  "slide-up": {
    hidden: { opacity: 0, y: 50, scale: 0.97, filter: "blur(6px)" },
    visible: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" },
  },
  "slide-left": {
    hidden: { opacity: 0, x: 60, scale: 0.97, filter: "blur(4px)" },
    visible: { opacity: 1, x: 0, scale: 1, filter: "blur(0px)" },
  },
  "slide-right": {
    hidden: { opacity: 0, x: -60, scale: 0.97, filter: "blur(4px)" },
    visible: { opacity: 1, x: 0, scale: 1, filter: "blur(0px)" },
  },
  "scale-in": {
    hidden: { opacity: 0, scale: 0.88, filter: "blur(8px)", y: 20 },
    visible: { opacity: 1, scale: 1, filter: "blur(0px)", y: 0 },
  },
  "blur-in": {
    hidden: { opacity: 0, filter: "blur(12px)", scale: 0.95, y: 15 },
    visible: { opacity: 1, filter: "blur(0px)", scale: 1, y: 0 },
  },
  "fade-in": {
    hidden: { opacity: 0, y: 10, filter: "blur(3px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)" },
  },
};

export function ScrollReveal({
  children,
  variant = "slide-up",
  delay = 0,
  duration = 0.9,
  className,
  once = true,
  stagger = false,
}: ScrollRevealProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once, margin: "-80px" }}
      variants={variantMap[variant]}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
        ...(stagger && { staggerChildren: 0.12, delayChildren: delay }),
      }}
      className={className}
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
  duration = 0.9,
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
