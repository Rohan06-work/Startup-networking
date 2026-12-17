"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { respondToConnection, removeConnection, sendConnectionRequest } from "@/lib/actions/profile.actions";
import { startConversation } from "@/lib/actions/message.actions";
import type { ConnectionInfo } from "@/lib/queries/connection.queries";
import { getCompatibilityData } from "./connection-utils";
import { ConnectionsStatsPanel } from "./ConnectionsStatsPanel";
import { ConnectionsDiscoverCarousel } from "./ConnectionsDiscoverCarousel";
import { ConnectionsFilterBar, type TabType } from "./ConnectionsFilterBar";
import { ConnectionCard } from "./ConnectionCard";
import { ConnectionsEmptyState } from "./ConnectionsEmptyState";

interface ConnectionsManagerProps {
  initialConnections: ConnectionInfo[];
  currentUserId: string;
  suggestedMatches?: any[];
}

export function ConnectionsManager({
  initialConnections,
  currentUserId,
  suggestedMatches = [],
}: ConnectionsManagerProps) {
  const router = useRouter();
  const [connections, setConnections] = useState<ConnectionInfo[]>(initialConnections);
  const [suggestions, setSuggestions] = useState<any[]>(suggestedMatches);
  const [activeTab, setActiveTab] = useState<TabType>("connections");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"recent" | "oldest" | "name">("recent");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showCompatibilityId, setShowCompatibilityId] = useState<string | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Toast Alert Notification state
  const [toast, setToast] = useState<{ message: string; show: boolean }>({ message: "", show: false });

  const triggerToast = (message: string) => {
    setToast({ message, show: true });
  };

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast((prev) => ({ ...prev, show: false }));
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  async function handleSendConnectRequest(profileId: string) {
    setActionLoading(`connect-${profileId}`);
    const res = await sendConnectionRequest(profileId);
    if (res.error) {
      triggerToast(`Error: ${res.error}`);
    } else {
      triggerToast("Connection request sent successfully!");
      setSuggestions((prev) => prev.filter((s) => s.target_profile.id !== profileId));

      const targetSuggestion = suggestions.find((s) => s.target_profile.id === profileId);
      if (targetSuggestion) {
        const newPending: ConnectionInfo = {
          connectionId: `temp-${Date.now()}`,
          status: "pending",
          createdAt: new Date().toISOString(),
          isOutgoing: true,
          profile: {
            id: targetSuggestion.target_profile.id,
            username: targetSuggestion.target_profile.username,
            full_name: targetSuggestion.target_profile.full_name,
            avatar_url: targetSuggestion.target_profile.avatar_url,
            role: targetSuggestion.target_profile.role || "founder",
            bio: targetSuggestion.target_profile.bio || null,
            location: targetSuggestion.target_profile.location || null,
          },
        };
        setConnections((prev) => [newPending, ...prev]);
      }
    }
    setActionLoading(null);
  }

  // Deduplicate connections by profile.id
  const uniqueConnections = useMemo(() => {
    const seen = new Set<string>();
    return connections.filter((c) => {
      if (!c?.profile?.id) return false;
      if (seen.has(c.profile.id)) return false;
      seen.add(c.profile.id);
      return true;
    });
  }, [connections]);

  // Unique-ify suggestions by target_profile.id
  const uniqueSuggestions = useMemo(() => {
    const seen = new Set<string>();
    return suggestions.filter((s) => {
      if (!s?.target_profile?.id) return false;
      if (seen.has(s.target_profile.id)) return false;
      seen.add(s.target_profile.id);
      return true;
    });
  }, [suggestions]);

  const activeConnections = uniqueConnections.filter((c) => c.status === "accepted");
  const receivedRequests = uniqueConnections.filter((c) => c.status === "pending" && !c.isOutgoing);
  const sentRequests = uniqueConnections.filter((c) => c.status === "pending" && c.isOutgoing);

  // Compute stats dashboard metrics
  const stats = useMemo(() => {
    const total = activeConnections.length;

    let totalScore = 0;
    activeConnections.forEach((c) => {
      totalScore += getCompatibilityData(c.profile.id, currentUserId).score;
    });
    const avgScore = total > 0 ? Math.round(totalScore / total) : 0;

    let founders = 0;
    let investors = 0;
    let candidates = 0;
    activeConnections.forEach((c) => {
      if (c.profile.role === "founder") founders++;
      else if (c.profile.role === "investor") investors++;
      else candidates++;
    });

    const percentFounders = total > 0 ? Math.round((founders / total) * 100) : 0;
    const percentInvestors = total > 0 ? Math.round((investors / total) * 100) : 0;
    const percentCandidates = total > 0 ? Math.round((candidates / total) * 100) : 0;

    return {
      total,
      avgScore,
      pendingCount: receivedRequests.length,
      founders,
      investors,
      candidates,
      percentFounders,
      percentInvestors,
      percentCandidates,
    };
  }, [activeConnections, receivedRequests, currentUserId]);

  const filteredList = useMemo(() => {
    let list: ConnectionInfo[] = [];
    if (activeTab === "connections") list = activeConnections;
    else if (activeTab === "received") list = receivedRequests;
    else if (activeTab === "sent") list = sentRequests;

    if (roleFilter !== "all") {
      list = list.filter((c) => c.profile.role === roleFilter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      list = list.filter((c) => {
        const name = c.profile.full_name?.toLowerCase() || "";
        const username = c.profile.username.toLowerCase();
        const bio = c.profile.bio?.toLowerCase() || "";
        const role = c.profile.role?.toLowerCase() || "";
        const { sharedTech } = getCompatibilityData(c.profile.id, currentUserId);
        const hasMatchingTech = sharedTech.some((t) => t.toLowerCase().includes(query));
        return name.includes(query) || username.includes(query) || bio.includes(query) || role.includes(query) || hasMatchingTech;
      });
    }

    return [...list].sort((a, b) => {
      if (sortBy === "recent") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortBy === "name") {
        const nameA = a.profile.full_name || a.profile.username;
        const nameB = b.profile.full_name || b.profile.username;
        return nameA.localeCompare(nameB);
      }
      return 0;
    });
  }, [activeTab, activeConnections, receivedRequests, sentRequests, roleFilter, searchQuery, sortBy, currentUserId]);

  // Handlers
  async function handleAccept(connectionId: string) {
    setActionLoading(connectionId);
    const res = await respondToConnection(connectionId, true);
    if (res.error) {
      triggerToast(`Error: ${res.error}`);
    } else {
      triggerToast("Connection invitation accepted!");
      setConnections((prev) =>
        prev.map((c) => (c.connectionId === connectionId ? { ...c, status: "accepted" } : c))
      );
    }
    setActionLoading(null);
  }

  async function handleDecline(connectionId: string) {
    setActionLoading(connectionId);
    const res = await respondToConnection(connectionId, false);
    if (res.error) {
      triggerToast(`Error: ${res.error}`);
    } else {
      triggerToast("Connection request declined.");
      setConnections((prev) => prev.filter((c) => c.connectionId !== connectionId));
    }
    setActionLoading(null);
  }

  async function handleWithdraw(connectionId: string) {
    setActionLoading(connectionId);
    const res = await removeConnection(connectionId);
    if (res.error) {
      triggerToast(`Error: ${res.error}`);
    } else {
      triggerToast("Connection request withdrawn.");
      setConnections((prev) => prev.filter((c) => c.connectionId !== connectionId));
    }
    setActionLoading(null);
  }

  async function handleDisconnect(connectionId: string) {
    if (!confirm("Are you sure you want to remove this connection?")) return;
    setActionLoading(connectionId);
    const res = await removeConnection(connectionId);
    if (res.error) {
      triggerToast(`Error: ${res.error}`);
    } else {
      triggerToast("Connection removed.");
      setConnections((prev) => prev.filter((c) => c.connectionId !== connectionId));
    }
    setActionLoading(null);
  }

  async function handleMessage(profileId: string) {
    setActionLoading(`msg-${profileId}`);
    try {
      const res = await startConversation(profileId);
      if (res.error) {
        triggerToast(res.error);
      } else if (res.data?.threadId) {
        router.push(`/dashboard/messages/${res.data.threadId}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="w-full">
      <ConnectionsStatsPanel stats={stats} />

      <ConnectionsDiscoverCarousel
        suggestions={uniqueSuggestions}
        currentUserId={currentUserId}
        actionLoading={actionLoading}
        onSendConnectRequest={handleSendConnectRequest}
      />

      <ConnectionsFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        roleFilter={roleFilter}
        onRoleFilterChange={setRoleFilter}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        counts={{
          connections: activeConnections.length,
          received: receivedRequests.length,
          sent: sentRequests.length,
        }}
      />

      {/* Grid Container */}
      <AnimatePresence mode="popLayout">
        {filteredList.length > 0 ? (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredList.map((conn) => (
              <ConnectionCard
                key={conn.profile.id}
                conn={conn}
                currentUserId={currentUserId}
                activeTab={activeTab}
                actionLoading={actionLoading}
                activeMenuId={activeMenuId}
                showCompatibilityId={showCompatibilityId}
                onToggleMenu={setActiveMenuId}
                onToggleCompatibility={setShowCompatibilityId}
                onDisconnect={handleDisconnect}
                onMessage={handleMessage}
                onAccept={handleAccept}
                onDecline={handleDecline}
                onWithdraw={handleWithdraw}
                onToast={triggerToast}
              />
            ))}
          </motion.div>
        ) : (
          <ConnectionsEmptyState activeTab={activeTab} />
        )}
      </AnimatePresence>

      {/* Premium Clipboard Toast */}
      <AnimatePresence>
        {toast.show && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl border border-blue-500/10 bg-card dark:bg-background/80 dark:bg-card/90 px-4 py-3 text-xs font-bold text-foreground shadow-xl backdrop-blur-md"
          >
            <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
