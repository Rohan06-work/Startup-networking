import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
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

  it("keeps personality survey profile columns writable during onboarding", () => {
    const migrationsDir = join(process.cwd(), "supabase", "migrations");
    const migrationSql = readdirSync(migrationsDir)
      .filter((file) => file.endsWith(".sql"))
      .map((file) => readFileSync(join(migrationsDir, file), "utf8"))
      .join("\n")
      .toLowerCase();
    const profileUpdateGrants = [
      ...migrationSql.matchAll(/grant\s+update\s*\(([\s\S]*?)\)\s+on\s+public\.profiles\s+to\s+authenticated/g),
    ].map((match) => match[1]);

    expect(
      profileUpdateGrants.some(
        (grant) =>
          grant.includes("personality_survey") &&
          grant.includes("personality_type") &&
          grant.includes("personality_scores")
      )
    ).toBe(true);
  });
});
