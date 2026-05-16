import Link from "next/link";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { createClient } from "@/lib/supabase/server";
import { profileRepository } from "@/src/config/dependencies";

type LiveBuilder = {
  id: string;
  username: string;
  full_name: string | null;
};
type RecentPostRow = { author_id: string | null };

export async function LiveBuilders() {
  const supabase = await createClient();
  const since = new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString();
  const { data: recentPosts } = await supabase
    .from("posts")
    .select("author_id")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(150);

  const activeAuthorIds = [...new Set(((recentPosts || []) as RecentPostRow[]).map((row) => row.author_id).filter(Boolean) as string[])];
  let builders: LiveBuilder[] = [];
  if (activeAuthorIds.length > 0) {
    const candidates = await Promise.all(
      activeAuthorIds.slice(0, 12).map((id) => profileRepository.getProfileById(id))
    );
    builders = candidates
      .filter((profile): profile is NonNullable<typeof profile> => !!profile && !!profile.username)
      .map((profile) => ({
        id: profile.id,
        username: profile.username,
        full_name: profile.full_name,
      }));
  }

  const visibleBuilders = builders.slice(0, 5);
  const extraCount = Math.max(0, builders.length - visibleBuilders.length);
  return (
    <div className="rounded-xl p-4 border border-border bg-card shadow-sm">
      <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
        <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse" />
        Live Momentum
      </h3>
      <div className="flex -space-x-2 overflow-hidden p-1">
        {visibleBuilders.map((builder) => (
          <Link
            key={builder.id}
            href={`/dashboard/founders/${builder.username}`}
            className="relative group cursor-pointer"
          >
            <Avatar className="h-9 w-9 ring-2 ring-background group-hover:scale-105 transition-transform">
              <AvatarFallback className="bg-brand-500/10 text-brand-400 font-bold">
                {(builder.full_name?.[0] || builder.username[0] || "B").toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-green-500 border-2 border-background" />
            
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 bg-zinc-900 border border-white/10 rounded-lg text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
              {builder.full_name || `@${builder.username}`} active now
            </div>
          </Link>
        ))}
        {extraCount > 0 && (
          <Link
            href="/dashboard/founders"
            className="h-9 w-9 rounded-full bg-muted/40 border border-dashed border-border flex items-center justify-center text-[10px] text-muted-foreground hover:text-foreground hover:border-brand-400/50 font-semibold relative z-10 translate-x-1 transition-colors"
          >
            +{extraCount}
          </Link>
        )}
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">
        {builders.length} builders active in the last 24h
      </p>
    </div>
  );
}
