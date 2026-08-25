export type SearchFeedbackTone = "idle" | "loading" | "error" | "empty";

interface SearchFeedbackInput {
  query: string;
  isLoading: boolean;
  error: string | null;
  resultCount: number;
}

interface SearchRoute {
  href: string;
  [key: string]: any;
}

export function getSearchDestination(result: SearchRoute): string {
  return result.href;
}

export function getSearchFeedback({
  query,
  isLoading,
  error,
  resultCount,
}: SearchFeedbackInput): { tone: SearchFeedbackTone; message: string } {
  if (isLoading) return { tone: "loading", message: "Searching the ecosystem…" };
  if (error) return { tone: "error", message: error };
  if (resultCount > 0) return { tone: "idle", message: "" };
  if (query.trim().length >= 2) {
    return {
      tone: "empty",
      message: `No results for “${query.trim()}”. Try a broader search.`,
    };
  }
  return { tone: "idle", message: "Search founders, startups, jobs, and updates." };
}
