"use client";

import { useEffect, useState } from "react";

export function PwaRegister() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") {
      return;
    }

    let disposed = false;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((registration) => {
        if (disposed) return;
        if (registration.waiting) setWaitingWorker(registration.waiting);
        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          installing?.addEventListener("statechange", () => {
            if (
              installing.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              setWaitingWorker(installing);
            }
          });
        });
      })
      .catch((error) => {
        console.warn("Service worker registration failed", {
          message: error instanceof Error ? error.message : "unknown",
        });
      });

    return () => {
      disposed = true;
    };
  }, []);

  if (!waitingWorker) return null;

  return (
    <div
      role="status"
      className="fixed bottom-24 right-4 z-[120] max-w-sm rounded-2xl border border-blue-500/25 bg-card p-4 shadow-2xl lg:bottom-4"
    >
      <p className="text-sm font-black text-foreground">StartupSync is ready to update.</p>
      <p className="mt-1 text-xs text-muted-foreground">Reload to use the newest version.</p>
      <button
        type="button"
        className="mt-3 min-h-11 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 text-xs font-black text-white transition-colors"
        onClick={() => {
          waitingWorker.postMessage({ type: "SKIP_WAITING" });
          window.location.reload();
        }}
      >
        Reload app
      </button>
    </div>
  );
}
