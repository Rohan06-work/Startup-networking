"use client";

import { useState } from "react";
import { sendConnectionRequest } from "@/lib/actions/profile.actions";

export function ConnectButton({ founderId }: { founderId: string }) {
  const [status, setStatus] = useState<"idle" | "loading" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleConnect() {
    setStatus("loading");
    setError(null);
    const result = await sendConnectionRequest(founderId);
    if (result.error) { setError(result.error); setStatus("idle"); return; }
    setStatus("sent");
  }

  if (status === "sent") return <span className="text-sm text-green-600 font-medium">Request sent ✓</span>;

  return (
    <div>
      <button onClick={handleConnect} disabled={status === "loading"} className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50 transition-colors">
        {status === "loading" ? "Sending…" : "Connect"}
      </button>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
