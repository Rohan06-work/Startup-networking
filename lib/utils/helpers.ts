import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatRelativeTime(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatDate(date: string | Date): string {
  return format(new Date(date), "MMM d, yyyy");
}

export function formatSalary(min?: number | null, max?: number | null, location?: string | null): string {
  if (!min && !max) return "Undisclosed";
  
  // Guess currency based on scale (> 500,000 implies INR since USD salaries are never that high) 
  // or if the location string mentions India-related cities/terms.
  const isINR = (min && min > 500000) || (max && max > 500000) || 
    (location && /india|noida|bangalore|bengaluru|delhi|mumbai|pune|gurugram|gurgaon|inr/i.test(location));
    
  const symbol = isINR ? "₹" : "$";
  const fmt = (n: number) => {
    if (isINR) {
      if (n >= 10000000) {
        return `${symbol}${(n / 10000000).toFixed(1).replace(/\.0$/, "")}Cr`;
      }
      return n >= 100000 ? `${symbol}${(n / 100000).toFixed(1).replace(/\.0$/, "")}L` : `${symbol}${(n / 1000).toFixed(0)}k`;
    }
    // USD scaling: millions or thousands
    if (n >= 1000000) {
      return `${symbol}${(n / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
    }
    return n >= 1000 ? `${symbol}${(n / 1000).toFixed(0)}k` : `${symbol}${n}`;
  };
  
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return `Up to ${fmt(max!)}`;
}

export function formatEquity(
  min?: number | null,
  max?: number | null
): string | null {
  if (!min && !max) return null;
  if (min && max) return `${min}–${max}%`;
  if (min) return `${min}%+`;
  return `Up to ${max}%`;
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function absoluteUrl(path: string): string {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  return `${base}${path}`;
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "…";
}

export function cleanImageSrc(src?: string | null): string {
  if (!src) return "";
  return src.replace(/^https:\/\/(data:image\/[^;]+;base64,)/i, "$1");
}
