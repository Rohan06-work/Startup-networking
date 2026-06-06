import { describe, expect, it, vi } from "vitest";

// Mock environment variables
process.env.ADMIN_EMAILS = "admin@startupsync.com";

// Mock cookies and next/headers
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockReturnValue({
    getAll: () => [],
    setAll: () => {},
  }),
}));

// Mock supabase server creator
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { email: "admin@startupsync.com" } },
      }),
    },
    from: () => ({
      select: () => ({
        order: () => Promise.resolve({ data: null, error: new Error("Mock DB error") }),
        eq: () => ({
          maybeSingle: () => Promise.resolve({ data: null, error: new Error("Mock DB error") }),
        }),
      }),
    }),
  }),
  createAdminClient: vi.fn().mockResolvedValue({
    from: () => ({
      select: () => ({
        order: () => Promise.resolve({ data: null, error: new Error("Mock DB error") }),
        eq: () => ({
          maybeSingle: () => Promise.resolve({ data: null, error: new Error("Mock DB error") }),
        }),
      }),
    }),
  }),
}));

import { getBlogPosts, getBlogPostById, generateBlogPostAI } from "@/lib/actions/blog.actions";
import { posts as staticPosts } from "@/app/blog/posts";

describe("Blog Server Actions", () => {
  it("getBlogPosts falls back to static posts when database fails", async () => {
    const result = await getBlogPosts();
    expect(result.data).toEqual(staticPosts);
    expect(result.fromDb).toBe(false);
    expect(result.error).toBeNull();
  });

  it("getBlogPostById returns a static post when matching a static ID", async () => {
    const result = await getBlogPostById("1");
    expect(result.data).toEqual(staticPosts[0]);
    expect(result.error).toBeNull();
  });

  it("generateBlogPostAI falls back to mocked AI post when API key is not set", async () => {
    const result = await generateBlogPostAI("Remote Work");
    expect(result.data?.title).toContain("Remote Work");
    expect(result.data?.category).toBe("Growth");
    expect(result.error).toBeNull();
  });
});
