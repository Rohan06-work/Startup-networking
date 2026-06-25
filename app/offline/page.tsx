import Link from "next/link";
import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-xl">
        <WifiOff className="mx-auto h-10 w-10 text-blue-500" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-black text-foreground">You’re offline</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          StartupSync needs a connection for live messages, search, and updates.
          Reconnect and try again.
        </p>
        <Link
          href="/dashboard/feed"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-black text-white"
        >
          Try again
        </Link>
      </div>
    </main>
  );
}
