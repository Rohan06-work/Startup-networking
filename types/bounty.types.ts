export interface ChallengeRound {
  round_order: number;
  title: string;
  description: string;
  submission_type: "quiz" | "code_ide" | "file_upload" | "live_pitch";
  deadline: string | null;
  status: "completed" | "active" | "upcoming";
  is_eliminator?: boolean;
}

export interface PrizeTier {
  rank_title: string;
  cash: number;
  currency: string;
  has_ppo: boolean; // Pre-Placement Offer (The #1 Unstop conversion catalyst)
  has_ppi: boolean; // Pre-Placement Interview
  certificate: boolean;
}

export interface Bounty {
  id: string;
  startup_id: string;
  title: string;
  description: string;
  reward_amount: number;
  reward_currency: string;
  deadline: string | null;
  skills: string[];
  status: 'open' | 'closed' | 'completed';
  created_at: string;
  updated_at: string;
  // Multi-round & Unstop-inspired extensions
  category?: 'bounty' | 'hackathon' | 'hiring_challenge';
  has_ppo?: boolean;
  has_ppi?: boolean;
  mode?: 'online' | 'offline' | 'hybrid';
  team_size?: string;
  participants_count?: number;
  views_count?: number;
  rounds?: ChallengeRound[];
  prizes?: PrizeTier[];
  startup?: {
    id: string;
    company_name: string;
    logo_url: string;
    stage?: string;
  };
}

export interface BountySubmission {
  id: string;
  bounty_id: string;
  user_id: string;
  submission_url: string;
  comments: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  updated_at: string;
  user?: {
    id: string;
    full_name: string | null;
    username: string | null;
    avatar_url: string | null;
  };
}

