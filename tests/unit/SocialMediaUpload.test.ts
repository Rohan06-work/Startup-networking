import { describe, expect, it, vi, beforeEach } from "vitest";

const { mockGetUser, mockUpload, mockGetPublicUrl, mockCreatePostRepo } = vi.hoisted(() => ({
  mockGetUser: vi.fn(),
  mockUpload: vi.fn(),
  mockGetPublicUrl: vi.fn(),
  mockCreatePostRepo: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: { getUser: mockGetUser },
  }),
  createAdminClient: vi.fn().mockResolvedValue({
    storage: {
      from: vi.fn().mockReturnValue({
        upload: mockUpload,
        getPublicUrl: mockGetPublicUrl,
      }),
      createBucket: vi.fn().mockResolvedValue({ data: null, error: null }),
    },
  }),
}));

vi.mock("@/src/config/dependencies", () => ({
  postRepository: {
    createPost: mockCreatePostRepo,
  },
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { createPost } from "@/lib/actions/social.actions";

describe("createPost serverless media uploads", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uploads media_files to Supabase Storage instead of local disk", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-123" } } });
    mockUpload.mockResolvedValue({ error: null });
    mockGetPublicUrl.mockReturnValue({
      data: { publicUrl: "https://example.supabase.co/storage/v1/object/public/post-media/user-123/demo.png" },
    });
    mockCreatePostRepo.mockResolvedValue(undefined);

    const file = new File([new Uint8Array([1, 2, 3, 4])], "screen shot.png", {
      type: "image/png",
    });

    const formData = new FormData();
    formData.append("content", "Check out our launch screenshot!");
    formData.append("type", "update");
    formData.append("media_files", file);

    const res = await createPost(formData);

    expect(res).toEqual({ success: true });
    expect(mockUpload).toHaveBeenCalledTimes(1);
    const [uploadedPath, , uploadOptions] = mockUpload.mock.calls[0];
    expect(uploadedPath).toMatch(/^user-123\/\d+-[a-z0-9]+-screenshot\.png$/);
    expect(uploadOptions).toMatchObject({ contentType: "image/png", upsert: false });
    expect(mockCreatePostRepo).toHaveBeenCalledWith(
      expect.objectContaining({
        media_urls: [
          "https://example.supabase.co/storage/v1/object/public/post-media/user-123/demo.png",
        ],
      })
    );
  });
});
