import { communityRepository, profileRepository } from "@/src/config/dependencies";
import { createClient } from "@/lib/supabase/server";
import { ChannelList } from "@/components/community/ChannelList";
import { ChatWindow } from "@/components/community/ChatWindow";
import { Hash, MessageSquare, Plus, Radio, Users } from "lucide-react";
import Link from "next/link";

export default async function CommunityPage({
  searchParams
}: {
  searchParams: Promise<{ channel?: string }>
}) {
  const resolvedSearchParams = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const profile = await profileRepository.getProfileById(user.id);
  const channels = await communityRepository.getChannels();
  
  const currentChannelSlug = resolvedSearchParams.channel || channels[0]?.slug;
  const currentChannel = channels.find(c => c.slug === currentChannelSlug) || channels[0];
  const channelCount = channels.length;
  const categoryCount = new Set(channels.map((channel) => channel.category)).size;

  return (
    <div className="flex h-full min-h-[calc(100vh-96px)] flex-col overflow-hidden px-3 pb-4 sm:px-5 lg:px-8">
      <div className="mb-4 rounded-2xl border border-border/80 bg-card/75 p-4 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.22)] backdrop-blur-xl sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 text-left">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400">
              <Radio className="h-3.5 w-3.5" />
              Community Live
            </div>
            <h1 className="font-display text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              Founder Community
            </h1>
            <p className="mt-1 max-w-2xl text-sm font-medium text-muted-foreground">
              High-signal channels for shipping updates, hiring asks, GTM experiments, and warm founder help.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:min-w-[360px]">
            <div className="rounded-xl border border-border/80 bg-background/45 p-3 text-left">
              <Hash className="mb-2 h-4 w-4 text-blue-600 dark:text-blue-400" />
              <p className="font-display text-xl font-black text-foreground">{channelCount}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Channels</p>
            </div>
            <div className="rounded-xl border border-border/80 bg-background/45 p-3 text-left">
              <Users className="mb-2 h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <p className="font-display text-xl font-black text-foreground">{categoryCount}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Rooms</p>
            </div>
            <Link
              href="/dashboard/communities"
              className="rounded-xl border border-border/80 bg-background/45 p-3 text-left transition-colors hover:border-blue-500/30 hover:bg-blue-500/5"
            >
              <Plus className="mb-2 h-4 w-4 text-violet-600 dark:text-violet-400" />
              <p className="font-display text-xl font-black text-foreground">Circles</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Browse</p>
            </Link>
          </div>
        </div>
      </div>

      <div className="mb-3 flex gap-2 overflow-x-auto pb-1 md:hidden">
        {channels.map((channel) => (
          <Link
            key={channel.id}
            href={`/dashboard/community?channel=${channel.slug}`}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
              currentChannel?.id === channel.id
                ? "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-400"
                : "border-border/80 bg-card/70 text-muted-foreground"
            }`}
          >
            <Hash className="h-3.5 w-3.5" />
            {channel.name}
          </Link>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 overflow-hidden rounded-2xl border border-border/80 bg-card/50 shadow-[0_24px_60px_-46px_rgba(15,23,42,0.4)] backdrop-blur-xl md:grid-cols-[280px_minmax(0,1fr)]">
        <div className="hidden min-h-0 border-r border-border/70 md:flex md:flex-col">
          <ChannelList channels={channels} currentChannel={currentChannel} />
        </div>

        <div className="flex min-h-0 min-w-0 flex-col">
          {currentChannel ? (
            <ChatWindow channel={currentChannel} user={profile} />
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-center">
              <div>
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-muted/50">
                  <MessageSquare className="h-7 w-7 text-muted-foreground" />
                </div>
                <p className="font-display text-lg font-black text-foreground">No channel selected</p>
                <p className="mt-1 text-sm text-muted-foreground">Create or select a channel to start the conversation.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
