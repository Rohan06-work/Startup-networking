import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { QueryProvider } from "./providers";
import { redirect } from "next/navigation";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentUser();

  if (profile && (!profile.bio || !profile.location)) {
    redirect("/onboarding");
  }

  return (
    <QueryProvider>
      <div className="flex h-screen overflow-hidden bg-background relative">
        {/* Global Dashboard Background Effects */}
        <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-brand-500/10 via-background to-transparent pointer-events-none" />
        
        <Sidebar profile={profile} />
        <div className="flex flex-1 flex-col overflow-hidden relative z-10">
          <Topbar />
          <main className="flex-1 overflow-y-auto hide-scrollbar">{children}</main>
        </div>
      </div>
    </QueryProvider>
  );
}
