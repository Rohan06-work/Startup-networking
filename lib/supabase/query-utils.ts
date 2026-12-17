import { cache } from "react";
import { PostgrestError } from "@supabase/supabase-js";

export class QueryError extends Error {
  constructor(message: string, public originalError?: PostgrestError | unknown) {
    super(message);
    this.name = "QueryError";
  }
}

export function handleQueryError(error: PostgrestError | Error | unknown, context: string): never {
  console.error(`[Query Error] ${context}:`, error);
  throw new QueryError(`Failed to ${context}`, error);
}

/**
 * A generic wrapper to cache Supabase queries per-request using React's cache.
 */
export function createCachedQuery<TArgs extends any[], TResult>(
  queryFn: (...args: TArgs) => Promise<TResult>
): (...args: TArgs) => Promise<TResult> {
  return cache(queryFn);
}
