import { describe, expect, it } from "vitest";
import { progressiveOnboardingSchema } from "@/lib/validations/schemas";

describe("progressive onboarding contract", () => {
  it("allows optional profile details to be completed later", () => {
    const parsed = progressiveOnboardingSchema.safeParse({
      role: "candidate",
      onboarding_goal: "dev_startup",
      bio: "",
      location: "",
      startup_stage: "",
    });

    expect(parsed.success).toBe(true);
  });

  it("requires a startup stage for founders", () => {
    const parsed = progressiveOnboardingSchema.safeParse({
      role: "founder",
      onboarding_goal: "founder_co",
      bio: "",
      location: "",
      startup_stage: "",
    });

    expect(parsed.success).toBe(false);
  });
});
