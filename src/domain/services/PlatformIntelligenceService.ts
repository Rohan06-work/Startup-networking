type Role = "founder" | "investor" | "candidate";
type Stage = "idea" | "pre-seed" | "seed" | "series-a" | "series-b" | "growth" | null;
type JobType = "full-time" | "part-time" | "contract" | "internship";
type RemotePreference = "remote" | "onsite" | "hybrid" | "any";

export interface ProfileSignal {
  id: string;
  role: Role;
  bio: string | null;
  location: string | null;
  open_to_connect: boolean;
  full_name?: string | null;
  website?: string | null;
  linkedin_url?: string | null;
  twitter_handle?: string | null;
  tags?: string[];
  skills?: string[] | null;
  lookingFor?: string[];
  industry?: string | null;
  preferredTopics?: string[];
  preferredPostTypes?: string[];
  likedTokens?: string[];
  preferredSalaryMin?: number | null;
  remotePreference?: RemotePreference;
  lastActiveAt?: Date | null;
  mutualConnectionCount?: number;
}

export interface StartupMatchInput {
  id: string;
  name: string;
  tagline: string | null;
  description: string | null;
  industry: string | null;
  stage: Stage;
  location?: string | null;
  tags?: string[];
  open_jobs_count?: number;
  member_count?: number;
  is_published?: boolean;
}

export interface JobMatchInput {
  id: string;
  title: string;
  description: string;
  type: JobType;
  location: string | null;
  is_remote: boolean;
  salary_min: number | null;
  salary_max: number | null;
  tags?: string[];
}

export interface FeedRankingPost {
  id: string;
  content: string;
  type: "text" | "image" | "video" | "update" | "launch" | "hiring" | "ai_build";
  likes_count: number;
  comments_count: number;
  reposts_count?: number;
  views_count?: number;
  created_at: string;
  tags?: string[];
  ai_stack_tags?: string[];
  author_id?: string;
}

export interface IntelligenceScore {
  id: string;
  score: number;
  reasons: string[];
}

export interface CompletenessScore {
  score: number;
  completed: string[];
  missing: string[];
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "in",
  "is",
  "it",
  "of",
  "on",
  "or",
  "that",
  "the",
  "to",
  "with",
]);

const STAGE_ROLE_FIT: Record<NonNullable<Stage>, Partial<Record<Role, number>>> = {
  idea: { founder: 0.9, candidate: 0.55, investor: 0.4 },
  "pre-seed": { founder: 0.9, candidate: 0.65, investor: 0.65 },
  seed: { founder: 0.8, candidate: 0.78, investor: 0.78 },
  "series-a": { founder: 0.68, candidate: 0.86, investor: 0.88 },
  "series-b": { founder: 0.58, candidate: 0.88, investor: 0.9 },
  growth: { founder: 0.5, candidate: 0.9, investor: 0.86 },
};

const INDUSTRY_CLUSTERS: Record<string, string[]> = {
  'web-dev': ['react', 'next', 'vue', 'angular', 'typescript', 'css', 'javascript', 'html', 'frontend', 'backend', 'fullstack', 'tailwind', 'node'],
  'ml-ai': ['tensorflow', 'pytorch', 'ml', 'ai', 'llm', 'gpt', 'transformer', 'python', 'deep-learning', 'nlp', 'huggingface', 'data-science'],
  'mobile': ['ios', 'android', 'flutter', 'react-native', 'swift', 'kotlin', 'mobile-app', 'cocoapods'],
  'devops': ['docker', 'kubernetes', 'aws', 'gcp', 'terraform', 'ci/cd', 'linux', 'cloud', 'github-actions', 'ansible'],
  'web3': ['solidity', 'ethereum', 'blockchain', 'defi', 'web3', 'nft', 'smart-contracts', 'rust', 'solana'],
  'fintech': ['payments', 'stripe', 'banking', 'finance', 'trading', 'ledger', 'plaid', 'crypto']
};

