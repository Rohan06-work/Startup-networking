import { describe, expect, it } from "vitest";
import { rankFeedSuggestions } from "@/lib/feed/suggestions";

const viewer = {
  id: "viewer",
  role: "founder" as const,
  bio: "Building AI developer tools and analytics for SaaS teams.",
  location: "Bengaluru",
  open_to_connect: true,
  tags: ["AI", "Developer Tools", "SaaS"],
};

describe("rankFeedSuggestions", () => {
  it("puts genuinely relevant founders ahead of generic suggestions", () => {
    const ranked = rankFeedSuggestions(viewer, [
      {
        id: "generic",
        username: "marketplacebuilder",
        full_name: "Marketplace Builder",
        avatar_url: null,
        role: "founder",
        bio: "Building a local commerce marketplace.",
        location: "Mumbai",
      },
      {
        id: "relevant",
        username: "aidevtools",
        full_name: "AI Devtools Founder",
        avatar_url: null,
        role: "founder",
        bio: "Building AI observability and analytics for developer teams.",
        location: "Bengaluru",
      },
    ]);

    expect(ranked[0].id).toBe("relevant");
    expect(ranked[0].matchScore).toBeGreaterThan(ranked[1].matchScore);
    expect(ranked[0].matchReason).not.toBe("AI signal");
  });
});
