const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const AUTH_PREFIXES = ["/login", "/signup", "/auth/login", "/auth/signup", "/forgot-password"];

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

/**
 * Validates and normalizes an internal redirect target. Rejects external hosts,
 * protocol-relative URLs (`//...`), backslashes (`/\...`), encoded protocols, and
 * self-referential auth loops.
 */
export function safeReturnTo(raw: string | null | undefined, fallback = "/dashboard"): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\") || trimmed.includes("\\")) {
    return fallback;
  }
  if (/^https?:/i.test(trimmed) || /^javascript:/i.test(trimmed) || /^data:/i.test(trimmed)) {
    return fallback;
  }
  if (AUTH_PREFIXES.some((prefix) => trimmed === prefix || trimmed.startsWith(`${prefix}?`) || trimmed.startsWith(`${prefix}/`))) {
    return fallback;
  }
  return trimmed;
}

export function authHref(mode: "login" | "signup", destination: string | null | undefined): string {
  const cleanDest = safeReturnTo(destination, "");
  const base = mode === "login" ? "/login" : "/signup";
  if (!cleanDest) return base;
  return `${base}?next=${encodeURIComponent(cleanDest)}`;
}

export function startupHref(idOrSlug: string | null | undefined): string {
  const clean = (idOrSlug ?? "").trim();
  if (!clean) return "/startups";
  return `/startups/${encodeURIComponent(clean)}`;
}
