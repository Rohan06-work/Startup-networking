import type { Metadata } from "next";
import { Search, SlidersHorizontal } from "lucide-react";
import { globalSearch } from "@/lib/actions/search.actions";
import type { SearchEntityType } from "@/lib/search/contracts";
import { SearchResultCard } from "@/components/search/SearchResultCard";
import { isFeatureEnabled } from "@/lib/launch/feature-flags";

export const metadata: Metadata = {
  title: "Discover | StartupSync",
  description: "Search trusted founders, startups, roles, and community posts.",
};

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const searchEnabled = await isFeatureEnabled("advanced_search");
  if (!searchEnabled) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <h1 className="font-display text-3xl font-black text-foreground">Discover is temporarily unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">The feature is paused while we tune search quality.</p>
      </div>
    );
  }
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const requestedTypes =
    typeof params.types === "string"
      ? params.types.split(",")
      : ["profile", "startup", "job", "post"];
  const types = requestedTypes.filter((type): type is SearchEntityType =>
    ["profile", "startup", "job", "post"].includes(type),
  );
  const cursor = typeof params.cursor === "string" ? params.cursor : undefined;
  const remote =
    params.remote === "true" ? true : params.remote === "false" ? false : undefined;
  const compensationMin =
    typeof params.compensation === "string" && params.compensation
      ? Number(params.compensation)
      : undefined;

  const result =
    query.length >= 2
      ? await globalSearch({
          query,
          types: types.length ? types : ["profile", "startup", "job", "post"],
          filters: {
            location: typeof params.location === "string" ? params.location : undefined,
            industry: typeof params.industry === "string" ? params.industry : undefined,
            stage: typeof params.stage === "string" ? (params.stage as any) : undefined,
            remote,
            compensationMin:
              Number.isFinite(compensationMin) ? compensationMin : undefined,
            skills:
              typeof params.skills === "string"
                ? params.skills.split(",").map((value) => value.trim()).filter(Boolean)
                : undefined,
          },
          cursor,
          limit: 20,
        })
      : { data: null, error: null };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="rounded-3xl border border-border/80 bg-card/80 p-6">
        <div className="flex items-center gap-3">
          <span className="rounded-2xl bg-blue-500/10 p-3 text-blue-600">
            <Search className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-3xl font-black text-foreground">Discover</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Search founders, startups, jobs, and useful community knowledge.
            </p>
          </div>
        </div>

        <form action="/dashboard/search" className="mt-6 grid gap-3 lg:grid-cols-6">
          <label className="lg:col-span-2">
            <span className="sr-only">Search query</span>
            <input
              name="q"
              defaultValue={query}
              minLength={2}
              required
              placeholder="Search the ecosystem"
              className={fieldClass}
            />
          </label>
          <input name="location" defaultValue={typeof params.location === "string" ? params.location : ""} placeholder="Location" className={fieldClass} />
          <input name="industry" defaultValue={typeof params.industry === "string" ? params.industry : ""} placeholder="Industry" className={fieldClass} />
          <select name="stage" defaultValue={typeof params.stage === "string" ? params.stage : ""} className={fieldClass}>
            <option value="">Any stage</option>
            <option value="idea">Idea</option>
            <option value="pre-seed">Pre-seed</option>
            <option value="seed">Seed</option>
            <option value="series-a">Series A</option>
            <option value="series-b">Series B</option>
            <option value="growth">Growth</option>
          </select>
          <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-black text-white">
            <SlidersHorizontal className="h-4 w-4" /> Search
          </button>

          <div className="flex flex-wrap gap-2 lg:col-span-6">
            <input type="hidden" name="types" value={types.join(",")} />
            <select name="remote" defaultValue={typeof params.remote === "string" ? params.remote : ""} className={smallFieldClass}>
              <option value="">Remote or onsite</option>
              <option value="true">Remote only</option>
              <option value="false">Onsite only</option>
            </select>
            <input name="compensation" type="number" min="0" step="10000" defaultValue={typeof params.compensation === "string" ? params.compensation : ""} placeholder="Minimum salary" className={smallFieldClass} />
            <input name="skills" defaultValue={typeof params.skills === "string" ? params.skills : ""} placeholder="Skills, comma separated" className={smallFieldClass} />
          </div>
        </form>
      </header>

      {result.error && (
        <p role="alert" className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm font-bold text-red-600">
          {result.error}
        </p>
      )}

      <section className="mt-6 grid gap-4 lg:grid-cols-2" aria-live="polite">
        {result.data?.items.map((item) => <SearchResultCard key={`${item.type}-${item.id}`} item={item} />)}
      </section>

      {query.length >= 2 && result.data?.items.length === 0 && (
        <div className="mt-6 rounded-3xl border border-dashed border-border p-12 text-center">
          <p className="font-black text-foreground">No matches found</p>
          <p className="mt-1 text-sm text-muted-foreground">Try a broader term or remove a filter.</p>
        </div>
      )}

      {result.data?.nextCursor && (
        <a
          href={buildNextHref(params, result.data.nextCursor)}
          className="mx-auto mt-8 flex min-h-11 w-fit items-center rounded-xl border border-border px-5 text-sm font-black text-foreground"
        >
          Load more results
        </a>
      )}
    </div>
  );
}

function buildNextHref(
  params: Record<string, string | string[] | undefined>,
  cursor: string,
) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string" && key !== "cursor") search.set(key, value);
  }
  search.set("cursor", cursor);
  return `/dashboard/search?${search.toString()}`;
}

const fieldClass =
  "min-h-11 w-full rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground";
const smallFieldClass =
  "min-h-11 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground";
