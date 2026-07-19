import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getCofounderTrials } from "@/lib/actions/cofounderTrial.actions";
import { getUserConnections } from "@/lib/queries/connection.queries";
import { SandboxPortal } from "@/components/dashboard/sandbox/SandboxPortal";

export const metadata: Metadata = {
  title: "Trial Sandbox | StartupSync",
};

export default async function SandboxPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // Fetch trials
  const trialsRes = await getCofounderTrials();
  const trials = trialsRes.data || [];

  // Fetch active connections
  const connections = await getUserConnections(user.id);
  const connectionsList = connections
    .filter((c) => c.status === "accepted")
    .map((c) => ({
      id: c.profile.id,
      full_name: c.profile.full_name || "Unknown",
      username: c.profile.username || "unknown",
      avatar_url: c.profile.avatar_url || "",
      role: c.profile.role || "founder",
    }));

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      <SandboxPortal initialTrials={trials} connectionsList={connectionsList} />
    </div>
  );
}
