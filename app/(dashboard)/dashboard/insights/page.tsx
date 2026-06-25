import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { getGrowthInsights } from "@/lib/queries/growth.queries";
import { generateNetworkInsights, suggestProfileImprovements } from "@/lib/actions/ai.actions";
import { InsightsClient } from "@/components/dashboard/InsightsClient";

export const metadata = {
  title: "AI Operating Dashboard & Growth Insights",
};

export default async function InsightsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [insights, digestResult, suggestionsResult] = await Promise.all([
    getGrowthInsights(user.id),
    generateNetworkInsights(),
    suggestProfileImprovements(),
  ]);

  const networkDigest = digestResult.data?.digest || "No network activity analyzed yet.";
  const profileSuggestions = suggestionsResult.data?.suggestions || [
    "Add more details to your bio and tags to generate targeted matchmaking insights."
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8 animate-rise-in text-left">
      {/* Page Header */}
      <header className="mb-8 border-b border-border/60 pb-7">
        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 dark:border-blue-900/40 dark:bg-blue-950/40 px-3 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-400">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          Ecosystem Hub
        </span>
        <h1 className="font-display text-gradient-cool text-4xl font-black tracking-tight sm:text-5xl">
          Ecosystem & Growth Insights
        </h1>
        <p className="text-muted-foreground mt-2 text-base font-semibold">
          AI-driven diagnostics, networking streaks, weekly suggestions, and active feedback loops.
        </p>
      </header>

      {/* Main Client Insights Dashboard */}
      <InsightsClient
        kpis={insights.kpis}
        weeklySuggestions={insights.weekly_suggestions}
        events={insights.events}
        weekStart={insights.week_start}
        networkDigest={networkDigest}
        profileSuggestions={profileSuggestions}
      />
    </div>
  );
}
