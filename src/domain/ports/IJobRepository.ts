import { JobWithStartup } from "../entities/Job";
import { FilterParams, PaginatedResult } from "../types";

export interface IJobRepository {
  getJobs(filters: FilterParams): Promise<PaginatedResult<JobWithStartup>>;
  getJobById(id: string): Promise<JobWithStartup | null>;
  getJobsByStartup(startupId: string): Promise<any[]>;
  getUserApplication(jobId: string, userId: string): Promise<any>;
  getOpenJobsCount(): Promise<number>;
}
