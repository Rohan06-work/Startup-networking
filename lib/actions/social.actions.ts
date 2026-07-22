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
  const media_files = formData.getAll("media_files") as File[];
  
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
    // Process local file uploads
    const uploadedUrls: string[] = [];
    if (media_files && media_files.length > 0) {
      const fs = require('fs');
      const path = require('path');
      const uploadsDir = path.join(process.cwd(), 'public/uploads');
      
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      for (const file of media_files) {
        if (file.size === 0) continue;
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        // Replace spaces and special characters in filename to make it safe
        const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '');
        const fileName = `${Date.now()}-${safeName}`;
        const filePath = path.join(uploadsDir, fileName);
        fs.writeFileSync(filePath, buffer);
        uploadedUrls.push(`/uploads/${fileName}`);
      }
    }

    const all_media_urls = [...media_urls, ...uploadedUrls];

    await postRepository.createPost({
      author_id: user.id,
      startup_id,
      content,
      type,
      media_urls: all_media_urls,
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

    // Fetch post author to send notification
    const { data: post } = await supabase
      .from("posts")
      .select("author_id")
      .eq("id", postId)
      .maybeSingle();

    if (post && post.author_id && post.author_id !== user.id) {
      const { createNotifications } = await import("./notification.actions");
      await createNotifications([
        {
          recipient_id: post.author_id,
          type: "post_like" as any,
          payload: { post_id: postId, liker_id: user.id },
        },
      ]).catch(() => {});
    }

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

    // Fetch post author to send notification
    const { data: post } = await supabase
      .from("posts")
      .select("author_id")
      .eq("id", postId)
      .maybeSingle();

    if (post && post.author_id && post.author_id !== user.id) {
      const { createNotifications } = await import("./notification.actions");
      await createNotifications([
        {
          recipient_id: post.author_id,
          type: "post_comment" as any,
          payload: { post_id: postId, commenter_id: user.id, comment_snippet: content.substring(0, 60) },
        },
      ]).catch(() => {});
    }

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
