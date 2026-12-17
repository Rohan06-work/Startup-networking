"use client";

import Link from "next/link";
import { BountyTicket } from "@/components/ui/BountyTicket";
import type { Bounty } from "@/types/bounty.types";

export function BountyCard({ bounty }: { bounty: Bounty }) {
  const timeRemaining = bounty.deadline
    ? `${Math.max(1, Math.round((new Date(bounty.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))}d left`
    : "7d left";

  return (
    <Link href={`/dashboard/bounties/${bounty.id}`} className="block h-full transition-transform hover:-translate-y-1">
      <BountyTicket
        title={bounty.title}
        sponsor={bounty.startup?.company_name || "StartupSync Syndicate"}
        rewardUsd={bounty.reward_amount || 500}
        xp={150}
        timeRemaining={timeRemaining}
        difficulty="Senior"
        tags={bounty.skills || ["TypeScript", "Fullstack"]}
      />
    </Link>
  );
}
