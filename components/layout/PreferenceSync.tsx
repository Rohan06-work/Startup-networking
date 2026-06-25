"use client";

import { useEffect } from "react";
import type { SupportedLocale, TextScale } from "@/lib/launch/types";

export function PreferenceSync({
  textScale,
  locale,
  reducedMotion,
}: {
  textScale: TextScale;
  locale: SupportedLocale;
  reducedMotion: boolean;
}) {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.textScale = textScale;
    root.lang = locale;
    root.classList.toggle("reduce-motion", reducedMotion);
  }, [locale, reducedMotion, textScale]);

  return null;
}
