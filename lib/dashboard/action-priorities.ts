export type DashboardActionId = "connections" | "notifications" | "messages" | "profile";

export interface DashboardActionInput {
  pendingConnections: number;
  unreadNotifications: number;
  unreadMessages: number;
  profileCompletionScore: number;
}

export interface DashboardActionPriority {
  id: DashboardActionId;
  priority: number;
}

export function prioritizeDashboardActions({
  pendingConnections,
  unreadNotifications,
  unreadMessages,
  profileCompletionScore,
}: DashboardActionInput): DashboardActionPriority[] {
  const unresolvedProfileWork = Math.max(0, 100 - profileCompletionScore);

  return (
    [
      { id: "messages" as const, priority: Math.max(0, unreadMessages) * 20 },
      { id: "notifications" as const, priority: Math.max(0, unreadNotifications) * 12 },
      { id: "profile" as const, priority: unresolvedProfileWork * 1.5 },
      { id: "connections" as const, priority: Math.max(0, pendingConnections) * 15 },
    ] as DashboardActionPriority[]
  ).sort((a, b) => b.priority - a.priority);
}
