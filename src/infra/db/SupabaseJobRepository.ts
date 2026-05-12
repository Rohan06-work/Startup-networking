import { createClient } from "@/lib/supabase/server";
import { IJobRepository } from "../../domain/ports/IJobRepository";
import { JobWithStartup } from "../../domain/entities/Job";
import { FilterParams, PaginatedResult } from "../../domain/types";

const JOB_SELECT = `
  *,
  startup:startups!startup_id(id, slug, name, logo_url),
  tags:job_tags!job_id(tag:tags(*)),
  application_count:applications(count)
` as const;

export class SupabaseJobRepository implements IJobRepository {
  async getJobs(filters: FilterParams): Promise<PaginatedResult<JobWithStartup>> {
    const supabase = await createClient();
    const { search, is_remote, page = 1, limit = 20 } = filters;
    const from = (page - 1) * limit;

    let query = supabase
      .from("jobs")
      .select(JOB_SELECT, { count: "exact" })
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .range(from, from + limit - 1);

    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }
    if (is_remote !== undefined) query = query.eq("is_remote", is_remote);

    const { data, error, count } = await query;
    if (error) throw new Error(error.message);

    return {
      data: (data ?? []) as unknown as JobWithStartup[],
      count: count ?? 0,
      hasMore: from + limit < (count ?? 0),
    };
  }

  async getJobById(id: string): Promise<JobWithStartup | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("jobs")
      .select(JOB_SELECT)
      .eq("id", id)
      .single();
    if (error) return null;
    return data as unknown as JobWithStartup;
  }

  async getJobsByStartup(startupId: string): Promise<any[]> {
    const supabase = await createClient();
    const { data } = await supabase
      .from("jobs")
      .select("*, application_count:applications(count)")
      .eq("startup_id", startupId)
      .order("created_at", { ascending: false });
    return (data ?? []) as any[];
  }

  async getUserApplication(jobId: string, userId: string) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("applications")
      .select("*")
      .eq("job_id", jobId)
      .eq("applicant_id", userId)
      .maybeSingle();
    return data;
  }
}
