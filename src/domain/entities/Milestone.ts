export type MilestoneType = "launch" | "hiring" | "revenue" | "funding" | "milestone";

export interface Milestone {
  id: string;
  startup_id: string;
  title: string;
  description: string | null;
  type: MilestoneType;
  achieved_at: string;
  created_at: string;
}
