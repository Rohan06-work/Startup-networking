"use client";

import { motion } from "framer-motion";
import { Milestone } from "@/src/domain/entities/Milestone";
import { CheckCircle2, Rocket, Users, TrendingUp, DollarSign, Calendar } from "lucide-react";
import { format } from "date-fns";

const iconMap = {
  launch: Rocket,
  hiring: Users,
  revenue: TrendingUp,
  funding: DollarSign,
  milestone: CheckCircle2,
};

export function MilestoneTimeline({ milestones }: { milestones: Milestone[] }) {
  return (
    <div className="relative pl-8 space-y-12 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-brand-500 before:via-blue-500 before:to-transparent">
      {milestones.map((milestone, i) => {
        const Icon = iconMap[milestone.type] || CheckCircle2;
        
        return (
          <motion.div
            key={milestone.id}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="relative"
          >
            <div className="absolute -left-[29px] top-0 h-6 w-6 rounded-full bg-background border-2 border-brand-500 flex items-center justify-center shadow-[0_0_15px_rgba(var(--brand-500),0.3)] z-10">
              <Icon className="h-3 w-3 text-brand-400" />
            </div>
            
            <div className="glass-panel rounded-2xl p-6 border border-white/5 hover:border-brand-500/20 transition-all">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-bold text-foreground text-lg">{milestone.title}</h4>
                <div className="flex items-center gap-2 text-[10px] font-bold text-brand-400 uppercase tracking-widest bg-brand-500/10 px-2 py-1 rounded-md">
                  <Calendar className="h-3 w-3" />
                  {format(new Date(milestone.achieved_at), "MMM yyyy")}
                </div>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {milestone.description}
              </p>
            </div>
          </motion.div>
        );
      })}

      {milestones.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No milestones shared yet. Build in public to show your progress!
        </div>
      )}
    </div>
  );
}
