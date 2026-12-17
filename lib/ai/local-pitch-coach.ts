import type { CompetitorCoordinate, SyndicateMember, AgentQuestion, CoachingSession, UnresolvedObjection } from "@/lib/data/pitch-simulator.data";

export interface PitchInput {
  ideaName: string;
  tagline?: string | null;
  industry?: string | null;
  description: string;
}

export type InvestorSentiment = "bullish" | "skeptical" | "bearish";
export type AnswerQuality = "excellent" | "good" | "weak" | "deflected";

// ─── Regex signal bank ─────────────────────────────────────────────────────────
const evidence = {
  customer: /customer|buyer|user|team|founder|developer|patient|merchant|student|b2b|b2c/i,
  problem: /problem|pain|slow|expensive|manual|friction|waste|reduce|improve/i,
  solution: /build|platform|tool|software|product|automate|help|enable|workflow/i,
  distribution: /acquir|gtm|channel|community|partner|outbound|seo|sales|pilot|design partner/i,
  pricing: /\$|price|pricing|revenue|subscription|saas|margin|paid|contract/i,
  traction: /customer|pilot|revenue|mrr|arr|growth|signups|retention|%|users?/i,
  defensibility: /data|integration|network effect|proprietary|workflow|switching|patent|model/i,
  metrics: /\b\d+(?:\.\d+)?(?:%|k|m|x)?\b/i,
};

// ─── Domain trigger keyword maps ────────────────────────────────────────────────
const DOMAIN_TRIGGERS: Record<string, string[]> = {
  pmf: ["customer", "user", "market", "pmf", "traction", "retention", "churn", "growth", "adoption"],
  finance: ["revenue", "pricing", "saas", "subscription", "margin", "cac", "ltv", "mrr", "arr", "burn", "runway", "raise", "funding", "unit economics"],
  tech: ["ai", "llm", "model", "api", "database", "architecture", "scale", "infrastructure", "proprietary", "algorithm", "data", "latency", "security"],
  gtm: ["sales", "marketing", "channel", "outbound", "inbound", "seo", "ads", "growth", "acquisition", "enterprise", "community", "viral", "referral"],
  risk: ["competitor", "risk", "regulation", "compliance", "incumbent", "copied", "moat", "legal", "gdpr", "fda", "barrier", "fail"],
};

// ─── Coaching tip bank by domain ─────────────────────────────────────────────
const COACHING_TIPS: Record<string, string[]> = {
  pmf: [
    "💡 Tip: Name specific customers (first name + company) to show real traction.",
    "💡 Tip: Quantify retention — '80% still active at 90 days' beats 'users love it'.",
    "💡 Tip: Describe the exact alternative your customer used before you.",
    "💡 Tip: One paid letter-of-intent is worth 100 user interviews.",
  ],
  finance: [
    "💡 Tip: State CAC as a number, not a process: '$340 blended CAC, 8-month payback.'",
    "💡 Tip: Gross margin signals business model quality — 70%+ is investable for SaaS.",
    "💡 Tip: Annual contracts increase LTV and help runway — mention if you have them.",
    "💡 Tip: 18-month runway post-raise is the VC benchmark. Know your month number.",
  ],
  tech: [
    "💡 Tip: 'Proprietary data flywheel' means: the more customers use it, the better it gets.",
    "💡 Tip: Switching costs = time to migrate data + re-training + lost workflows.",
    "💡 Tip: Name a specific infra vendor and your fallback if they raise prices.",
    "💡 Tip: SOC 2 Type II certification is often a prerequisite for enterprise sales.",
  ],
  gtm: [
    "💡 Tip: State your sales cycle in days, not 'a few weeks': '28-day average sales cycle'.",
    "💡 Tip: PLG companies typically see 15–30% of free users convert to paid within 90 days.",
    "💡 Tip: Name your best-converting channel with a specific metric: '12% reply rate on outbound'.",
    "💡 Tip: Enterprise deals need champions. Name the job title of your internal champion.",
  ],
  risk: [
    "💡 Tip: Show you've stress-tested your assumptions: 'We tested X, it failed, so we pivoted to Y'.",
    "💡 Tip: Acknowledge the strongest competitor — then explain your 10x differentiation.",
    "💡 Tip: Regulatory clarity is a feature: 'We've had legal review and are GDPR compliant.'",
    "💡 Tip: A pivot story is not a failure story — it's evidence of market learning.",
  ],
};

