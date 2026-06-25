"use client";

import { motion, useMotionTemplate, useMotionValue } from "framer-motion";

export function DashboardInteractiveShell({ children }: { children: React.ReactNode }) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <div 
      onMouseMove={handleMouseMove}
      className="relative w-full min-h-screen overflow-hidden group/dashboard"
    >
      {/* Interactive mouse spotlight overlay */}
      <motion.div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(800px_circle_at_var(--mouse-x)_var(--mouse-y),rgba(59,130,246,0.06),transparent_80%)]"
        style={{
          // @ts-expect-error Custom CSS variables
          "--mouse-x": useMotionTemplate`${mouseX}px`,
          "--mouse-y": useMotionTemplate`${mouseY}px`,
        }}
      />
      {children}
    </div>
  );
}
