"use client";

import { Channel } from "@/src/domain/entities/Channel";
import { Hash, Lock, Plus, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface ChannelListProps {
  channels: Channel[];
  currentChannel?: Channel;
}

export function ChannelList({ channels, currentChannel }: ChannelListProps) {
  const categories = Array.from(new Set(channels.map(c => c.category)));

  return (
    <div className="flex-1 flex flex-col p-4 overflow-y-auto custom-scrollbar">
      <div className="flex items-center justify-between mb-8 px-2">
        <h2 className="text-sm font-bold text-white uppercase tracking-widest">Channels</h2>
        <Button variant="ghost" size="icon" className="h-6 w-6 rounded-md hover:bg-white/5 text-muted-foreground hover:text-white">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-8">
        {categories.map(category => (
          <div key={category}>
            <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-3 px-2 flex items-center justify-between group">
              {category}
              <Plus className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" />
            </h3>
            <div className="space-y-1">
              {channels.filter(c => c.category === category).map(channel => (
                <Link
                  key={channel.id}
                  href={`/dashboard/community?channel=${channel.slug}`}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all group ${
                    currentChannel?.id === channel.id
                      ? "bg-brand-500/20 text-brand-400"
                      : "text-muted-foreground hover:text-zinc-200 hover:bg-white/5"
                  }`}
                >
                  {channel.is_private ? (
                    <Lock className="h-4 w-4 opacity-70" />
                  ) : (
                    <Hash className={`h-4 w-4 ${currentChannel?.id === channel.id ? "text-brand-400" : "text-muted-foreground group-hover:text-zinc-400"}`} />
                  )}
                  {channel.name}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-6 border-t border-white/5">
        <Button variant="ghost" className="w-full justify-start gap-3 rounded-xl text-muted-foreground hover:text-white hover:bg-white/5 font-medium px-3">
          <Settings className="h-4 w-4" /> Community Settings
        </Button>
      </div>
    </div>
  );
}
