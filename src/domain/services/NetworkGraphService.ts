export interface NetworkNode {
  id: string;
  role: string;
  tags?: string[];
  connectionIds: string[];
}

export interface NetworkStrength {
  score: number;
  totalConnections: number;
  activeConnections: number;
  endorsementDepth: number;
  clusterCount: number;
  reasons: string[];
}

export interface PathResult {
  path: string[];
  distance: number;
}

export interface NetworkCluster {
  label: string;
  memberIds: string[];
  dominantTags: string[];
}

export interface StrategicConnectionSuggestion {
  targetId: string;
  introducerIds: string[];  // people who can introduce
  reasons: string[];
  score: number;
}

export class NetworkGraphService {
  calculateNetworkStrength(userId: string, nodes: NetworkNode[], endorsements: Map<string, number>): NetworkStrength {
    const nodeMap = new Map<string, NetworkNode>(nodes.map(n => [n.id, n]));
    const userNode = nodeMap.get(userId);

    const totalConnections = userNode?.connectionIds.length ?? 0;
    
    let activeConnections = 0;
    if (userNode) {
      for (const cid of userNode.connectionIds) {
        const connectedNode = nodeMap.get(cid);
        if (connectedNode && connectedNode.connectionIds.length > 0) {
          activeConnections++;
        }
      }
    }

    const endorsementDepth = endorsements.get(userId) ?? 0;
    const clusters = this.identifyNetworkClusters(userId, nodes);
    const clusterCount = clusters.length;

    const rawScore = totalConnections * 5 + activeConnections * 6 + endorsementDepth * 8 + clusterCount * 12;
    const score = Math.min(100, Math.max(0, rawScore));

    const reasons: string[] = [];
    if (totalConnections >= 10) {
      reasons.push("Extensive network reach across the ecosystem");
    } else if (totalConnections >= 3) {
      reasons.push("Healthy first-degree connection base");
    } else {
      reasons.push("Network is in the early formation stage");
    }

    if (activeConnections > totalConnections * 0.7 && totalConnections > 0) {
      reasons.push("High network activity; your connections are well-connected");
    }

    if (endorsementDepth >= 5) {
      reasons.push("Strong professional credibility with multiple skill endorsements");
    }

    if (clusterCount >= 3) {
      reasons.push("Diverse networking across multiple industry clusters");
    }

    return {
      score,
      totalConnections,
      activeConnections,
      endorsementDepth,
      clusterCount,
      reasons
    };
  }

  findShortestPath(sourceId: string, targetId: string, nodes: NetworkNode[]): PathResult | null {
    if (sourceId === targetId) return { path: [sourceId], distance: 0 };
    const nodeMap = new Map<string, NetworkNode>(nodes.map(n => [n.id, n]));
    if (!nodeMap.has(sourceId) || !nodeMap.has(targetId)) return null;

    const queue: Array<[string, string[]]> = [[sourceId, [sourceId]]];
    const visited = new Set<string>([sourceId]);

    while (queue.length > 0) {
      const [currId, path] = queue.shift()!;
      const currNode = nodeMap.get(currId);
      if (!currNode) continue;

      for (const neighborId of currNode.connectionIds) {
        if (neighborId === targetId) {
          return { path: [...path, targetId], distance: path.length };
        }
        if (!visited.has(neighborId) && nodeMap.has(neighborId)) {
          visited.add(neighborId);
          queue.push([neighborId, [...path, neighborId]]);
        }
      }
    }
    return null;
  }

