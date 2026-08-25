"use client";

import { motion, AnimatePresence, type Variants, useReducedMotion } from "framer-motion";
import { Children, type ReactNode } from "react";

interface AnimatedListProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
}

export function AnimatedList({ children, className = "", stagger = 0.05 }: AnimatedListProps) {
  const prefersReducedMotion = useReducedMotion();
  const items = Children.toArray(children);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : stagger,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 10 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 24,
      }
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial={prefersReducedMotion ? false : "hidden"}
      animate="show"
      className={className}
    >
      <AnimatePresence mode="popLayout">
        {items.map((child, idx) => {
          const itemKey = (child as { key?: string | null })?.key ?? idx;
          return (
            <motion.div
              key={itemKey}
              variants={itemVariants}
              layout={!prefersReducedMotion}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
              transition={prefersReducedMotion ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 24 }}
            >
              {child}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </motion.div>
  );
}
