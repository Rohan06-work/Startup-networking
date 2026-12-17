export type CollaborationType = "integration" | "co_marketing" | "pilot" | "perks" | "referral";
export type PartnershipStatus = "pending" | "in_discussion" | "accepted" | "declined" | "completed";

export interface PartnershipRecord {
  id: string;
  initiator_startup_id: string;
  partner_startup_id: string;
  initiator_user_id: string;
  collaboration_type: CollaborationType;
  title: string;
  pitch: string;
  proposed_terms?: string | null;
  synergy_score: number;
  status: PartnershipStatus;
  created_at: string;
  initiator_startup?: {
    id: string;
    name: string;
    slug: string;
    logo_url?: string | null;
    tagline?: string | null;
  };
  partner_startup?: {
    id: string;
    name: string;
    slug: string;
    logo_url?: string | null;
    tagline?: string | null;
  };
  initiator_profile?: {
    id: string;
    full_name?: string | null;
    username?: string | null;
    avatar_url?: string | null;
  };
}
