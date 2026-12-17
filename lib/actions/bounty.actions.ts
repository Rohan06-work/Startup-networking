"use server";

import { createClient } from "@/lib/supabase/server";
import {
  type Bounty,
  type BountySubmission,
  FALLBACK_BOUNTIES,
  FALLBACK_SUBMISSIONS,
} from "@/types/bounty.types";

export type { Bounty, BountySubmission };

export async function getBounties(): Promise<{ data: Bounty[] | null; error: string | null }> {
  try {
    const supabase = await createClient();
    const { data, error } = await (supabase as any)
      .from("bounties")
      .select(`
        *,
        startup:startups(id, company_name, logo_url)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      const errMsg = error?.message || error?.details || (typeof error === "object" && Object.keys(error).length > 0 ? JSON.stringify(error) : null);
      if (errMsg) {
        console.warn("bounties table query notice (using fallback):", errMsg);
      }
      return { data: FALLBACK_BOUNTIES, error: null };
    }

    if (!data || data.length === 0) {
      return { data: FALLBACK_BOUNTIES, error: null };
    }

    return { data, error: null };
  } catch (err: any) {
    const errMsg = err?.message || (typeof err === "object" && Object.keys(err).length > 0 ? JSON.stringify(err) : null);
    if (errMsg) {
      console.warn("bounties fallback active due to:", errMsg);
    }
    return { data: FALLBACK_BOUNTIES, error: null };
  }
}

export async function getBountyById(id: string): Promise<{ data: Bounty | null; error: string | null }> {
  try {
    const supabase = await createClient();
    const { data, error } = await (supabase as any)
      .from("bounties")
      .select(`
        *,
        startup:startups(id, company_name, logo_url)
      `)
      .eq("id", id)
      .single();

    if (error) {
      const fallback = FALLBACK_BOUNTIES.find((b) => b.id === id);
      if (fallback) return { data: fallback, error: null };
      return { data: null, error: error?.message || "Bounty not found" };
    }

    return { data, error: null };
  } catch (err: any) {
    const fallback = FALLBACK_BOUNTIES.find((b) => b.id === id);
    if (fallback) return { data: fallback, error: null };
    return { data: null, error: err?.message || "Failed to load bounty" };
  }
}

export async function createBounty(bounty: Partial<Bounty>): Promise<{ data: Bounty | null; error: string | null }> {
  const supabase = await createClient();
  
  try {
    const { data, error } = await (supabase as any)
      .from("bounties")
      .insert([bounty])
      .select()
      .single();

    if (error) {
      console.error("Error creating bounty:", error);
      return { data: null, error: error.message };
    }

    return { data, error: null };
  } catch (err: any) {
    console.error("Unexpected error creating bounty:", err);
    return { data: null, error: err.message };
  }
}

export async function submitBounty(bountyId: string, submissionUrl: string, comments: string): Promise<{ data: any | null; error: string | null }> {
  const supabase = await createClient();
  
  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData?.user) throw new Error("Unauthorized");
    
    // Fast-path for demo bounties
    if (bountyId.startsWith("demo-bounty-")) {
      const demoSubmission: BountySubmission = {
        id: `demo-sub-${Date.now()}`,
        bounty_id: bountyId,
        user_id: userData.user.id,
        submission_url: submissionUrl,
        comments,
        status: "pending",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        user: {
          id: userData.user.id,
          full_name: userData.user.user_metadata?.full_name || "You (Builder)",
          username: userData.user.user_metadata?.user_name || "builder",
          avatar_url: userData.user.user_metadata?.avatar_url || null,
        },
      };
      return { data: demoSubmission, error: null };
    }

    const { data, error } = await (supabase as any)
      .from("bounty_submissions")
      .insert([{
        bounty_id: bountyId,
        user_id: userData.user.id,
        submission_url: submissionUrl,
        comments
      }])
      .select()
      .single();

    if (error) {
      console.warn("bounty_submissions insert error notice:", error?.message || error);
      return { data: null, error: error.message };
    }

    return { data, error: null };
  } catch (err: any) {
    console.warn("bounty_submissions insert catch notice:", err?.message || err);
    return { data: null, error: err.message };
  }
}

export async function getBountySubmissions(bountyId: string): Promise<{ data: BountySubmission[] | null; error: string | null }> {
  // Fast-path for demo bounties or non-UUID demo ids
  if (bountyId.startsWith("demo-bounty-") || FALLBACK_SUBMISSIONS[bountyId]) {
    return { data: FALLBACK_SUBMISSIONS[bountyId] || [], error: null };
  }

  const supabase = await createClient();
  try {
    const { data, error } = await (supabase as any)
      .from("bounty_submissions")
      .select(`
        *,
        user:profiles(id, full_name, username, avatar_url)
      `)
      .eq("bounty_id", bountyId)
      .order("created_at", { ascending: false });

    if (error) {
      const errMsg = error?.message || error?.details || (typeof error === "object" && Object.keys(error).length > 0 ? JSON.stringify(error) : null);
      if (errMsg) {
        console.warn("bounty_submissions query notice (using fallback):", errMsg);
      }
      return { data: FALLBACK_SUBMISSIONS[bountyId] || [], error: null };
    }
    return { data: data || [], error: null };
  } catch (err: any) {
    const errMsg = err?.message || (typeof err === "object" && Object.keys(err).length > 0 ? JSON.stringify(err) : null);
    if (errMsg) {
      console.warn("bounty_submissions fallback active due to:", errMsg);
    }
    return { data: FALLBACK_SUBMISSIONS[bountyId] || [], error: null };
  }
}

export async function reviewBountySubmission(
  submissionId: string,
  status: 'accepted' | 'rejected'
): Promise<{ success: boolean; error: string | null }> {
  if (submissionId.startsWith("demo-sub-")) {
    return { success: true, error: null };
  }

  const supabase = await createClient();
  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData?.user) throw new Error("Unauthorized");

    const { data: submission, error: subError } = await (supabase as any)
      .from("bounty_submissions")
      .select("*, bounty:bounties(*)")
      .eq("id", submissionId)
      .single();

    if (subError || !submission) {
      return { success: false, error: subError?.message || "Submission not found" };
    }

    const { error: updateError } = await (supabase as any)
      .from("bounty_submissions")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", submissionId);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    // If accepted, mark bounty as completed and award XP
    if (status === 'accepted') {
      await (supabase as any)
        .from("bounties")
        .update({ status: 'completed', updated_at: new Date().toISOString() })
        .eq("id", submission.bounty_id);

      try {
        const { data: profile } = await (supabase as any)
          .from("profiles")
          .select("reputation_score")
          .eq("id", submission.user_id)
          .single();
        const currentScore = profile?.reputation_score || 0;
        await (supabase as any)
          .from("profiles")
          .update({ reputation_score: currentScore + 250 })
          .eq("id", submission.user_id);
      } catch (xpErr) {
        console.warn("Could not increment profile reputation XP:", xpErr);
      }
    }

    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
