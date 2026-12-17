"use client";

import { useEffect, useState } from "react";
import { searchMentionProfiles } from "@/lib/actions/message-premium.actions";
import { Avatar } from "@/components/shared/Avatar";

interface MentionAutocompleteProps {
  query: string;
  onSelect: (username: string) => void;
}

export function MentionAutocomplete({ query, onSelect }: MentionAutocompleteProps) {
  const [profiles, setProfiles] = useState<Array<{ id: string; username: string; full_name: string | null; avatar_url: string | null }>>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let active = true;
    const fetchProfiles = async () => {
      setLoading(true);
      const res = await searchMentionProfiles(query);
      if (active && res.data) {
        setProfiles(res.data);
        setActiveIndex(0);
      }
      setLoading(false);
    };

    const timer = setTimeout(() => {
      fetchProfiles();
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  // Handle keyboard events passed from parent input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (profiles.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % profiles.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + profiles.length) % profiles.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        onSelect(profiles[activeIndex].username);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [profiles, activeIndex, onSelect]);

  if (profiles.length === 0 && !loading) return null;

  return (
    <div className="absolute bottom-full left-0 z-50 mb-1 max-h-48 w-60 overflow-y-auto rounded-xl border border-border/80 bg-background/95 p-1.5 shadow-depth-2 backdrop-blur-md animate-scale-in">
      {loading && profiles.length === 0 ? (
        <div className="px-3 py-2 text-xs text-muted-foreground">Searching...</div>
      ) : (
        profiles.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect(p.username)}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs transition-all ${
              idx === activeIndex
                ? "bg-blue-600 text-white shadow-xs"
                : "hover:bg-secondary/60 text-foreground"
            }`}
          >
            <Avatar src={p.avatar_url} name={p.full_name ?? p.username} size="xs" />
            <div className="flex-1 min-w-0">
              <p className="font-bold truncate leading-none mb-0.5">
                {p.full_name || p.username}
              </p>
              <p className={`text-[10px] truncate leading-none ${idx === activeIndex ? "text-blue-100" : "text-muted-foreground"}`}>
                @{p.username}
              </p>
            </div>
          </button>
        ))
      )}
    </div>
  );
}
