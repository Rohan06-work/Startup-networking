import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Globe, MapPin, Linkedin, Twitter } from "lucide-react";
import { getProfileByUsername } from "@/lib/queries/founder.queries";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { ConnectButton } from "./connect-button";

interface Props { params: Promise<{ username: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const profile = await getProfileByUsername(username);
  if (!profile) return { title: "Not Found" };
  return { title: profile.full_name ?? username };
}

export default async function FounderProfilePage({ params }: Props) {
  const { username } = await params;
  const founder = await getProfileByUsername(username);
  if (!founder) notFound();

  const currentUser = await getCurrentUser();
  const isOwnProfile = currentUser?.id === founder.id;

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <div className="flex flex-col items-center text-center">
        <Avatar src={founder.avatar_url} name={founder.full_name} size="xl" />
        <h1 className="mt-4 text-2xl font-bold">{founder.full_name}</h1>
        <p className="text-sm text-muted-foreground">@{founder.username}</p>

        {founder.location && <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{founder.location}</p>}

        <div className="mt-4 flex gap-3">
          {founder.linkedin_url && <a href={founder.linkedin_url} target="_blank" rel="noopener noreferrer" className="rounded-lg border p-2 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"><Linkedin className="h-4 w-4" /></a>}
          {founder.twitter_handle && <a href={`https://x.com/${founder.twitter_handle}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border p-2 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"><Twitter className="h-4 w-4" /></a>}
          {founder.website && <a href={founder.website} target="_blank" rel="noopener noreferrer" className="rounded-lg border p-2 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"><Globe className="h-4 w-4" /></a>}
        </div>

        {!isOwnProfile && currentUser && <div className="mt-4"><ConnectButton founderId={founder.id} /></div>}
        {isOwnProfile && <Link href="/settings" className="mt-4 rounded-xl border px-5 py-2 text-sm font-medium hover:bg-muted transition-colors">Edit profile</Link>}
      </div>

      {founder.bio && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold">About</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">{founder.bio}</p>
        </div>
      )}

      {founder.tags?.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold">Skills</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {founder.tags.map((t: { tag: { id: string; name: string } }) => <Badge key={t.tag.id} variant="outline">{t.tag.name}</Badge>)}
          </div>
        </div>
      )}

      {founder.open_to_connect && <Badge variant="success" className="mt-6">Open to connect</Badge>}
    </div>
  );
}