export const FALLBACK_BOUNTIES: Bounty[] = [
  {
    id: "hack-ai-agents-2026",
    startup_id: "demo-startup-1",
    title: "Autonomous Agentic AI Hackathon 2026",
    description: "Build autonomous multi-agent systems using Gemini 2.0 and local LLM tool calling. Top 3 teams receive direct Pre-Placement Offers (PPOs) as Founding AI Engineers at NeuralSync ($3.5M Seed).",
    reward_amount: 5000,
    reward_currency: "USD",
    deadline: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
    skills: ["AI/ML", "Next.js", "TypeScript", "Python"],
    status: "open",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: "hackathon",
    has_ppo: true,
    has_ppi: true,
    mode: "online",
    team_size: "1 - 4 Members",
    participants_count: 1420,
    views_count: 9850,
    startup: {
      id: "demo-startup-1",
      company_name: "NeuralSync Labs",
      logo_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80",
      stage: "Seed ($3.5M Raised)",
    },
    rounds: [
      {
        round_order: 1,
        title: "Ideation & Architecture RFC",
        description: "Submit 2-page system architecture diagram and tool-calling specs.",
        submission_type: "file_upload",
        deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        status: "completed",
        is_eliminator: true,
      },
      {
        round_order: 2,
        title: "48h Collaborative Code Sprint",
        description: "Implement working prototypes with live API execution and latency benchmarks.",
        submission_type: "code_ide",
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        status: "active",
        is_eliminator: true,
      },
      {
        round_order: 3,
        title: "Grand Finale & Partner VC Pitch",
        description: "Live 5-minute product demonstration to venture partners and syndicate leads.",
        submission_type: "live_pitch",
        deadline: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
        status: "upcoming",
        is_eliminator: false,
      }
    ],
    prizes: [
      { rank_title: "1st Place (Champion)", cash: 3000, currency: "USD", has_ppo: true, has_ppi: true, certificate: true },
      { rank_title: "2nd Place (Runner-up)", cash: 1500, currency: "USD", has_ppo: true, has_ppi: true, certificate: true },
      { rank_title: "3rd Place", cash: 500, currency: "USD", has_ppo: false, has_ppi: true, certificate: true },
    ]
  },
  {
    id: "challenge-hft-matcher",
    startup_id: "demo-startup-2",
    title: "Sub-Millisecond Order Book Matcher Challenge",
    description: "Design an in-memory lock-free order matching engine capable of executing 500,000 orders/sec in Rust or C++. Top performers fast-tracked for Core Systems Engineer roles.",
    reward_amount: 250000,
    reward_currency: "INR",
    deadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
    skills: ["Rust", "C++", "Distributed Systems"],
    status: "open",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: "hiring_challenge",
    has_ppo: true,
    has_ppi: true,
    mode: "online",
    team_size: "Individual",
    participants_count: 860,
    views_count: 6200,
    startup: {
      id: "demo-startup-2",
      company_name: "VaultStack Quant",
      logo_url: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=100&auto=format&fit=crop&q=80",
      stage: "Series A ($12M Raised)",
    },
    rounds: [
      {
        round_order: 1,
        title: "Algorithmic Complexity Screen",
        description: "Timed benchmark screening memory access patterns and data structure cache locality.",
        submission_type: "quiz",
        deadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
        status: "active",
        is_eliminator: true,
      },
      {
        round_order: 2,
        title: "Benchmark Code Submission",
        description: "Submit repo with criterion benchmarking and latency percentile reports.",
        submission_type: "code_ide",
        deadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
        status: "upcoming",
        is_eliminator: false,
      }
    ],
    prizes: [
      { rank_title: "Top Ranker", cash: 150000, currency: "INR", has_ppo: true, has_ppi: true, certificate: true },
      { rank_title: "Runner-Up", cash: 100000, currency: "INR", has_ppo: false, has_ppi: true, certificate: true },
    ]
  },
  {
    id: "demo-bounty-1",
    startup_id: "demo-startup-1",
    title: "Optimize AI Inference Latency with Streaming SSE",
    description: "Refactor our LangChain / Next.js edge route to stream tokens directly to the client with sub-100ms first-chunk response time.",
    reward_amount: 1200,
    reward_currency: "USD",
    deadline: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    skills: ["Next.js", "TypeScript", "AI/ML"],
    status: "open",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: "bounty",
    mode: "online",
    team_size: "Individual",
    participants_count: 48,
    views_count: 1120,
    startup: {
      id: "demo-startup-1",
      company_name: "NeuralSync",
      logo_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80",
      stage: "Seed",
    }
  },
  {
    id: "demo-bounty-2",
    startup_id: "demo-startup-2",
    title: "Implement Supabase Row Level Security Audit System",
    description: "Write automated integration tests checking multi-tenant isolation policies and prevent privilege escalation across team accounts.",
    reward_amount: 800,
    reward_currency: "USD",
    deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    skills: ["Supabase", "TypeScript", "Fullstack"],
    status: "open",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: "bounty",
    mode: "online",
    team_size: "Individual",
    participants_count: 32,
    views_count: 850,
    startup: {
      id: "demo-startup-2",
      company_name: "VaultStack",
      logo_url: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=100&auto=format&fit=crop&q=80",
      stage: "Series A",
    }
  },
  {
    id: "demo-bounty-3",
    startup_id: "demo-startup-3",
    title: "Zero-Knowledge Proof Verifier Microservice in Rust",
    description: "Build a high-performance verification worker compiled to WebAssembly for verifying zk-SNARK commitments client-side.",
    reward_amount: 2500,
    reward_currency: "USD",
    deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    skills: ["Rust", "Fullstack"],
    status: "open",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: "bounty",
    mode: "online",
    team_size: "Individual",
    participants_count: 19,
    views_count: 640,
    startup: {
      id: "demo-startup-3",
      company_name: "CipherGrid",
      logo_url: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=100&auto=format&fit=crop&q=80",
      stage: "Pre-Seed",
    }
  }
];

export const FALLBACK_SUBMISSIONS: Record<string, BountySubmission[]> = {
  "demo-bounty-1": [
    {
      id: "demo-sub-1",
      bounty_id: "demo-bounty-1",
      user_id: "demo-user-1",
      submission_url: "https://github.com/neuralsync/edge-stream/pull/42",
      comments: "Optimized SSE chunking by pre-allocating buffer slices and streaming directly through Edge Runtime transforms. TTFT reduced from 820ms to 84ms.",
      status: "pending",
      created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      user: {
        id: "demo-user-1",
        full_name: "Elena Rostova",
        username: "elena_dev",
        avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
      },
    },
  ],
  "demo-bounty-2": [],
  "demo-bounty-3": [],
};