// ─── Contradictions the engine detects across turns ────────────────────────────
const CONTRADICTION_PATTERNS = [
  { pattern: /bootstrapped|no.*funding|self.*funded/i, conflict: /raise|investor|seed|series|angel|syndicate/i, label: "funding stance" },
  { pattern: /b2c|consumer|end.*user/i, conflict: /enterprise|b2b|procurement|acv|annual.*contract/i, label: "customer type" },
  { pattern: /viral|organic|word.*mouth|inbound/i, conflict: /outbound|cold.*email|cold.*calling|sdr|ads/i, label: "acquisition strategy" },
  { pattern: /open.*source|free|freemium/i, conflict: /subscription|paid|enterprise.*pricing|revenue|contract/i, label: "monetization approach" },
  { pattern: /self.*serve|plg|no.*sales.*team/i, conflict: /sales.*cycle|enterprise.*sales|rep|account.*executive/i, label: "sales motion" },
];

// ─── Pitch polisher helper ───────────────────────────────────────────────────
export function polishPitchDescription(input: PitchInput): string {
  const customer = inferCustomer(input);
  const problem = input.description.length > 20 ? input.description.slice(0, 160) : "addressing manual operational bottlenecks";
  const tagline = input.tagline || `${input.ideaName} modernizes workflows for ${customer}`;
  
  return `${input.ideaName} is ${tagline.toLowerCase().startsWith(input.ideaName.toLowerCase()) ? tagline : `${tagline} designed specifically for ${customer}`}. Today, teams struggle with ${problem.replace(/^[\s,.-]+/, "")}. We replace manual, fragmented workarounds with an automated, high-velocity software platform. Initial customer conversations confirm strong willingness to pay, with a pilot-driven wedge designed for rapid adoption and measurable ROI within 30 days.`;
}

// ─── Utility functions ──────────────────────────────────────────────────────────
function has(text: string, pattern: RegExp) {
  return pattern.test(text);
}

