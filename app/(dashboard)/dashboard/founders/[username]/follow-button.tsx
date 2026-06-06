"use client";

import { useState } from "react";
import { toggleFollowFounder } from "@/lib/actions/profile.actions";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";

interface FollowButtonProps {
  founderId: string;
  initialIsFollowing: boolean;
}

export function FollowButton({ founderId, initialIsFollowing }: FollowButtonProps) {
  const [following, setFollowing] = useState(initialIsFollowing);
  const [loading, setLoading] = useState(false);

  const handleFollowToggle = async () => {
    const previousState = following;
    setFollowing(!following);
    setLoading(true);

    try {
      const res = await toggleFollowFounder(founderId);
      if (res.error) throw new Error(res.error);
      if (res.data?.following !== undefined) {
        setFollowing(res.data.following);
      }
    } catch (err) {
      setFollowing(previousState);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleFollowToggle}
      disabled={loading}
      variant={following ? "outline" : "default"}
      className={`rounded-xl px-5 py-2 text-sm font-semibold transition-all h-9 flex items-center gap-1.5 ${
        following 
          ? "border-brand-500/50 bg-brand-500/10 text-brand-400 hover:bg-brand-500/20" 
          : "bg-blue-600 hover:bg-blue-700 text-white"
      }`}
    >
      <Heart className={`h-4 w-4 ${following ? "fill-current" : ""}`} />
      {following ? "Following" : "Follow"}
    </Button>
  );
}
