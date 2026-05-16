import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function toSafeNext(nextPath: string) {
  if (!nextPath.startsWith("/") || nextPath.startsWith("//")) {
    return "/";
  }
  return nextPath;
}

export async function requireUser(nextPath: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginPath = `/login?next=${encodeURIComponent(toSafeNext(nextPath))}`;
    redirect(loginPath);
  }

  return user;
}

export async function redirectIfAuthenticated(target = "/dashboard") {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(target);
  }
}
