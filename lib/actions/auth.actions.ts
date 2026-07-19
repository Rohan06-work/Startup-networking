"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signUpSchema, signInSchema } from "@/lib/validations/schemas";
import type { ActionResult } from "@/types/app.types";
import { profileRepository } from "@/src/config/dependencies";
import { logSecurityEvent } from "./security.actions";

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
    await logSecurityEvent(data.user.id, "Account Created", "User successfully registered a new account");
  }

  return { data: null, error: null };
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

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) return { data: null, error: error.message };

  if (data?.user) {
    await logSecurityEvent(data.user.id, "Sign In Successful", "User logged in with email and password");
  }

  const next = formData.get("next");
  const redirectPath =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
      ? next
      : "/dashboard";

  revalidatePath("/", "layout");
  redirect(redirectPath);
}

export async function signInWithGoogle(_formData?: FormData): Promise<void> {
  await signInWithOAuthProvider("google", _formData);
}

export async function signInWithGitHub(_formData?: FormData): Promise<void> {
  await signInWithOAuthProvider("github", _formData);
}

async function signInWithOAuthProvider(
  provider: "google" | "github",
  _formData?: FormData
): Promise<void> {
  const next = _formData?.get("next");
  const redirectPath =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
      ? next
      : "/dashboard";

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=${encodeURIComponent(
        redirectPath
      )}`,
    },
  });

  if (error) {
    console.error(`${provider} Sign In Error:`, error.message);
    return;
  }
  if (data.url) redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function getSession() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function getCurrentUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  return profileRepository.getProfileById(user.id);
}
