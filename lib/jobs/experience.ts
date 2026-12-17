interface AppliedJobFilters {
  is_remote: boolean | undefined;
  type: string;
  location: string;
  salary_min: number;
  equity_min: number;
  stage: string;
  skills: string[];
  runway?: string;
  notice_period?: string;
}

export function getJobResultsLabel(count: number): string {
  return `${count} ${count === 1 ? "role" : "roles"}`;
}

export function getAppliedJobFilterCount(filters: AppliedJobFilters): number {
  return [
    filters.is_remote !== undefined,
    Boolean(filters.type),
    Boolean(filters.location),
    filters.salary_min > 0,
    filters.equity_min > 0,
    Boolean(filters.stage),
    filters.skills.length > 0,
    Boolean(filters.runway),
    Boolean(filters.notice_period),
  ].filter(Boolean).length;
}
