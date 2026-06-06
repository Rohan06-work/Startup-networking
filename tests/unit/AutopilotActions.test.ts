import { describe, expect, it, vi, beforeEach } from "vitest";

const { mockSupabaseClient } = vi.hoisted(() => {
  const mockGetUser = vi.fn();
  const mockGetSession = vi.fn();
  const mockFrom = vi.fn();
  return {
    mockSupabaseClient: {
      auth: {
        getUser: mockGetUser,
        getSession: mockGetSession,
      },
      from: mockFrom,
      _mockGetUser: mockGetUser,
      _mockGetSession: mockGetSession,
      _mockFrom: mockFrom,
    }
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

import {
  getAutopilotPreferences,
  saveAutopilotPreferences,
  getAutopilotLogs,
} from "@/lib/actions/autopilot.actions";

describe("Autopilot Server Actions", () => {
  const { _mockGetUser, _mockFrom } = mockSupabaseClient;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getAutopilotPreferences returns error when not authenticated", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: null } });
    const res = await getAutopilotPreferences();
    expect(res.data).toBeNull();
    expect(res.error).toBe("Not authenticated");
  });

  it("getAutopilotPreferences returns preferences when authenticated", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });
    
    const mockEq = vi.fn().mockReturnValue({
      maybeSingle: vi.fn().mockResolvedValue({ data: { id: "pref-1", is_enabled: true }, error: null })
    });
    _mockFrom.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: mockEq
      })
    });

    const res = await getAutopilotPreferences();
    expect(res.data).toEqual({ id: "pref-1", is_enabled: true });
    expect(res.error).toBeNull();
  });

  it("saveAutopilotPreferences updates preference successfully", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });
    const mockSelect = vi.fn().mockReturnValue({
      single: vi.fn().mockResolvedValue({ data: { profile_id: "user-123", is_enabled: true }, error: null })
    });
    _mockFrom.mockReturnValue({
      upsert: vi.fn().mockReturnValue({
        select: mockSelect
      })
    });

    const formData = new FormData();
    formData.append("is_enabled", "true");
    formData.append("job_titles", "Engineer, Developer");
    formData.append("target_locations", "Remote");
    formData.append("is_remote_only", "true");
    formData.append("salary_min", "100000");

    const res = await saveAutopilotPreferences(formData);
    expect(res.error).toBeNull();
    expect(res.data).toEqual({ profile_id: "user-123", is_enabled: true });
  });

  it("getAutopilotLogs returns user logs", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });
    const mockOrder = vi.fn().mockResolvedValue({ data: [{ id: "log-1" }], error: null });
    const mockEq = vi.fn().mockReturnValue({
      order: mockOrder
    });
    _mockFrom.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: mockEq
      })
    });

    const res = await getAutopilotLogs();
    expect(res.data).toEqual([{ id: "log-1" }]);
    expect(res.error).toBeNull();
  });
});
