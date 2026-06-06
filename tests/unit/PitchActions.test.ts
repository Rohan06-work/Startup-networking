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

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockReturnValue({
    getAll: () => [],
    setAll: () => {},
  }),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue(mockSupabaseClient),
}));

import { getPitchValidations, validateAndMatchPitch } from "@/lib/actions/pitch.actions";

describe("Pitch Server Actions", () => {
  const { _mockGetUser, _mockFrom } = mockSupabaseClient;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getPitchValidations returns error when not authenticated", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: null } });
    const res = await getPitchValidations();
    expect(res.data).toBeNull();
    expect(res.error).toBe("Not authenticated");
  });

  it("getPitchValidations fetches records when authenticated", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });
    
    const mockOrder = vi.fn().mockResolvedValue({ data: [{ id: "val-1" }], error: null });
    const mockSelect = vi.fn().mockReturnValue({
      order: mockOrder,
    });
    _mockFrom.mockReturnValue({
      select: mockSelect,
    });

    const res = await getPitchValidations();
    expect(res.data).toEqual([{ id: "val-1" }]);
    expect(res.error).toBeNull();
  });

  it("validateAndMatchPitch validates and saves pitch successfully", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });
    
    const mockSingle = vi.fn().mockResolvedValue({
      data: { id: "val-2", idea_name: "TracePilot", viability_score: 80, pmf_score: 75 },
      error: null,
    });
    const mockSelect = vi.fn().mockReturnValue({
      single: mockSingle,
    });
    
    _mockFrom.mockImplementation((table: string) => {
      if (table === "pitch_validations") {
        return {
          insert: vi.fn().mockReturnValue({
            select: mockSelect,
          }),
        };
      }
      if (table === "profiles") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              neq: vi.fn().mockReturnValue({
                limit: vi.fn().mockResolvedValue({
                  data: [
                    { id: "user-456", full_name: "Match Developer", role: "candidate", bio: "AI SaaS software engineer" },
                  ],
                  error: null,
                }),
              }),
            }),
          }),
        };
      }
      return {};
    });

    const formData = new FormData();
    formData.append("idea_name", "TracePilot");
    formData.append("tagline", "AI analytics");
    formData.append("industry", "AI & SaaS");
    formData.append("description", "A developer workflow intelligence tool utilizing AI models to validate codes.");

    const res = await validateAndMatchPitch(formData);
    
    expect(res.error).toBeNull();
    expect(res.data?.validation.idea_name).toBe("TracePilot");
    expect(res.data?.teamMatches).toBeDefined();
    expect(res.data?.teamMatches[0].full_name).toBe("Match Developer");
  });
});
