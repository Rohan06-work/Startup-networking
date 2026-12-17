export interface Job {
  id: string;
  startup_id: string;
  title: string;
  description: string;
  type: "full-time" | "part-time" | "contract" | "internship";
  location: string | null;
  is_remote: boolean;
  salary_min: number | null;
  salary_max: number | null;
  equity_min: number | null;
  equity_max: number | null;
  status: "open" | "closed" | "draft";
  created_at: string;
  updated_at: string;
  questionnaire?: any;
}

export interface JobWithStartup extends Job {
  startup: {
    id: string;
    slug: string;
    name: string;
    logo_url: string | null;
    stage: "idea" | "pre-seed" | "seed" | "series-a" | "series-b" | "growth" | null;
    team_size: number | null;
    industry: string | null;
    website: string | null;
    owner?: {
      id?: string;
      verification_status?: string | null;
    } | null;
  };
  tags: { id: string; name: string; slug: string }[];
  application_count: number;
  matchScore?: number;
  matchReasons?: string[];
  // Otta & Wellfound telemetry
  runway_status?: '>18_months' | '12-18_months' | 'profitable' | '<12_months';
  lead_investors?: string[];
  notice_period_accepted?: ('immediate' | '15_days' | '30_days' | '60_days')[];
  projected_exits?: {
    at_25m: number;
    at_100m: number;
    at_500m: number;
  };
}
