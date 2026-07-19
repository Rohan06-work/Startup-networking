import { describe, expect, it, vi } from "vitest";

// Mock environment variables
process.env.ADMIN_EMAILS = "admin@startupsync.com";

// Mock cookies and next/headers
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockReturnValue({
    getAll: () => [],
    setAll: () => {},
  }),
}));

const mockMeProfile = {
  id: "user-me",
  username: "founder_me",
  full_name: "Me Founder",
  role: "founder",
  bio: "Experienced developer building AI platforms.",
  tags: [
    { tag: { name: "React" } },
    { tag: { name: "TypeScript" } },
  ],
};

const mockPartnerProfile = {
  id: "partner-them",
  username: "builder_them",
  full_name: "Them Builder",
  role: "builder",
  bio: "Backend specialist writing high-performance APIs.",
  tags: [
    { tag: { name: "Rust" } },
    { tag: { name: "PostgreSQL" } },
    { tag: { name: "React" } }, // overlap!
  ],
};

// Mock supabase server client
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "user-me", email: "me@startupsync.com" } },
      }),
    },
    from: vi.fn().mockImplementation((table: string) => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockImplementation((col: string, val: string) => ({
        single: vi.fn().mockImplementation(() => {
          if (val === "user-me") {
            return Promise.resolve({ data: mockMeProfile, error: null });
          }
          return Promise.resolve({ data: mockPartnerProfile, error: null });
        }),
      })),
    })),
  }),
}));

// Mock key actions (no custom API keys configured for tests, forcing local fallback path)
vi.mock("@/lib/actions/key.actions", () => ({
  getEffectiveGeminiApiKey: vi.fn().mockResolvedValue(null),
  getEffectiveOpenAiApiKey: vi.fn().mockResolvedValue(null),
}));

import { runSynergySimulation } from "@/lib/actions/ai.actions";

describe("Co-Founder Synergy Room Simulation Server Actions", () => {
  it("successfully runs synergy simulation and generates complementary skills logs", async () => {
    const result = await runSynergySimulation("partner-them", "validation_sprint");
    
    expect(result.error).toBeNull();
    expect(result.data).toBeDefined();
    
    const report = result.data!;
    
    // Check local fallback similarity score boundaries
    expect(report.compatibilityScore).toBeGreaterThanOrEqual(50);
    expect(report.compatibilityScore).toBeLessThanOrEqual(100);
    
    // Check complementary skills list
    expect(report.complementarySkills.length).toBeGreaterThan(0);
    expect(report.complementarySkills[0].skill).toBeDefined();
    expect(report.complementarySkills[0].possessedBy).toBeDefined();
    expect(report.complementarySkills[0].synergyBenefit).toBeDefined();
    
    // Check icebreakers and roadmaps
    expect(report.icebreakerPrompts.length).toBe(3);
    expect(report.sprintRoadmap.length).toBeGreaterThanOrEqual(3);
    expect(report.potentialFrictions.length).toBeGreaterThanOrEqual(1);
  });
});
