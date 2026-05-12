import { createClient } from "@/lib/supabase/server";
import { IProjectRepository } from "../../domain/ports/IProjectRepository";
import { Repository, RepositoryWithOwner } from "../../domain/entities/Repository";
import { PaginatedResult, FilterParams } from "../../domain/types";

const PROJECT_SELECT = `
  *,
  owner:profiles!repositories_owner_id_fkey(id, username, full_name, avatar_url)
` as const;

export class SupabaseProjectRepository implements IProjectRepository {
  async getProjects(filters: FilterParams): Promise<PaginatedResult<RepositoryWithOwner>> {
    const supabase = await createClient();
    const { page = 1, limit = 20, search } = filters;
    const from = (page - 1) * limit;

    let query = supabase
      .from("repositories")
      .select(PROJECT_SELECT, { count: "exact" })
      .order("stars_count", { ascending: false })
      .range(from, from + limit - 1);

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
    }

    const { data, error, count } = await query;
    if (error) throw new Error(error.message);

    return {
      data: (data ?? []) as unknown as RepositoryWithOwner[],
      count: count ?? 0,
      hasMore: from + limit < (count ?? 0),
    };
  }

  async getProjectById(id: string): Promise<RepositoryWithOwner | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("repositories")
      .select(PROJECT_SELECT)
      .eq("id", id)
      .single();

    if (error || !data) return null;
    return data as unknown as RepositoryWithOwner;
  }

  async getProjectBySlug(slug: string): Promise<RepositoryWithOwner | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("repositories")
      .select(PROJECT_SELECT)
      .eq("slug", slug)
      .single();

    if (error || !data) return null;
    return data as unknown as RepositoryWithOwner;
  }

  async createProject(data: Partial<Repository>): Promise<Repository> {
    const supabase = await createClient();
    const { data: project, error } = await supabase
      .from("repositories")
      .insert(data as any)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return project as Repository;
  }

  async updateProject(id: string, data: Partial<Repository>): Promise<Repository> {
    const supabase = await createClient();
    const { data: project, error } = await (supabase.from("repositories") as any)
      .update(data as any)
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return project as Repository;
  }

  async syncGithubData(id: string, githubData: any): Promise<Repository> {
    return this.updateProject(id, {
      stars_count: githubData.stargazers_count,
      forks_count: githubData.forks_count,
      language: githubData.language,
      description: githubData.description,
      updated_at: new Date().toISOString(),
    });
  }
}
