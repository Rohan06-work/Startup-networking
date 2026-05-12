import { describe, it, expect } from 'vitest';
import { MomentumService, Activity } from '@/src/domain/services/MomentumService';

describe('MomentumService', () => {
  const service = new MomentumService();

  it('should calculate a higher score for more impactful activities', () => {
    const highActivity: Activity[] = [
      { type: 'application', count: 5, daysAgo: 0 },
      { type: 'milestone', count: 1, daysAgo: 0 }
    ];
    
    const lowActivity: Activity[] = [
      { type: 'view', count: 10, daysAgo: 0 }
    ];

    const highHeroScore = service.calculateScore(highActivity);
    const lowHeroScore = service.calculateScore(lowActivity);

    expect(highHeroScore).toBeGreaterThan(lowHeroScore);
  });

  it('should apply decay to older activities', () => {
    const recentActivity: Activity[] = [{ type: 'view', count: 10, daysAgo: 0 }];
    const oldActivity: Activity[] = [{ type: 'view', count: 10, daysAgo: 30 }];

    const recentScore = service.calculateScore(recentActivity);
    const oldScore = service.calculateScore(oldActivity);

    expect(oldScore).toBeLessThan(recentScore);
  });
});
