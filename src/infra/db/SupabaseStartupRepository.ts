import { createClient } from "@/lib/supabase/server";
import { IStartupRepository } from "../../domain/ports/IStartupRepository";
import { StartupWithOwner } from "../../domain/entities/Startup";
import { FilterParams, PaginatedResult } from "../../domain/types";
import { isUuid } from "@/lib/routes/safe-redirect";
import { filterOutTestRecords } from "@/lib/moderation/demo-filter";

const STARTUP_SELECT = `
  *,
  owner:profiles!owner_id(id, username, full_name, avatar_url),
  tags:startup_tags!startup_id(tag:tags(*)),
  members:startup_members(count),
  open_jobs:jobs(count)
` as const;

export class SupabaseStartupRepository implements IStartupRepository {
  async getStartups(filters: FilterParams): Promise<PaginatedResult<StartupWithOwner>> {
    const supabase = await createClient();
    const { search, industry, stage, page = 1, limit = 20 } = filters;
    const from = (page - 1) * limit;

    let query = supabase
      .from("startups")
      .select(STARTUP_SELECT, { count: "exact" })
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .range(from, from + limit - 1);

    if (search) {
      query = query.or(`name.ilike.%${search}%,tagline.ilike.%${search}%`);
    }
    if (industry) query = query.eq("industry", industry);
    if (stage) query = query.eq("stage", stage);

    const { data, error, count } = await query;
    if (error) throw new Error(error.message);

    const normalized = ((data as any[]) ?? []).map(s => ({
      ...s,
      owner: (s as any).owner,
      tags: (s as any).tags?.map((t: any) => t.tag) ?? [],
      member_count: (s as any).members?.[0]?.count ?? 0,
      open_jobs_count: (s as any).open_jobs?.[0]?.count ?? 0,
    })) as unknown as StartupWithOwner[];

    const clean = filterOutTestRecords(normalized as any[]) as StartupWithOwner[];
    const removedCount = normalized.length - clean.length;
    const adjustedCount = Math.max(0, (count ?? 0) - removedCount);

    return {
      data: clean,
      count: adjustedCount,
      hasMore: from + limit < (count ?? 0),
    };
  }

  async getStartupById(idOrSlug: string): Promise<StartupWithOwner | null> {
    const supabase = await createClient();
    const trimmed = idOrSlug.trim();
    if (!trimmed) return null;

    if (isUuid(trimmed)) {
      const { data, error } = await supabase
        .from("startups")
        .select(STARTUP_SELECT)
        .eq("id", trimmed)
        .maybeSingle();

      if (!error && data) {
        const s = data as any;
        return {
          ...s,
          owner: s.owner,
          tags: s.tags?.map((t: any) => t.tag) ?? [],
          member_count: s.members?.[0]?.count ?? 0,
          open_jobs_count: s.open_jobs?.[0]?.count ?? 0,
        } as unknown as StartupWithOwner;
      }
    }

    return this.getStartupBySlug(trimmed);
  }

  async getStartupBySlug(slug: string): Promise<StartupWithOwner | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("startups")
      .select(STARTUP_SELECT)
      .eq("slug", slug)
      .maybeSingle();

    if (error || !data) return null;
    const s = data as any;
    return {
      ...s,
      owner: s.owner,
      tags: s.tags?.map((t: any) => t.tag) ?? [],
      member_count: s.members?.[0]?.count ?? 0,
      open_jobs_count: s.open_jobs?.[0]?.count ?? 0,
    } as unknown as StartupWithOwner;
  }

  async getStartupsByOwner(ownerId: string): Promise<any[]> {
    const supabase = await createClient();
    const { data } = await supabase
      .from("startups")
      .select("id, slug, name, logo_url, stage, is_published, created_at")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: false });
    return data ?? [];
  }

  async checkSlugAvailability(slug: string, excludeId?: string): Promise<boolean> {
    const supabase = await createClient();
    let query = supabase.from("startups").select("id").eq("slug", slug);
    if (excludeId) query = query.neq("id", excludeId);
    const { data } = await query.maybeSingle();
    return !data;
  }

  async createStartup(ownerId: string, data: any): Promise<any> {
    const supabase = await createClient();
    
    // Generate slug from name
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    
    const { data: startup, error } = await supabase
      .from("startups")
      .insert({
        owner_id: ownerId,
        name: data.name,
        slug: slug,
        tagline: data.tagline,
        description: data.description,
        industry: data.industry,
        stage: data.stage,
        is_published: data.is_published ?? false,
      } as any)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return startup;
  }
}
