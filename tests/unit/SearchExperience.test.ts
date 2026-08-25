import { describe, expect, it } from "vitest";
import {
  getSearchDestination,
  getSearchFeedback,
} from "@/lib/search/experience";

describe("search experience helpers", () => {
  it("uses each result's canonical route without adding a second navigation", () => {
    expect(
      getSearchDestination({
        type: "startup",
        href: "/dashboard/startups/startup-123",
      }),
    ).toBe("/dashboard/startups/startup-123");
  });

  it("gives people a helpful next step for empty, loading, failed, and empty-result searches", () => {
    expect(getSearchFeedback({ query: "", isLoading: false, error: null, resultCount: 0 }))
      .toEqual({ tone: "idle", message: "Search founders, startups, jobs, and updates." });
    expect(getSearchFeedback({ query: "climate", isLoading: true, error: null, resultCount: 0 }))
      .toEqual({ tone: "loading", message: "Searching the ecosystem…" });
    expect(getSearchFeedback({ query: "climate", isLoading: false, error: "Search is temporarily unavailable", resultCount: 0 }))
      .toEqual({ tone: "error", message: "Search is temporarily unavailable" });
    expect(getSearchFeedback({ query: "climate", isLoading: false, error: null, resultCount: 0 }))
      .toEqual({ tone: "empty", message: "No results for “climate”. Try a broader search." });
  });
});
