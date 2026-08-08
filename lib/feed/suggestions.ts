import {
  PlatformIntelligenceService,
  type ProfileSignal,
} from "@/src/domain/services/PlatformIntelligenceService";

export interface FeedSuggestionCandidate {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  bio: string | null;
  location: string | null;
}

export interface RankedFeedSuggestion extends FeedSuggestionCandidate {
  matchScore: number;
  matchReason: string;
}

function normalizeRole(role: string): ProfileSignal["role"] {
  return role === "founder" || role === "investor" || role === "candidate"
    ? role
    : "candidate";
}

export function rankFeedSuggestions(
  viewer: ProfileSignal,
  candidates: FeedSuggestionCandidate[],
): RankedFeedSuggestion[] {
  const intelligence = new PlatformIntelligenceService();

  return candidates
    .map((candidate) => {
      const match = intelligence.scoreFounderMatch(viewer, {
        id: candidate.id,
        role: normalizeRole(candidate.role),
        bio: candidate.bio,
        location: candidate.location,
        open_to_connect: true,
      });

      return {
        ...candidate,
        matchScore: Math.round(match.score * 100),
        matchReason: match.reasons[0] || "Aligned builder interests",
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore || a.username.localeCompare(b.username));
}
