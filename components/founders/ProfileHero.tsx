"use client";

import { Avatar } from "@/components/shared/Avatar";
import { UserCheck, ShieldCheck, Mail, MessageSquare } from "lucide-react";
import { Profile } from "@/src/domain/entities/Profile";

interface ProfileHeroProps {
  profile: Profile & { connection_status?: string; is_online?: boolean };
  currentUserId?: string;
  onConnect?: () => void;
  onMessage?: () => void;
}

export function ProfileHero({ profile, currentUserId, onConnect, onMessage }: ProfileHeroProps) {
  const isOwn = profile.id === currentUserId;
  const isOnline = profile.is_online || false;

  return (
    <div className="relative rounded-[2.5rem] border border-border/80 bg-card overflow-hidden shadow-depth-2 animate-blur-in text-left">
      {/* Cover Image Background */}
      <div className="h-44 w-full relative bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
        {profile.cover_image_url ? (
          <img
            src={profile.cover_image_url}
            alt="Profile Cover"
            className="w-full h-full object-cover opacity-85"
          />
        ) : (
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        )}
      </div>

      {/* Main Profile Info Section */}
      <div className="px-8 pb-8 pt-0 relative flex flex-col md:flex-row gap-6 items-start md:items-end -mt-16 z-10">
        {/* Avatar with Presence Ring */}
        <div className="relative shrink-0">
          <Avatar
            src={profile.avatar_url}
            name={profile.full_name ?? profile.username}
            size="xl"
            className="h-28 w-28 rounded-full border-4 border-background ring-4 ring-transparent shadow-xl"
          />
          {/* Online Dot */}
          <span
            className={cn(
              "absolute bottom-1 right-1 h-5 w-5 rounded-full border-4 border-background",
              isOnline ? "bg-emerald-500" : "bg-slate-400"
            )}
          />
        </div>

        {/* Text Details */}
        <div className="flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-black text-foreground leading-none">
              {profile.full_name ?? profile.username}
            </h1>
            {profile.verification_status === "trusted" && (
              <ShieldCheck className="h-5.5 w-5.5 text-blue-500 fill-blue-500/10" title="Trusted Builder" />
            )}
          </div>
          
          <p className="text-sm text-foreground/80 font-bold max-w-xl">
            {profile.bio || "Building the future of startups."}
          </p>

          <p className="text-[10px] text-muted-foreground/80 font-bold flex items-center gap-1.5">
            {profile.city && profile.country ? (
              <span>📍 {profile.city}, {profile.country}</span>
            ) : (
              <span>📍 Silicon Valley, CA</span>
            )}
            <span>•</span>
            <span className="capitalize">{profile.role || "Builder"}</span>
          </p>
        </div>

        {/* CTA Actions */}
        {!isOwn && (
          <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0 shrink-0">
            <button
              onClick={onConnect}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-3 shadow-glow-blue transition-all active:scale-95"
            >
              <UserCheck className="h-4 w-4" />
              <span>Connect</span>
            </button>
            <button
              onClick={onMessage}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background hover:bg-secondary text-foreground font-bold text-xs px-5 py-3 transition-all active:scale-95"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Message</span>
            </button>
          </div>
        )}
      </div>

      {/* Profile Open-To Pills */}
      {profile.looking_for && profile.looking_for.length > 0 && (
        <div className="px-8 pb-6 pt-2 flex flex-wrap gap-1.5 border-t border-border/40">
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 self-center mr-2">Open to:</span>
          {profile.looking_for.map((tag) => (
            <span
              key={tag}
              className="text-[10px] font-black uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25 px-2.5 py-1 rounded-full leading-none transition-all hover:scale-102"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
