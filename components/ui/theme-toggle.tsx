"use client";

import { useEffect, useMemo, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

type Theme = "dark" | "light";

function getPreferredTheme(): Theme {
  try {
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") return stored;
  } catch {}

  // Default to system; app defaults to dark unless `.light` is applied.
  try {
    const prefersLight = window.matchMedia?.("(prefers-color-scheme: light)")?.matches;
    return prefersLight ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "light") {
    root.classList.add("light");
    root.classList.remove("dark");
  } else {
    root.classList.add("dark");
    root.classList.remove("light");
  }

  try {
    localStorage.setItem("theme", theme);
  } catch {}
}

export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const preferred = getPreferredTheme();
    setTheme(preferred);
    applyTheme(preferred);
  }, []);

  const nextTheme = useMemo<Theme>(() => (theme === "light" ? "dark" : "light"), [theme]);

  return (
    <button
      type="button"
      onClick={() => {
        setTheme(nextTheme);
        applyTheme(nextTheme);
      }}
      className={cn(
        "group relative rounded-xl border border-border/80 bg-card/80 p-2.5 text-muted-foreground shadow-xs transition-all hover:border-blue-500/30 hover:text-foreground",
        className
      )}
      aria-label={`Switch to ${nextTheme} theme`}
      title={`Switch to ${nextTheme} theme`}
    >
      {theme === "light" ? (
        <Moon className="h-4.5 w-4.5 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12" />
      ) : (
        <Sun className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-45" />
      )}
    </button>
  );
}
