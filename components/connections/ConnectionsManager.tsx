"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Users, 
  UserCheck, 
  UserX, 
  MessageCircle, 
  Check, 
  X, 
  Search, 
  MapPin, 
  ExternalLink, 
  Loader2, 
  Clock, 
  Send 
} from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { cn } from "@/lib/utils/helpers";
import { respondToConnection, removeConnection } from "@/lib/actions/profile.actions";
import { startConversation } from "@/lib/actions/message.actions";
import type { ConnectionInfo } from "@/lib/queries/connection.queries";
import { motion, AnimatePresence } from "framer-motion";

interface ConnectionsManagerProps {
  initialConnections: ConnectionInfo[];
  currentUserId: string;
}

type TabType = "connections" | "received" | "sent";

export function ConnectionsManager({ initialConnections, currentUserId }: ConnectionsManagerProps) {
  const router = useRouter();
  const [connections, setConnections] = useState<ConnectionInfo[]>(initialConnections);
  const [activeTab, setActiveTab] = useState<TabType>("connections");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Filter and split connections
  const activeConnections = connections.filter(c => c.status === "accepted");
  const receivedRequests = connections.filter(c => c.status === "pending" && !c.isOutgoing);
  const sentRequests = connections.filter(c => c.status === "pending" && c.isOutgoing);

  const getFilteredList = () => {
    let list: ConnectionInfo[] = [];
    if (activeTab === "connections") list = activeConnections;
    else if (activeTab === "received") list = receivedRequests;
    else if (activeTab === "sent") list = sentRequests;

    if (!searchQuery.trim()) return list;

    const query = searchQuery.toLowerCase();
    return list.filter(c => {
      const name = c.profile.full_name?.toLowerCase() || "";
      const username = c.profile.username.toLowerCase();
      const bio = c.profile.bio?.toLowerCase() || "";
      const role = c.profile.role.toLowerCase();
      return name.includes(query) || username.includes(query) || bio.includes(query) || role.includes(query);
    });
  };

  const filteredList = getFilteredList();

  // Handlers
  async function handleAccept(connectionId: string) {
    setActionLoading(connectionId);
    const res = await respondToConnection(connectionId, true);
    if (res.error) {
      alert(`Error: ${res.error}`);
    } else {
      setConnections(prev => 
        prev.map(c => c.connectionId === connectionId ? { ...c, status: "accepted" } : c)
      );
    }
    setActionLoading(null);
  }

  async function handleDecline(connectionId: string) {
    setActionLoading(connectionId);
    // Decline sets status to blocked in the DB action, but for UI we filter it out
    const res = await respondToConnection(connectionId, false);
    if (res.error) {
      alert(`Error: ${res.error}`);
    } else {
      setConnections(prev => prev.filter(c => c.connectionId !== connectionId));
    }
    setActionLoading(null);
  }

  async function handleWithdraw(connectionId: string) {
    setActionLoading(connectionId);
    const res = await removeConnection(connectionId);
    if (res.error) {
      alert(`Error: ${res.error}`);
    } else {
      setConnections(prev => prev.filter(c => c.connectionId !== connectionId));
    }
    setActionLoading(null);
  }

  async function handleDisconnect(connectionId: string) {
    if (!confirm("Are you sure you want to remove this connection?")) return;
    setActionLoading(connectionId);
    const res = await removeConnection(connectionId);
    if (res.error) {
      alert(`Error: ${res.error}`);
    } else {
      setConnections(prev => prev.filter(c => c.connectionId !== connectionId));
    }
    setActionLoading(null);
  }

  async function handleMessage(profileId: string) {
    setActionLoading(`msg-${profileId}`);
    try {
      const res = await startConversation(profileId);
      if (res.error) {
        alert(res.error);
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
      {/* Search and Filter Command Strip */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/40 dark:bg-zinc-900/40 p-4 border border-slate-200/50 dark:border-zinc-800/60 rounded-2xl backdrop-blur-md">
        {/* Search */}
        <div className="relative w-full sm:max-w-xs group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            type="text"
            placeholder="Filter by name, role, bio..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100/60 dark:bg-zinc-950/60 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
        </div>

        {/* Tabs */}
        <div className="flex p-1 bg-slate-100/80 dark:bg-zinc-950/80 rounded-xl border border-slate-200/50 dark:border-zinc-800/80 w-full sm:w-auto">
          {(
            [
              { id: "connections", label: "Connections", count: activeConnections.length },
              { id: "received", label: "Received", count: receivedRequests.length },
              { id: "sent", label: "Sent Requests", count: sentRequests.length }
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearchQuery("");
                }}
                className={cn(
                  "flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all relative",
                  isActive 
                    ? "bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/40 dark:border-zinc-800/40" 
                    : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
                )}
              >
                <span>{tab.label}</span>
                <span className={cn(
                  "text-[9px] px-1.5 py-0.5 rounded-full font-bold",
                  isActive 
                    ? "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300" 
                    : "bg-slate-200 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400"
                )}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid Container */}
      <AnimatePresence mode="popLayout">
        {filteredList.length > 0 ? (
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
          >
            {filteredList.map((conn) => {
              const { profile, connectionId } = conn;
              const isLoading = actionLoading === connectionId;
              const isMsgLoading = actionLoading === `msg-${profile.id}`;

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  key={connectionId}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/70 dark:border-zinc-800/60 bg-white/40 dark:bg-zinc-900/40 p-5 backdrop-blur-md shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-zinc-700/80 transition-all duration-300"
                >
                  {/* Decorative Subtle glow */}
                  <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-blue-500/5 blur-xl pointer-events-none group-hover:scale-125 transition-transform" />

                  {/* Header / Profile info */}
                  <div className="flex gap-4 items-start text-left mb-4">
                    <Avatar 
                      src={profile.avatar_url} 
                      name={profile.full_name} 
                      size="md" 
                      className="border border-slate-200/50 dark:border-zinc-800 shrink-0" 
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Link 
                          href={`/dashboard/founders/${profile.username}`}
                          className="font-black text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 text-sm truncate flex items-center gap-1"
                        >
                          {profile.full_name ?? profile.username}
                          <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                      </div>
                      <p className="text-[10px] font-bold text-slate-500 dark:text-zinc-400">@{profile.username}</p>
                      
                      <div className="mt-1 flex items-center gap-1.5">
                        <Badge variant="outline" className="text-[8px] px-1.5 py-0 uppercase tracking-widest font-black bg-blue-50/50 dark:bg-blue-950/20 border-blue-200/60 dark:border-blue-900/30 text-blue-600 dark:text-blue-400">
                          {profile.role}
                        </Badge>
                        {profile.location && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-slate-400 dark:text-zinc-550">
                            <MapPin className="h-2.5 w-2.5" />
                            {profile.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Description / Bio */}
                  <p className="text-xs text-slate-600 dark:text-zinc-350 leading-relaxed font-medium mb-5 min-h-[40px] text-left">
                    {profile.bio ? (
                      profile.bio.length > 100 ? `${profile.bio.slice(0, 100)}...` : profile.bio
                    ) : (
                      <span className="italic text-slate-400 dark:text-zinc-500">No bio description provided.</span>
                    )}
                  </p>

                  {/* Action Buttons */}
                  <div className="pt-3 border-t border-slate-200/50 dark:border-zinc-800/40 flex items-center gap-2.5 justify-end">
                    
                    {/* Connections Tab */}
                    {activeTab === "connections" && (
                      <>
                        <button
                          onClick={() => handleDisconnect(connectionId)}
                          disabled={isLoading}
                          className="h-8.5 rounded-xl border border-rose-500/20 bg-rose-500/[0.05] px-3.5 text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-1"
                        >
                          {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <UserX className="h-3.5 w-3.5" />}
                          Disconnect
                        </button>
                        <button
                          onClick={() => handleMessage(profile.id)}
                          disabled={isMsgLoading}
                          className="h-8.5 rounded-xl bg-blue-600 px-4 text-[10px] font-black uppercase tracking-wider text-white hover:bg-blue-700 active:scale-95 shadow-sm shadow-blue-500/10 transition-all disabled:opacity-50 flex items-center gap-1"
                        >
                          {isMsgLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <MessageCircle className="h-3.5 w-3.5" />}
                          Message
                        </button>
                      </>
                    )}

                    {/* Received Tab */}
                    {activeTab === "received" && (
                      <>
                        <button
                          onClick={() => handleDecline(connectionId)}
                          disabled={isLoading}
                          className="h-8.5 rounded-xl border border-slate-200 dark:border-zinc-850 px-3.5 text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/50 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-1"
                        >
                          {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <X className="h-3.5 w-3.5" />}
                          Decline
                        </button>
                        <button
                          onClick={() => handleAccept(connectionId)}
                          disabled={isLoading}
                          className="h-8.5 rounded-xl bg-emerald-600 px-4 text-[10px] font-black uppercase tracking-wider text-white hover:bg-emerald-700 active:scale-95 shadow-sm shadow-emerald-500/10 transition-all disabled:opacity-50 flex items-center gap-1"
                        >
                          {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                          Accept
                        </button>
                      </>
                    )}

                    {/* Sent Tab */}
                    {activeTab === "sent" && (
                      <>
                        <div className="mr-auto text-[10px] text-slate-400 dark:text-zinc-500 font-bold flex items-center gap-1">
                          <Clock className="h-3 w-3" /> Pending
                        </div>
                        <button
                          onClick={() => handleWithdraw(connectionId)}
                          disabled={isLoading}
                          className="h-8.5 rounded-xl border border-slate-200 dark:border-zinc-850 px-3.5 text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-zinc-400 hover:bg-rose-500/[0.05] hover:text-rose-500 hover:border-rose-500/25 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-1"
                        >
                          {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <X className="h-3.5 w-3.5" />}
                          Withdraw
                        </button>
                      </>
                    )}

                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-16 px-4 text-center border border-slate-200/50 dark:border-zinc-800/60 rounded-3xl bg-white/20 dark:bg-zinc-900/10 backdrop-blur-md max-w-md mx-auto"
          >
            <div className="h-16 w-16 bg-blue-500/5 dark:bg-blue-400/5 border border-blue-500/10 dark:border-blue-400/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-500 dark:text-blue-450 shadow-inner">
              <Users className="h-8 w-8 animate-pulse" />
            </div>
            <h3 className="text-base font-black text-slate-900 dark:text-white mb-1">
              {activeTab === "connections" 
                ? "No connections found" 
                : activeTab === "received" 
                  ? "No incoming requests" 
                  : "No sent requests"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-xs mx-auto mb-6 leading-relaxed font-semibold">
              {activeTab === "connections"
                ? "Grow your network by visiting the builders page and sending connection requests."
                : activeTab === "received"
                  ? "When other founders or builders request to connect, they'll show up here."
                  : "Track your outgoing connection requests here. Once accepted, they'll appear in your connections."}
            </p>
            <Link href="/dashboard/founders">
              <button className="h-9 px-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl text-xs hover:scale-105 active:scale-95 transition-all shadow-md">
                Discover Builders
              </button>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
