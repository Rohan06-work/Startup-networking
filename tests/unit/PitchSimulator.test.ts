import { describe, expect, it, vi, beforeEach } from "vitest";

const { mockSupabaseClient } = vi.hoisted(() => {
  const mockGetUser = vi.fn();
  const mockFrom = vi.fn();
  return {
    mockSupabaseClient: {
      auth: {
        getUser: mockGetUser,
      },
      from: mockFrom,
      _mockGetUser: mockGetUser,
      _mockFrom: mockFrom,
    },
  };
});

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue(mockSupabaseClient),
}));

vi.mock("@/lib/actions/key.actions", () => ({
  getEffectiveGeminiApiKey: vi.fn().mockResolvedValue("mock-gemini-key"),
}));

import { initiatePitchSimulation, submitSimulatorAnswer } from "@/lib/actions/pitch-simulator.actions";
import { SYNDICATE_MEMBERS } from "@/lib/data/pitch-simulator.data";

describe("AI Investor Syndicate Simulation Actions", () => {
  const { _mockGetUser, _mockFrom } = mockSupabaseClient;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("initiatePitchSimulation starts with GP Elena Rostova's opening question", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    const mockSingle = vi.fn().mockResolvedValue({
      data: {
        idea_name: "TracePilot",
        tagline: "AI dev analytics",
        description: "A codebase analytics tool.",
        industry: "Developer Tools",
        simulator_chat: []
      },
      error: null
    });
    
    const mockSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: mockSingle
        })
      })
    });

    const mockUpdateProfileEq = vi.fn().mockResolvedValue({ error: null });
    const mockUpdateEq = vi.fn().mockReturnValue({
      eq: mockUpdateProfileEq,
    });
    const mockUpdate = vi.fn().mockReturnValue({
      eq: mockUpdateEq
    });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "pitch_validations") {
        return {
          select: mockSelect,
          update: mockUpdate
        };
      }
      return {};
    });

    const res = await initiatePitchSimulation("val-123");
    
    expect(res.error).toBeNull();
    expect(res.data?.chat).toHaveLength(1);
    expect(res.data?.chat[0].role).toBe("vc");
    expect(res.data?.chat[0].agentId).toBe("gp_elena");
    expect(res.data?.chat[0].agentName).toBe("Elena Rostova");
    expect(res.data?.chat[0].sentiment).toBe("skeptical");
    expect(mockUpdate).toHaveBeenCalledWith({
      simulator_chat: [
        {
          role: "vc",
          content: expect.any(String),
          agentId: "gp_elena",
          agentName: "Elena Rostova",
          agentAvatar: SYNDICATE_MEMBERS[0].avatar,
          agentRole: "General Partner",
          sentiment: "skeptical",
          coachingTip: expect.any(String),
        },
      ],
      simulator_session: {
        round: 1,
        askedQuestionIds: [expect.any(String)],
        unresolvedObjections: [],
        perAgentSentiment: {
          gp_elena: "skeptical",
          finance_marcus: "skeptical",
          tech_evelyn: "skeptical",
          gtm_jared: "skeptical",
          critic_silas: "skeptical",
        },
      },
    });
    expect(mockUpdateEq).toHaveBeenCalledWith("id", "val-123");
    expect(mockUpdateProfileEq).toHaveBeenCalledWith("profile_id", "user-123");
  });

  it("reports a missing simulator schema instead of masking it as a missing validation", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    const mockSingle = vi.fn().mockResolvedValue({
      data: null,
      error: { message: "column pitch_validations.simulator_session does not exist" },
    });
    _mockFrom.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({ single: mockSingle }),
        }),
      }),
    });

    const res = await initiatePitchSimulation("val-123");

    expect(res.error).toBe("Pitch simulator database setup is incomplete. Apply the latest Supabase migration and try again.");
  });

  it("submitSimulatorAnswer evaluates previous answer and switches agents dynamically", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });

    const initialChat = [
      {
        role: "vc",
        content: "Hi, explain your scaling model.",
        agentId: "gp_elena",
        agentName: "Elena Rostova",
        agentAvatar: SYNDICATE_MEMBERS[0].avatar,
        agentRole: "General Partner",
        sentiment: "skeptical"
      }
    ];

    const mockSingle = vi.fn().mockResolvedValue({
      data: {
        idea_name: "TracePilot",
        description: "A codebase analytics tool.",
        viability_score: 80,
        pmf_score: 75,
        simulator_chat: initialChat
      },
      error: null
    });

    const mockSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: mockSingle
        })
      })
    });

    const mockUpdateProfileEq = vi.fn().mockResolvedValue({ error: null });
    const mockUpdateEq = vi.fn().mockReturnValue({
      eq: mockUpdateProfileEq,
    });
    const mockUpdate = vi.fn().mockReturnValue({
      eq: mockUpdateEq
    });

    _mockFrom.mockImplementation((table: string) => {
      if (table === "pitch_validations") {
        return {
          select: mockSelect,
          update: mockUpdate
        };
      }
      return {};
    });

    const res = await submitSimulatorAnswer("val-123", "We scale using a multi-tenant PostgreSQL strategy with Redis caching.");
    
    expect(res.error).toBeNull();
    // Chat should contain: Initial VC, Founder Response, and New VC Response
    expect(res.data?.chat).toHaveLength(3);
    expect(res.data?.chat[1].role).toBe("founder");
    expect(res.data?.chat[1].content).toBe("We scale using a multi-tenant PostgreSQL strategy with Redis caching.");
    
    expect(res.data?.chat[2].role).toBe("vc");
    // Verify that the new VC is one of the 5 members and different or same, but has name and avatar
    const nextAgent = SYNDICATE_MEMBERS.find(m => m.id === res.data?.chat[2].agentId);
    expect(nextAgent).toBeDefined();
    expect(res.data?.chat[2].agentName).toBe(nextAgent?.name);
    
    // Previous VC's sentiment should be updated (not defaulted anymore, or dynamically graded)
    expect(res.data?.chat[0].sentiment).toBeDefined();
    expect(mockUpdateEq).toHaveBeenCalledWith("id", "val-123");
    expect(mockUpdateProfileEq).toHaveBeenCalledWith("profile_id", "user-123");
  });
});
