import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getCofounderTrialDetails, getTrialAgreements } from "@/lib/actions/cofounderTrial.actions";
import { SandboxDetailsPortal } from "@/components/dashboard/sandbox/SandboxDetailsPortal";

export const metadata: Metadata = {
  title: "Sandbox Workspace | StartupSync",
};

interface Params {
  id: string;
}

export default async function SandboxDetailsPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const res = await getCofounderTrialDetails(id);

  if (res.error || !res.data) {
    redirect("/dashboard/sandbox");
  }

  const { trial, milestones } = res.data;
  const agreementsRes = await getTrialAgreements(id);
  const agreements = agreementsRes.data || [];

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8 2xl:mx-auto 2xl:max-w-[1520px] animate-rise-in text-left">
      <SandboxDetailsPortal
        initialTrial={trial}
        initialMilestones={milestones}
        initialAgreements={agreements}
        currentUserId={user.id}
      />
    </div>
  );
}
