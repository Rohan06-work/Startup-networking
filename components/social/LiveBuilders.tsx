import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { createClient } from "@/lib/supabase/server";
import { profileRepository } from "@/src/config/dependencies";

type LiveBuilder = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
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
          avatar_url: profile.avatar_url,
        }));
    }

  const visibleBuilders = builders.slice(0, 5);
  const extraCount = Math.max(0, builders.length - visibleBuilders.length);
  return (
    <div className="premium-card p-5 text-left relative overflow-hidden">
      <h3 className="font-display font-extrabold text-slate-950 dark:text-slate-100 mb-3.5 flex items-center gap-2 text-base tracking-tight">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
        </span>
        Live Momentum
      </h3>
      <div className="flex -space-x-2 overflow-hidden p-1">
        {visibleBuilders.map((builder) => (
          <Link
            key={builder.id}
            href={`/dashboard/founders/${builder.username}`}
            className="relative group cursor-pointer"
          >
            <Avatar className="h-9 w-9 ring-2 ring-background dark:ring-zinc-950 group-hover:scale-110 group-hover:z-20 transition-all duration-300 shadow-md">
              <AvatarImage src={builder.avatar_url || ''} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold">
                {(builder.full_name?.[0] || builder.username[0] || "B").toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-background dark:border-zinc-950 shadow-sm" />
            
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2.5 py-1.5 bg-slate-950 dark:bg-zinc-900 border border-slate-800 dark:border-zinc-800 rounded-xl text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg whitespace-nowrap z-50 pointer-events-none">
              {builder.full_name || `@${builder.username}`} posted recently
            </div>
          </Link>
        ))}
        {extraCount > 0 && (
          <Link
            href="/dashboard/founders"
            className="h-9 w-9 rounded-full bg-zinc-50 dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-[10px] text-muted-foreground hover:text-foreground hover:bg-zinc-100 dark:hover:bg-zinc-800 font-bold relative z-10 translate-x-1 transition-all duration-300 shadow-sm"
          >
            +{extraCount}
          </Link>
        )}
      </div>
      <p className="mt-3.5 text-[11px] text-muted-foreground font-semibold">
        {builders.length} active builder{builders.length === 1 ? "" : "s"} online in the last 24h
      </p>
    </div>
  );
}
