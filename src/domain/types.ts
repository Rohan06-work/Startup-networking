export type FilterParams = {
  search?: string;
  industry?: string;
  stage?: string;
  location?: string;
  is_remote?: boolean;
  type?: string;
  page?: number;
  limit?: number;
};

export type PaginatedResult<T> = {
  data: T[];
  count: number;
  hasMore: boolean;
};

export type ActionResult<T = void> =
  | { data: T; error: null }
  | { data: null; error: string };
