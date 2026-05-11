import type { Metadata } from "next";
import { getFounders } from "@/lib/queries/founder.queries";
import { FounderCard } from "@/components/founders/FounderCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Users, Search } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = { title: "Founders" };

interface Props { searchParams: Promise<{ search?: string; page?: string }> }

export default async function FoundersPage({ searchParams }: Props) {
  const params = await searchParams;
  const { data: founders, count, hasMore } = await getFounders({ search: params.search, page: Number(params.page) || 1 });

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="text-2xl font-bold">Founders</h1>
      <p className="mt-1 text-sm text-muted-foreground">{count} founders in the network</p>

      <form className="mt-6">
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input name="search" defaultValue={params.search} placeholder="Search founders…" className="w-full rounded-xl border bg-card pl-11 pr-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
      </form>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {founders.length > 0 ? (
          founders.map((f) => <FounderCard key={f.id} founder={f} />)
        ) : (
          <div className="col-span-full">
            <EmptyState icon={<Users className="h-6 w-6" />} title="No founders found" description="Try different search terms." />
          </div>
        )}
      </div>

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <Link href={`/founders?page=${(Number(params.page) || 1) + 1}${params.search ? `&search=${params.search}` : ""}`} className="rounded-xl border px-6 py-2.5 text-sm font-medium hover:bg-muted transition-colors">Load more</Link>
        </div>
      )}
    </div>
  );
}
