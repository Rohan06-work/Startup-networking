"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import type { ActionResult } from "@/types/app.types";

export interface TrialDetails {
  id: string;
  creator_id: string;
  partner_id: string;
  status: "active" | "graduated" | "separated";
  project_name: string;
  project_description: string;
  feedback_creator: any;
  feedback_partner: any;
  created_at: string;
  ended_at: string | null;
  partnerProfile?: {
    id: string;
    full_name: string;
    username: string;
    avatar_url: string;
    role: string;
    billing_tier: string;
  };
}

export interface Milestone {
  id: string;
  trial_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  status: "todo" | "done";
  created_at: string;
}

/**
 * Creates a new Co-founder Trial Sandbox between the authenticated user and a target partner.
 * Automates creation of initial project milestones and enforces row-level security.
 *
 * @param partnerId - The profile ID of the co-founder candidate
 * @param projectName - Title of the trial project
 * @param projectDescription - Overview of goals and scope for the trial period
 * @param initialMilestones - Array of initial roadmap milestones to seed
 * @returns ActionResult with the newly created trialId
 */
export async function createCofounderTrial(
  partnerId: string,
  projectName: string,
  projectDescription: string,
  initialMilestones: { title: string; description?: string; daysFromNow?: number }[]
): Promise<ActionResult<{ trialId: string }>> {
  try {
    const supabase = (await createClient()) as any;
    const user = await getCurrentUser();
    if (!user) return { data: null, error: "Not authenticated" };

    if (user.id === partnerId) {
      return { data: null, error: "Cannot start a co-founder trial project with yourself." };
    }

    // Insert trial
    const { data: trial, error: trialErr } = await supabase
      .from("cofounder_trials")
      .insert({
        creator_id: user.id,
        partner_id: partnerId,
        project_name: projectName,
        project_description: projectDescription,
        status: "active",
      })
      .select("id")
      .single();

    if (trialErr || !trial) {
      return { data: null, error: trialErr?.message || "Failed to create trial record" };
    }

    // Insert initial milestones
    if (initialMilestones && initialMilestones.length > 0) {
      const now = new Date();
      const milestoneInserts = initialMilestones.map((m) => {
        const dueDate = m.daysFromNow
          ? new Date(now.getTime() + m.daysFromNow * 24 * 60 * 60 * 1000).toISOString()
          : null;
        return {
          trial_id: trial.id,
          title: m.title,
          description: m.description || "",
          due_date: dueDate,
          status: "todo",
        };
      });

      const { error: milestoneErr } = await supabase
        .from("cofounder_trial_milestones")
        .insert(milestoneInserts);

      if (milestoneErr) {
        // Cleanup trial if milestone insert fails
        await supabase.from("cofounder_trials").delete().eq("id", trial.id);
        return { data: null, error: milestoneErr.message };
      }
    }

    revalidatePath("/dashboard/sandbox");
    return { data: { trialId: trial.id }, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getCofounderTrials(): Promise<ActionResult<TrialDetails[]>> {
  try {
    const supabase = (await createClient()) as any;
    const user = await getCurrentUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const { data: trials, error: trialsErr } = await supabase
      .from("cofounder_trials")
      .select("*")
      .or(`creator_id.eq.${user.id},partner_id.eq.${user.id}`)
      .order("created_at", { ascending: false });

    if (trialsErr) throw trialsErr;

    const trialsList = (trials || []) as any[];
    const enrichedTrials: TrialDetails[] = [];

    for (const t of trialsList) {
      const targetUserId = t.creator_id === user.id ? t.partner_id : t.creator_id;
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, full_name, username, avatar_url, role, billing_tier")
        .eq("id", targetUserId)
        .single();

      enrichedTrials.push({
        ...t,
        partnerProfile: profile || undefined,
      });
    }

    return { data: enrichedTrials, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getCofounderTrialDetails(
  trialId: string
): Promise<ActionResult<{ trial: TrialDetails; milestones: Milestone[] }>> {
  try {
    const supabase = (await createClient()) as any;
    const user = await getCurrentUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const { data: trial, error: trialErr } = await supabase
      .from("cofounder_trials")
      .select("*")
      .eq("id", trialId)
      .single();

    if (trialErr || !trial) {
      return { data: null, error: trialErr?.message || "Trial not found" };
    }

    const t = trial as any;
    if (t.creator_id !== user.id && t.partner_id !== user.id) {
      return { data: null, error: "Access denied" };
    }

    // Get milestones
    const { data: milestones, error: milestonesErr } = await supabase
      .from("cofounder_trial_milestones")
      .select("*")
      .eq("trial_id", trialId)
      .order("created_at", { ascending: true });

    if (milestonesErr) throw milestonesErr;

    const targetUserId = t.creator_id === user.id ? t.partner_id : t.creator_id;
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, full_name, username, avatar_url, role, billing_tier")
      .eq("id", targetUserId)
      .single();

    const trialDetails: TrialDetails = {
      ...t,
      partnerProfile: profile || undefined,
    };

    return {
      data: {
        trial: trialDetails,
        milestones: (milestones || []) as Milestone[],
      },
      error: null,
    };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function toggleMilestoneStatus(
  milestoneId: string,
  currentStatus: "todo" | "done"
): Promise<ActionResult<{ status: "todo" | "done" }>> {
  try {
    const supabase = (await createClient()) as any;
    const user = await getCurrentUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const newStatus = currentStatus === "todo" ? "done" : "todo";
    const { error } = await supabase
      .from("cofounder_trial_milestones")
      .update({ status: newStatus })
      .eq("id", milestoneId);

    if (error) throw error;

    return { data: { status: newStatus }, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function addMilestone(
  trialId: string,
  title: string,
  description: string,
  dueDateString?: string
): Promise<ActionResult<Milestone>> {
  try {
    const supabase = (await createClient()) as any;
    const user = await getCurrentUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const { data: milestone, error } = await supabase
      .from("cofounder_trial_milestones")
      .insert({
        trial_id: trialId,
        title,
        description,
        due_date: dueDateString ? new Date(dueDateString).toISOString() : null,
        status: "todo",
      })
      .select("*")
      .single();

    if (error) throw error;

    return { data: milestone as Milestone, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function submitTrialFeedback(
  trialId: string,
  rating: number,
  reviewText: string,
  decision: "graduate" | "separate"
): Promise<ActionResult<{ status: string }>> {
  try {
    const supabase = (await createClient()) as any;
    const user = await getCurrentUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const { data: trial, error: trialErr } = await supabase
      .from("cofounder_trials")
      .select("*")
      .eq("id", trialId)
      .single();

    if (trialErr || !trial) return { data: null, error: "Trial not found" };

    const t = trial as any;
    const isCreator = t.creator_id === user.id;
    const isPartner = t.partner_id === user.id;

    if (!isCreator && !isPartner) return { data: null, error: "Access denied" };

    const feedbackPayload = {
      rating,
      review: reviewText,
      decision,
      submittedAt: new Date().toISOString(),
    };

    const updateField = isCreator ? "feedback_creator" : "feedback_partner";
    
    // Perform update
    const { error: updateErr } = await supabase
      .from("cofounder_trials")
      .update({
        [updateField]: feedbackPayload,
      })
      .eq("id", trialId);

    if (updateErr) throw updateErr;

    // Check if both sides have submitted reviews, to update trial status
    const freshTrialResult = await supabase.from("cofounder_trials").select("*").eq("id", trialId).single();
    const freshTrial = freshTrialResult.data as any;

    if (freshTrial) {
      const creatorReview = freshTrial.feedback_creator && Object.keys(freshTrial.feedback_creator).length > 0;
      const partnerReview = freshTrial.feedback_partner && Object.keys(freshTrial.feedback_partner).length > 0;

      if (creatorReview && partnerReview) {
        // If both sides agree to graduate -> graduate. Else -> separate
        const finalStatus =
          freshTrial.feedback_creator.decision === "graduate" &&
          freshTrial.feedback_partner.decision === "graduate"
            ? "graduated"
            : "separated";

        await supabase
          .from("cofounder_trials")
          .update({
            status: finalStatus,
            ended_at: new Date().toISOString(),
          })
          .eq("id", trialId);
      } else if (decision === "separate") {
        // If one side decides to separate immediately, we can mark it as separated
        await supabase
          .from("cofounder_trials")
          .update({
            status: "separated",
            ended_at: new Date().toISOString(),
          })
          .eq("id", trialId);
      }
    }

    revalidatePath("/dashboard/sandbox");
    return { data: { status: "feedback_recorded" }, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function generateCustomSprintMilestones(
  partnerId: string,
  projectName: string,
  projectDescription: string
): Promise<ActionResult<{ title: string; description: string; daysFromNow: number }[]>> {
  try {
    const supabase = await createClient();
    const creator = await getCurrentUser();
    if (!creator) return { data: null, error: "Not authenticated" };

    const { data: creatorProfile } = await supabase.from("profiles").select("role, bio").eq("id", creator.id).single();
    const { data: partnerProfile } = await supabase.from("profiles").select("role, bio").eq("id", partnerId).single();

    if (!creatorProfile || !partnerProfile) {
      return { data: null, error: "Founder profiles not found" };
    }

    const { getEffectiveGeminiApiKey } = await import("@/lib/actions/key.actions");
    const userGeminiKey = await getEffectiveGeminiApiKey(creator.id);
    const apiKey = userGeminiKey || process.env.GEMINI_API_KEY;

    let milestones = [
      { title: "Day 3: Architecture & Data Schema Setup", description: "Design table layouts, setup DB constraints, and split tasks.", daysFromNow: 3 },
      { title: "Day 7: Initial Core Feature Blueprint", description: "Build the MVP logic, setup auth flow, and verify basic endpoints.", daysFromNow: 7 },
      { title: "Day 10: API Integration & Main Page Mockup", description: "Link frontend pages with server actions, resolve latency issues.", daysFromNow: 10 },
      { title: "Day 14: Sandbox Launch & Loom Demo Recording", description: "Deploy draft code, verify checkout triggers, and record walkthrough.", daysFromNow: 14 }
    ];

    if (apiKey) {
      const prompt = `
        You are an expert startup consultant and co-founder alignment coach.
        Two developers/founders are starting a sandbox trial project together:
        - Project Name: ${projectName}
        - Project Description: ${projectDescription}
        - Founder 1: Role: ${creatorProfile.role || "Builder"}, Bio: ${creatorProfile.bio || "No bio"}
        - Founder 2: Role: ${partnerProfile.role || "Builder"}, Bio: ${partnerProfile.bio || "No bio"}

        Generate exactly 4 milestones for their collaborative trial sprint. Each milestone should define:
        1. title (e.g. Day 3: Schema Design & Repo Setup)
        2. description (specific, complementary tasks: who builds what based on their respective roles/skills)
        3. daysFromNow (integer day of completion, e.g. 3, 7, 10, 14)

        Return the response strictly as a JSON array of objects matching this format (no markdown blocks, no text):
        [
          { "title": "Milestone Title", "description": "Milestone description details.", "daysFromNow": 3 }
        ]
      `;

      try {
        const { GoogleGenerativeAI } = await import("@google/generative-ai");
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: "gemini-1.5-flash",
          generationConfig: { responseMimeType: "application/json" }
        });
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
        milestones = JSON.parse(cleaned);
      } catch (err) {
        console.error("Gemini milestone generator error:", err);
      }
    }

    return { data: milestones, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export interface TrialAgreement {
  id: string;
  trial_id: string;
  title: string;
  content: string;
  creator_signed: boolean;
  partner_signed: boolean;
  creator_signed_at: string | null;
  partner_signed_at: string | null;
  created_at: string;
}

export async function getTrialAgreements(trialId: string): Promise<ActionResult<TrialAgreement[]>> {
  try {
    const supabase = (await createClient()) as any;
    const user = await getCurrentUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const { data, error } = await supabase
      .from("cofounder_trial_agreements")
      .select("*")
      .eq("trial_id", trialId)
      .order("created_at", { ascending: true });

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || "Failed to load agreements" };
  }
}

export async function createTrialAgreement(
  trialId: string,
  title: string,
  content: string
): Promise<ActionResult<TrialAgreement>> {
  try {
    const supabase = (await createClient()) as any;
    const user = await getCurrentUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const { data, error } = await supabase
      .from("cofounder_trial_agreements")
      .insert({
        trial_id: trialId,
        title,
        content,
      })
      .select("*")
      .single();

    if (error) return { data: null, error: error.message };
    revalidatePath(`/dashboard/sandbox/${trialId}`);
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || "Failed to create agreement" };
  }
}

export async function signTrialAgreement(
  agreementId: string,
  trialId: string
): Promise<ActionResult<{ success: boolean }>> {
  try {
    const supabase = (await createClient()) as any;
    const user = await getCurrentUser();
    if (!user) return { data: null, error: "Not authenticated" };

    const { data: trial, error: trialErr } = await supabase
      .from("cofounder_trials")
      .select("creator_id, partner_id")
      .eq("id", trialId)
      .single();

    if (trialErr || !trial) {
      return { data: null, error: trialErr?.message || "Trial not found" };
    }

    const isCreator = trial.creator_id === user.id;
    const isPartner = trial.partner_id === user.id;

    if (!isCreator && !isPartner) {
      return { data: null, error: "You are not a participant in this trial" };
    }

    const updateData: any = {};
    if (isCreator) {
      updateData.creator_signed = true;
      updateData.creator_signed_at = new Date().toISOString();
    } else {
      updateData.partner_signed = true;
      updateData.partner_signed_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from("cofounder_trial_agreements")
      .update(updateData)
      .eq("id", agreementId);

    if (error) return { data: null, error: error.message };
    revalidatePath(`/dashboard/sandbox/${trialId}`);
    return { data: { success: true }, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || "Failed to sign agreement" };
  }
}