  identifyNetworkClusters(userId: string, nodes: NetworkNode[]): NetworkCluster[] {
    const nodeMap = new Map<string, NetworkNode>(nodes.map(n => [n.id, n]));
    const userNode = nodeMap.get(userId);
    if (!userNode) return [];

    const friends = userNode.connectionIds.filter(id => nodeMap.has(id)).map(id => nodeMap.get(id)!);
    if (friends.length === 0) return [];

    const clusters: Record<string, string[]> = {
      'tech': [],
      'business': [],
      'design': [],
      'other': []
    };

    const tagToCluster = (tags: string[] = []): string => {
      const allTags = tags.map(t => t.toLowerCase());
      if (allTags.some(t => /dev|eng|soft|code|react|next|node|typescript|python|database|aws|html|css|javascript/i.test(t))) return 'tech';
      if (allTags.some(t => /founder|sales|marketing|finance|invest|growth|product|biz|equity/i.test(t))) return 'business';
      if (allTags.some(t => /design|ui|ux|creative|art|logo|illustration|figma/i.test(t))) return 'design';
      return 'other';
    };

    for (const friend of friends) {
      const category = tagToCluster(friend.tags);
      clusters[category].push(friend.id);
    }

    const networkClusters: NetworkCluster[] = [];
    for (const [label, memberIds] of Object.entries(clusters)) {
      if (memberIds.length > 0) {
        const tagCounts = new Map<string, number>();
        for (const mid of memberIds) {
          const mNode = nodeMap.get(mid);
          if (mNode?.tags) {
            for (const tag of mNode.tags) {
              tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
            }
          }
        }
        const dominantTags = [...tagCounts.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(e => e[0]);

        networkClusters.push({
          label: label.charAt(0).toUpperCase() + label.slice(1) + " Connections",
          memberIds,
          dominantTags
        });
      }
    }

    return networkClusters;
  }

  suggestStrategicConnections(userId: string, nodes: NetworkNode[], maxSuggestions = 5): StrategicConnectionSuggestion[] {
    const nodeMap = new Map<string, NetworkNode>(nodes.map(n => [n.id, n]));
    const userNode = nodeMap.get(userId);
    if (!userNode) return [];

    const userConnections = new Set(userNode.connectionIds);
    const suggestionsMap = new Map<string, { introducers: Set<string>; score: number }>();

    for (const friendId of userNode.connectionIds) {
      const friendNode = nodeMap.get(friendId);
      if (!friendNode) continue;

      for (const candidateId of friendNode.connectionIds) {
        if (candidateId === userId || userConnections.has(candidateId) || !nodeMap.has(candidateId)) {
          continue;
        }

        let entry = suggestionsMap.get(candidateId);
        if (!entry) {
          entry = { introducers: new Set<string>(), score: 0 };
          suggestionsMap.set(candidateId, entry);
        }
        entry.introducers.add(friendId);
      }
    }

    const suggestions: StrategicConnectionSuggestion[] = [];

    for (const [targetId, data] of suggestionsMap.entries()) {
      const targetNode = nodeMap.get(targetId)!;
      const introducerIds = [...data.introducers];

      const userTags = userNode.tags ?? [];
      const targetTags = targetNode.tags ?? [];
      let commonTagsCount = 0;
      for (const t of userTags) {
        if (targetTags.includes(t)) commonTagsCount++;
      }

      const score = Math.min(100, introducerIds.length * 20 + commonTagsCount * 15 + (userNode.role !== targetNode.role ? 15 : 0));

      const reasons: string[] = [
        `You have ${introducerIds.length} mutual connection${introducerIds.length > 1 ? 's' : ''} who can introduce you.`,
      ];
      if (commonTagsCount > 0) {
        reasons.push(`You both share interests in ${targetTags.slice(0, 2).join(', ')}.`);
      }
      if (userNode.role === 'founder' && targetNode.role === 'candidate') {
        reasons.push(`Matches your hiring profile.`);
      } else if (userNode.role === 'founder' && targetNode.role === 'investor') {
        reasons.push(`Potential investor target.`);
      }

      suggestions.push({
        targetId,
        introducerIds,
        reasons,
        score
      });
    }

    return suggestions
      .sort((a, b) => b.score - a.score)
      .slice(0, maxSuggestions);
  }
}
