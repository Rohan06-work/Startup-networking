// Shared data and types for the pitch simulator (no "use server" — safe for client imports)

export interface ChatMessage {
  role: "vc" | "founder";
  content: string;
  agentId?: string;
  agentName?: string;
  agentAvatar?: string;
  agentRole?: string;
  sentiment?: "bullish" | "skeptical" | "bearish";
  /** Optional coaching tip appended to agent messages */
  coachingTip?: string;
  /** Quality grade of the founder's preceding answer */
  answerQuality?: "excellent" | "good" | "weak" | "deflected";
}

export interface SyndicateMember {
  id: string;
  name: string;
  role: string;
  focus: string;
  avatar: string;
  tone: string;
  bgClass: string;
  /** Signature opening phrases unique to this agent */
  catchphrases: string[];
  /** Deep question pool — picked contextually, never repeated in a session */
  questionPool: AgentQuestion[];
  /** Keywords in founder answers that cause this agent to interject */
  triggerKeywords: string[];
  /** Patterns in good answers this agent rewards */
  praiseSignals: string[];
  /** Domain this agent "owns" for follow-ups */
  domain: "pmf" | "finance" | "tech" | "gtm" | "risk";
  /** Voice synthesis configuration for realistic committee readout */
  voiceProfile?: {
    pitch: number;
    rate: number;
    preferredVoiceNames: string[];
    gender: "female" | "male";
  };
}

export interface PitchPreset {
  id: string;
  name: string;
  tagline: string;
  industry: string;
  stage: "Idea" | "Pre-Seed" | "Seed" | "Series A";
  targetRaise: string;
  description: string;
}

export const PITCH_PRESETS: PitchPreset[] = [
  {
    id: "tracepilot",
    name: "TracePilot",
    tagline: "Autonomous regression detection & root-cause analysis for engineering teams",
    industry: "Developer Tools",
    stage: "Seed",
    targetRaise: "$1,500,000 SAFE",
    description: "TracePilot helps platform engineering teams at B2B SaaS companies find production regressions. We sell a $499 per month workflow to 50-500 person engineering organizations through design partners and developer communities. Our first pilot with 12 design partners reduced triage time by 35% with 80% 90-day retention and $340 blended CAC.",
  },
  {
    id: "pulsehealth",
    name: "PulseHealth AI",
    tagline: "Real-time clinical notes & prior-authorization automation for physician networks",
    industry: "Healthtech",
    stage: "Pre-Seed",
    targetRaise: "$800,000 SAFE",
    description: "PulseHealth AI automates ambulatory clinical documentation and electronic prior-authorization for independent specialty clinics. Clinicians currently spend 2.5 hours per night on EHR charting; PulseHealth captures ambient audio during visits and drafts structured SOAP notes with 98% billing code accuracy. We have 6 signed clinic LOIs representing $72K in contracted annual volume.",
  },
  {
    id: "shieldpay",
    name: "ShieldPay Protocol",
    tagline: "Multi-rail payment fraud prevention & chargeback defense engine",
    industry: "Fintech",
    stage: "Seed",
    targetRaise: "$2,000,000 SAFE",
    description: "ShieldPay is an in-line fraud risk decisioning API for high-velocity digital merchants and neo-banks. We intercept payment webhooks in under 18 milliseconds, evaluating device reputation and ledger telemetry to slash chargeback rates by 62%. Currently processing $1.8M GMV monthly across 14 mid-market merchants with a 78% gross margin.",
  },
  {
    id: "hypernode",
    name: "HyperNode",
    tagline: "Decentralized GPU orchestration & serverless model inference mesh",
    industry: "AI & SaaS",
    stage: "Series A",
    targetRaise: "$4,000,000 Equity",
    description: "HyperNode pools under-utilized enterprise and tier-3 datacenter H100/A100 GPUs into an elastic serverless inference grid. We offer 40% lower cost-per-token than centralized hyperscalers with sub-50ms TTFT (Time To First Token) and 99.99% availability SLAs. Scaling at 28% MoM with $38K MRR across 210 paying engineering teams.",
  },
];

export interface AgentQuestion {
  id: string;
  text: string;
  /** Which topic tags in the pitch this question is relevant to */
  tags: string[];
  /** Severity: how hard a follow-up this is (1 = soft, 3 = brutal) */
  severity: 1 | 2 | 3;
}