export class PlatformIntelligenceService {
  computeTfIdf(tokens: string[], corpus: Set<string>[]): Map<string, number> {
    const tfIdf = new Map<string, number>();
    if (tokens.length === 0) return tfIdf;

    const termCounts = new Map<string, number>();
    for (const token of tokens) {
      termCounts.set(token, (termCounts.get(token) ?? 0) + 1);
    }

    for (const [term, count] of termCounts.entries()) {
      const tf = count / tokens.length;
      let docCount = 0;
      for (const doc of corpus) {
        if (doc.has(term)) {
          docCount++;
        }
      }
      const idf = Math.log(1 + (corpus.length / (1 + docCount)));
      tfIdf.set(term, tf * idf);
    }
    return tfIdf;
  }

  cosineSimilarity(a: Map<string, number>, b: Map<string, number>): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (const val of a.values()) {
      normA += val * val;
    }
    for (const val of b.values()) {
      normB += val * val;
    }

    for (const [key, valA] of a.entries()) {
      const valB = b.get(key);
      if (valB !== undefined) {
        dotProduct += valA * valB;
      }
    }

    const denominator = Math.sqrt(normA) * Math.sqrt(normB);
    return denominator === 0 ? 0 : dotProduct / denominator;
  }

  activityDecayScore(lastActiveDate: Date | null | undefined, now = new Date()): number {
    if (!lastActiveDate) return 0.1;
    const diffTime = Math.max(
      0,
      now.getTime() - new Date(lastActiveDate).getTime(),
    );
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    return Math.exp(-diffDays / 30);
  }

  mutualNetworkBoost(count: number): number {
    return clamp(count / 5, 0, 1);
  }

  clusterSimilarity(tagsA: string[] = [], tagsB: string[] = []): number {
    if (!tagsA.length || !tagsB.length) return 0;
    
    const getClusters = (tags: string[]) => {
      const matched = new Set<string>();
      for (const tag of tags) {
        const cleanTag = tag.toLowerCase();
        for (const [clusterName, clusterTags] of Object.entries(INDUSTRY_CLUSTERS)) {
          if (clusterTags.some(ct => cleanTag.includes(ct) || ct.includes(cleanTag))) {
            matched.add(clusterName);
          }
        }
      }
      return matched;
    };

    const clustersA = getClusters(tagsA);
    const clustersB = getClusters(tagsB);

    if (clustersA.size === 0 || clustersB.size === 0) return 0;

    let intersectionSize = 0;
    for (const c of clustersA) {
      if (clustersB.has(c)) {
        intersectionSize++;
      }
    }

    return intersectionSize / (clustersA.size + clustersB.size - intersectionSize);
  }

  scoreProfileCompleteness(profile: ProfileSignal): CompletenessScore {
    const checks: Array<[string, boolean, number]> = [
      ["full_name", Boolean(profile.full_name), 10],
      ["bio", Boolean(profile.bio && profile.bio.length >= 40), 20],
      ["location", Boolean(profile.location), 10],
      ["website", Boolean(profile.website), 10],
      ["linkedin_url", Boolean(profile.linkedin_url), 10],
      ["twitter_handle", Boolean(profile.twitter_handle), 8],
      ["tags", Boolean(profile.tags?.length), 16],
      ["open_to_connect", profile.open_to_connect, 16],
    ];

    const completed = checks.filter(([, done]) => done).map(([name]) => name);
    const missing = checks.filter(([, done]) => !done).map(([name]) => name);
    const score = checks.reduce((sum, [, done, weight]) => sum + (done ? weight : 0), 0);

    return { score: clamp(score, 0, 100), completed, missing };
  }

  rankStartupMatches(profile: ProfileSignal, startups: StartupMatchInput[]): IntelligenceScore[] {
    return startups
      .map((startup) => this.scoreStartupMatch(profile, startup))
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  }

  scoreStartupMatch(profile: ProfileSignal, startup: StartupMatchInput): IntelligenceScore {
    const profileTokensArray = signalTokensArray(profile.bio, profile.tags);
    const startupTokensArray = signalTokensArray(
      [startup.name, startup.tagline, startup.description, startup.industry].filter(Boolean).join(" "),
      startup.tags
    );

    const corpus = [new Set(profileTokensArray), new Set(startupTokensArray)];
    const profileTfIdf = this.computeTfIdf(profileTokensArray, corpus);
    const startupTfIdf = this.computeTfIdf(startupTokensArray, corpus);

    const tfIdfSim = this.cosineSimilarity(profileTfIdf, startupTfIdf);
    const clusterSim = this.clusterSimilarity(profile.tags, startup.tags);
    const semantic = 0.7 * tfIdfSim + 0.3 * clusterSim;

    const stageFit = startup.stage ? STAGE_ROLE_FIT[startup.stage]?.[profile.role] ?? 0.55 : 0.55;
    const locationFit = locationScore(profile.location, startup.location);
    const hiringFit = clamp((startup.open_jobs_count ?? 0) / 4, 0, 1);
    const networkFit = clamp((startup.member_count ?? 0) / 8, 0, 1);
    const publishedFit = startup.is_published === false ? 0 : 1;

    const score =
      0.42 * semantic +
      0.22 * stageFit +
      0.12 * locationFit +
      0.12 * hiringFit +
      0.07 * networkFit +
      0.05 * publishedFit;

    return {
      id: startup.id,
      score: roundScore(score),
      reasons: compactReasons([
        semantic >= 0.18 ? "Shared category and industry cluster overlap" : "",
        stageFit >= 0.78 ? `${startup.stage} stage fits your ${profile.role} profile` : "",
        locationFit >= 0.9 ? "Location or remote context is aligned" : "",
        hiringFit > 0 ? "Startup is actively hiring" : "",
      ]),
    };
  }

  rankJobMatches(profile: ProfileSignal, jobs: (JobMatchInput & { startup?: StartupMatchInput })[]): IntelligenceScore[] {
    return jobs
      .map((job) => this.scoreJobMatch(profile, job, job.startup))
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  }

  scoreJobMatch(profile: ProfileSignal, job: JobMatchInput, startup?: StartupMatchInput): IntelligenceScore {
    const profileTokensArray = signalTokensArray(profile.bio, profile.tags);
    const jobTokensArray = signalTokensArray(`${job.title} ${job.description}`, job.tags);

    const corpus = [new Set(profileTokensArray), new Set(jobTokensArray)];
    const profileTfIdf = this.computeTfIdf(profileTokensArray, corpus);
    const jobTfIdf = this.computeTfIdf(jobTokensArray, corpus);

    const tfIdfSim = this.cosineSimilarity(profileTfIdf, jobTfIdf);
    const clusterSim = this.clusterSimilarity(profile.tags, job.tags);
    const semantic = 0.7 * tfIdfSim + 0.3 * clusterSim;

    const remoteFit = remoteScore(profile.remotePreference ?? "any", job.is_remote);
    const locationFit = locationScore(profile.location, job.location);
    const salaryFit = salaryScore(profile.preferredSalaryMin, job.salary_min, job.salary_max);
    const typeFit = job.type === "full-time" ? 0.85 : 0.65;

    let score = 0.48 * semantic + 0.18 * remoteFit + 0.14 * locationFit + 0.12 * salaryFit + 0.08 * typeFit;

    // ── Algorithmic Enhancement: Startup Culture & Stage Integration ──
    let startupScore = 0.5;
    let hasStartupBlend = false;
    if (startup) {
      const startupResult = this.scoreStartupMatch(profile, startup);
      startupScore = startupResult.score;
      hasStartupBlend = true;
      // Blend 80% job specific + 20% startup company stage fit
      score = 0.8 * score + 0.2 * startupScore;
    }

    // Identify exact common skills
    const commonSkills = profile.tags?.filter(t => 
      job.tags?.some(jt => jt.toLowerCase() === t.toLowerCase())
    ) || [];

    const reasons: string[] = [];
    if (commonSkills.length > 0) {
      reasons.push(`Matches your skills: ${commonSkills.slice(0, 3).join(", ")}`);
    } else if (semantic >= 0.18) {
      reasons.push("Role language overlaps with your profile");
    }

    if (remoteFit >= 0.9) {
      reasons.push(job.is_remote ? "Fully Remote position" : "Onsite preference matches");
    }

    if (salaryFit >= 0.8) {
      reasons.push(job.salary_max ? `Comp ($${Math.round(job.salary_min || 0)}k - $${Math.round(job.salary_max)}k) meets target` : `Comp ($${Math.round(job.salary_min || 0)}k) meets target`);
    }

    if (hasStartupBlend && startupScore >= 0.75) {
      reasons.push(`Strong alignment with ${startup?.name}'s stage (${startup?.stage})`);
    } else if (locationFit >= 0.9 && !job.is_remote) {
      reasons.push("Location fit is strong");
    }

    return {
      id: job.id,
      score: roundScore(score),
      reasons: compactReasons(reasons),
    };
  }


  rankFeed(
    profile: ProfileSignal,
    posts: FeedRankingPost[],
    now = new Date(),
    baselineEngagementVelocity?: number,
  ): IntelligenceScore[] {
    const profileTokens = signalTokens(
      [profile.bio, profile.industry, ...(profile.lookingFor || [])].filter(Boolean).join(" "),
      [...(profile.tags || []), ...(profile.skills || []), ...(profile.likedTokens || [])],
    );
    const preferredTopicSet = new Set(
      (profile.preferredTopics || []).map((t) => t.trim().replace(/^#+/, "").toLowerCase()).filter(Boolean),
    );
    const preferredTypeSet = new Set(profile.preferredPostTypes || []);

    const postSignals = posts.map((post) => {
      const ageHours = Math.max(0.1, (now.getTime() - new Date(post.created_at).getTime()) / 36e5);
      const rawEngagement =
        post.likes_count * 1.2 +
        post.comments_count * 2.5 +
        (post.reposts_count || 0) * 3.2 +
        Math.log1p(Math.max(0, post.views_count || 0)) * 0.45;
      return {
        post,
        ageHours,
        rawEngagement,
        velocity: rawEngagement / Math.max(ageHours, 1),
      };
    });
    const observedVelocities = postSignals
      .map(({ velocity }) => velocity)
      .filter((velocity) => velocity > 0)
      .sort((a, b) => a - b);
    const cohortBaseline =
      baselineEngagementVelocity ??
      observedVelocities[Math.floor(observedVelocities.length / 2)] ??
      0;

    const feedScores = postSignals.map(({ post, ageHours, rawEngagement, velocity }) => {
      const recency = Math.exp(-ageHours / 36);
      const engagement = clamp(Math.log1p(rawEngagement) / 6, 0, 1);
      const trendingBoost =
        rawEngagement >= 3 &&
        velocity >= Math.max(0.25, cohortBaseline * 1.5)
          ? 0.1
          : 0;

      const contentQuality = clamp(tokenize(post.content).length / 18, 0, 1);
      const combinedPostTags = [...(post.tags || []), ...(post.ai_stack_tags || [])];
      const postTokenSet = signalTokens(post.content, combinedPostTags);
      const personalization = jaccard(profileTokens, postTokenSet);

      let matchedTopic: string | null = null;
      let topicMatches = 0;
      for (const topic of preferredTopicSet) {
        if (postTokenSet.has(topic) || post.content.toLowerCase().includes(`#${topic}`) || post.content.toLowerCase().includes(topic)) {
          topicMatches += 1;
          if (!matchedTopic) matchedTopic = `#${topic}`;
        }
      }
      const topicBoost = preferredTopicSet.size > 0 ? Math.min(0.16, topicMatches * 0.08) : 0;

      const typeBoost =
        preferredTypeSet.has(post.type)
          ? 0.14
          : post.type === "launch" || post.type === "ai_build" || post.type === "hiring"
          ? 0.1
          : 0;

      const score =
        0.34 * recency +
        0.2 * engagement +
        0.16 * contentQuality +
        0.2 * personalization +
        typeBoost +
        topicBoost +
        trendingBoost;

      return {
        id: post.id,
        score: roundScore(score),
        author_id: post.author_id,
        reasons: compactReasons([
          matchedTopic ? `Matches topic ${matchedTopic}` : "",
          recency >= 0.8 ? "Fresh activity" : "",
          trendingBoost > 0 ? "Trending in network" : (engagement >= 0.5 ? "High network engagement" : ""),
          personalization >= 0.15 ? "Relevant to your interests" : "",
          typeBoost > 0 ? `${post.type.replace("_", " ")} signal` : "",
        ]),
      };
    });

    // Sort by score
    feedScores.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));

    // Diversity injection: demote posts if same author has multiple posts in top 5
    const authorCounts = new Map<string, number>();
    const finalScores: IntelligenceScore[] = [];

    for (const post of feedScores) {
      let finalScore = post.score;
      if (post.author_id) {
        const count = authorCounts.get(post.author_id) ?? 0;
        authorCounts.set(post.author_id, count + 1);
        if (count >= 1) finalScore = Math.max(0, finalScore - Math.min(0.24, count * 0.1));
      }
      finalScores.push({
        id: post.id,
        score: roundScore(finalScore),
        reasons: post.reasons
      });
    }

    return finalScores.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  }

  scoreFounderMatch(user: ProfileSignal, other: ProfileSignal): IntelligenceScore {
    const userTokensArray = signalTokensArray(user.bio, user.tags);
    const otherTokensArray = signalTokensArray(other.bio, other.tags);

    const corpus = [new Set(userTokensArray), new Set(otherTokensArray)];
    const userTfIdf = this.computeTfIdf(userTokensArray, corpus);
    const otherTfIdf = this.computeTfIdf(otherTokensArray, corpus);

    const tfIdfSim = this.cosineSimilarity(userTfIdf, otherTfIdf);
    const clusterSim = this.clusterSimilarity(user.tags, other.tags);
    const semantic = 0.7 * tfIdfSim + 0.3 * clusterSim;

    // Complementary Roles & Skills Fit
    let complementaryFit = 0.5;
    if (user.role !== other.role) {
      complementaryFit += 0.25; 
    }
    
    const userHasDev = user.tags?.some(t => /dev|eng|coder|soft|program/i.test(t)) || false;
    const userHasDesign = user.tags?.some(t => /design|ui|ux|art|creative/i.test(t)) || false;
    const userHasGrowth = user.tags?.some(t => /growth|marketing|sales|seo|product/i.test(t)) || false;

    const otherHasDev = other.tags?.some(t => /dev|eng|coder|soft|program/i.test(t)) || false;
    const otherHasDesign = other.tags?.some(t => /design|ui|ux|art|creative/i.test(t)) || false;
    const otherHasGrowth = other.tags?.some(t => /growth|marketing|sales|seo|product/i.test(t)) || false;

    if ((userHasDev && (otherHasDesign || otherHasGrowth)) || ((userHasDesign || userHasGrowth) && otherHasDev)) {
      complementaryFit += 0.2;
    }

    const locationFit = locationScore(user.location, other.location);
    const connectFit = (user.open_to_connect && other.open_to_connect) ? 1.0 : 0.45;

    // Activity Decay (10% weight)
    const decay = this.activityDecayScore(other.lastActiveAt);

    // Mutual connections (15% weight)
    const mutualCount = other.mutualConnectionCount ?? 0;
    const mutualBoost = this.mutualNetworkBoost(mutualCount);

    // Adjusted weights: 25% complementary, 25% semantic, 15% location, 10% connection availability, 10% activity decay, 15% mutual connection boost
    const score = 0.25 * complementaryFit + 0.25 * semantic + 0.15 * locationFit + 0.10 * connectFit + 0.10 * decay + 0.15 * mutualBoost;

    return {
      id: other.id,
      score: roundScore(score),
      reasons: compactReasons([
        semantic >= 0.15 ? "Strong interest and skill alignment" : "",
        complementaryFit >= 0.7 ? "Excellent complementary skills and role fit" : "",
        locationFit >= 0.9 ? "Based in the same location" : "",
        mutualCount > 0 ? `Shared network (${mutualCount} mutual connections)` : "",
        decay >= 0.7 ? "Recently active in the community" : "",
      ]),
    };
  }

  rankFounderMatches(user: ProfileSignal, founders: ProfileSignal[]): IntelligenceScore[] {
    return founders
      .map((founder) => this.scoreFounderMatch(user, founder))
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  }

  generateIcebreakers(user: ProfileSignal, other: ProfileSignal, mutualConnectionNames?: string[], recentBuildLogTopic?: string): string[] {
    const userRole = user.role;
    const otherRole = other.role;
    const commonTags = user.tags?.filter((t) => other.tags?.includes(t)) ?? [];

    const icebreakers: string[] = [];

    // Rule 1: Mutual connections context
    if (mutualConnectionNames && mutualConnectionNames.length > 0) {
      const connectorName = mutualConnectionNames[0];
      icebreakers.push(`We're both connected to ${connectorName} — small world! How do you know them?`);
    }

    // Rule 2: Recent build log topic
    if (recentBuildLogTopic) {
      icebreakers.push(`I saw your recent build log about ${recentBuildLogTopic}. How's that going? It looked really interesting!`);
    }

    // Rule 3: Shared skills/technologies
    if (commonTags.length > 0) {
      const techList = commonTags.slice(0, 2).join(" & ");
      icebreakers.push(`I noticed we both work with ${techList}. What projects are you building with them?`);
    }

    // Rule 4: Industry clusters
    const userClusters = user.tags ? Object.keys(INDUSTRY_CLUSTERS).filter(c => INDUSTRY_CLUSTERS[c].some(t => user.tags?.map(ut => ut.toLowerCase()).includes(t))) : [];
    const otherClusters = other.tags ? Object.keys(INDUSTRY_CLUSTERS).filter(c => INDUSTRY_CLUSTERS[c].some(t => other.tags?.map(ot => ot.toLowerCase()).includes(t))) : [];
    const sharedClusters = userClusters.filter(c => otherClusters.includes(c));

    if (sharedClusters.includes('ml-ai')) {
      icebreakers.push(`Since we're both in ML/AI, what's your take on local running models vs fine-tuning API models for startups?`);
    } else if (sharedClusters.includes('web3')) {
      icebreakers.push(`Great to connect with another Web3 builder. Are you focusing on decentralized protocols or app-layer tech?`);
    } else if (sharedClusters.includes('fintech')) {
      icebreakers.push(`I see you're active in fintech. How are you navigating the current regulatory and payment gateway scaling challenges?`);
    }

    // Rule 5: Founder to Candidate synergy
    if (userRole === "founder" && otherRole === "candidate") {
      icebreakers.push(`As a founder, I'm always looking for builders. What roles or techs are you looking to work with next?`);
      icebreakers.push(`I saw your skill in ${other.tags?.slice(0, 2).join(", ") || "development"}. What's your favorite project you've shipped recently?`);
    } else if (userRole === "candidate" && otherRole === "founder") {
      icebreakers.push(`Hi! I'm interested in the startup space. Could you tell me more about what you're building at your startup?`);
    }

    // Rule 6: Founder to Founder collaboration
    if (userRole === "founder" && otherRole === "founder") {
      icebreakers.push(`Since we're both founders, I'd love to swap stories on early traction, fundraising, or growth hacks. What's your focus?`);
      icebreakers.push(`What is the biggest challenge or bottleneck you are solving in your startup journey right now?`);
    }

    // Rule 7: Investor to Founder synergy
    if (userRole === "investor" && otherRole === "founder") {
      icebreakers.push(`I'm investing in early-stage startups. I'd love to hear your elevator pitch and learn about your milestones.`);
    } else if (userRole === "founder" && otherRole === "investor") {
      icebreakers.push(`We're scaling our startup. I'd love to share our pitch deck and get your feedback on our stage.`);
    }

    // General fallback icebreakers
    if (icebreakers.length < 3) {
      if (other.location) {
        icebreakers.push(`Hey! How is the startup ecosystem in ${other.location} right now? Are you working remote or hybrid?`);
      }
      icebreakers.push(`I saw your profile on StartupSync and wanted to connect! What is the main project you're working on right now?`);
    }

    return icebreakers.slice(0, 5);
  }

  generateSmartReplies(messageText: string, messageCount = 0): string[] {
    const text = messageText.toLowerCase();
    const casual = messageCount > 5;
    
    // Category 1: Scheduling / Meeting
    if (text.includes("free") || text.includes("meet") || text.includes("call") || text.includes("schedule") || text.includes("zoom")) {
      return casual ? [
        "Yeah down! Send a link over.",
        "Totally, tomorrow afternoon works for me.",
        "Down for a chat. What time?",
        "Sounds good, ping me your calendar!"
      ] : [
        "Sure, I'd be happy to schedule a call. What time works?",
        "Sounds good, please send over a meeting invite.",
        "How does tomorrow afternoon look on your end?",
        "I'm free to meet. Let's align on a time."
      ];
    }
    
    // Category 2: Building / Startup
    if (text.includes("building") || text.includes("work on") || text.includes("project") || text.includes("startup")) {
      return casual ? [
        "Building a dev hub, keeping it super fast.",
        "Scaling a startup network platform. Fun stuff.",
        "Struggling through early product-market fit!",
        "Just shipped a new build, love to show you."
      ] : [
        "We are building a real-time developer collaboration hub.",
        "It's a platform designed for startup networking and matchmaking.",
        "I'd be happy to share our pitch deck for more context.",
        "We are currently refining our MVP and seeking early feedback."
      ];
    }

    // Category 3: Hiring / Jobs
    if (text.includes("hiring") || text.includes("job") || text.includes("role") || text.includes("position") || text.includes("open to")) {
      return casual ? [
        "Yeah, hunting for solid engineers right now.",
        "Open to new gigs. Send details!",
        "Let's jump on a quick call to talk shop.",
        "Send your resume/GitHub over, I'll take a look."
      ] : [
        "Yes, we are actively hiring for our engineering team.",
        "I'd love to review your background and resume.",
        "Let's schedule a brief introductory call to discuss roles.",
        "I can share the job descriptions if you'd like."
      ];
    }

    // Category 4: Greetings / Connection
    if (text.includes("hi") || text.includes("hello") || text.includes("hey") || text.includes("connect")) {
      return casual ? [
        "Hey! What's up? What are you building?",
        "Yo! Great to connect. How's it going?",
        "Hey there! What projects are you hacking on?",
        "Likewise! Glad we connected here."
      ] : [
        "Hey! Great to connect. What are you currently working on?",
        "Hi! Thanks for reaching out. What are you building?",
        "Hello! Likewise, I'd love to learn more about your background.",
        "Great to connect. How can I help you today?"
      ];
    }

    // Category 5: Gratitude / Thanks
    if (text.includes("thank") || text.includes("thanks") || text.includes("appreciate")) {
      return casual ? [
        "For sure! Happy to help.",
        "Anytime! Let's keep in touch.",
        "No worries, talk soon!",
        "Stoked to help out!"
      ] : [
        "You're welcome! Happy to be of assistance.",
        "Anytime! Let's definitely stay in touch.",
        "No problem at all, glad we could connect.",
        "I appreciate the note! Let's chat again soon."
      ];
    }

    // Category 6: Investment & Funding
    if (text.includes("invest") || text.includes("funding") || text.includes("pitch") || text.includes("angel") || text.includes("raise") || text.includes("round")) {
      return casual ? [
        "We are raising our seed round right now.",
        "Staged up to start pitching soon.",
        "Would love feedback on our deck, honestly.",
        "Send your deck, happy to take a look."
      ] : [
        "We are currently opening our pre-seed/seed round.",
        "I can send over our executive summary and pitch deck.",
        "We are looking for strategic investors in the SaaS space.",
        "I'd be glad to share our current traction metrics."
      ];
    }

    // Category 7: Technical Discussion
    if (text.includes("stack") || text.includes("architecture") || text.includes("database") || text.includes("frontend") || text.includes("backend") || text.includes("code")) {
      return casual ? [
        "Using Next.js, Tailwind, and Supabase. Fast setup.",
        "TypeScript all the way. Keeps code clean.",
        "Struggling with some database queries, haha.",
        "Let's review the code together sometime!"
      ] : [
        "Our current stack is React/Next.js and Supabase.",
        "We chose TypeScript for type safety and scalability.",
        "We are optimizing our matching algorithms currently.",
        "I would love to discuss our architectural design."
      ];
    }

    // Category 8: Feedback Request
    if (text.includes("feedback") || text.includes("thoughts on") || text.includes("opinion") || text.includes("review")) {
      return casual ? [
        "Be brutal! What needs to change?",
        "Let me know if the UX makes sense.",
        "Would love to hear your raw thoughts.",
        "Happy to check it out and give feedback."
      ] : [
        "I would highly appreciate your constructive feedback.",
        "Please let me know if you see any usability issues.",
        "We want to make sure the onboarding is intuitive.",
        "I will review this and share my detailed thoughts."
      ];
    }

    // Category 9: Collaboration Proposal
    if (text.includes("collaborate") || text.includes("partner") || text.includes("co-founder") || text.includes("team up")) {
      return casual ? [
        "Totally open to teaming up on this.",
        "Let's jam on a project and see what happens.",
        "Always down to collab with good builders.",
        "Let's chat about a potential partnership."
      ] : [
        "I am very open to exploring collaboration opportunities.",
        "Let's schedule a call to see how we can work together.",
        "A partnership could be highly mutually beneficial.",
        "I am looking for a technical co-founder at this stage."
      ];
    }

    // Category 10: Congratulations / Celebration
    if (text.includes("congrats") || text.includes("congratulations") || text.includes("awesome") || text.includes("great job") || text.includes("launch")) {
      return casual ? [
        "Thanks so much! Stoked you like it.",
        "Appreciate the support! Huge milestone.",
        "Thanks! Couldn't have done it without the feedback.",
        "Congrats to you too on your recent launch!"
      ] : [
        "Thank you so much! It has been a lot of work.",
        "I appreciate the support from this community.",
        "Thank you! We are excited to see the initial response.",
        "Many thanks! We are focused on scaling up next."
      ];
    }

    // Category 11: Introduction / Referral
    if (text.includes("introduce") || text.includes("refer") || text.includes("intro") || text.includes("connection to")) {
      return casual ? [
        "Yeah, I can get you an intro to them.",
        "Who else should I connect with?",
        "Thanks for the intro, really appreciate it.",
        "Let me know how I can return the favor."
      ] : [
        "I would be glad to facilitate an introduction.",
        "Thank you for offering the referral, that is helpful.",
        "Could you send a brief blurb I can forward?",
        "I will reach out to them and cc you."
      ];
    }

    // Category 12: Follow-up
    if (text.includes("following up") || text.includes("checking in") || text.includes("last message") || text.includes("any update")) {
      return casual ? [
        "Hey! Sorry, got buried. Here's where we stand...",
        "Just wanted to see if you got a chance to check this.",
        "Ping! Let me know when you're free.",
        "No rush, just checking in!"
      ] : [
        "Just following up on our previous conversation.",
        "I wanted to see if you had any updates on this matter.",
        "Please let me know when you have a moment to catch up.",
        "No pressure at all, whenever you get a chance."
      ];
    }

    // General Fallback
    return casual ? [
      "No way! Tell me more about that.",
      "Sounds good, let's definitely keep chatting.",
      "Got it. Talk soon!",
      "Cool! What are the next steps?"
    ] : [
      "Interesting! Please tell me more about it.",
      "Sounds good! Let's stay in touch.",
      "Got it. Let's schedule a chat soon!",
      "Perfect. I will keep you updated on our end."
    ];
  }
}

