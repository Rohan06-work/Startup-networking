/**
 * NetworkGraphWarmIntroService.ts
 * Computes 1-hop and 2-hop warm introduction paths connecting candidates,
 * founders, and startups via mutual investors, co-workers, and alumni.
 */

export interface GraphNode {
  id: string;
  name: string;
  role: string; // e.g. "Founder", "Angel Investor", "Staff Engineer"
  company?: string;
  avatarUrl?: string;
  connectionIds: string[];
}

export interface WarmIntroHop {
  nodeId: string;
  name: string;
  role: string;
  relationshipContext: string;
}

export interface WarmIntroPath {
  candidateId: string;
  targetId: string;
  degree: 1 | 2; // 1-hop = direct mutual; 2-hop = 2 degrees of separation
  intermediaries: WarmIntroHop[];
  introRecommendation: string;
  confidenceScore: number; // 0 to 100
}

export class NetworkGraphWarmIntroService {
  public static findWarmIntroPath(
    candidateId: string,
    targetId: string,
    nodes: GraphNode[]
  ): WarmIntroPath | null {
    if (candidateId === targetId) return null;

    const nodeMap = new Map<string, GraphNode>(nodes.map((n) => [n.id, n]));
    const candidateNode = nodeMap.get(candidateId);
    const targetNode = nodeMap.get(targetId);

    if (!candidateNode || !targetNode) {
      return null;
    }

    // 1-Hop Check (Candidate -> Mutual Friend -> Target)
    const candidateSet = new Set(candidateNode.connectionIds);
    for (const targetConnId of targetNode.connectionIds) {
      if (candidateSet.has(targetConnId)) {
        const mutualNode = nodeMap.get(targetConnId);
        if (mutualNode) {
          return {
            candidateId,
            targetId,
            degree: 1,
            intermediaries: [
              {
                nodeId: mutualNode.id,
                name: mutualNode.name,
                role: mutualNode.role,
                relationshipContext: mutualNode.company
                  ? `Shared colleague / investor at ${mutualNode.company}`
                  : "Direct mutual ecosystem connection",
              },
            ],
            introRecommendation: `Ask ${mutualNode.name} (${mutualNode.role}) for a direct forwardable intro.`,
            confidenceScore: 95,
          };
        }
      }
    }

    // 2-Hop BFS Search
    for (const firstHopId of candidateNode.connectionIds) {
      const firstHopNode = nodeMap.get(firstHopId);
      if (!firstHopNode) continue;

      for (const secondHopId of firstHopNode.connectionIds) {
        if (targetNode.connectionIds.includes(secondHopId)) {
          const secondHopNode = nodeMap.get(secondHopId);
          if (secondHopNode) {
            return {
              candidateId,
              targetId,
              degree: 2,
              intermediaries: [
                {
                  nodeId: firstHopNode.id,
                  name: firstHopNode.name,
                  role: firstHopNode.role,
                  relationshipContext: "1st degree connection",
                },
                {
                  nodeId: secondHopNode.id,
                  name: secondHopNode.name,
                  role: secondHopNode.role,
                  relationshipContext: "Target mutual connection",
                },
              ],
              introRecommendation: `Route through ${firstHopNode.name} -> ${secondHopNode.name} for high-priority reachout.`,
              confidenceScore: 82,
            };
          }
        }
      }
    }

    return null;
  }
}
