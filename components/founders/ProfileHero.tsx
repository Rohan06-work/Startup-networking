"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Avatar } from "@/components/shared/Avatar";
import { UserCheck, ShieldCheck, Mail, MessageSquare, MoreHorizontal, Settings, Edit3, Share2, GraduationCap, PlusCircle, Check, Flag } from "lucide-react";
import { Profile } from "@/src/domain/entities/Profile";
import { cn } from "@/lib/utils";

interface ProfileHeroProps {
  profile: Profile & { connection_status?: string; is_online?: boolean };
  currentUserId?: string;
  onConnect?: () => void;
  onMessage?: () => void;
  onAddEducation?: () => void;
  onOpenPostComposer?: () => void;
}

export function ProfileHero({ profile, currentUserId, onConnect, onMessage, onAddEducation, onOpenPostComposer }: ProfileHeroProps) {
  const isOwn = profile.id === currentUserId;
  const isOnline = profile.is_online || false;
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="relative rounded-[2.5rem] border border-border/80 bg-card overflow-hidden shadow-depth-2 animate-blur-in text-left">
      {/* Cover Image Background */}
      <div className="h-44 w-full relative bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
        {profile.cover_image_url ? (
          <Image
            src={profile.cover_image_url}
            alt="Profile Cover"
            fill
            priority
            sizes="(max-width: 1200px) 100vw, 1200px"
            className="object-cover opacity-85"
          />
        ) : (
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        )}

        {/* LinkedIn-style 3-Dot Options Button */}
        <div className="absolute top-4 right-4 z-20">
          <button
            type="button"
            onClick={() => setShowMenu((prev) => !prev)}
            aria-label="Profile Options Menu"
            className="p-2.5 rounded-full bg-slate-900/70 hover:bg-slate-900/90 text-white backdrop-blur-md border border-white/25 shadow-lg transition-all active:scale-95"
          >
            <MoreHorizontal className="h-4.5 w-4.5" />
          </button>

          {/* Dropdown Menu */}
          {showMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-border/80 bg-card/95 p-1.5 shadow-2xl backdrop-blur-md z-30 text-left animate-in fade-in-50 zoom-in-95 duration-150">
              {isOwn ? (
                <>
                  <Link
                    href="/dashboard/settings?tab=profile"
                    onClick={() => setShowMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-foreground hover:bg-muted rounded-xl transition-colors"
                  >
                    <Edit3 className="h-4 w-4 text-blue-500" />
                    <span>Edit Profile &amp; Header</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      onAddEducation?.();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-foreground hover:bg-muted rounded-xl transition-colors"
                  >
                    <GraduationCap className="h-4 w-4 text-indigo-500" />
                    <span>Add Qualifications</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      onOpenPostComposer?.();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-foreground hover:bg-muted rounded-xl transition-colors"
                  >
                    <PlusCircle className="h-4 w-4 text-emerald-500" />
                    <span>Share Update / Post</span>
                  </button>
                  <Link
                    href="/dashboard/settings"
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-foreground hover:bg-muted rounded-xl transition-colors border-t border-border/40 mt-1 pt-2"
                  >
                    <Settings className="h-4 w-4 text-slate-500" />
                    <span>Account Settings</span>
                  </Link>
                </>
              ) : null}
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-foreground hover:bg-muted rounded-xl transition-colors"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Share2 className="h-4 w-4 text-amber-500" />}
                <span>{copied ? "Link Copied!" : "Copy Profile Link"}</span>
              </button>
              {!isOwn && (
                <button
                  type="button"
                  onClick={() => setShowMenu(false)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors border-t border-border/40 mt-1 pt-2"
                >
                  <Flag className="h-4 w-4 text-rose-500" />
                  <span>Report Profile</span>
                </button>
              )}
            </div>
          )}
        </div>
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
              <span title="Trusted Builder">
                <ShieldCheck className="h-5.5 w-5.5 text-blue-500 fill-blue-500/10" />
              </span>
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
