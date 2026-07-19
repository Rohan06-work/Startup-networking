import { describe, expect, it, vi } from "vitest";

// Mock Supabase client & Next redirect
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    from: vi.fn((table: string) => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          order: vi.fn().mockResolvedValue({
            data: [
              {
                id: "agree-1",
                trial_id: "trial-1",
                title: "Collaboration MoU",
                content: "Content MoU",
                creator_signed: false,
                partner_signed: false,
              },
            ],
            error: null,
          }),
          single: vi.fn().mockResolvedValue({
            data: { creator_id: "creator-1", partner_id: "partner-1" },
            error: null,
          }),
        })),
      })),
      update: vi.fn(() => ({
        eq: vi.fn().mockResolvedValue({ error: null }),
      })),
    })),
  }),
}));

vi.mock("@/lib/actions/auth.actions", () => ({
  getCurrentUser: vi.fn().mockResolvedValue({ id: "creator-1" }),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Sandbox Agreements server actions", () => {
  it("fetches trial agreements correctly", async () => {
    const { getTrialAgreements } = await import("@/lib/actions/cofounderTrial.actions");
    const res = await getTrialAgreements("trial-1");
    expect(res.data).toBeDefined();
    expect(res.data![0].title).toBe("Collaboration MoU");
  });

  it("handles signing from a creator perspective successfully", async () => {
    const { signTrialAgreement } = await import("@/lib/actions/cofounderTrial.actions");
    const res = await signTrialAgreement("agree-1", "trial-1");
    expect(res.data?.success).toBe(true);
  });
});
