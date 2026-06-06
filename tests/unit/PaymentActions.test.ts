import { describe, expect, it, vi, beforeEach } from "vitest";

const { mockSupabaseClient, mockStripeCreate } = vi.hoisted(() => {
  const mockGetUser = vi.fn();
  const mockStripeCreate = vi.fn();
  return {
    mockSupabaseClient: {
      auth: {
        getUser: mockGetUser,
      },
      _mockGetUser: mockGetUser,
    },
    mockStripeCreate,
  };
});

vi.mock("stripe", () => {
  return {
    default: vi.fn().mockImplementation(() => {
      return {
        checkout: {
          sessions: {
            create: mockStripeCreate,
          },
        },
      };
    }),
  };
});

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockReturnValue({
    getAll: () => [],
    setAll: () => {},
  }),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue(mockSupabaseClient),
}));

import { createStripeSession } from "@/lib/actions/payment.actions";

describe("Payment Server Actions", () => {
  const { _mockGetUser } = mockSupabaseClient;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns authentication required error if user is null", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: null } });
    const res = await createStripeSession("founder");
    expect(res.success).toBeFalsy();
    expect(res.error).toBe("Authentication required");
  });

  it("returns dashboard url directly for the free builder plan", async () => {
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123", email: "user@example.com" } } });
    const res = await createStripeSession("builder");
    expect(res.success).toBe(true);
    expect(res.url).toContain("/dashboard");
  });

  it("gracefully falls back to mock redirect when STRIPE_SECRET_KEY is absent", async () => {
    const originalKey = process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_SECRET_KEY;
    
    _mockGetUser.mockResolvedValue({ data: { user: { id: "user-123", email: "user@example.com" } } });
    
    const res = await createStripeSession("founder");
    
    expect(res.success).toBe(true);
    expect(res.url).toContain("/checkout?success=true");

    process.env.STRIPE_SECRET_KEY = originalKey;
  });
});
