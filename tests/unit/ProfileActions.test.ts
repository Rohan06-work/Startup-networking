import { beforeEach, describe, expect, it, vi } from "vitest";

const updateProfileMock = vi.fn();
const revalidatePathMock = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn().mockResolvedValue({ data: { username: "founder" }, error: null }),
        })),
      })),
      delete: vi.fn(() => ({
        eq: vi.fn().mockResolvedValue({ error: null }),
      })),
    })),
  }),
}));

vi.mock("@/lib/actions/auth.actions", () => ({
  getCurrentUser: vi.fn().mockResolvedValue({ id: "user-1" }),
}));

vi.mock("@/src/config/dependencies", () => ({
  profileRepository: {
    updateProfile: updateProfileMock,
  },
}));

describe("profile actions", () => {
  beforeEach(() => {
    updateProfileMock.mockReset();
    revalidatePathMock.mockClear();
    updateProfileMock.mockResolvedValue({ id: "user-1" });
  });

  it("normalizes bare profile URLs before validating and saving", async () => {
    const { updateProfile } = await import("@/lib/actions/profile.actions");
    const formData = new FormData();
    formData.set("full_name", "Ada Founder");
    formData.set("username", "ada_founder");
    formData.set("bio", "Building practical tools for founders.");
    formData.set("avatar_url", "");
    formData.set("location", "Bengaluru");
    formData.set("website", "adafounder.dev");
    formData.set("linkedin_url", "linkedin.com/in/ada-founder");
    formData.set("twitter_handle", "adafounder");
    formData.set("open_to_connect", "true");

    const result = await updateProfile(formData);

    expect(result.error).toBeNull();
    expect(updateProfileMock).toHaveBeenCalledWith(
      "user-1",
      expect.objectContaining({
        website: "https://adafounder.dev",
        linkedin_url: "https://linkedin.com/in/ada-founder",
      })
    );
  });
});
