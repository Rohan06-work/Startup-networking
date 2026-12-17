"use client";

import { useEffect, useState } from "react";
import { ThumbsUp, Plus } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/helpers";

interface EndorsementSectionProps {
  userId: string;
  currentUserId: string;
  skills: string[];
}

export function EndorsementSection({ userId, currentUserId, skills = [] }: EndorsementSectionProps) {
  const [endorsements, setEndorsements] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    const fetchEndorsements = async () => {
      const { data } = await (supabase as any)
        .from("endorsements")
        .select("*, endorser:profiles(id, username, full_name, avatar_url)")
        .eq("endorsee_id", userId);
      if (data) setEndorsements(data);
    };
    fetchEndorsements();
  }, [userId, supabase]);

  const handleEndorse = async (skill: string) => {
    if (userId === currentUserId) return;

    const existing = endorsements.find((e) => e.endorser_id === currentUserId && e.skill === skill);
    if (existing) {
      const { error } = await (supabase as any)
        .from("endorsements")
        .delete()
        .eq("id", existing.id);
      if (!error) {
        setEndorsements((prev) => prev.filter((e) => e.id !== existing.id));
      }
    } else {
      const { data, error } = await (supabase as any)
        .from("endorsements")
        .insert({
          endorser_id: currentUserId,
          endorsee_id: userId,
          skill,
        })
        .select("*, endorser:profiles(id, username, full_name, avatar_url)")
        .single();
      if (!error && data) {
        setEndorsements((prev) => [...prev, data]);
      }
    }
  };

  return (
    <div className="rounded-[2rem] border border-border/80 bg-card p-6 text-left shadow-sm space-y-4">
      <h3 className="font-display text-sm font-bold text-foreground flex items-center gap-2">
        <ThumbsUp className="h-4.5 w-4.5 text-blue-600" />
        <span>Endorsements</span>
      </h3>

      <div className="space-y-3">
        {skills && skills.length > 0 ? (
          skills.map((skill) => {
            const skillEndorsements = endorsements.filter((e) => e.skill === skill);
            const hasEndorsed = skillEndorsements.some((e) => e.endorser_id === currentUserId);

            return (
              <div key={skill} className="flex items-center justify-between border-b border-border/40 pb-2.5 last:border-b-0 last:pb-0">
                <div className="space-y-1.5 flex-1 min-w-0 pr-4">
                  <span className="text-xs font-bold text-foreground block">{skill}</span>
                  {skillEndorsements.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <div className="flex -space-x-1.5 overflow-hidden">
                        {skillEndorsements.slice(0, 5).map((e) => (
                          <Avatar
                            key={e.id}
                            src={e.endorser?.avatar_url}
                            name={e.endorser?.full_name ?? e.endorser?.username}
                            size="xs"
                            className="h-5 w-5 border border-background shadow-xs shrink-0"
                          />
                        ))}
                      </div>
                      <span className="text-[10px] text-muted-foreground font-medium">
                        Endorsed by {skillEndorsements.length} co-founders
                      </span>
                    </div>
                  )}
                </div>

                {userId !== currentUserId && (
                  <button
                    onClick={() => handleEndorse(skill)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition-all border",
                      hasEndorsed
                        ? "bg-blue-600 border-blue-500 text-white shadow-glow-blue"
                        : "border-border hover:bg-secondary text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Plus className="h-3 w-3" /> Endorse
                  </button>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-xs text-muted-foreground/60 py-4 text-center">No skills listed yet.</div>
        )}
      </div>
    </div>
  );
}
