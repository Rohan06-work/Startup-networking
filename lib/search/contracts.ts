import { z } from "zod";

export const SEARCH_ENTITY_TYPES = [
  "profile",
  "startup",
  "job",
  "post",
] as const;
export type SearchEntityType = (typeof SEARCH_ENTITY_TYPES)[number];

export const searchFiltersSchema = z
  .object({
    location: z.string().trim().max(100).optional(),
    industry: z.string().trim().max(60).optional(),
    stage: z
      .enum(["idea", "pre-seed", "seed", "series-a", "series-b", "growth"])
      .optional(),
    remote: z.boolean().optional(),
    compensationMin: z.number().int().min(0).max(10_000_000).optional(),
    skills: z.array(z.string().trim().min(1).max(60)).max(10).optional(),
  })
  .strict()
  .default({});

export const searchInputSchema = z
  .object({
    query: z.string().trim().min(2).max(120),
    types: z
      .array(z.enum(SEARCH_ENTITY_TYPES))
      .min(1)
      .max(SEARCH_ENTITY_TYPES.length)
      .default([...SEARCH_ENTITY_TYPES]),
    filters: searchFiltersSchema,
    cursor: z.string().max(128).optional(),
    limit: z.number().int().min(1).max(50).default(20),
  })
  .strict();

export type SearchInput = z.infer<typeof searchInputSchema>;

export interface SearchCursor {
  offset: number;
}

export function encodeSearchCursor(cursor: SearchCursor): string {
  return Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
}

export function decodeSearchCursor(value?: string): SearchCursor | null {
  if (!value) return { offset: 0 };
  try {
    const parsed = JSON.parse(
      Buffer.from(value, "base64url").toString("utf8"),
    ) as unknown;
    const result = z
      .object({ offset: z.number().int().min(0).max(1_000_000) })
      .safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export interface SearchResultItem {
  id: string;
  type: SearchEntityType;
  title: string;
  subtitle: string | null;
  imageUrl: string | null;
  href: string;
  metadata: Record<string, string | number | boolean | null>;
}

export interface SearchResult {
  items: SearchResultItem[];
  grouped: Record<SearchEntityType, SearchResultItem[]>;
  nextCursor: string | null;
  hasMore: boolean;
}
