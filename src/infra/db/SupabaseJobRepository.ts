import { createClient } from "@/lib/supabase/server";
import { IJobRepository } from "../../domain/ports/IJobRepository";
import { JobWithStartup } from "../../domain/entities/Job";
import { FilterParams, PaginatedResult } from "../../domain/types";

const JOB_SELECT = `
  *,
  startup:startups!startup_id!inner(id, slug, name, logo_url, stage, team_size, industry),
  tags:job_tags!job_id(tag:tags(*)),
  application_count:applications(count)
` as const;

function extractCount(value: unknown): number {
  if (typeof value === "number") return value;
  if (Array.isArray(value)) {
    const first = value[0] as { count?: unknown } | undefined;
    return typeof first?.count === "number" ? first.count : 0;
  }
  if (value && typeof value === "object" && "count" in value) {
    const count = (value as { count?: unknown }).count;
    return typeof count === "number" ? count : 0;
  }
  return 0;
}

function normalizeJob(job: any): JobWithStartup {
  return {
    ...job,
    tags: job.tags?.map((item: any) => item?.tag).filter(Boolean) ?? [],
    application_count: extractCount(job.application_count),
  } as JobWithStartup;
}

export class SupabaseJobRepository implements IJobRepository {
  async getJobs(filters: FilterParams): Promise<PaginatedResult<JobWithStartup>> {
    const supabase = await createClient();
    const {
      search,
      is_remote,
      type,
      location,
      salary_min,
      equity_min,
      stage,
      skills,
      sort_by = "newest",
      page = 1,
      limit = 20,
    } = filters;
    const from = (page - 1) * limit;

    let query = supabase
      .from("jobs")
      .select(JOB_SELECT, { count: "exact" })
      .eq("status", "open");

    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }
    if (is_remote !== undefined) query = query.eq("is_remote", is_remote);
    if (type) query = query.eq("type", type);
    if (location) query = query.ilike("location", `%${location}%`);

    if (salary_min !== undefined && salary_min > 0) {
      query = query.or(`salary_max.gte.${salary_min},salary_min.gte.${salary_min}`);
    }
    if (equity_min !== undefined && equity_min > 0) {
      query = query.or(`equity_max.gte.${equity_min},equity_min.gte.${equity_min}`);
    }
    if (stage) {
      query = query.eq("startup.stage", stage);
    }

    // Sort options
    if (sort_by === "salary_desc") {
      query = query.order("salary_max", { ascending: false, nullsFirst: false });
    } else if (sort_by === "equity_desc") {
      query = query.order("equity_max", { ascending: false, nullsFirst: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    if (skills && skills.length > 0) {
      const { data: tagData } = await supabase
        .from("tags")
        .select("id")
        .in("name", skills);
      
      if (tagData && tagData.length > 0) {
        const tagIds = tagData.map((t) => t.id);
        const { data: jobTagData } = await supabase
          .from("job_tags")
          .select("job_id")
          .in("tag_id", tagIds);
        const jobIds = (jobTagData || []).map((jt) => jt.job_id);
        if (jobIds.length > 0) {
          query = query.in("id", jobIds);
        } else {
          query = query.in("id", ["00000000-0000-0000-0000-000000000000"]);
        }
      } else {
        query = query.in("id", ["00000000-0000-0000-0000-000000000000"]);
      }
    }

    query = query.range(from, from + limit - 1);

    const { data, error, count } = await query;
    if (error) throw new Error(error.message);

    let resultJobs = ((data ?? []) as any[]).map(normalizeJob);

    return {
      data: resultJobs,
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
    return normalizeJob(data);
  }

  async getJobsByStartup(startupId: string): Promise<any[]> {
    const supabase = await createClient();
    const { data } = await supabase
      .from("jobs")
      .select("*, application_count:applications(count)")
      .eq("startup_id", startupId)
      .order("created_at", { ascending: false });
    return ((data ?? []) as any[]).map((job) => ({
      ...job,
      application_count: extractCount(job.application_count),
    }));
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

  async getOpenJobsCount(): Promise<number> {
    const supabase = await createClient();
    const { count, error } = await supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("status", "open");

    if (error) throw new Error(error.message);
    return count || 0;
  }
}
