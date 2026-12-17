"use client";

import { useMemo, useState } from "react";
import { Shuffle, Sparkles, Link2, Check } from "lucide-react";
import { cn, getInitials } from "@/lib/utils/helpers";

export interface CustomAvatarPickerProps {
  currentUrl: string;
  displayName: string;
  username: string;
  onSelect: (avatarUrl: string) => void;
}

const AVATAR_STYLES = [
  { id: "monogram", label: "Emblem" },
  { id: "bottts-neutral", label: "Cyber Bot" },
  { id: "notionists-neutral", label: "Sketch" },
  { id: "lorelei", label: "Portrait" },
  { id: "pixel-art", label: "Pixel" },
  { id: "shapes", label: "Abstract" },
] as const;

type AvatarStyleId = (typeof AVATAR_STYLES)[number]["id"];

const COLOR_SWATCHES = [
  { id: "indigo", hex: "4f46e5", toHex: "7c3aed", label: "Indigo" },
  { id: "blue", hex: "2563eb", toHex: "06b6d4", label: "Electric Blue" },
  { id: "emerald", hex: "059669", toHex: "14b8a6", label: "Emerald" },
  { id: "violet", hex: "7c3aed", toHex: "ec4899", label: "Violet" },
  { id: "amber", hex: "d97706", toHex: "f43f5e", label: "Solar" },
  { id: "slate", hex: "1e293b", toHex: "475569", label: "Graphite" },
] as const;

export function buildMonogramSvgDataUrl(
  label: string,
  fromHex: string,
  toHex: string,
): string {
  const initials = (getInitials(label) || "SS").slice(0, 2).toUpperCase();
  const safeInitials = initials.replace(/[^A-Z0-9]/g, "") || "SS";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#${fromHex}"/><stop offset="100%" stop-color="#${toHex}"/></linearGradient></defs><rect width="240" height="240" rx="48" fill="url(#g)"/><circle cx="195" cy="45" r="56" fill="#ffffff" fill-opacity="0.12"/><circle cx="45" cy="200" r="64" fill="#000000" fill-opacity="0.14"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="92" font-weight="800" letter-spacing="2">${safeInitials}</text></svg>`;
  const encoded =
    typeof window !== "undefined" && typeof window.btoa === "function"
      ? window.btoa(unescape(encodeURIComponent(svg)))
      : Buffer.from(svg, "utf8").toString("base64");
  return `data:image/svg+xml;base64,${encoded}`;
}

