import type { SearchResultItem } from "./contracts";

export interface BM25Config {
  k1: number; // Term frequency saturation parameter (default 1.2)
  b: number;  // Length normalization parameter (default 0.75)
  titleWeight: number; // Field weight multiplier for title (default 3.0)
  subtitleWeight: number; // Field weight multiplier for subtitle (default 2.0)
  metadataWeight: number; // Field weight multiplier for metadata (default 1.0)
  exactPhraseBoost: number; // Bonus points for exact phrase match (default 40.0)
  recencyLambda: number; // Recency decay factor per day (default 0.01)
}

const DEFAULT_BM25_CONFIG: BM25Config = {
  k1: 1.2,
  b: 0.75,
  titleWeight: 3.0,
  subtitleWeight: 2.0,
  metadataWeight: 1.0,
  exactPhraseBoost: 40.0,
  recencyLambda: 0.01,
};

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(value: string): string[] {
  return normalize(value)
    .split(/[\s-]+/)
    .filter((token) => token.length > 1);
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

/**
 * Computes Term Frequency (TF) for a term in a document array
 */
function termFrequency(term: string, tokens: string[]): number {
  let count = 0;
  for (const t of tokens) {
    if (t === term) count++;
  }
  return count;
}

/**
 * Inverse Document Frequency (IDF) calculation with Robertson-Spärck Jones formula
 */
export function computeIDF(n: number, N: number): number {
  return Math.log(1 + (N - n + 0.5) / (n + 0.5));
}

/**
 * Calculates exponential recency decay multiplier e^(-lambda * delta_days)
 */
export function calculateRecencyDecay(
  updatedAt?: string | number | Date,
  lambda: number = 0.01,
): number {
  if (!updatedAt) return 1.0;
  const itemDate = new Date(updatedAt).getTime();
  if (isNaN(itemDate)) return 1.0;

  const now = Date.now();
  const diffDays = Math.max(0, (now - itemDate) / (1000 * 60 * 60 * 24));
  return Math.exp(-lambda * diffDays);
}

/**
 * Calculates Okapi BM25 relevance score for a search item
 */
export function calculateBM25Score(
  query: string,
  item: SearchResultItem,
  corpusItems: SearchResultItem[],
  config: BM25Config = DEFAULT_BM25_CONFIG,
): number {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return 0;

  const queryTokens = tokenize(normalizedQuery);
  if (queryTokens.length === 0) return 0;

  const titleTokens = tokenize(item.title);
  const subtitleTokens = tokenize(item.subtitle ?? "");
  const metadataTokens = tokenize(metadataText(item));

  // Compute average document length across corpus
  const totalCorpusDocLength = corpusItems.reduce(
    (acc, it) =>
      acc +
      tokenize(it.title).length * config.titleWeight +
      tokenize(it.subtitle ?? "").length * config.subtitleWeight +
      tokenize(metadataText(it)).length * config.metadataWeight,
    0,
  );
  const avgDocLength = Math.max(1, totalCorpusDocLength / Math.max(1, corpusItems.length));
  const docLength =
    titleTokens.length * config.titleWeight +
    subtitleTokens.length * config.subtitleWeight +
    metadataTokens.length * config.metadataWeight;

  const N = corpusItems.length;

  let bm25Score = 0;

  for (const qToken of queryTokens) {
    // Document frequency n(q)
    let docFreq = 0;
    for (const corpItem of corpusItems) {
      const corpText = `${corpItem.title} ${corpItem.subtitle ?? ""} ${metadataText(corpItem)}`.toLowerCase();
      if (corpText.includes(qToken)) {
        docFreq++;
      }
    }

    const idf = computeIDF(docFreq, N);

    // Weighted term frequencies per field
    const tfTitle = termFrequency(qToken, titleTokens) * config.titleWeight;
    const tfSubtitle = termFrequency(qToken, subtitleTokens) * config.subtitleWeight;
    const tfMetadata = termFrequency(qToken, metadataTokens) * config.metadataWeight;

    const combinedTF = tfTitle + tfSubtitle + tfMetadata;

    if (combinedTF > 0) {
      const numerator = combinedTF * (config.k1 + 1);
      const denominator = combinedTF + config.k1 * (1 - config.b + config.b * (docLength / avgDocLength));
      bm25Score += idf * (numerator / denominator);
    }
  }

  // Exact phrase match boost
  const fullText = `${item.title} ${item.subtitle ?? ""} ${metadataText(item)}`.toLowerCase();
  if (fullText.includes(normalizedQuery)) {
    bm25Score += config.exactPhraseBoost;
  }
  if (item.title.toLowerCase().includes(normalizedQuery)) {
    bm25Score += config.exactPhraseBoost * 1.5;
  }

  // Verification & Founder score boosts
  if (item.metadata.trusted === true) bm25Score += 25;
  if (typeof item.metadata.founderScore === "number") {
    bm25Score += Math.min(item.metadata.founderScore / 10, 15);
  }

  // Recency decay factor
  const recencyFactor = calculateRecencyDecay(
    (item.metadata.updated_at || item.metadata.created_at) as string,
    config.recencyLambda,
  );

  return Math.round(bm25Score * recencyFactor * 100) / 100;
}

/**
 * Ranks search results using Okapi BM25 algorithm
 */
export function rankSearchResults(
  query: string,
  items: SearchResultItem[],
  config: BM25Config = DEFAULT_BM25_CONFIG,
): SearchResultItem[] {
  if (items.length === 0 || !query.trim()) return items;

  return [...items].sort((left, right) => {
    const scoreRight = calculateBM25Score(query, right, items, config);
    const scoreLeft = calculateBM25Score(query, left, items, config);
    const scoreDiff = scoreRight - scoreLeft;
    if (scoreDiff !== 0) return scoreDiff;
    return `${left.type}:${left.id}`.localeCompare(`${right.type}:${right.id}`);
  });
}
