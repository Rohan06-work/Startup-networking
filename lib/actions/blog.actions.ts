"use server";

import { revalidatePath } from "next/cache";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ActionResult } from "@/types/app.types";
import { posts as staticPosts, type BlogPost } from "@/app/blog/posts";
import { generateOpenAIJson, hasOpenAIKey, stripJsonFence } from "@/lib/ai/openai";

// Helper to check if a user is an admin
function isAdminEmail(email: string | null | undefined): boolean {
  const normalizeEmail = (value: string) => {
    const normalized = value.trim().toLowerCase();
    const [local, domain] = normalized.split("@");
    if (!local || !domain) return normalized;
    if (domain === "gmail.com" || domain === "googlemail.com") {
      const localNoPlus = local.split("+")[0].replace(/\./g, "");
      return `${localNoPlus}@gmail.com`;
    }
    return normalized;
  };

  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((value) => normalizeEmail(value))
    .filter(Boolean);
  const normalizedUser = normalizeEmail(email || "");
  return adminEmails.length > 0 && adminEmails.includes(normalizedUser);
}

// Assert admin privileges
async function assertAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminEmail(user.email)) {
    return { supabase, error: "Admin access required" };
  }

  const adminClient = await createAdminClient();
  return { supabase: adminClient, error: null };
}

// 1. Fetch all blog posts (dynamic + static fallback)
export async function getBlogPosts(): Promise<{ data: BlogPost[]; fromDb: boolean; error: string | null }> {
  const supabase = await createClient();
  try {
    const { data, error } = await (supabase as any)
      .from("blogs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("blogs table fetch failed, using static fallback:", error.message);
      return { data: staticPosts, fromDb: false, error: null };
    }

    if (!data || data.length === 0) {
      return { data: staticPosts, fromDb: false, error: null };
    }

    // Map database columns to BlogPost shape
    const mapped: BlogPost[] = data.map((item: any) => ({
      id: item.id,
      title: item.title,
      excerpt: item.excerpt,
      category: item.category,
      author: item.author,
      date: new Date(item.created_at || Date.now()).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      readTime: item.read_time,
      content: item.content || [],
      viewCount: item.view_count || 0,
      authorId: item.author_id,
      imageUrl: item.image_url,
    }));

    return { data: mapped, fromDb: true, error: null };
  } catch (err: any) {
    console.error("Error in getBlogPosts:", err.message);
    return { data: staticPosts, fromDb: false, error: null };
  }
}

// 2. Fetch single blog post by ID (dynamic + static fallback)
export async function getBlogPostById(id: string): Promise<{ data: BlogPost | null; error: string | null }> {
  // Check if id is a static post index (e.g., "1", "2", "3")
  const staticMatch = staticPosts.find((item) => item.id === id);
  if (staticMatch) {
    return { data: staticMatch, error: null };
  }

  const supabase = await createClient();
  try {
    const { data, error } = await (supabase as any)
      .from("blogs")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return { data: null, error: "Blog post not found" };
    }

    const mapped: BlogPost = {
      id: data.id,
      title: data.title,
      excerpt: data.excerpt,
      category: data.category,
      author: data.author,
      date: new Date(data.created_at || Date.now()).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      readTime: data.read_time,
      content: data.content || [],
      viewCount: data.view_count || 0,
      authorId: data.author_id,
      imageUrl: data.image_url,
    };

    return { data: mapped, error: null };
  } catch (err: any) {
    console.error("Error in getBlogPostById:", err.message);
    return { data: null, error: err.message };
  }
}

