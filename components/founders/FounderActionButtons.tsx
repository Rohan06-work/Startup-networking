"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sendConnectionRequest } from "@/lib/actions/profile.actions";
import { startConversation } from "@/lib/actions/message.actions";
import { TrustActions } from "@/components/founders/TrustActions";

interface FounderActionButtonsProps {
  founderId: string;
  isOwnProfile: boolean;
  initialConnectionStatus: "none" | "pending" | "accepted" | "blocked";
}

export function FounderActionButtons({
  founderId,
  isOwnProfile,
  initialConnectionStatus,
}: FounderActionButtonsProps) {
  const router = useRouter();
  const [connectionStatus, setConnectionStatus] = useState(initialConnectionStatus);
  const [connectBusy, setConnectBusy] = useState(false);
  const [messageBusy, setMessageBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isOwnProfile) return null;

  const connectLabel =
    connectionStatus === "accepted"
      ? "Connected"
      : connectionStatus === "pending"
      ? "Request Sent"
      : "Connect";

  const connectDisabled = connectBusy || connectionStatus === "accepted" || connectionStatus === "pending";

  async function handleConnect() {
    setConnectBusy(true);
    setError(null);
    const result = await sendConnectionRequest(founderId);
    setConnectBusy(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    setConnectionStatus("pending");
  }

  async function handleMessage() {
    setMessageBusy(true);
    setError(null);
    const result = await startConversation(founderId);
    setMessageBusy(false);

    if (result.error || !result.data?.threadId) {
      setError(result.error || "Could not start conversation.");
      return;
    }
    router.push(`/dashboard/messages/${result.data.threadId}`);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-4">
        <Button
          size="lg"
          onClick={handleMessage}
          disabled={messageBusy}
          className="rounded-xl px-8 bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all font-semibold"
        >
          <MessageSquare className="mr-2 h-4 w-4" />
          {messageBusy ? "Opening..." : "Send Message"}
        </Button>

        <Button
          size="lg"
          variant="outline"
          onClick={handleConnect}
          disabled={connectDisabled}
          className="rounded-xl px-8 border-white/10 hover:bg-white/5 text-foreground"
        >
          <Plus className="mr-2 h-4 w-4" />
          {connectBusy ? "Sending..." : connectLabel}
        </Button>
      </div>
      {error && <p className="text-xs text-rose-400">{error}</p>}
      <TrustActions founderId={founderId} />
    </div>
  );
}