function clamp(value: number) {
  return Math.max(0, Math.min(100, value));
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function inferCustomer(input: PitchInput) {
  const text = `${input.tagline ?? ""} ${input.description}`;
  const match = text.match(/(?:for|helps?|to)\s+([\w\s-]{3,55}?)(?:\s+(?:who|at|by|with|to|using)|[,.])/i);
  return match?.[1]?.trim() || "a clearly defined early-adopter segment";
}

function localTechStack(input: PitchInput) {
  const text = `${input.industry} ${input.description}`.toLowerCase();
  const base = ["TypeScript", "PostgreSQL", "Privacy-aware analytics"];
  if (/ai|llm|model/.test(text)) return ["TypeScript", "Python", "Local inference adapter", "PostgreSQL"];
  if (/mobile|ios|android/.test(text)) return ["React Native", "TypeScript", "PostgreSQL", "Secure API layer"];
  if (/fintech|payment|bank/.test(text)) return ["TypeScript", "PostgreSQL", "Ledger service", "Audit logging"];
  return base;
}

// ─── Answer quality analysis ───────────────────────────────────────────────────

/**
 * Scores the founder's answer along 4 axes and returns an AnswerQuality grade.
 */
export function analyzeAnswerQuality(answer: string): {
  quality: AnswerQuality;
  specificityScore: number;
  metricDensity: number;
  isDeflecting: boolean;
  detectedDomains: string[];
} {
  const words = answer.trim().split(/\s+/);
  const wordCount = words.length;

  // Specificity: longer, concrete answers score higher
  const specificityScore = clamp(
    (wordCount >= 60 ? 40 : wordCount >= 30 ? 25 : wordCount >= 15 ? 15 : 5) +
    (has(answer, evidence.metrics) ? 25 : 0) +
    (has(answer, evidence.customer) ? 10 : 0) +
    (has(answer, evidence.traction) ? 10 : 0) +
    (has(answer, evidence.pricing) ? 10 : 0)
  );

  // Metric density: count actual numbers
  const metricMatches = answer.match(/\b\d+(?:\.\d+)?(?:%|k|m|x|\s*days?|\s*months?|\s*weeks?|\s*hours?)?\b/gi) || [];
  const metricDensity = clamp(metricMatches.length * 15);

  // Deflection patterns
  const deflectionPhrases = [
    /we('re| are) still figuring/i,
    /we haven't (really |)thought about/i,
    /it's (very |)early/i,
    /we plan to/i,
    /we will (eventually|soon|later)/i,
    /that's a good (question|point)/i,
    /technically (it's|its)/i,
    /to be honest/i,
    /i'm not sure/i,
  ];
  const isDeflecting = deflectionPhrases.some((p) => p.test(answer)) && wordCount < 35;

  // Detect which domains the answer touches
  const detectedDomains: string[] = [];
  const lowerAnswer = answer.toLowerCase();
  for (const [domain, keywords] of Object.entries(DOMAIN_TRIGGERS)) {
    if (keywords.some((kw) => lowerAnswer.includes(kw))) {
      detectedDomains.push(domain);
    }
  }

  // Grade
  let quality: AnswerQuality;
  if (isDeflecting) {
    quality = "deflected";
  } else if (specificityScore >= 60 && metricDensity >= 25) {
    quality = "excellent";
  } else if (specificityScore >= 35 || metricDensity >= 15) {
    quality = "good";
  } else {
    quality = "weak";
  }

  return { quality, specificityScore, metricDensity, isDeflecting, detectedDomains };
}

/**
 * Maps answer quality to investor sentiment.
 */
export function qualityToSentiment(quality: AnswerQuality): InvestorSentiment {
  if (quality === "excellent") return "bullish";
  if (quality === "good") return "skeptical";
  return "bearish"; // weak or deflected
}

// ─── Contradiction detection ────────────────────────────────────────────────────

/**
 * Scans the full chat transcript for self-contradictions by the founder.
 */
export function detectContradiction(
  currentAnswer: string,
  previousAnswers: string[]
): string | null {
  for (const pattern of CONTRADICTION_PATTERNS) {
    const currentMatchesA = pattern.pattern.test(currentAnswer);
    const currentMatchesB = pattern.conflict.test(currentAnswer);
    for (const prev of previousAnswers) {
      const prevMatchesA = pattern.pattern.test(prev);
      const prevMatchesB = pattern.conflict.test(prev);
      if ((currentMatchesA && prevMatchesB) || (currentMatchesB && prevMatchesA)) {
        return `Earlier in this meeting you indicated a different ${pattern.label}. I'd like you to reconcile that inconsistency.`;
      }
    }
  }
  return null;
}

// ─── Dynamic agent selection ────────────────────────────────────────────────────

const AGENT_DOMAIN_MAP: Record<string, string> = {
  pmf: "gp_elena",
  finance: "finance_marcus",
  tech: "tech_evelyn",
  gtm: "gtm_jared",
  risk: "critic_silas",
};

const AGENT_ROTATION_ORDER = ["gp_elena", "finance_marcus", "tech_evelyn", "gtm_jared", "critic_silas"];

/**
 * Picks the next agent to speak based on:
 * 1. Topic domains mentioned in the answer (context-routing)
 * 2. Round-robin fallback so no agent is silent too long
 */
export function selectNextAgent(
  answer: string,
  detectedDomains: string[],
  session: CoachingSession,
  members: SyndicateMember[]
): SyndicateMember {
  const lastRoundAgents = session.askedQuestionIds
    .slice(-2)
    .map((id) => {
      const member = members.find((m) => m.questionPool.some((q) => q.id === id));
      return member?.id;
    })
    .filter(Boolean);

  // Find agents whose trigger keywords appear in the answer, excluding who just spoke
  for (const domain of detectedDomains) {
    const agentId = AGENT_DOMAIN_MAP[domain];
    if (agentId && !lastRoundAgents.includes(agentId)) {
      const member = members.find((m) => m.id === agentId);
      if (member) return member;
    }
  }

  // Round-robin fallback — pick whoever hasn't spoken most recently
  const agentOrder = AGENT_ROTATION_ORDER.filter((id) => !lastRoundAgents.includes(id));
  const nextId = agentOrder[session.round % agentOrder.length] || AGENT_ROTATION_ORDER[session.round % AGENT_ROTATION_ORDER.length];
  return members.find((m) => m.id === nextId) || members[0];
}

// ─── Question selection ─────────────────────────────────────────────────────────

/**
 * Picks the best unused question from the agent's pool,
 * prioritising questions relevant to the current conversation topics.
 */
export function pickNextQuestion(
  agent: SyndicateMember,
  session: CoachingSession,
  detectedDomains: string[],
  pitchText: string
): AgentQuestion {
  const unused = agent.questionPool.filter((q) => !session.askedQuestionIds.includes(q.id));
  if (unused.length === 0) return agent.questionPool[session.round % agent.questionPool.length];

  // Score relevance: prefer questions whose tags match detected domains and pitch keywords
  const pitchLower = pitchText.toLowerCase();
  const scored = unused.map((q) => {
    let score = 0;
    for (const tag of q.tags) {
      if (detectedDomains.includes(tag)) score += 3;
      if (pitchLower.includes(tag)) score += 1;
    }
    score += q.severity; // harder questions get slight boost
    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].q;
}

// ─── Response composer ──────────────────────────────────────────────────────────

interface AgentResponseOptions {
  agent: SyndicateMember;
  quality: AnswerQuality;
  previousAnswerSentiment: InvestorSentiment;
  nextQuestion: AgentQuestion;
  contradictionNote: string | null;
  session: CoachingSession;
  pitchName: string;
}

const QUALITY_CRITIQUEBANK: Record<AnswerQuality, string[]> = {
  excellent: [
    "That is the most complete answer I've heard today — specific, measurable, and defensible.",
    "Good. That gives me something concrete to evaluate.",
    "I appreciate the specificity. Let me push further.",
    "That answer held up. Now let's test the next assumption.",
  ],
  good: [
    "You're heading in the right direction, but the evidence is still thin.",
    "There's a credible direction here, but you're still speaking in generalities.",
    "I can see the logic, but an investor needs proof, not potential.",
    "Not bad — but not enough to move the needle. I need sharper data.",
  ],
  weak: [
    "That answer raised more questions than it answered.",
    "I'm going to be honest — that was too vague for a room like this.",
    "That's the kind of response that loses a deal in a partner meeting.",
    "You're describing a vision, not a business. The committee needs evidence.",
  ],
  deflected: [
    "You just deflected my question. Let me rephrase and try again.",
    "I noticed you didn't answer what I actually asked. Let's be direct.",
    "With respect, that was not an answer. That was a hope. Here's the question again:",
    "I've seen founders dodge this question before — it usually means they haven't validated it yet. So:",
  ],
};

const UNRESOLVED_OBJECTION_OPENERS = [
  "You still haven't addressed my earlier concern about",
  "Before we move on — I want to come back to",
  "We've been through {count} rounds and you haven't resolved the question of",
];

/**
 * Compose a fully fleshed-out agent response string with:
 * - critique of the prior answer
 * - contradiction note if found
 * - unresolved objection callback if applicable
 * - new question
 */
export function composeAgentResponse(opts: AgentResponseOptions): { response: string; coachingTip: string } {
  const { agent, quality, previousAnswerSentiment, nextQuestion, contradictionNote, session } = opts;

  const catchphrase = pick(agent.catchphrases);
  const critique = pick(QUALITY_CRITIQUEBANK[quality]);

  let body = "";

  // Open with a signature catchphrase on first message or when switching agents
  if (session.round <= 1 || Math.random() > 0.5) {
    body += `${catchphrase} `;
  }

  body += `${critique} `;

  // Weave in contradiction if detected
  if (contradictionNote) {
    body += `${contradictionNote} `;
  }

  // Reference an unresolved objection occasionally
  const unresolved = session.unresolvedObjections.filter((o) => o.agentId === agent.id && o.raisedAtRound < session.round - 1);
  if (unresolved.length > 0 && Math.random() > 0.4) {
    const obj = unresolved[0];
    const opener = pick(UNRESOLVED_OBJECTION_OPENERS).replace("{count}", String(session.round));
    body += `${opener} ${obj.objectionText} — still waiting on that. `;
  }

  // The actual next question
  body += nextQuestion.text;

  // Pick a coaching tip for the domain
  const tipPool = COACHING_TIPS[agent.domain] || COACHING_TIPS.pmf;
  const coachingTip = pick(tipPool);

  return { response: body.trim(), coachingTip };
}

// ─── Sentiment scoring for the Investment Likelihood meter ─────────────────────

/**
 * Aggregate per-agent sentiments into an overall investment likelihood score 0–100.
 */
export function computeInvestmentLikelihood(
  perAgentSentiment: Record<string, InvestorSentiment>
): number {
  const values = Object.values(perAgentSentiment);
  if (values.length === 0) return 30; // neutral default
  const score = values.reduce((acc, s) => {
    if (s === "bullish") return acc + 85;
    if (s === "skeptical") return acc + 50;
    return acc + 15; // bearish
  }, 0);
  return clamp(Math.round(score / values.length));
}

// ─── Full pitch analysis (for the Validation Report tab) ───────────────────────

export interface PitchReadinessItem {
  id: string;
  category: "Team & Execution" | "Problem & PMF" | "Unit Economics" | "Distribution Wedge" | "Defensibility";
  title: string;
  status: "validated" | "in_progress" | "untested";
  proofNote: string;
  actionItem: string;
}

export function analyzePitchLocally(input: PitchInput) {
  const text = `${input.ideaName} ${input.tagline ?? ""} ${input.industry ?? ""} ${input.description}`;
  const customer = inferCustomer(input);
  const dimensions = [
    has(text, evidence.customer), has(text, evidence.problem), has(text, evidence.solution),
    has(text, evidence.distribution), has(text, evidence.pricing), has(text, evidence.traction), has(text, evidence.defensibility),
  ];
  const evidenceCount = dimensions.filter(Boolean).length;
  const viability = clamp(42 + evidenceCount * 7 + (input.description.length >= 180 ? 5 : 0) + (has(text, evidence.metrics) ? 4 : 0));
  const pmf = clamp(35 + [evidence.customer, evidence.problem, evidence.distribution, evidence.traction].filter((pattern) => has(text, pattern)).length * 12 + (has(text, evidence.metrics) ? 5 : 0));
  
  const strengths = [
    `Clear target customer: ${customer}.`,
    has(text, evidence.problem) ? "The pitch names a concrete problem worth validating." : "The concept has a focused starting point for customer discovery.",
    has(text, evidence.traction) ? "The pitch includes early proof or measurable outcomes." : "The scope is suitable for an early MVP test.",
  ];
  
  const weaknesses = [
    has(text, evidence.distribution) ? "Distribution is mentioned, but the repeatable acquisition motion still needs proof." : "No repeatable customer-acquisition channel is specified.",
    has(text, evidence.pricing) ? "Pricing is present, but willingness-to-pay needs validation with buyers." : "Pricing and unit economics are not yet explicit.",
    has(text, evidence.defensibility) ? "Defensibility is plausible, but the switching cost needs to be tested." : "The pitch does not yet explain why a larger competitor cannot copy it.",
  ];
  
  const suggestions = [
    `Interview 10 ${customer} prospects and document their current workaround, budget owner, and urgency.`,
    "Write one measurable pilot success criterion (time saved, revenue gained, or risk reduced) before building more features.",
    has(text, evidence.distribution)
      ? "Run one acquisition experiment in the named channel and track lead-to-conversation conversion."
      : "Choose one initial distribution wedge—warm introductions, a niche community, or targeted outbound—and test it for two weeks.",
  ];

  const elevator_pitch = `${input.ideaName} empowers ${customer} to ${input.tagline || "solve their most urgent workflow pain"}. By replacing slow, fragmented alternatives with our purpose-built system, we deliver measurable ROI in under 30 days. Initial traction shows high customer pull and a defensible foundation for venture scale.`;

  const readiness_checklist: PitchReadinessItem[] = [
    {
      id: "pmf_wedge",
      category: "Problem & PMF",
      title: "Identifiable ICP & Urgent Pain",
      status: has(text, evidence.customer) && has(text, evidence.problem) ? "validated" : "in_progress",
      proofNote: has(text, evidence.customer) ? `Target customer is clearly scoped: ${customer}.` : "Target customer needs sharper segmentation.",
      actionItem: "Interview 5 prospects who have tried solving this in the past 60 days.",
    },
    {
      id: "traction_signal",
      category: "Problem & PMF",
      title: "Customer Traction & Pilot Proof",
      status: has(text, evidence.traction) && has(text, evidence.metrics) ? "validated" : has(text, evidence.traction) ? "in_progress" : "untested",
      proofNote: has(text, evidence.traction) ? "Early proof or metrics are cited in the brief." : "No verified usage, revenue, or signed LOI mentioned.",
      actionItem: "Secure 2 signed Letters of Intent (LOIs) with specific pilot success criteria.",
    },
    {
      id: "unit_economics",
      category: "Unit Economics",
      title: "Explicit Pricing & Gross Margin Path",
      status: has(text, evidence.pricing) ? "in_progress" : "untested",
      proofNote: has(text, evidence.pricing) ? "Pricing model indicated." : "Pricing and contract size are not yet defined.",
      actionItem: "Set a clear baseline price point and estimate gross margins at 75%+.",
    },
    {
      id: "distribution_motion",
      category: "Distribution Wedge",
      title: "Repeatable Go-To-Market Channel",
      status: has(text, evidence.distribution) ? "in_progress" : "untested",
      proofNote: has(text, evidence.distribution) ? "Acquisition channels mentioned." : "No primary channel specified for the first 100 customers.",
      actionItem: "Run a 14-day channel experiment (outbound or community) and measure reply rate.",
    },
    {
      id: "defensibility_moat",
      category: "Defensibility",
      title: "Switching Cost & Competitive Moat",
      status: has(text, evidence.defensibility) ? "in_progress" : "untested",
      proofNote: has(text, evidence.defensibility) ? "Data or workflow integration moat cited." : "Susceptible to copycat replication by incumbents.",
      actionItem: "Map the proprietary data feedback loop that makes your product 10x better over time.",
    },
  ];

  const objections_and_handlers = [
    {
      partner: "Marcus Sterling (MD - Capital Efficiency)",
      objection: "How do your unit economics hold up when CAC inflates as you scale past the early-adopter niche?",
      recommendedResponse: "Our initial wedge is driven by low-CAC organic community distribution and word-of-mouth. As we expand, product-led expansion (seats & usage tiering) provides an NRR above 120%, ensuring net-negative churn amortizes acquisition costs.",
    },
    {
      partner: "Dr. Evelyn Thorne (Partner - Tech & Defensibility)",
      objection: "If foundation model providers or incumbents release this workflow as an in-box feature, what prevents you from being disintermediated?",
      recommendedResponse: "Incumbents build horizontal features, whereas we embed deeply into vertical workflows, customer data ledgers, and team authorizations. The proprietary data flywheel and migration friction create a high switching barrier.",
    },
    {
      partner: "Elena Rostova (General Partner - PMF & Scaling)",
      objection: "What evidence proves your customers consider this a hair-on-fire priority rather than a nice-to-have experiment?",
      recommendedResponse: "In our initial interviews and pilot cohorts, customers use the product daily to avert SLA breaches and save critical hours. When asked what happens if the product disappeared, 80%+ stated they would experience severe operational disruption.",
    },
  ];

  return {
    viability_score: viability,
    pmf_score: pmf,
    feedback: {
      strengths,
      weaknesses,
      suggestions,
      tech_stack: localTechStack(input),
      investor_profile: `${input.industry || "Technology"} pre-seed operators who invest after a clearly scoped pilot and early customer evidence.`,
      roadmap_12m: [
        "Months 1–3: validate the problem with 10 interviews and secure 2–3 design partners.",
        "Months 4–6: deliver one narrow workflow, measure pilot outcomes, and validate willingness to pay.",
        "Months 7–12: turn the strongest acquisition channel into a repeatable motion and track retention.",
      ],
      elevator_pitch,
      readiness_checklist,
      objections_and_handlers,
    },
  };
}

// ─── Opening question — now randomised from Elena's pool ──────────────────────


export function getOpeningInvestorQuestion(input: PitchInput, members: SyndicateMember[]) {
  const elena = members.find((m) => m.id === "gp_elena") || members[0];
  const openingQ = pick(elena.questionPool.filter((q) => q.severity <= 2));
  const catchphrase = pick(elena.catchphrases);
  return {
    agentId: elena.id,
    questionId: openingQ.id,
    question: `${catchphrase} ${input.ideaName}: ${openingQ.text}`,
  };
}

// ─── Main evaluation entry point ───────────────────────────────────────────────

export interface EvaluationResult {
  previousAgentSentiment: InvestorSentiment;
  answerQuality: AnswerQuality;
  nextAgentId: string;
  nextAgentSentiment: InvestorSentiment;
  nextQuestionId: string;
  response: string;
  coachingTip: string;
  updatedSession: CoachingSession;
  investmentLikelihood: number;
}

export function evaluateInvestorAnswer(
  input: PitchInput,
  previousAgentId: string,
  answer: string,
  session: CoachingSession,
  previousAnswers: string[],
  members: SyndicateMember[]
): EvaluationResult {
  const pitchText = `${input.ideaName} ${input.tagline ?? ""} ${input.industry ?? ""} ${input.description}`;

  // 1. Analyze the founder's answer
  const { quality, specificityScore, metricDensity, detectedDomains } = analyzeAnswerQuality(answer);
  const previousAgentSentiment = qualityToSentiment(quality);

  // 2. Update per-agent sentiment in session
  const updatedPerAgentSentiment = {
    ...session.perAgentSentiment,
    [previousAgentId]: previousAgentSentiment,
  };

  // 3. Select next agent (context-routing)
  const nextAgent = selectNextAgent(answer, detectedDomains, session, members);

  // 4. Check for contradictions across previous answers
  const contradictionNote = detectContradiction(answer, previousAnswers);

  // 5. Pick the next best question
  const nextQuestion = pickNextQuestion(nextAgent, session, detectedDomains, pitchText);

  // 6. Log unresolved objection for current agent if answer was weak/deflected
  const newObjections: UnresolvedObjection[] = [...session.unresolvedObjections];
  if (quality === "weak" || quality === "deflected") {
    const hasExisting = newObjections.some(
      (o) => o.agentId === previousAgentId && o.raisedAtRound >= session.round - 2
    );
    if (!hasExisting) {
      newObjections.push({
        agentId: previousAgentId,
        objectionText: `the ${members.find((m) => m.id === previousAgentId)?.focus.toLowerCase() || "core"} question`,
        raisedAtRound: session.round,
      });
    }
  }

  // 7. Compose the rich agent response
  const { response, coachingTip } = composeAgentResponse({
    agent: nextAgent,
    quality,
    previousAnswerSentiment: previousAgentSentiment,
    nextQuestion,
    contradictionNote,
    session,
    pitchName: input.ideaName,
  });

  // 8. Update session
  const updatedSession: CoachingSession = {
    round: session.round + 1,
    askedQuestionIds: [...session.askedQuestionIds, nextQuestion.id],
    unresolvedObjections: newObjections,
    perAgentSentiment: updatedPerAgentSentiment,
  };

  // 9. Compute overall investment likelihood
  const investmentLikelihood = computeInvestmentLikelihood(updatedPerAgentSentiment);

  // 10. Next agent's initial sentiment (always slightly skeptical before they hear the answer)
  const nextAgentSentiment: InvestorSentiment = "skeptical";

  return {
    previousAgentSentiment,
    answerQuality: quality,
    nextAgentId: nextAgent.id,
    nextAgentSentiment,
    nextQuestionId: nextQuestion.id,
    response,
    coachingTip,
    updatedSession,
    investmentLikelihood,
  };
}

// ─── Syndicate utility ──────────────────────────────────────────────────────────

export function getSyndicateMember(agentId: string, members: SyndicateMember[]) {
  return members.find((member) => member.id === agentId) ?? members[0];
}

// ─── Market map ─────────────────────────────────────────────────────────────────

export function createLocalMarketMap(input: PitchInput): CompetitorCoordinate[] {
  const industry = input.industry || "this market";
  return [
    { name: "Enterprise suite", x: 18, y: 84, description: `Established ${industry} suite: broad capability, higher cost and longer setup.` },
    { name: "Point solution", x: 68, y: 38, description: `Lightweight ${industry} tool: accessible, but narrow workflow coverage.` },
    { name: "Internal workflow", x: 47, y: 52, description: "Spreadsheets, manual operations, or a custom in-house process." },
    { name: input.ideaName, x: 76, y: 72, description: `Your local positioning hypothesis: focused workflow depth with self-serve accessibility.` },
  ];
}
