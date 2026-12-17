export type CurrencyCode = "USD" | "INR" | "EUR" | "GBP";
export type PayPeriod = "year" | "month" | "hour";

export interface Compensation {
  currency: CurrencyCode;
  minMinor: number | null;
  maxMinor: number | null;
  period: PayPeriod;
}

const SYMBOLS: Record<CurrencyCode, string> = {
  USD: "$",
  INR: "₹",
  EUR: "€",
  GBP: "£",
};

const INDIA_LOCATION_HINT = /\b(india|bengaluru|bangalore|mumbai|delhi|ncr|noida|gurgaon|gurugram|hyderabad|pune|chennai|kolkata|ahmedabad|jaipur|kochi|indore)\b/i;
const UK_LOCATION_HINT = /\b(uk|united kingdom|london|manchester|edinburgh|cambridge|oxford)\b/i;
const EU_LOCATION_HINT = /\b(eu|europe|berlin|munich|paris|amsterdam|dublin|stockholm|madrid|barcelona|lisbon|zurich)\b/i;

export function inferCurrencyFromLocation(location?: string | null, explicitCurrency?: string | null): CurrencyCode {
  if (explicitCurrency) {
    const normalized = explicitCurrency.trim().toUpperCase();
    if (normalized === "USD" || normalized === "INR" || normalized === "EUR" || normalized === "GBP") {
      return normalized;
    }
  }
  const loc = (location ?? "").trim();
  if (!loc) return "USD";
  if (INDIA_LOCATION_HINT.test(loc) || /₹/.test(loc)) return "INR";
  if (UK_LOCATION_HINT.test(loc) || /£/.test(loc)) return "GBP";
  if (EU_LOCATION_HINT.test(loc) || /€/.test(loc)) return "EUR";
  return "USD";
}

export function getCurrencySymbol(currency: CurrencyCode): string {
  return SYMBOLS[currency];
}

function formatIndian(major: number): string {
  if (major >= 10_000_000) return `${(major / 10_000_000).toFixed(2).replace(/\.00$/, "")} Cr`;
  if (major >= 100_000) return `${(major / 100_000).toFixed(1).replace(/\.0$/, "")} L`;
  return major.toLocaleString("en-IN");
}

function formatWestern(major: number): string {
  if (major >= 1_000_000) return `${(major / 1_000_000).toFixed(2).replace(/\.00$/, "")}M`;
  if (major >= 1_000) return `${Math.round(major / 1_000)}k`;
  return major.toLocaleString("en-US");
}

function formatSingle(currency: CurrencyCode, minor: number): string {
  const major = Math.round(minor / 100);
  const sym = SYMBOLS[currency];
  return currency === "INR" ? `${sym}${formatIndian(major)}` : `${sym}${formatWestern(major)}`;
}

export function formatCompensation(comp: Compensation): string {
  const { currency, minMinor, maxMinor, period } = comp;
  if (minMinor == null && maxMinor == null) return "Compensation not disclosed";
  const suffix = period === "year" ? "/yr" : period === "month" ? "/mo" : "/hr";
  if (minMinor != null && maxMinor != null && minMinor !== maxMinor) {
    return `${formatSingle(currency, minMinor)} - ${formatSingle(currency, maxMinor)}${suffix}`;
  }
  const single = minMinor ?? maxMinor;
  if (single == null) return "Compensation not disclosed";
  return `${formatSingle(currency, single)}${suffix}`;
}

export function formatMajorSalary(
  min?: number | null,
  max?: number | null,
  location?: string | null,
  explicitCurrency?: string | null,
  period: PayPeriod = "year"
): string {
  if ((min == null || min <= 0) && (max == null || max <= 0)) {
    return "Undisclosed";
  }
  const currency = inferCurrencyFromLocation(location, explicitCurrency);
  return formatCompensation({
    currency,
    minMinor: min != null && min > 0 ? Math.round(min * 100) : null,
    maxMinor: max != null && max > 0 ? Math.round(max * 100) : null,
    period,
  });
}

export function formatEquityRange(minBps: number | null, maxBps: number | null): string {
  if (minBps == null && maxBps == null) return "No equity";
  const pct = (bps: number) => `${(bps / 100).toFixed(2).replace(/\.?0+$/, "")}%`;
  if (minBps != null && maxBps != null && minBps !== maxBps) {
    return `${pct(minBps)} - ${pct(maxBps)} equity`;
  }
  const single = minBps ?? maxBps;
  if (single == null) return "No equity";
  return `${pct(single)} equity`;
}
