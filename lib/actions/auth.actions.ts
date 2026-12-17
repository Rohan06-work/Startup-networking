"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signUpSchema, signInSchema } from "@/lib/validations/schemas";
import type { ActionResult } from "@/types/app.types";
import { profileRepository } from "@/src/config/dependencies";
import { logSecurityEvent } from "./security.actions";
import { safeReturnTo } from "@/lib/routes/safe-redirect";

export async function signUp(formData: FormData): Promise<ActionResult<null>> {
  const raw = {
    email: formData.get("email"),
    password: formData.get("password"),
    full_name: formData.get("full_name"),
    username: formData.get("username"),
    role: formData.get("role"),
  };

  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  try {
    const supabase = await createClient();

    // Check username uniqueness
    const { data: existing } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", parsed.data.username)
      .maybeSingle();

    if (existing) {
      return { data: null, error: "Username is already taken" };
    }

    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          full_name: parsed.data.full_name,
          username: parsed.data.username,
          role: parsed.data.role,
        },
      },
    });

    if (error) return { data: null, error: error.message };

    if (data?.user) {
      await logSecurityEvent(
        data.user.id,
        "Account Created",
        "User successfully registered a new account",
      );
    }

    return { data: null, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Unable to create account right now.",
    };
  }
}

export async function signIn(formData: FormData): Promise<ActionResult<null> | never> {
  const raw = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) {
    return { data: null, error: parsed.error.errors[0].message };
  }

  let signedInUserId: string | null = null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) return { data: null, error: error.message };
    signedInUserId = data?.user?.id ?? null;
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Unable to sign in right now.",
    };
  }

  if (signedInUserId) {
    await logSecurityEvent(
      signedInUserId,
      "Sign In Successful",
      "User logged in with email and password",
    );
  }

  const next = formData.get("next");
  const redirectPath = safeReturnTo(typeof next === "string" ? next : null, "/dashboard");

  revalidatePath("/", "layout");
  redirect(redirectPath);
}

export async function signInWithGoogle(
  formData?: FormData,
): Promise<{ url: string | null; error: string | null }> {
  return signInWithOAuthProvider("google", formData);
}

export async function signInWithGitHub(
  formData?: FormData,
): Promise<{ url: string | null; error: string | null }> {
  return signInWithOAuthProvider("github", formData);
}

async function signInWithOAuthProvider(
  provider: "google" | "github",
  formData?: FormData,
): Promise<{ url: string | null; error: string | null }> {
  try {
    const next = formData?.get("next");
    const redirectPath =
      typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
        ? next
        : "/dashboard";

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(redirectPath)}`,
        skipBrowserRedirect: true,
      },
    });

    if (error) {
      console.error(`${provider} Sign In Error:`, error.message);
      return { url: null, error: error.message };
    }

    return { url: data?.url ?? null, error: data?.url ? null : "OAuth URL could not be generated." };
  } catch (err) {
    const message = err instanceof Error ? err.message : `Failed to initiate ${provider} sign in.`;
    console.error(`${provider} Sign In Error:`, message);
    return { url: null, error: message };
  }
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function getSession() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
}

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  return profileRepository.getProfileById(user.id);
}
