import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getStartupsByOwner } from "@/lib/queries/startup.queries";
import { JobFormClient } from "./job-form";

export const metadata: Metadata = { title: "Post a Job" };

export default async function NewJobPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const startups = await getStartupsByOwner(user.id);

  if (startups.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-8 text-center">
        <h1 className="text-2xl font-bold">Post a Job</h1>
        <p className="mt-4 text-muted-foreground">You need to create a startup first before posting jobs.</p>
        <Link href="/dashboard/startups/new" className="mt-6 inline-block rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-700">Create Startup</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-2xl font-bold">Post a Job</h1>
      <p className="mt-1 text-sm text-muted-foreground">Find the right talent for your startup</p>
      <div className="mt-8">
        <JobFormClient startups={startups} />
      </div>
    </div>
  );
}
