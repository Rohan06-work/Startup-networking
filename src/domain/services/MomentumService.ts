export interface Activity {
  type: "view" | "application" | "milestone" | "follow";
  count: number;
  daysAgo: number;
}

export interface MomentumScore {
  id: string;
  score: number;
  trend: "up" | "down" | "stable";
}

export class MomentumService {
  private readonly DECAY_RATE = 0.05; // 5% decay per day
  private readonly WEIGHTS = {
    view: 1,
    follow: 5,
    milestone: 10,
    application: 15,
  };

  calculateScore(activities: Activity[]): number {
    const rawScore = activities.reduce((acc, act) => {
      const weight = this.WEIGHTS[act.type] || 0;
      const decay = Math.exp(-this.DECAY_RATE * act.daysAgo);
      return acc + act.count * weight * decay;
    }, 0);

    return Math.round(rawScore * 100) / 100;
  }

  rankStartups(startups: { id: string; activities: Activity[] }[]): MomentumScore[] {
    const scored = startups.map((s) => ({
      id: s.id,
      score: this.calculateScore(s.activities),
    }));

    return scored
      .sort((a, b) => b.score - a.score)
      .map((s, idx) => ({
        ...s,
        trend: "stable", // Default for now, would need historical data for real trend
      }));
  }
}
