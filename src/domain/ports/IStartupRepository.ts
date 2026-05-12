import { StartupWithOwner } from "../entities/Startup";
import { FilterParams, PaginatedResult } from "../types";

export interface IStartupRepository {
  getStartups(filters: FilterParams): Promise<PaginatedResult<StartupWithOwner>>;
  getStartupById(id: string): Promise<StartupWithOwner | null>;
  getStartupBySlug(slug: string): Promise<StartupWithOwner | null>;
  getStartupsByOwner(ownerId: string): Promise<any[]>;
  checkSlugAvailability(slug: string, excludeId?: string): Promise<boolean>;
  createStartup(ownerId: string, data: Partial<StartupWithOwner>): Promise<any>;
}
