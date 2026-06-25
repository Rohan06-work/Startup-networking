import { describe, expect, it, vi } from "vitest";
import { SynergyService } from "@/src/domain/services/SynergyService";
import type { ISynergyAdapter } from "@/src/domain/ports/ISynergyAdapter";
import type { Profile } from "@/src/domain/entities/Profile";
import type { Startup } from "@/src/domain/entities/Startup";

const profile: Profile = {
  id: "profile-1",
  username: "builder",
  full_name: "Builder",
  avatar_url: null,
  bio: "AI developer tools founder building SaaS analytics.",
  location: "Remote",
  website: null,
  linkedin_url: null,
  twitter_handle: null,
  role: "founder",
  open_to_connect: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const startups: Startup[] = [
  {
    id: "startup-1",
    slug: "ai-devtools",
    name: "AI DevTools",
    tagline: "AI analytics for SaaS teams",
    description: "Developer tools for AI engineering teams",
    logo_url: null,
    banner_url: null,
    website: null,
    stage: "seed",
    industry: "Developer Tools",
    team_size: 4,
    founded_at: null,
    is_published: true,
    owner_id: "owner-1",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

describe("SynergyService", () => {
  it("falls back to deterministic startup matching when the AI adapter fails", async () => {
    const adapter: ISynergyAdapter = {
      calculateStartupMatches: vi.fn().mockRejectedValue(new Error("AI unavailable")),
      calculateJobMatches: vi.fn(),
    };
    const service = new SynergyService(adapter);

    const matches = await service.matchStartupsForUser(profile, startups);

    expect(matches).toHaveLength(1);
    expect(matches[0].id).toBe("startup-1");
    expect(matches[0].score).toBeGreaterThanOrEqual(0.45);
    expect(matches[0].reasons).not.toContain("Matching unavailable");
  });
});
