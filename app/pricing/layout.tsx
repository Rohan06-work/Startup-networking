import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing | StartupSync",
  description:
    "Transparent pricing for builders, founders, and recruiting teams on StartupSync. Start free, upgrade anytime.",
  alternates: { canonical: "/pricing" },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
