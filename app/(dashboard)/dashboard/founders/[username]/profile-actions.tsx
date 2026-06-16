"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, MessageCircle, Loader2 } from "lucide-react";
import { ConnectButton } from "./connect-button";
import { FollowButton } from "./follow-button";
import { RecruitModal } from "@/components/recruiting/RecruitModal";
import { startConversation } from "@/lib/actions/message.actions";

interface Job {
  id: string;
  title: string;
  status: string;
}

interface Startup {
  id: string;
  name: string;
  jobs: Job[];
}

interface FounderProfileActionsProps {
  founderId: string;
  founderName: string;
  initialConnectionStatus: "none" | "pending" | "accepted" | "blocked";
  initialIsFollowing: boolean;
  startups: Startup[];
}

export function FounderProfileActions({
  founderId,
  founderName,
  initialConnectionStatus,
  initialIsFollowing,
  startups,
}: FounderProfileActionsProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  const handleMessage = async () => {
    setIsSendingMessage(true);
    try {
      const result = await startConversation(founderId);
      if (result.data?.threadId) {
        router.push(`/dashboard/messages/${result.data.threadId}`);
      }
    } catch (err) {
      console.error("Failed to start conversation:", err);
    } finally {
      setIsSendingMessage(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <ConnectButton founderId={founderId} initialConnectionStatus={initialConnectionStatus} />
      <FollowButton founderId={founderId} initialIsFollowing={initialIsFollowing} />

      {/* Message Button */}
      <button
        onClick={handleMessage}
        disabled={isSendingMessage}
        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-5 text-xs font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/20 transition-all active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSendingMessage ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <MessageCircle className="h-4 w-4" />
        )}
        Message
      </button>
      
      {startups.length > 0 && (
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-5 text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 transition-all active:scale-95 shadow-sm"
        >
          <Briefcase className="h-4 w-4" /> Recruit Candidate
        </button>
      )}

      <RecruitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        candidateId={founderId}
        candidateName={founderName}
        startups={startups}
      />
    </div>
  );
}
