import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getOwnedStartups } from "@/lib/queries/growth.queries";
import { ResourcesClient } from "./resources-client";

export const metadata = {
  title: "Founder Resources | StartupSync",
  description: "Curated startup resources, opportunities, perks, templates, and India-focused founder guidance.",
};

export default async function ResourcesPage() {
  const profile = await getCurrentUser();
  const startups = profile ? await getOwnedStartups(profile.id) : [];

  return <ResourcesClient profile={profile} startups={startups as any[]} />;
}

