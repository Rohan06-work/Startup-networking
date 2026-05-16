"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toggleFollow } from "@/lib/actions/startup.actions";

interface StartupFollowButtonProps {
  startupId: string;
  initialFollowing: boolean;
}

export function StartupFollowButton({ startupId, initialFollowing }: StartupFollowButtonProps) {
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggleFollow() {
    setBusy(true);
    setError(null);
    const result = await toggleFollow(startupId);
    setBusy(false);

    if (result.error || !result.data) {
      setError(result.error || "Could not update follow status.");
      return;
    }

    setFollowing(result.data.following);
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        size="lg"
        onClick={handleToggleFollow}
        disabled={busy}
        className="rounded-xl px-8 bg-white text-zinc-950 hover:bg-zinc-200 shadow-lg hover:shadow-white/20 transition-all font-semibold"
      >
        {busy ? "Updating..." : following ? "Following" : "Follow Startup"}
      </Button>
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}

