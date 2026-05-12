import { Repository, RepositoryWithOwner } from "../entities/Repository";
import { PaginatedResult, FilterParams } from "../types";

export interface IProjectRepository {
  getProjects(filters: FilterParams): Promise<PaginatedResult<RepositoryWithOwner>>;
  getProjectById(id: string): Promise<RepositoryWithOwner | null>;
  getProjectBySlug(slug: string): Promise<RepositoryWithOwner | null>;
  createProject(data: Partial<Repository>): Promise<Repository>;
  updateProject(id: string, data: Partial<Repository>): Promise<Repository>;
  syncGithubData(id: string, githubData: any): Promise<Repository>;
}
