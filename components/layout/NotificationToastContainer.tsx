"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, UserPlus, Briefcase, MessageSquare, Rocket, CheckCheck, X, Sparkles } from "lucide-react";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { Avatar } from "@/components/shared/Avatar";
import { createClient } from "@/lib/supabase/client";

const TYPE_CONFIG: Record<
  string,
  { icon: typeof Bell; colorClass: string; bgClass: string; borderClass: string; label: string }
> = {
  connection_request: {
    icon: UserPlus,
    colorClass: "text-blue-500 dark:text-blue-400",
    bgClass: "bg-blue-500/10",
    borderClass: "border-blue-500/20",
    label: "Connection Request",
  },
  connection_accepted: {
    icon: CheckCheck,
    colorClass: "text-emerald-500 dark:text-emerald-400",
    bgClass: "bg-emerald-500/10",
    borderClass: "border-emerald-500/20",
    label: "Connection Accepted",
  },
  job_application: {
    icon: Briefcase,
    colorClass: "text-violet-500 dark:text-violet-400",
    bgClass: "bg-violet-500/10",
    borderClass: "border-violet-500/20",
    label: "Job Application",
  },
  application_update: {
    icon: Briefcase,
    colorClass: "text-indigo-500 dark:text-indigo-400",
    bgClass: "bg-indigo-500/10",
    borderClass: "border-indigo-500/20",
    label: "Application Update",
  },
  new_message: {
    icon: MessageSquare,
    colorClass: "text-amber-500 dark:text-amber-400",
    bgClass: "bg-amber-500/10",
    borderClass: "border-amber-500/20",
    label: "New Message",
  },
  startup_follow: {
    icon: Rocket,
    colorClass: "text-rose-500 dark:text-rose-400",
    bgClass: "bg-rose-500/10",
    borderClass: "border-rose-500/20",
    label: "New Follower",
  },
  new_post: {
    icon: MessageSquare,
    colorClass: "text-blue-500 dark:text-blue-400",
    bgClass: "bg-blue-500/10",
    borderClass: "border-blue-500/20",
    label: "New Post",
  },
  build_log_update: {
    icon: Rocket,
    colorClass: "text-indigo-500 dark:text-indigo-400",
    bgClass: "bg-indigo-500/10",
    borderClass: "border-indigo-500/20",
    label: "Build Update",
  },
  match_suggestion: {
    icon: Sparkles,
    colorClass: "text-amber-500 dark:text-amber-400",
    bgClass: "bg-amber-500/10",
    borderClass: "border-amber-500/20",
    label: "Partner Suggestion",
  },
};

export function NotificationToastContainer() {
  const { toasts, removeToast, markRead } = useNotificationStore();
  const router = useRouter();
  const supabase = createClient();

  return (
    <div className="fixed right-4 top-24 z-50 flex w-full max-w-sm flex-col gap-3 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const config = TYPE_CONFIG[toast.type] ?? {
            icon: Bell,
            colorClass: "text-slate-500 dark:text-zinc-400",
            bgClass: "bg-slate-500/10",
            borderClass: "border-slate-500/20",
            label: "Update",
          };
          const Icon = config.icon;
          const payload = toast.payload || {};

          // Auto-remove toast after 5 seconds
          return (
            <ToastItem
              key={toast.toastId}
              toast={toast}
              config={config}
              Icon={Icon}
              payload={payload}
              onClose={() => removeToast(toast.toastId)}
              onClick={async () => {
                removeToast(toast.toastId);
                await markRead(toast.id, supabase);

                // Navigate to related item
                const href =
                  toast.type === "new_message" && payload?.thread_id
                    ? `/dashboard/messages/${payload.thread_id}`
                    : (toast.type.includes("job") || toast.type.includes("application")) && payload?.job_id
                    ? `/dashboard/jobs/${payload.job_id}`
                    : toast.type === "new_post"
                    ? `/dashboard/feed`
                    : toast.type === "build_log_update"
                    ? `/dashboard/build-log`
                    : payload?.actor_username
                    ? `/dashboard/founders/${payload.actor_username}`
                    : "/dashboard/notifications";

                router.push(href);
              }}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}

interface ToastItemProps {
  toast: any;
  config: any;
  Icon: any;
  payload: any;
  onClose: () => void;
  onClick: () => void;
}

function ToastItem({ toast, config, Icon, payload, onClose, onClick }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 50, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 50, scale: 0.95, transition: { duration: 0.2 } }}
      className="pointer-events-auto flex w-full items-start gap-3 rounded-2xl border border-white/10 dark:border-border/80 bg-white/85 dark:bg-background/80 p-4 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] backdrop-blur-xl transition-all hover:border-white/20 dark:hover:border-border/80"
    >
      <div className="relative shrink-0 cursor-pointer" onClick={onClick}>
        {payload?.actor_avatar ? (
          <Avatar src={payload.actor_avatar} name={payload.actor_name} size="sm" />
        ) : (
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${config.bgClass} ${config.borderClass}`}>
            <Icon className={`h-5 w-5 ${config.colorClass}`} />
          </div>
        )}
        {payload?.actor_avatar && (
          <div className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-lg border border-white dark:border-zinc-950 ${config.bgClass} ${config.borderClass} shadow-sm`}>
            <Icon className={`h-3 w-3 ${config.colorClass}`} />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0 cursor-pointer text-left" onClick={onClick}>
        <p className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
          {config.label}
        </p>
        <p className="mt-1 text-sm font-semibold leading-relaxed text-slate-800 dark:text-zinc-200">
          <span className="font-extrabold text-slate-950 dark:text-white">{payload?.actor_name || "Someone"}</span>{" "}
          <span className="text-slate-600 dark:text-zinc-300 font-medium">
            {toast.type === "connection_request" && "sent you a connection request"}
            {toast.type === "connection_accepted" && "accepted your connection"}
            {toast.type === "job_application" && `applied to your posting ${payload?.job_title}`}
            {toast.type === "application_update" && `updated your application status for ${payload?.job_title}`}
            {toast.type === "new_message" && "sent you a message"}
            {toast.type === "startup_follow" && `followed your startup ${payload?.startup_name}`}
            {toast.type === "new_post" && `published: "${payload?.excerpt}"`}
            {toast.type === "build_log_update" && `published build log: "${payload?.title}"`}
            {toast.type === "match_suggestion" && `is suggested as a synergy partner for you!`}
          </span>
        </p>
      </div>

      <button
        onClick={onClose}
        className="shrink-0 rounded-full p-1 text-muted-foreground hover:bg-slate-100 dark:hover:bg-card/80 dark:bg-zinc-900 hover:text-foreground transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
