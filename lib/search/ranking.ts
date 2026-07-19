import type { SearchResultItem } from "./contracts";

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(value: string): Set<string> {
  return new Set(
    normalize(value)
      .split(/[\s-]+/)
      .filter((token) => token.length > 1),
  );
}

function overlapRatio(queryTokens: Set<string>, value: string): number {
  if (queryTokens.size === 0) return 0;
  const valueTokens = tokens(value);
  let matches = 0;
  for (const token of queryTokens) {
    if (valueTokens.has(token)) matches += 1;
  }
  return matches / queryTokens.size;
}

function metadataText(item: SearchResultItem): string {
  return Object.values(item.metadata)
    .filter(
      (value): value is string | number | boolean =>
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean",
    )
    .join(" ");
}

function relevanceScore(query: string, item: SearchResultItem): number {
  const normalizedQuery = normalize(query);
  const normalizedTitle = normalize(item.title);
  const normalizedSubtitle = normalize(item.subtitle ?? "");
  const normalizedMetadata = normalize(metadataText(item));
  const queryTokens = tokens(normalizedQuery);

  let score = 0;
  if (normalizedTitle === normalizedQuery) score += 120;
  else if (normalizedTitle.startsWith(normalizedQuery)) score += 80;
  else if (normalizedTitle.includes(normalizedQuery)) score += 45;

  if (normalizedSubtitle.includes(normalizedQuery)) score += 25;
  if (normalizedMetadata.includes(normalizedQuery)) score += 18;

  score += overlapRatio(queryTokens, normalizedTitle) * 40;
  score += overlapRatio(queryTokens, normalizedSubtitle) * 18;
  score += overlapRatio(queryTokens, normalizedMetadata) * 12;

  if (item.metadata.trusted === true) score += 30; // Substantial high-signal verification boost
  
  if (typeof item.metadata.founderScore === "number") {
    score += Math.min(item.metadata.founderScore / 10, 20); // Boost up to 20 points based on founder score
  }

  return score;
}

export function rankSearchResults(
  query: string,
  items: SearchResultItem[],
): SearchResultItem[] {
  return [...items].sort((left, right) => {
    const scoreDifference =
      relevanceScore(query, right) - relevanceScore(query, left);
    if (scoreDifference !== 0) return scoreDifference;
    return `${left.type}:${left.id}`.localeCompare(`${right.type}:${right.id}`);
  });
}
