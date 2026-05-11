import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { truncate, cn } from "@/lib/utils/helpers";
import type { FounderWithDetails } from "@/types/app.types";

interface FounderCardProps {
  founder: FounderWithDetails;
  className?: string;
}

export function FounderCard({ founder, className }: FounderCardProps) {
  return (
    <Link
      href={`/founders/${founder.username}`}
      className={cn(
        "group flex flex-col items-center rounded-2xl border bg-card p-6 text-center transition-all hover:shadow-md hover:-translate-y-0.5",
        className
      )}
    >
      <Avatar
        src={founder.avatar_url}
        name={founder.full_name}
        size="lg"
        className="ring-2 ring-background"
      />

      <div className="mt-3">
        <h3 className="font-semibold text-foreground group-hover:text-brand-600 transition-colors">
          {founder.full_name ?? founder.username}
        </h3>
        <p className="text-sm text-muted-foreground">@{founder.username}</p>
      </div>

      {founder.location && (
        <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          {founder.location}
        </div>
      )}

      {founder.bio && (
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed line-clamp-2">
          {truncate(founder.bio, 100)}
        </p>
      )}

      {/* Startups */}
      {founder.startups?.length > 0 && (
        <div className="mt-3 flex -space-x-2">
          {founder.startups.slice(0, 3).map((s: { startup: { id: string; logo_url: string | null; name: string; slug: string } }) => (
            <div
              key={s.startup.id}
              className="relative h-7 w-7 overflow-hidden rounded-full border-2 border-background bg-muted"
            >
              {s.startup.logo_url ? (
                <Image
                  src={s.startup.logo_url}
                  alt={s.startup.name}
                  fill
                  className="object-cover"
                  sizes="28px"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-bold text-brand-600">
                  {s.startup.name[0]}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {founder.tags?.length > 0 && (
        <div className="mt-3 flex flex-wrap justify-center gap-1">
          {founder.tags.slice(0, 3).map((t: { tag: { id: string; name: string } }) => (
            <Badge key={t.tag.id} variant="outline" className="text-xs">
              {t.tag.name}
            </Badge>
          ))}
        </div>
      )}

      {founder.open_to_connect && (
        <Badge variant="success" className="mt-3 text-xs">
          Open to connect
        </Badge>
      )}
    </Link>
  );
}
