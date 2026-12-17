"use server";

import { revalidatePath } from "next/cache";
import { postRepository } from "@/src/config/dependencies";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { z } from "zod";

const POST_MEDIA_BUCKET = "post-media";
const MAX_POST_MEDIA_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/svg+xml",
]);

async function uploadPostMediaFiles(userId: string, files: File[]): Promise<string[]> {
  const validFiles = files.filter((file) => file && typeof file.size === "number" && file.size > 0);
  if (validFiles.length === 0) return [];

  const admin = await createAdminClient();
  const uploadedUrls: string[] = [];

  for (const file of validFiles) {
    if (file.size > MAX_POST_MEDIA_BYTES) {
      throw new Error(`Image "${file.name}" exceeds the 5MB upload limit.`);
    }
    if (file.type && !ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      throw new Error(`Unsupported file type "${file.type}" for "${file.name}".`);
    }

    const bytes = await file.arrayBuffer();
    const safeName = (file.name || "upload.png").replace(/[^a-zA-Z0-9.\-_]/g, "") || "upload.png";
    const storagePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;

    let { error: uploadError } = await admin.storage
      .from(POST_MEDIA_BUCKET)
      .upload(storagePath, bytes, {
        contentType: file.type || "image/png",
        upsert: false,
      });

    // Self-heal if bucket has not been created yet in a fresh environment
    if (uploadError?.message?.toLowerCase().includes("bucket not found")) {
      await admin.storage.createBucket(POST_MEDIA_BUCKET, {
        public: true,
        fileSizeLimit: MAX_POST_MEDIA_BYTES,
        allowedMimeTypes: Array.from(ALLOWED_IMAGE_MIME_TYPES),
      });
      const retry = await admin.storage
        .from(POST_MEDIA_BUCKET)
        .upload(storagePath, bytes, {
          contentType: file.type || "image/png",
          upsert: false,
        });
      uploadError = retry.error;
    }

    if (uploadError) {
      throw new Error(`Media upload failed: ${uploadError.message}`);
    }

    const { data: publicUrlData } = admin.storage
      .from(POST_MEDIA_BUCKET)
      .getPublicUrl(storagePath);

    if (publicUrlData?.publicUrl) {
      uploadedUrls.push(publicUrlData.publicUrl);
    }
  }

  return uploadedUrls;
}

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
    // Upload media files to Supabase Storage (works on serverless platforms like Vercel)
    const uploadedUrls = await uploadPostMediaFiles(user.id, media_files || []);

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

export async function deletePost(postId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  try {
    const { error } = await (supabase as any)
      .from("posts")
      .delete()
      .eq("id", postId)
      .eq("author_id", user.id);

    if (error) throw error;
    revalidatePath("/dashboard/feed");
    revalidatePath("/dashboard/ai-shipyard");
    return { success: true };
  } catch (error: any) {
    return { error: error.message || "Failed to delete post" };
  }
}
