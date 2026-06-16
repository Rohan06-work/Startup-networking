export type FilterParams = {
  search?: string;
  industry?: string;
  stage?: string;
  location?: string;
  is_remote?: boolean;
  type?: string;
  salary_min?: number;
  equity_min?: number;
  skills?: string[];
  sort_by?: "best_match" | "salary_desc" | "equity_desc" | "newest";
  page?: number;
  limit?: number;
  open?: boolean;
  startup?: boolean;
  tag?: string;
  sort?: string;
};

export type PaginatedResult<T> = {
  data: T[];
  count: number;
  hasMore: boolean;
};

export type ActionResult<T = void> =
  | { data: T; error: null }
  | { data: null; error: string };
