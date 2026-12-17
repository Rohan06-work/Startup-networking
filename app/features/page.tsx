import type { Metadata } from "next";
import { FeaturesClient } from "@/components/features/features-client";

export const metadata: Metadata = {
  title: "All Capabilities & Features",
  description:
    "Explore StartupSync's complete suite of tools: AI co-founder matchmaking, pitch deck validator, equity job board, verified proof-of-work, and milestone developer bounties.",
  alternates: { canonical: "/features" },
  openGraph: {
    title: "All Capabilities & Features | StartupSync",
    description: "Algorithmic co-founder matching, AI pitch validator, transparent hiring, developer bounties, and startup ecosystem tools.",
    url: "https://startupsync.com/features",
  }
};

export default function FeaturesPage() {
  return <FeaturesClient />;
}
