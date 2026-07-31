"use client";

import { useEffect, useState } from "react";
import { History, MessageSquare, Rocket, DollarSign } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatDistanceToNow } from "date-fns";

interface ActivityTimelineProps {
  userId: string;
}

export function ActivityTimeline({ userId }: ActivityTimelineProps) {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchActivity = async () => {
      setLoading(true);
      const { data: posts } = await supabase
        .from("posts")
        .select("id, content, type, created_at")
        .eq("author_id", userId)
        .order("created_at", { ascending: false })
        .limit(10);

      if (posts) {
        setActivities(posts);
      }
      setLoading(false);
    };

    fetchActivity();
  }, [userId, supabase]);

  if (loading) {
    return <div className="text-center text-xs text-muted-foreground py-6">Loading activity timeline...</div>;
  }

  return (
    <div className="rounded-[2rem] border border-border/80 bg-card p-6 text-left shadow-sm space-y-4">
      <h3 className="font-display text-sm font-bold text-foreground flex items-center gap-2">
        <History className="h-4.5 w-4.5 text-blue-600" />
        <span>Recent Activity</span>
      </h3>

      <div className="relative border-l border-border/70 pl-5 ml-2.5 space-y-5 py-1">
        {activities.length === 0 ? (
          <div className="text-xs text-muted-foreground/60 py-4 -ml-5 text-center">No recent activities recorded.</div>
        ) : (
          activities.map((act) => {
            const isLaunch = act.type === "launch";
            return (
              <div key={act.id} className="relative">
                <span className="absolute -left-[26px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full bg-background border-2 border-blue-500" />
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                    {isLaunch ? (
                      <span className="flex items-center gap-1 text-orange-500"><Rocket className="h-3 w-3" /> Launch Day</span>
                    ) : act.type === "mrr" || act.type === "milestone" ? (
                      <span className="flex items-center gap-1 text-emerald-500"><DollarSign className="h-3 w-3" /> MRR Milestone</span>
                    ) : (
                      <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400"><MessageSquare className="h-3 w-3" /> Post Update</span>
                    )}
                    <span>•</span>
                    <span>{formatDistanceToNow(new Date(act.created_at))} ago</span>
                  </div>
                  <p className="text-xs text-foreground/90 font-medium leading-relaxed max-w-xl">
                    {act.content}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
