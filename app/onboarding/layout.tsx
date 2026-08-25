import { requireUser } from "@/lib/supabase/guards";

export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser("/onboarding");
  return <div className="page-shell">{children}</div>;
}