export function buildCustomAvatarUrl(
  style: AvatarStyleId,
  seed: string,
  paletteId: string,
  fallbackName: string,
): string {
  const swatch = COLOR_SWATCHES.find((c) => c.id === paletteId) ?? COLOR_SWATCHES[0];
  const cleanSeed = seed.trim() || fallbackName || "startupsync";
  if (style === "monogram") {
    return buildMonogramSvgDataUrl(cleanSeed, swatch.hex, swatch.toHex);
  }
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(cleanSeed)}&backgroundColor=${swatch.hex}`;
}

export function CustomAvatarPicker({
  currentUrl,
  displayName,
  username,
  onSelect,
}: CustomAvatarPickerProps) {
  const baseSeed = username || displayName || "founder";
  const [studioOpen, setStudioOpen] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<AvatarStyleId>("bottts-neutral");
  const [selectedColor, setSelectedColor] = useState<string>("indigo");
  const [seed, setSeed] = useState<string>(baseSeed);
  const [customUrlInput, setCustomUrlInput] = useState("");

  const quickPresets = useMemo(() => {
    const label = displayName || username || "Founder";
    return [
      {
        key: "emblem-indigo",
        label: "Emblem",
        url: buildCustomAvatarUrl("monogram", label, "indigo", label),
      },
      {
        key: "bot-blue",
        label: "Cyber",
        url: buildCustomAvatarUrl("bottts-neutral", baseSeed, "blue", label),
      },
      {
        key: "sketch-slate",
        label: "Sketch",
        url: buildCustomAvatarUrl("notionists-neutral", baseSeed, "slate", label),
      },
      {
        key: "portrait-violet",
        label: "Portrait",
        url: buildCustomAvatarUrl("lorelei", baseSeed, "violet", label),
      },
      {
        key: "pixel-emerald",
        label: "Pixel",
        url: buildCustomAvatarUrl("pixel-art", baseSeed, "emerald", label),
      },
      {
        key: "abstract-amber",
        label: "Abstract",
        url: buildCustomAvatarUrl("shapes", baseSeed, "amber", label),
      },
    ];
  }, [baseSeed, displayName, username]);

  const studioPreviewUrl = useMemo(
    () => buildCustomAvatarUrl(selectedStyle, seed, selectedColor, displayName || username || "Founder"),
    [selectedStyle, seed, selectedColor, displayName, username],
  );

  const handleShuffle = () => {
    const suffix = Math.random().toString(36).slice(2, 6);
    setSeed(`${baseSeed}-${suffix}`);
  };

  const handleApplyUrl = () => {
    const trimmed = customUrlInput.trim();
    if (!trimmed) return;
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    onSelect(normalized);
    setCustomUrlInput("");
  };

  return (
    <div className="space-y-3 pt-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Quick Custom Avatars
        </span>
        <button
          type="button"
          onClick={() => setStudioOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/25 bg-blue-500/10 px-2.5 py-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-500/15 transition-colors"
        >
          <Sparkles className="h-3 w-3" />
          {studioOpen ? "Hide Avatar Studio" : "Customize Avatar"}
        </button>
      </div>

      {/* 6 one-click presets */}
      <div className="flex flex-wrap items-center gap-2">
        {quickPresets.map((preset) => {
          const isSelected = currentUrl === preset.url;
          return (
            <button
              key={preset.key}
              type="button"
              onClick={() => onSelect(preset.url)}
              title={`Use ${preset.label} avatar`}
              aria-label={`Use ${preset.label} avatar`}
              className={cn(
                "group relative h-11 w-11 overflow-hidden rounded-xl border transition-all hover:scale-105 active:scale-95",
                isSelected
                  ? "border-blue-500 ring-2 ring-blue-500/30"
                  : "border-border hover:border-blue-500/40",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preset.url} alt={`${preset.label} preset`} className="h-full w-full object-cover" />
              {isSelected && (
                <span className="absolute bottom-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-white shadow">
                  <Check className="h-2.5 w-2.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Interactive Custom Avatar Studio */}
      {studioOpen && (
        <div className="rounded-2xl border border-border bg-background/70 p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-border bg-muted shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={studioPreviewUrl} alt="Custom avatar preview" className="h-full w-full object-cover" />
            </div>

            <div className="flex-1 space-y-3">
              {/* Styles */}
              <div className="flex flex-wrap gap-1.5">
                {AVATAR_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSelectedStyle(style.id)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors",
                      selectedStyle === style.id
                        ? "border-blue-500 bg-blue-500/15 text-blue-600 dark:text-blue-400"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {style.label}
                  </button>
                ))}
              </div>

              {/* Colors */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Backdrop
                </span>
                {COLOR_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => setSelectedColor(swatch.id)}
                    aria-label={`${swatch.label} backdrop`}
                    title={swatch.label}
                    className={cn(
                      "h-5 w-5 rounded-full border transition-transform hover:scale-110",
                      selectedColor === swatch.id
                        ? "ring-2 ring-foreground ring-offset-2 ring-offset-background border-white"
                        : "border-white/20",
                    )}
                    style={{ backgroundColor: `#${swatch.hex}` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Seed / Initials + Shuffle + Apply */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              placeholder={selectedStyle === "monogram" ? "Initials or name (e.g. RK)" : "Avatar seed (any word or handle)"}
              aria-label="Avatar seed"
              className="flex-1 rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground outline-none focus:border-blue-500"
            />
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Shuffle
            </button>
            <button
              type="button"
              onClick={() => onSelect(studioPreviewUrl)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors"
            >
              <Check className="h-3.5 w-3.5" />
              Use Avatar
            </button>
          </div>

          {/* Paste custom image URL */}
          <div className="flex items-center gap-2 border-t border-border/60 pt-3">
            <Link2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <input
              type="url"
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              placeholder="Or paste custom avatar URL (https://...)"
              aria-label="Custom avatar URL"
              className="flex-1 rounded-xl border border-border bg-card px-3 py-1.5 text-xs text-foreground outline-none focus:border-blue-500"
            />
            <button
              type="button"
              onClick={handleApplyUrl}
              disabled={!customUrlInput.trim()}
              className="rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50 transition-colors"
            >
              Apply URL
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
