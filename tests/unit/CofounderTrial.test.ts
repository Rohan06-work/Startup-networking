import { describe, expect, it, vi, beforeEach } from "vitest";

const { mockSupabaseClient } = vi.hoisted(() => {
  const mockFrom = vi.fn();
  return {
    mockSupabaseClient: {
      from: mockFrom,
      _mockFrom: mockFrom,
    }
  };
});

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue(mockSupabaseClient),
}));

vi.mock("@/lib/actions/auth.actions", () => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { createCofounderTrial, getCofounderTrials, getCofounderTrialDetails, toggleMilestoneStatus, addMilestone, submitTrialFeedback } from "@/lib/actions/cofounderTrial.actions";
import { getCurrentUser } from "@/lib/actions/auth.actions";

describe("Co-founder Trial Sandbox Server Actions", () => {
  const { _mockFrom } = mockSupabaseClient;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("createCofounderTrial returns error if unauthenticated", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);
    const res = await createCofounderTrial("partner-123", "Test Project", "Desc", []);
    expect(res.data).toBeNull();
    expect(res.error).toBe("Not authenticated");
  });

  it("createCofounderTrial prevents starting trial with oneself", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: "user-123", full_name: "Me" } as any);
    const res = await createCofounderTrial("user-123", "Test Project", "Desc", []);
    expect(res.data).toBeNull();
    expect(res.error).toContain("Cannot start a co-founder trial");
  });

  it("createCofounderTrial inserts trial and initial milestones successfully", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: "user-123" } as any);
    
    const mockSingle = vi.fn().mockResolvedValue({ data: { id: "trial-789" }, error: null });
    const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
    const mockInsertTrial = vi.fn().mockReturnValue({ select: mockSelect });
    const mockInsertMilestones = vi.fn().mockResolvedValue({ error: null });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "cofounder_trials") {
        return { insert: mockInsertTrial };
      }
      if (table === "cofounder_trial_milestones") {
        return { insert: mockInsertMilestones };
      }
      return {};
    });

    const res = await createCofounderTrial("partner-456", "MVP Project", "Validation Sprint", [
      { title: "Task 1", description: "First chore" }
    ]);

    expect(res.error).toBeNull();
    expect(res.data?.trialId).toBe("trial-789");
    expect(mockInsertTrial).toHaveBeenCalledWith({
      creator_id: "user-123",
      partner_id: "partner-456",
      project_name: "MVP Project",
      project_description: "Validation Sprint",
      status: "active",
    });
    expect(mockInsertMilestones).toHaveBeenCalled();
  });

  it("getCofounderTrials returns enriched lists", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: "user-123" } as any);

    const mockTrials = [
      { id: "trial-1", creator_id: "user-123", partner_id: "partner-456", status: "active", project_name: "Alpha" }
    ];
    const mockOrder = vi.fn().mockResolvedValue({ data: mockTrials, error: null });
    const mockOr = vi.fn().mockReturnValue({ order: mockOrder });
    const mockSelectTrials = vi.fn().mockReturnValue({ or: mockOr });

    const mockSingleProfile = vi.fn().mockResolvedValue({ data: { id: "partner-456", username: "p456", full_name: "Partner 456" }, error: null });
    const mockProfileEq = vi.fn().mockReturnValue({ single: mockSingleProfile });
    const mockSelectProfiles = vi.fn().mockReturnValue({ eq: mockProfileEq });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "cofounder_trials") {
        return { select: mockSelectTrials };
      }
      if (table === "profiles") {
        return { select: mockSelectProfiles };
      }
      return {};
    });

    const res = await getCofounderTrials();
    expect(res.error).toBeNull();
    expect(res.data).toHaveLength(1);
    expect(res.data?.[0]?.partnerProfile?.username).toBe("p456");
  });

  it("toggleMilestoneStatus toggles status successfully", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: "user-123" } as any);
    
    const mockEq = vi.fn().mockResolvedValue({ error: null });
    const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "cofounder_trial_milestones") {
        return { update: mockUpdate };
      }
      return {};
    });

    const res = await toggleMilestoneStatus("milestone-1", "todo");
    expect(res.error).toBeNull();
    expect(res.data?.status).toBe("done");
    expect(mockUpdate).toHaveBeenCalledWith({ status: "done" });
    expect(mockEq).toHaveBeenCalledWith("id", "milestone-1");
  });
});
