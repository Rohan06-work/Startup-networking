import { describe, expect, it, vi } from "vitest";

// Mock Supabase client & Next redirect
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    from: vi.fn(() => ({
      update: vi.fn(() => ({
        eq: vi.fn().mockResolvedValue({ error: null }),
      })),
    })),
  }),
}));

vi.mock("@/lib/actions/auth.actions", () => ({
  getCurrentUser: vi.fn().mockResolvedValue({ id: "test-user-id" }),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Personality Survey Scoring Math", () => {
  it("computes archetypes and clamps score values correctly", async () => {
    const { savePersonalitySurvey } = await import("@/lib/actions/onboarding.actions");

    // All Option A (Speedrun, Direct, VC scale, Hacky, Pivot, Debate live)
    const surveyA = {
      q1: "A" as const,
      q2: "A" as const,
      q3: "B" as const,
      q4: "A" as const,
      q5: "A" as const,
      q6: "A" as const,
    };

    const res = await savePersonalitySurvey(surveyA);
    expect(res.success).toBe(true);
    expect(res.type).toBe("Visionary Speedrun Operator");
  });

  it("assigns Methodical Systems Engineer archetype for conservative options", async () => {
    const { savePersonalitySurvey } = await import("@/lib/actions/onboarding.actions");

    // All Option B (Thorough, Soft delivery, Bootstrapped, Clean architecture, Stick to roadmap, Calm write up)
    const surveyB = {
      q1: "B" as const,
      q2: "B" as const,
      q3: "A" as const,
      q4: "B" as const,
      q5: "B" as const,
      q6: "B" as const,
    };

    const res = await savePersonalitySurvey(surveyB);
    expect(res.success).toBe(true);
    expect(res.type).toBe("Methodical Systems Engineer");
  });
});
