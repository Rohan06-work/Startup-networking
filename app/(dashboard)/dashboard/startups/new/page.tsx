import type { Metadata } from "next";
import { StartupForm } from "@/components/startups/StartupForm";

export const metadata: Metadata = { title: "New Startup" };

export default function NewStartupPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-2xl font-bold">Create a Startup</h1>
      <p className="mt-1 text-sm text-muted-foreground">Share your vision with the ecosystem</p>
      <div className="mt-8">
        <StartupForm />
      </div>
    </div>
  );
}
