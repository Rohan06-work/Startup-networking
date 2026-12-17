import { createClient } from "@/lib/supabase/server";
import { CreateCodeBountyForm } from "@/components/bounties/CreateCodeBountyForm";
import { ShieldCheck, ArrowLeft, Trophy } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Post a Bounty — Bounty Arena | StartupSync",
  description: "Fund an engineering challenge and attract high-conviction builders with real proof-of-execution.",
};

export default async function NewBountyPage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();

  let myStartups: Array<{ id: string; company_name: string }> = [];

  if (userData?.user) {
    const { data: startups } = await (supabase as any)
      .from("startups")
      .select("id, company_name")
      .eq("owner_id", userData.user.id);
    if (startups) {
      myStartups = startups;
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-rise-in">
      {/* Back button */}
      <div className="mb-6">
        <Link href="/dashboard/bounties">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Bounty Arena</span>
          </Button>
        </Link>
      </div>

      {/* Header */}
      <div className="mb-8 p-8 rounded-3xl bg-gradient-to-br from-blue-500/10 via-indigo-500/5 to-transparent border border-blue-500/20 backdrop-blur-xl">
        <div className="flex items-center gap-2 text-xs font-black tracking-wider uppercase text-blue-600 dark:text-blue-400 mb-2">
          <ShieldCheck className="h-4 w-4" />
          <span>Proof-of-Execution Arena</span>
        </div>
        <h1 className="text-3xl font-black text-foreground tracking-tight">
          Create Engineering Bounty
        </h1>
        <p className="text-muted-foreground text-sm font-medium mt-2 max-w-xl">
          Scope milestone-based engineering tasks. Builders submit GitHub Pull Requests, and pledged rewards are settled directly upon PR approval.
        </p>
      </div>

      {/* Form Container */}
      <div className="p-8 rounded-3xl bg-card/80 border border-border/80 shadow-xl backdrop-blur-md">
        <CreateCodeBountyForm myStartups={myStartups} />
      </div>
    </div>
  );
}
