import Link from "next/link";
import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <main className="page-shell flex min-h-screen items-center justify-center px-6">
      <div className="empty-state-surface max-w-md">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/[0.08] text-primary shadow-[0_16px_32px_-24px_rgba(37,99,235,0.7)]">
          <WifiOff className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-black tracking-tight text-foreground">You’re offline</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          StartupSync needs a connection for live messages, search, and updates.
          Reconnect and try again.
        </p>
        <Link
          href="/dashboard/feed"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-black text-primary-foreground shadow-[0_12px_24px_-16px_rgba(37,99,235,0.8)] transition-transform hover:-translate-y-0.5"
        >
          Try again
        </Link>
      </div>
    </main>
  );
}
