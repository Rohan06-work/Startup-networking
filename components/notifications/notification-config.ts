import {
  Bell,
  Briefcase,
  CheckCheck,
  MessageSquare,
  Rocket,
  Sparkles,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import type { NotificationType } from "@/types/notification.types";

export interface NotificationVisualConfig {
  icon: LucideIcon;
  label: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
}

export const NOTIFICATION_VISUALS: Record<
  NotificationType,
  NotificationVisualConfig
> = {
  connection_request: {
    icon: UserPlus,
    label: "Connection request",
    colorClass: "text-blue-600 dark:text-blue-400",
    bgClass: "bg-blue-500/10",
    borderClass: "border-blue-500/20",
  },
  connection_accepted: {
    icon: CheckCheck,
    label: "Connection accepted",
    colorClass: "text-emerald-600 dark:text-emerald-400",
    bgClass: "bg-emerald-500/10",
    borderClass: "border-emerald-500/20",
  },
  job_application: {
    icon: Briefcase,
    label: "Job application",
    colorClass: "text-violet-600 dark:text-violet-400",
    bgClass: "bg-violet-500/10",
    borderClass: "border-violet-500/20",
  },
  application_update: {
    icon: Briefcase,
    label: "Application update",
    colorClass: "text-indigo-600 dark:text-indigo-400",
    bgClass: "bg-indigo-500/10",
    borderClass: "border-indigo-500/20",
  },
  new_message: {
    icon: MessageSquare,
    label: "New message",
    colorClass: "text-amber-600 dark:text-amber-400",
    bgClass: "bg-amber-500/10",
    borderClass: "border-amber-500/20",
  },
  startup_follow: {
    icon: Rocket,
    label: "New follower",
    colorClass: "text-rose-600 dark:text-rose-400",
    bgClass: "bg-rose-500/10",
    borderClass: "border-rose-500/20",
  },
  new_post: {
    icon: MessageSquare,
    label: "New post",
    colorClass: "text-sky-600 dark:text-sky-400",
    bgClass: "bg-sky-500/10",
    borderClass: "border-sky-500/20",
  },
  build_log_update: {
    icon: Rocket,
    label: "Build update",
    colorClass: "text-fuchsia-600 dark:text-fuchsia-400",
    bgClass: "bg-fuchsia-500/10",
    borderClass: "border-fuchsia-500/20",
  },
  match_suggestion: {
    icon: Sparkles,
    label: "Partner suggestion",
    colorClass: "text-amber-600 dark:text-amber-400",
    bgClass: "bg-amber-500/10",
    borderClass: "border-amber-500/20",
  },
  event_reminder: {
    icon: Bell,
    label: "Event reminder",
    colorClass: "text-cyan-600 dark:text-cyan-400",
    bgClass: "bg-cyan-500/10",
    borderClass: "border-cyan-500/20",
  },
  product_update: {
    icon: Sparkles,
    label: "Product update",
    colorClass: "text-blue-600 dark:text-blue-400",
    bgClass: "bg-blue-500/10",
    borderClass: "border-blue-500/20",
  },
  billing_notice: {
    icon: Briefcase,
    label: "Billing notice",
    colorClass: "text-orange-600 dark:text-orange-400",
    bgClass: "bg-orange-500/10",
    borderClass: "border-orange-500/20",
  },
  security_notice: {
    icon: Bell,
    label: "Security notice",
    colorClass: "text-red-600 dark:text-red-400",
    bgClass: "bg-red-500/10",
    borderClass: "border-red-500/20",
  },
};

export const DEFAULT_NOTIFICATION_VISUAL: NotificationVisualConfig = {
  icon: Bell,
  label: "Notification",
  colorClass: "text-slate-600 dark:text-zinc-400",
  bgClass: "bg-slate-500/10",
  borderClass: "border-slate-500/20",
};
