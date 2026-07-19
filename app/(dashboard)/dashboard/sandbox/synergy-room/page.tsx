import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getUserConnections } from "@/lib/queries/connection.queries";
import { getOwnedStartups } from "@/lib/queries/growth.queries";
import { SynergyRoomClient } from "@/components/dashboard/sandbox/SynergyRoomClient";

export const metadata: Metadata = {
  title: "AI Synergy Room | StartupSync",
  description: "Test alignment and co-founder fit dynamically with matches using AI simulations.",
};

export default async function SynergyRoomPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // Fetch active network connections
  const connections = await getUserConnections(user.id);
  const connectionsList = connections
    .filter((c) => c.status === "accepted")
    .map((c) => ({
      id: c.profile.id,
      full_name: c.profile.full_name || c.profile.username || "Unknown",
      username: c.profile.username || "unknown",
      avatar_url: c.profile.avatar_url || "",
      role: c.profile.role || "founder",
    }));

  const myStartups = await getOwnedStartups(user.id);

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      <SynergyRoomClient connectionsList={connectionsList} myStartups={myStartups} />
    </div>
  );
}