// 3. Create a blog post (Authenticated users)
export async function createBlogPost(
  data: Omit<BlogPost, "id" | "date">
): Promise<ActionResult<BlogPost>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const isAdmin = isAdminEmail(user.email);
  const adminClient = isAdmin ? await createAdminClient() : null;
  const dbClient = adminClient || supabase;

  try {
    let authorName = data.author?.trim() || "StartupSync Team";
    if (!isAdmin) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, username")
        .eq("id", user.id)
        .single();
      authorName = profile?.full_name || profile?.username || user.email?.split("@")[0] || "Author";
    }

    const payload = {
      title: data.title.trim(),
      excerpt: data.excerpt.trim(),
      category: data.category.trim(),
      author: authorName,
      content: data.content.map((p) => p.trim()).filter(Boolean),
      read_time: data.readTime?.trim() || "5 min read",
      author_id: user.id,
      image_url: data.imageUrl || null,
    };

    const { data: inserted, error: insertErr } = await dbClient
      .from("blogs")
      .insert(payload)
      .select()
      .single();

    if (insertErr) throw insertErr;

    const mapped: BlogPost = {
      id: inserted.id,
      title: inserted.title,
      excerpt: inserted.excerpt,
      category: inserted.category,
      author: inserted.author,
      date: new Date(inserted.created_at || Date.now()).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      readTime: inserted.read_time,
      content: inserted.content,
      viewCount: inserted.view_count || 0,
      authorId: inserted.author_id,
      imageUrl: inserted.image_url,
    };

    revalidatePath("/blog");
    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/blogs");
    return { data: mapped, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// 4. Update a blog post (Author or Admin only)
export async function updateBlogPost(
  id: string,
  data: Partial<Omit<BlogPost, "id" | "date">>
): Promise<ActionResult<BlogPost>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const isAdmin = isAdminEmail(user.email);
  const adminClient = isAdmin ? await createAdminClient() : null;
  const dbClient = adminClient || supabase;

  try {
    const { data: existing, error: fetchErr } = await dbClient
      .from("blogs")
      .select("author_id")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!existing) return { data: null, error: "Blog post not found" };

    if (!isAdmin && existing.author_id !== user.id) {
      return { data: null, error: "Access denied: You do not own this post" };
    }

    const payload: any = {};
    if (data.title !== undefined) payload.title = data.title.trim();
    if (data.excerpt !== undefined) payload.excerpt = data.excerpt.trim();
    if (data.category !== undefined) payload.category = data.category.trim();
    if (data.author !== undefined && isAdmin) payload.author = data.author.trim();
    if (data.readTime !== undefined) payload.read_time = data.readTime.trim();
    if (data.imageUrl !== undefined) payload.image_url = data.imageUrl;
    if (data.content !== undefined) {
      payload.content = data.content.map((p) => p.trim()).filter(Boolean);
    }
    payload.updated_at = new Date().toISOString();

    const { data: updated, error: updateErr } = await dbClient
      .from("blogs")
      .update(payload)
      .eq("id", id)
      .select()
      .single();

    if (updateErr) throw updateErr;

    const mapped: BlogPost = {
      id: updated.id,
      title: updated.title,
      excerpt: updated.excerpt,
      category: updated.category,
      author: updated.author,
      date: new Date(updated.created_at || Date.now()).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      readTime: updated.read_time,
      content: updated.content,
      viewCount: updated.view_count || 0,
      authorId: updated.author_id,
      imageUrl: updated.image_url,
    };

    revalidatePath("/blog");
    revalidatePath(`/blog/${id}`);
    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/blogs");
    return { data: mapped, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// 5. Delete a blog post (Author or Admin only)
export async function deleteBlogPost(id: string): Promise<ActionResult<{ id: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: "Not authenticated" };

  const isAdmin = isAdminEmail(user.email);
  const adminClient = isAdmin ? await createAdminClient() : null;
  const dbClient = adminClient || supabase;

  try {
    const { data: existing, error: fetchErr } = await dbClient
      .from("blogs")
      .select("author_id")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!existing) return { data: null, error: "Blog post not found" };

    if (!isAdmin && existing.author_id !== user.id) {
      return { data: null, error: "Access denied: You do not own this post" };
    }

    const { error: deleteErr } = await dbClient
      .from("blogs")
      .delete()
      .eq("id", id);

    if (deleteErr) throw deleteErr;

    revalidatePath("/blog");
    revalidatePath(`/blog/${id}`);
    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/blogs");
    return { data: { id }, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// 5a. Increment Blog Views (RPC Call)
export async function incrementBlogViews(id: string): Promise<ActionResult<number>> {
  const isStatic = staticPosts.some((p) => p.id === id);
  if (isStatic) {
    return { data: 0, error: null };
  }

  const supabase = await createAdminClient();
  try {
    const { data, error } = await supabase.rpc("increment_blog_views", { blog_id: id });
    if (error) {
      const { data: blog, error: selectErr } = await supabase.from("blogs").select("view_count").eq("id", id).single();
      if (selectErr) throw selectErr;
      const newCount = (blog?.view_count || 0) + 1;
      await supabase.from("blogs").update({ view_count: newCount }).eq("id", id);
      return { data: newCount, error: null };
    }
    return { data: data as any as number, error: null };
  } catch (err: any) {
    console.error("Failed to increment blog views:", err);
    return { data: null, error: err.message };
  }
}

// 6. Generate Blog Draft with AI Assistant
export async function generateBlogPostAI(prompt: string): Promise<ActionResult<Omit<BlogPost, "id" | "date">>> {
  const { error: adminErr } = await assertAdmin();
  if (adminErr) return { data: null, error: adminErr };

  // Resolve user-specific keys
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userKeys = user ? await import("@/lib/actions/key.actions") : null;
  const userGeminiKey = user && userKeys ? await userKeys.getEffectiveGeminiApiKey(user.id) : null;
  const userOpenAiKey = user && userKeys ? await userKeys.getEffectiveOpenAiApiKey(user.id) : null;
  const apiKey = userGeminiKey || process.env.GEMINI_API_KEY;

  if (!hasOpenAIKey(userOpenAiKey) && !apiKey) {
    // Graceful fallback with rich mocked post matching the prompt topic
    console.warn("GEMINI_API_KEY is not set. Using rich mock fallback.");
    const mockPost = {
      title: `The Future of ${prompt || "Startup Ecosystems"} in 2026`,
      excerpt: `An in-depth look at how ${prompt || "modern startups"} are shifting workflows, leveraging new tools, and driving strategic execution.`,
      category: "Growth",
      author: "AI Writer Assistant",
      readTime: "5 min read",
      content: [
        `As we progress into 2026, the ecosystem of ${prompt || "startup growth"} is seeing rapid, structural shifts. Founders are no longer executing in silos; instead, they are deploying automated cycles to speed up validation and hiring.`,
        `The biggest edge comes from strategic clarity and execution speed. Teams that build highly custom, automated workflows can scale customer outreach and find market fit up to 3x faster.`,
        `Ultimately, winning is not about the volume of features, but the value created for a highly targeted group of early adopters. Strategic isolation and targeted geographical focus (like Singapore or India) are proven accelerators.`,
      ],
    };
    return { data: mockPost, error: null };
  }

  try {
    const aiPrompt = `
      You are an expert startup strategist and technology blogger.
      Write a compelling, highly insightful blog post about this topic: "${prompt}".

      Generate details matching the typical audience of founders, builders, and recruiters.
      Provide the result strictly as a valid JSON object in this format:
      {
        "title": "A highly catchy, professional blog post title",
        "excerpt": "A compelling 2-sentence summary/excerpt of the post",
        "category": "One of: Hiring, Startup Growth, AI Tools, Fundraising, Remote Work, or Founder Stories",
        "author": "An interesting professional author name",
        "readTime": "N min read (e.g. 6 min read)",
        "content": [
          "First paragraph setting the context and engaging the reader (3-4 sentences)",
          "Second paragraph diving into actionable strategies or data (3-4 sentences)",
          "Third paragraph highlighting tools, execution details, or next steps (3-4 sentences)",
          "Fourth paragraph providing a clear, inspiring conclusion (2-3 sentences)"
        ]
      }
    `;

    if (hasOpenAIKey(userOpenAiKey)) {
      const data = await generateOpenAIJson<Omit<BlogPost, "id" | "date">>(
        aiPrompt,
        "You are a precise editorial assistant for a startup networking platform.",
        { apiKey: userOpenAiKey, tier: "low", maxOutputTokens: 1400 }
      );
      return { data, error: null };
    }

    const genAI = new GoogleGenerativeAI(apiKey!);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const result = await model.generateContent(aiPrompt);
    const response = await result.response;
    const text = response.text().trim();
    const cleanText = stripJsonFence(text);
    const data = JSON.parse(cleanText);

    return { data, error: null };
  } catch (err: any) {
    console.error("AI Generation Error:", err);
    return { data: null, error: `AI generation failed: ${err.message}` };
  }
}
