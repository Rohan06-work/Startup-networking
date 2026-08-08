import { beforeEach, describe, expect, it, vi } from "vitest";

const supabaseMocks = vi.hoisted(() => {
  const eq = vi.fn().mockResolvedValue({ error: null });
  const update = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ update }));

  return { eq, from, update };
});

const authMocks = vi.hoisted(() => ({
  getCurrentUser: vi.fn().mockResolvedValue({ id: "test-user-id" }),
}));

// Mock Supabase client & Next redirect
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({ from: supabaseMocks.from }),
  createAdminClient: vi.fn().mockResolvedValue({ from: supabaseMocks.from }),
}));

vi.mock("@/lib/actions/auth.actions", () => ({
  getCurrentUser: authMocks.getCurrentUser,
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Personality Survey Scoring Math", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authMocks.getCurrentUser.mockResolvedValue({ id: "test-user-id" });
  });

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

  it("saves survey results through the authenticated user's own profile row", async () => {
    const { createAdminClient } = await import("@/lib/supabase/server");
    const { savePersonalitySurvey } = await import("@/lib/actions/onboarding.actions");

    await savePersonalitySurvey({
      q1: "A",
      q2: "A",
      q3: "B",
      q4: "A",
      q5: "A",
      q6: "A",
    });

    expect(createAdminClient).toHaveBeenCalledTimes(1);
    expect(supabaseMocks.from).toHaveBeenCalledWith("profiles");
    expect(supabaseMocks.update).toHaveBeenCalledWith(
      expect.objectContaining({
        personality_survey: {
          q1: "A",
          q2: "A",
          q3: "B",
          q4: "A",
          q5: "A",
          q6: "A",
        },
        personality_type: "Visionary Speedrun Operator",
        personality_scores: {
          risk_tolerance: 1,
          execution_pace: 1,
          communication_style: 1,
        },
      })
    );
    expect(supabaseMocks.eq).toHaveBeenCalledWith("id", "test-user-id");
  });

  it("does not use the admin client without an authenticated user", async () => {
    authMocks.getCurrentUser.mockResolvedValueOnce(null);
    const { createAdminClient } = await import("@/lib/supabase/server");
    const { savePersonalitySurvey } = await import("@/lib/actions/onboarding.actions");

    const res = await savePersonalitySurvey({
      q1: "A",
      q2: "A",
      q3: "B",
      q4: "A",
      q5: "A",
      q6: "A",
    });

    expect(res).toEqual({ error: "Not authenticated" });
    expect(createAdminClient).not.toHaveBeenCalled();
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
