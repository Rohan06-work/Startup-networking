import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { QueryProvider } from "./providers";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentUser();

  return (
    <QueryProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar profile={profile} />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Topbar />
          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
    </QueryProvider>
  );
}
