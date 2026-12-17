/**
 * TrustScoreService.ts
 * Computes dynamic Cutshort-style Trust Scores on a 300–900 scale.
 * Formula:
 *   Score = Base(600)
 *         + ProfileCompleteness(50)
 *         + GitHubVelocity(75)
 *         + FastResponseBonus(75)
 *         - UnansweredOutreachPenalty(100)
 *         - GhostingPenalties(150)
 * Clamped strictly to [300, 900].
 */

export type TrustBadgeStatus = "TRUSTED_ELITE" | "STANDARD" | "NEEDS_VERIFICATION";

export interface TrustScoreInput {
  profileCompletenessPct?: number; // 0 to 100
  githubCommitsLast90Days?: number; // commit count
  prVelocityPercentile?: number; // 0 to 100
  avgResponseTimeHours?: number; // hours to reply
  unansweredOutreachCount?: number; // count of ignored messages
  ghostingIncidents?: number; // interview no-shows
  verifiedCredentials?: string[]; // e.g. ["GITHUB", "LINKEDIN", "WORK_EMAIL"]
  noticePeriodHonestyScore?: number; // 0 to 100
}

export interface TrustScoreResult {
  score: number; // 300 to 900
  badgeStatus: TrustBadgeStatus;
  badgeLabel: string;
  badgeColor: string; // Tailwind color classes
  breakdown: {
    base: number;
    profileCompletenessBonus: number;
    githubVelocityBonus: number;
    fastResponseBonus: number;
    unansweredOutreachPenalty: number;
    ghostingPenalty: number;
  };
  recommendations: string[];
}

export class TrustScoreService {
  private static readonly BASE_SCORE = 600;
  private static readonly MIN_SCORE = 300;
  private static readonly MAX_SCORE = 900;

  public static calculate(input: TrustScoreInput): TrustScoreResult {
    const completeness = input.profileCompletenessPct ?? 80;
    const completenessBonus = completeness >= 85 ? 50 : completeness >= 50 ? 25 : 0;

    const commits = input.githubCommitsLast90Days ?? 120;
    const prPercentile = input.prVelocityPercentile ?? 70;
    const githubBonus = commits > 100 || prPercentile >= 75 ? 75 : commits > 30 ? 40 : 0;

    const responseHours = input.avgResponseTimeHours ?? 12;
    const fastResponseBonus = responseHours <= 6 ? 75 : responseHours <= 24 ? 40 : 0;

    const unanswered = input.unansweredOutreachCount ?? 0;
    const unansweredPenalty = unanswered > 3 ? 100 : unanswered > 0 ? unanswered * 25 : 0;

    const ghosting = input.ghostingIncidents ?? 0;
    const ghostingPenalty = ghosting > 0 ? Math.min(150, ghosting * 150) : 0;

    const rawScore =
      this.BASE_SCORE +
      completenessBonus +
      githubBonus +
      fastResponseBonus -
      unansweredPenalty -
      ghostingPenalty;

    const score = Math.max(this.MIN_SCORE, Math.min(this.MAX_SCORE, Math.round(rawScore)));

    let badgeStatus: TrustBadgeStatus = "STANDARD";
    let badgeLabel = "Standard Verified";
    let badgeColor = "text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-800";

    if (score > 750) {
      badgeStatus = "TRUSTED_ELITE";
      badgeLabel = "Trusted Elite (Top 5%)";
      badgeColor = "text-emerald-700 bg-emerald-50 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700";
    } else if (score < 600) {
      badgeStatus = "NEEDS_VERIFICATION";
      badgeLabel = "Needs Verification";
      badgeColor = "text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800";
    }

    const recommendations: string[] = [];
    if (completenessBonus < 50) {
      recommendations.push("Complete profile bio, skills, and portfolio projects (+25–50 pts)");
    }
    if (githubBonus < 75) {
      recommendations.push("Connect GitHub with active 90-day commit velocity (+35–75 pts)");
    }
    if (fastResponseBonus < 75) {
      recommendations.push("Maintain <6 hour SLA on inbound founder pitches (+35–75 pts)");
    }
    if (unanswered > 0) {
      recommendations.push("Reply to or respectfully decline open outreach to remove penalty");
    }

    return {
      score,
      badgeStatus,
      badgeLabel,
      badgeColor,
      breakdown: {
        base: this.BASE_SCORE,
        profileCompletenessBonus: completenessBonus,
        githubVelocityBonus: githubBonus,
        fastResponseBonus,
        unansweredOutreachPenalty: unansweredPenalty,
        ghostingPenalty,
      },
      recommendations,
    };
  }
}
