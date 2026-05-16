import Link from "next/link";
import { Zap } from "lucide-react";
import { redirectIfAuthenticated } from "@/lib/supabase/guards";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await redirectIfAuthenticated("/dashboard");

  return (
    <div className="flex min-h-screen">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-brand-600">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.15)_0%,transparent_60%)]" />
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-brand-800/40 to-transparent" />

        <div className="relative z-10 flex flex-col justify-between p-12">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
              <Zap className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">StartupSync</span>
          </Link>

          <div className="max-w-md">
            <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-tight text-white">
              Build your startup network from day one
            </h2>
            <p className="mt-4 text-lg text-white/70 leading-relaxed">
              Join hundreds of founders discovering co-founders, hiring talent,
              and growing their ecosystem.
            </p>
          </div>

          <p className="text-sm text-white/40">
            © {new Date().getFullYear()} StartupSync
          </p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex w-full items-center justify-center px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