function signalTokensArray(text?: string | null, tags: string[] = []): string[] {
  return [...tokenize(text ?? ""), ...tags.flatMap((tag) => tokenize(tag))];
}

function signalTokens(text?: string | null, tags: string[] = []): Set<string> {
  return new Set(signalTokensArray(text, tags));
}

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#\s-]/g, " ")
    .split(/[\s-/]+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let overlap = 0;
  for (const token of a) {
    if (b.has(token)) overlap += 1;
  }
  return overlap / (a.size + b.size - overlap);
}

function locationScore(profileLocation?: string | null, targetLocation?: string | null): number {
  if (!profileLocation || !targetLocation) return 0.55;
  const profile = profileLocation.toLowerCase();
  const target = targetLocation.toLowerCase();
  if (target.includes("remote")) return 0.88;
  if (profile === target || profile.includes(target) || target.includes(profile)) return 1;
  return 0.35;
}

function remoteScore(preference: RemotePreference, isRemote: boolean): number {
  if (preference === "any" || preference === "hybrid") return 0.8;
  if (preference === "remote") return isRemote ? 1 : 0.25;
  return isRemote ? 0.45 : 0.9;
}

function salaryScore(preferredMin?: number | null, salaryMin?: number | null, salaryMax?: number | null): number {
  if (!preferredMin || (!salaryMin && !salaryMax)) return 0.62;
  const effectiveMax = salaryMax ?? salaryMin ?? 0;
  const effectiveMin = salaryMin ?? salaryMax ?? 0;
  if (effectiveMax >= preferredMin) return 1;
  if (effectiveMin >= preferredMin * 0.85) return 0.75;
  return 0.35;
}

function compactReasons(reasons: string[]): string[] {
  const compact = reasons.filter(Boolean);
  return compact.length > 0 ? compact : ["Baseline relevance match"];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundScore(value: number): number {
  return Math.round(clamp(value, 0, 1) * 100) / 100;
}