export interface UnresolvedObjection {
  agentId: string;
  objectionText: string;
  raisedAtRound: number;
}

export interface CoachingSession {
  round: number;
  askedQuestionIds: string[];
  unresolvedObjections: UnresolvedObjection[];
  perAgentSentiment: Record<string, "bullish" | "skeptical" | "bearish">;
}

export interface CompetitorCoordinate {
  name: string;
  x: number;
  y: number;
  description: string;
}

export const SYNDICATE_MEMBERS: SyndicateMember[] = [
  {
    id: "gp_elena",
    name: "Elena Rostova",
    role: "General Partner",
    focus: "PMF & Scaling",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
    tone: "Strategic, demanding, focuses on clear user acquisition channels, cohort retention, and market expansion.",
    bgClass: "border-blue-500/25 bg-blue-500/10 text-blue-400",
    domain: "pmf",
    voiceProfile: {
      pitch: 1.05,
      rate: 1.0,
      preferredVoiceNames: ["Samantha", "Karen", "Victoria", "Google UK English Female", "en-US-Standard-C"],
      gender: "female",
    },
    catchphrases: [
      "Let me be direct with you —",
      "Before we go further, I need clarity on something fundamental:",
      "My portfolio companies all answered this question before Series A:",
      "This is the question that separates ideas from businesses:",
      "I've heard this pitch pattern before. Here's what always breaks it:",
    ],
    triggerKeywords: ["customer", "user", "market", "pmf", "traction", "retention", "churn", "growth", "cohort", "activation", "nps", "onboarding"],
    praiseSignals: ["interviewed", "spoke to", "signed up", "paid", "retention rate", "nps", "waiting list", "cohort retention", "organic expansion", "daily active"],
    questionPool: [
      {
        id: "elena_q1",
        text: "Name three specific customers you have spoken to in the last 30 days. What exact workflow were they paying for before your product, and what made them willing to switch?",
        tags: ["customer", "pmf", "traction"],
        severity: 2,
      },
      {
        id: "elena_q2",
        text: "You mentioned your target market — but what is the smallest, most specific wedge of that market you will dominate first? And why does winning that wedge give you leverage to expand?",
        tags: ["market", "gtm", "pmf"],
        severity: 2,
      },
      {
        id: "elena_q3",
        text: "If your product disappeared tomorrow, what would your early users do? Would they notice, or go back to their previous tool without friction?",
        tags: ["retention", "pmf", "customer"],
        severity: 3,
      },
      {
        id: "elena_q4",
        text: "What is your current retention curve at 30 days and 90 days? If you don't have data yet, what leading indicator tells you customers will stay?",
        tags: ["retention", "churn", "traction"],
        severity: 2,
      },
      {
        id: "elena_q5",
        text: "Tell me about a customer who churned. What did you learn from that, and how did it change your product roadmap?",
        tags: ["churn", "customer", "pmf"],
        severity: 1,
      },
      {
        id: "elena_q6",
        text: "What is the one metric that, if it doubled, would make me confident this has product-market fit? Walk me through why you chose that metric.",
        tags: ["metrics", "pmf", "traction"],
        severity: 2,
      },
      {
        id: "elena_q7",
        text: "How many of your current users came through referrals or word of mouth? What does that number tell you about how much customers actually love the product?",
        tags: ["growth", "retention", "pmf"],
        severity: 1,
      },
      {
        id: "elena_q8",
        text: "What is the specific 'aha moment' in user onboarding where a trial user converts into an indispensable daily active user? What percentage reach it?",
        tags: ["pmf", "activation", "onboarding"],
        severity: 2,
      },
      {
        id: "elena_q9",
        text: "Are your existing customers expanding their usage organically—buying more seats, tier upgrades, or additional API capacity—or do you have to upsell them manually?",
        tags: ["growth", "retention", "expansion"],
        severity: 3,
      },
    ],
  },
  {
    id: "finance_marcus",
    name: "Marcus Sterling",
    role: "Managing Director",
    focus: "Capital Efficiency",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80",
    tone: "Analytical, numbers-obsessed, tracks margins, runway, pricing power, unit economics, and payback periods.",
    bgClass: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
    domain: "finance",
    voiceProfile: {
      pitch: 0.9,
      rate: 0.95,
      preferredVoiceNames: ["Daniel", "Oliver", "Google UK English Male", "en-US-Standard-D"],
      gender: "male",
    },
    catchphrases: [
      "Show me the math.",
      "I'll need a specific number for this, not a range —",
      "The unit economics either work or they don't. Right now I'm not seeing it.",
      "Walk me through the model — dollar by dollar.",
      "Every startup says this. Show me why yours is different on the spreadsheet.",
    ],
    triggerKeywords: ["revenue", "pricing", "saas", "subscription", "margin", "cac", "ltv", "mrr", "arr", "burn", "runway", "raise", "funding", "economics", "payback"],
    praiseSignals: ["gross margin", "ltv", "cac", "payback period", "mrr", "arr", "unit economics", "profitable", "net retention", "burn multiple"],
    questionPool: [
      {
        id: "marcus_q1",
        text: "What is your current gross margin, and what does it approach at scale? I need percentages, not a narrative.",
        tags: ["margin", "pricing", "revenue"],
        severity: 2,
      },
      {
        id: "marcus_q2",
        text: "Walk me through your CAC by channel and your LTV assumption. What is the payback period, and is it getting better or worse as you scale?",
        tags: ["cac", "ltv", "channel", "metrics"],
        severity: 3,
      },
      {
        id: "marcus_q3",
        text: "If I give you $2M today, what does the 18-month burn look like line by line? And what milestone do you hit before you need to raise again?",
        tags: ["burn", "runway", "raise"],
        severity: 2,
      },
      {
        id: "marcus_q4",
        text: "You said you're charging $X per seat. How did you arrive at that price, and what happens to conversion if you double it?",
        tags: ["pricing", "revenue", "conversion"],
        severity: 2,
      },
      {
        id: "marcus_q5",
        text: "What percentage of your customers are on annual contracts versus monthly? How does that ratio affect your runway projections?",
        tags: ["revenue", "mrr", "arr", "runway"],
        severity: 1,
      },
      {
        id: "marcus_q6",
        text: "What is the single largest cost driver in your P&L right now, and what is your plan to bring that ratio down as revenue grows?",
        tags: ["margin", "burn", "revenue"],
        severity: 2,
      },
      {
        id: "marcus_q7",
        text: "Name your top 3 customers by revenue. What percentage of total MRR do they represent? If any one of them churned, what happens to your business?",
        tags: ["revenue", "mrr", "churn", "customer"],
        severity: 3,
      },
      {
        id: "marcus_q8",
        text: "What is your Net Revenue Retention (NRR)? In high-performing software, 120%+ NRR means the business grows even if you add zero new logos. Where do you stand?",
        tags: ["revenue", "nrr", "expansion"],
        severity: 3,
      },
      {
        id: "marcus_q9",
        text: "What is your current burn multiple—net burn divided by net new ARR added? How capital-efficient is every dollar you spend on growth?",
        tags: ["burn", "efficiency", "arr"],
        severity: 2,
      },
    ],
  },
  {
    id: "tech_evelyn",
    name: "Dr. Evelyn Thorne",
    role: "Technical Partner",
    focus: "Defensibility & Tech",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80",
    tone: "Academic, technically rigorous, questions database scaling, unique IP, infrastructure costs, and model dependencies.",
    bgClass: "border-purple-500/25 bg-purple-500/10 text-purple-400",
    domain: "tech",
    voiceProfile: {
      pitch: 1.1,
      rate: 1.02,
      preferredVoiceNames: ["Moira", "Fiona", "Google US English Female", "en-US-Standard-E"],
      gender: "female",
    },
    catchphrases: [
      "From a technical standpoint, this raises a concern —",
      "The architecture question no one asks early enough is:",
      "I've seen this pattern fail at scale. Here is exactly why:",
      "What you're describing is technically feasible, but the defensibility problem is:",
      "Let's stress-test the technical assumption here:",
    ],
    triggerKeywords: ["ai", "llm", "model", "api", "database", "architecture", "scale", "infrastructure", "proprietary", "algorithm", "data", "latency", "vector", "gpu", "pipeline"],
    praiseSignals: ["proprietary", "fine-tuned", "training data", "ip", "patent", "switching cost", "data flywheel", "network effect", "sub-millisecond", "benchmarks"],
    questionPool: [
      {
        id: "evelyn_q1",
        text: "If OpenAI or Google releases a native feature that does 80% of what you do in 6 months — and they will — what is the remaining 20% that you own defensibly?",
        tags: ["ai", "defensibility", "competition"],
        severity: 3,
      },
      {
        id: "evelyn_q2",
        text: "Describe the proprietary data asset or feedback loop in your product. Does more usage make it meaningfully harder for a competitor to replicate?",
        tags: ["data", "defensibility", "network_effect"],
        severity: 2,
      },
      {
        id: "evelyn_q3",
        text: "What happens to your product quality and cost when your primary API provider raises prices by 40%? Walk me through the architecture dependency.",
        tags: ["api", "infrastructure", "cost"],
        severity: 2,
      },
      {
        id: "evelyn_q4",
        text: "At 100x your current user load, where does the system break first? What is your database read/write bottleneck and what does fixing it cost?",
        tags: ["scale", "database", "architecture"],
        severity: 2,
      },
      {
        id: "evelyn_q5",
        text: "How long would it take a team of 3 senior engineers at a competitor to replicate your core technical feature? What specifically makes that harder than it sounds?",
        tags: ["defensibility", "competition", "ip"],
        severity: 3,
      },
      {
        id: "evelyn_q6",
        text: "What is your current model accuracy or output quality benchmark, and how are you measuring quality degradation over time in production?",
        tags: ["ai", "metrics", "quality"],
        severity: 1,
      },
      {
        id: "evelyn_q7",
        text: "Describe your data pipeline from raw input to insight. Where does data leave your system boundary, and what are your GDPR or SOC 2 obligations at that boundary?",
        tags: ["data", "security", "compliance"],
        severity: 2,
      },
      {
        id: "evelyn_q8",
        text: "What is your inference cost per query or workflow run versus your price charged? How do you prevent customer compute bills from destroying your unit margins?",
        tags: ["ai", "infrastructure", "margin"],
        severity: 3,
      },
      {
        id: "evelyn_q9",
        text: "What makes your switching cost insurmountable once a customer integrates? Are you embedded in the database, API layer, or core operating system?",
        tags: ["defensibility", "switching_cost", "architecture"],
        severity: 2,
      },
    ],
  },
  {
    id: "gtm_jared",
    name: "Jared Vance",
    role: "GTM Growth Partner",
    focus: "Distribution & Growth",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80",
    tone: "Energetic, sales-oriented, questions enterprise sales cycles, virality loops, pipeline velocity, and acquisition channels.",
    bgClass: "border-pink-500/25 bg-pink-500/10 text-pink-400",
    domain: "gtm",
    voiceProfile: {
      pitch: 1.0,
      rate: 1.08,
      preferredVoiceNames: ["Alex", "Fred", "Google US English Male", "en-US-Standard-B"],
      gender: "male",
    },
    catchphrases: [
      "Here's the distribution problem I see —",
      "The product sounds solid. Sales is where this dies. Explain:",
      "I've backed companies that died on GTM. Don't be one of them. Answer this:",
      "Channel strategy is everything. Tell me exactly:",
      "I need to know the demand generation engine, not the dream:",
    ],
    triggerKeywords: ["sales", "marketing", "channel", "outbound", "inbound", "seo", "ads", "growth", "acquisition", "enterprise", "community", "viral", "referral", "pipeline", "quota"],
    praiseSignals: ["conversion rate", "cpl", "pipeline", "demo", "sales cycle", "closed", "annual contract", "partnership", "evangelist", "reply rate", "champion"],
    questionPool: [
      {
        id: "jared_q1",
        text: "Walk me through how your first 10 paying customers found you. Is that acquisition motion repeatable at 1000 customers, or was it founder-driven luck?",
        tags: ["acquisition", "channel", "sales"],
        severity: 2,
      },
      {
        id: "jared_q2",
        text: "Is this a product-led growth or a sales-led motion? If PLG, what is your activation rate from free to paid? If sales-led, what is your average sales cycle length?",
        tags: ["plg", "sales", "conversion"],
        severity: 2,
      },
      {
        id: "jared_q3",
        text: "Name the one distribution channel that will drive 80% of your revenue in year one. What evidence do you have that this channel converts for your category?",
        tags: ["channel", "gtm", "revenue"],
        severity: 2,
      },
      {
        id: "jared_q4",
        text: "What does a cold outreach sequence to your ICP look like? What is the reply rate, and what is your lead-to-demo conversion percentage?",
        tags: ["outbound", "sales", "conversion"],
        severity: 2,
      },
      {
        id: "jared_q5",
        text: "How many enterprise deals require security reviews, legal approval, or procurement sign-off? How does that affect your sales cycle and cash flow?",
        tags: ["enterprise", "sales", "revenue"],
        severity: 3,
      },
      {
        id: "jared_q6",
        text: "What is your organic inbound volume right now? Break it down by source. What would double it in 90 days?",
        tags: ["inbound", "seo", "marketing"],
        severity: 1,
      },
      {
        id: "jared_q7",
        text: "If you had to grow 10x in 12 months with zero additional marketing budget — using only word of mouth and product virality — what is the built-in loop that makes that possible?",
        tags: ["viral", "growth", "referral"],
        severity: 3,
      },
      {
        id: "jared_q8",
        text: "Who inside the customer company is your internal champion, and who actually holds the corporate credit card or budget authority? How do you empower your champion to sell for you?",
        tags: ["sales", "enterprise", "champion"],
        severity: 2,
      },
    ],
  },
  {
    id: "critic_silas",
    name: "Silas Vance",
    role: "Skeptical Investor",
    focus: "Risk & Blindspots",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80",
    tone: "Blunt, cynical, looks for fatal business model flaws, direct competitor threats, regulatory exposures, and execution traps.",
    bgClass: "border-amber-500/25 bg-amber-500/10 text-amber-400",
    domain: "risk",
    voiceProfile: {
      pitch: 0.8,
      rate: 0.92,
      preferredVoiceNames: ["Tom", "Bruce", "Google UK English Male", "en-US-Standard-J"],
      gender: "male",
    },
    catchphrases: [
      "I'll say what the others are too polite to say:",
      "This is where most founders lie to themselves —",
      "I've seen this exact pitch. It failed. Here's why:",
      "The real question you're avoiding is:",
      "I'm not trying to be difficult. I'm trying to save you two years. So:",
    ],
    triggerKeywords: ["competitor", "risk", "regulation", "compliance", "incumbent", "copied", "moat", "legal", "gdpr", "fda", "barrier", "liability", "lawsuit"],
    praiseSignals: ["regulation", "barrier to entry", "switching cost", "exclusive", "proprietary", "partnership", "10x better", "patent", "structural barrier"],
    questionPool: [
      {
        id: "silas_q1",
        text: "Name the three incumbents who could ship a version of this in under 6 months. Why would your customers stay loyal to you when that happens?",
        tags: ["competition", "defensibility", "risk"],
        severity: 3,
      },
      {
        id: "silas_q2",
        text: "What is the single assumption in your business model that, if wrong, kills the company? And what have you done to test it?",
        tags: ["risk", "assumption", "model"],
        severity: 3,
      },
      {
        id: "silas_q3",
        text: "Has any regulatory body — FDA, GDPR, financial regulators — reviewed your product? What happens to your business if they rule against your current model?",
        tags: ["regulation", "risk", "compliance"],
        severity: 2,
      },
      {
        id: "silas_q4",
        text: "You're the second or third mover in this space. Why does your timing advantage outweigh the distribution and brand head-start of whoever launched before you?",
        tags: ["competition", "timing", "market"],
        severity: 2,
      },
      {
        id: "silas_q5",
        text: "What is the worst-case scenario where everything you believe about this market turns out to be wrong? How do you survive that?",
        tags: ["risk", "market", "pivot"],
        severity: 3,
      },
      {
        id: "silas_q6",
        text: "What has already been tried and failed in this space? Why did it fail, and what specifically makes your approach different enough to avoid the same fate?",
        tags: ["competition", "risk", "history"],
        severity: 2,
      },
      {
        id: "silas_q7",
        text: "You said you're building for a niche market. What happens if that niche is too small to build a venture-scale business? What is your expansion thesis?",
        tags: ["market", "scale", "niche"],
        severity: 2,
      },
      {
        id: "silas_q8",
        text: "What is your co-founder equity split and vesting schedule? 65% of early startups die from co-founder disputes before Series A. What is your conflict resolution mechanism?",
        tags: ["team", "risk", "execution"],
        severity: 3,
      },
    ],
  },
];

