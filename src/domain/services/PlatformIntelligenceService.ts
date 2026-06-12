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
  preferredSalaryMin?: number | null;
  remotePreference?: RemotePreference;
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
  created_at: string;
  tags?: string[];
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

export class PlatformIntelligenceService {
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
      .sort((a, b) => b.score - a.score);
  }

  scoreStartupMatch(profile: ProfileSignal, startup: StartupMatchInput): IntelligenceScore {
    const profileTokens = signalTokens(profile.bio, profile.tags);
    const startupTokens = signalTokens(
      [startup.name, startup.tagline, startup.description, startup.industry].filter(Boolean).join(" "),
      startup.tags
    );
    const semantic = jaccard(profileTokens, startupTokens);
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
        semantic >= 0.18 ? "Strong shared keywords and category overlap" : "",
        stageFit >= 0.78 ? `${startup.stage} stage fits your ${profile.role} profile` : "",
        locationFit >= 0.9 ? "Location or remote context is aligned" : "",
        hiringFit > 0 ? "Startup is actively hiring" : "",
      ]),
    };
  }

  rankJobMatches(profile: ProfileSignal, jobs: JobMatchInput[]): IntelligenceScore[] {
    return jobs
      .map((job) => this.scoreJobMatch(profile, job))
      .sort((a, b) => b.score - a.score);
  }

  scoreJobMatch(profile: ProfileSignal, job: JobMatchInput): IntelligenceScore {
    const profileTokens = signalTokens(profile.bio, profile.tags);
    const jobTokens = signalTokens(`${job.title} ${job.description}`, job.tags);
    const semantic = jaccard(profileTokens, jobTokens);
    const remoteFit = remoteScore(profile.remotePreference ?? "any", job.is_remote);
    const locationFit = locationScore(profile.location, job.location);
    const salaryFit = salaryScore(profile.preferredSalaryMin, job.salary_min, job.salary_max);
    const typeFit = job.type === "full-time" ? 0.85 : 0.65;

    const score = 0.48 * semantic + 0.18 * remoteFit + 0.14 * locationFit + 0.12 * salaryFit + 0.08 * typeFit;

    return {
      id: job.id,
      score: roundScore(score),
      reasons: compactReasons([
        semantic >= 0.18 ? "Role language overlaps with your profile" : "",
        remoteFit >= 0.9 ? "Remote preference is aligned" : "",
        salaryFit >= 0.8 ? "Salary range matches expectations" : "",
        locationFit >= 0.9 ? "Location fit is strong" : "",
      ]),
    };
  }

  rankFeed(profile: ProfileSignal, posts: FeedRankingPost[], now = new Date()): IntelligenceScore[] {
    const profileTokens = signalTokens(profile.bio, profile.tags);

    return posts
      .map((post) => {
        const ageHours = Math.max(0, (now.getTime() - new Date(post.created_at).getTime()) / 36e5);
        const recency = Math.exp(-ageHours / 36);
        const engagement = clamp(Math.log1p(post.likes_count * 1.2 + post.comments_count * 2.5) / 6, 0, 1);
        const contentQuality = clamp(tokenize(post.content).length / 18, 0, 1);
        const personalization = jaccard(profileTokens, signalTokens(post.content, post.tags));
        const typeBoost = post.type === "launch" || post.type === "ai_build" || post.type === "hiring" ? 0.12 : 0;

        const score = 0.36 * recency + 0.2 * engagement + 0.18 * contentQuality + 0.22 * personalization + typeBoost;

        return {
          id: post.id,
          score: roundScore(score),
          reasons: compactReasons([
            recency >= 0.8 ? "Fresh activity" : "",
            engagement >= 0.5 ? "High network engagement" : "",
            personalization >= 0.18 ? "Relevant to your interests" : "",
            typeBoost > 0 ? `${post.type.replace("_", " ")} signal` : "",
          ]),
        };
      })
      .sort((a, b) => b.score - a.score);
  }

  scoreFounderMatch(user: ProfileSignal, other: ProfileSignal): IntelligenceScore {
    const userTokens = signalTokens(user.bio, user.tags);
    const otherTokens = signalTokens(other.bio, other.tags);
    const semantic = jaccard(userTokens, otherTokens);

    // Complementary Roles & Skills Fit
    let complementaryFit = 0.5;
    if (user.role !== other.role) {
      complementaryFit += 0.25; 
    }
    
    // Complementary developer <-> designer or marketer skills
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

    const score = 0.35 * complementaryFit + 0.3 * semantic + 0.2 * locationFit + 0.15 * connectFit;

    return {
      id: other.id,
      score: roundScore(score),
      reasons: compactReasons([
        semantic >= 0.15 ? "Strong interest and skill alignment" : "",
        complementaryFit >= 0.7 ? "Excellent complementary skills and role fit" : "",
        locationFit >= 0.9 ? "Based in the same location" : "",
        other.open_to_connect ? "Actively open to connect & collaborate" : "",
      ]),
    };
  }

  rankFounderMatches(user: ProfileSignal, founders: ProfileSignal[]): IntelligenceScore[] {
    return founders
      .map((founder) => this.scoreFounderMatch(user, founder))
      .sort((a, b) => b.score - a.score);
  }

  generateIcebreakers(user: ProfileSignal, other: ProfileSignal): string[] {
    const userRole = user.role;
    const otherRole = other.role;
    const commonTags = user.tags?.filter((t) => other.tags?.includes(t)) ?? [];

    const icebreakers: string[] = [];

    // Rule 1: Shared skills/technologies
    if (commonTags.length > 0) {
      const techList = commonTags.slice(0, 2).join(" & ");
      icebreakers.push(`I noticed we both work with ${techList}. What projects are you building with them?`);
    }

    // Rule 2: Founder to Candidate synergy
    if (userRole === "founder" && otherRole === "candidate") {
      icebreakers.push(`As a founder, I'm always looking for builders. What roles or techs are you looking to work with next?`);
      icebreakers.push(`I saw your skill in ${other.tags?.slice(0, 2).join(", ") || "development"}. What's your favorite project you've shipped recently?`);
    } else if (userRole === "candidate" && otherRole === "founder") {
      icebreakers.push(`Hi! I'm interested in the startup space. Could you tell me more about what you're building at your startup?`);
    }

    // Rule 3: Founder to Founder collaboration
    if (userRole === "founder" && otherRole === "founder") {
      icebreakers.push(`Since we're both founders, I'd love to swap stories on early traction, fundraising, or growth hacks. What's your focus?`);
      icebreakers.push(`What is the biggest challenge or bottleneck you are solving in your startup journey right now?`);
    }

    // Rule 4: Investor to Founder synergy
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

    return icebreakers.slice(0, 3);
  }

  generateSmartReplies(messageText: string): string[] {
    const text = messageText.toLowerCase();
    
    if (text.includes("free") || text.includes("meet") || text.includes("call") || text.includes("schedule") || text.includes("zoom")) {
      return [
        "Sure! I'm free. What time works?",
        "Sounds good, send me an invite!",
        "How about tomorrow afternoon?"
      ];
    }
    
    if (text.includes("building") || text.includes("work on") || text.includes("project") || text.includes("startup")) {
      return [
        "We are building a real-time developer hub.",
        "It's a platform for startup networking.",
        "I'd love to share our pitch deck!"
      ];
    }

    if (text.includes("hiring") || text.includes("job") || text.includes("role") || text.includes("position") || text.includes("open to")) {
      return [
        "Yes, we are actively hiring for engineering!",
        "I'd love to review your resume.",
        "Let's schedule a brief intro call!"
      ];
    }

    if (text.includes("hi") || text.includes("hello") || text.includes("hey") || text.includes("connect")) {
      return [
        "Hey! Great to connect. What are you up to?",
        "Hi! Thanks for reaching out. What are you building?",
        "Likewise! I'd love to learn more."
      ];
    }

    if (text.includes("thank") || text.includes("thanks") || text.includes("appreciate")) {
      return [
        "You're welcome! Happy to help.",
        "Anytime! Let's keep in touch.",
        "No problem, glad we connected!"
      ];
    }

    return [
      "Interesting! Tell me more about it.",
      "Sounds good! Let's stay in touch.",
      "Got it. Let's schedule a chat soon!"
    ];
  }
}

function signalTokens(text?: string | null, tags: string[] = []): Set<string> {
  return new Set([...tokenize(text ?? ""), ...tags.flatMap((tag) => tokenize(tag))]);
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
