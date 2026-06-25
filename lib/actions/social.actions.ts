"use server";

import { revalidatePath } from "next/cache";
import { postRepository } from "@/src/config/dependencies";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

export async function createPost(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const content = formData.get("content") as string;
  const type = formData.get("type") as any || "text";
  const startup_id = formData.get("startup_id") as string || null;
  const media_urls = formData.getAll("media_urls") as string[];
  const ai_tool_name = (formData.get("ai_tool_name") as string) || null;
  const ai_use_case = (formData.get("ai_use_case") as string) || null;
  const ai_demo_url = (formData.get("ai_demo_url") as string) || null;
  const ai_repo_url = (formData.get("ai_repo_url") as string) || null;
  const ai_stack_tags = ((formData.get("ai_stack_tags") as string) || "")
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
  const visibility = z
    .enum(["public", "members", "connections", "private"])
    .catch("public")
    .parse(formData.get("visibility"));

  try {
    await postRepository.createPost({
      author_id: user.id,
      startup_id,
      content,
      type,
      media_urls,
      ai_tool_name,
      ai_use_case,
      ai_demo_url,
      ai_repo_url,
      ai_stack_tags,
      visibility,
      is_public: visibility === "public",
    });
    revalidatePath("/dashboard/feed");
    revalidatePath("/dashboard/ai-shipyard");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function likePost(postId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  try {
    await postRepository.likePost(postId, user.id);
    revalidatePath("/dashboard/feed");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function unlikePost(postId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  try {
    await postRepository.unlikePost(postId, user.id);
    revalidatePath("/dashboard/feed");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function addComment(postId: string, content: string, parentId?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  try {
    await postRepository.createComment({
      post_id: postId,
      author_id: user.id,
      parent_id: parentId || null,
      content,
    });
    revalidatePath("/dashboard/feed");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function toggleRepost(postId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  try {
    const { data: existing } = await supabase
      .from("reposts")
      .select("post_id")
      .eq("post_id", postId)
      .eq("profile_id", user.id)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from("reposts")
        .delete()
        .eq("post_id", postId)
        .eq("profile_id", user.id);
      if (error) throw error;
      revalidatePath("/dashboard/feed");
      return { success: true, reposted: false };
    } else {
      const { error } = await supabase
        .from("reposts")
        .insert({ post_id: postId, profile_id: user.id } as any);
      if (error) throw error;
      revalidatePath("/dashboard/feed");
      return { success: true, reposted: true };
    }
  } catch (error: any) {
    return { error: error.message };
  }
}
