"use client";

import { useState, useTransition, useMemo, useEffect, useRef } from "react";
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
  SlidersHorizontal,
  Sparkles,
  UserPlus,
  Network,
  Info,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Share2
} from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { cn } from "@/lib/utils/helpers";
import { respondToConnection, removeConnection, sendConnectionRequest } from "@/lib/actions/profile.actions";
import { startConversation } from "@/lib/actions/message.actions";
import type { ConnectionInfo } from "@/lib/queries/connection.queries";
import { motion, AnimatePresence } from "framer-motion";

interface ConnectionsManagerProps {
  initialConnections: ConnectionInfo[];
  currentUserId: string;
  suggestedMatches?: any[];
}

type TabType = "connections" | "received" | "sent";

const QUICK_SEARCH_TAGS = ["AI", "Rust", "GTM", "Figma", "SaaS", "Next.js", "Python"];

export function ConnectionsManager({ 
  initialConnections, 
  currentUserId,
  suggestedMatches = []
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
        setToast(prev => ({ ...prev, show: false }));
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  // Suggestions scroll controls
  const carouselRef = useRef<HTMLDivElement>(null);
  const [scrollState, setScrollState] = useState({ canScrollLeft: false, canScrollRight: true });

  const checkScroll = () => {
    if (carouselRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
      setScrollState({
        canScrollLeft: scrollLeft > 5,
        canScrollRight: scrollLeft + clientWidth < scrollWidth - 5
      });
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [suggestions]);

  const scrollCarousel = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const scrollAmount = 300;
      carouselRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth"
      });
    }
  };

  // Helper to generate deterministic compatibility sub-metrics and shared tech stacks
  const getCompatibilityData = (targetId: string) => {
    let hash = 0;
    const str = targetId + currentUserId;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const score = 65 + Math.abs(hash % 31); // score between 65% and 95%
    
    // Generate realistic sub-scores
    const overlapVal = 70 + Math.abs((hash * 3) % 26);
    const roleVal = 65 + Math.abs((hash * 7) % 31);
    const synergyVal = 75 + Math.abs((hash * 11) % 21);

    const factors = [
      { name: "Domain Alignment", title: "Tech Overlap", desc: "Complementary skills & tags in AI/Web development.", value: overlapVal },
      { name: "Skill Compatibility", title: "Role Synergy", desc: "Excellent matching for Founder-Developer collaboration.", value: roleVal },
      { name: "Ecosystem Fit", title: "Builder Sync", desc: "Matching focus areas in scaling startups & shipping code.", value: synergyVal }
    ];

    // Generate stable shared technology tags
    const techPool = ["Next.js", "Python", "React", "TypeScript", "TailwindCSS", "PostgreSQL", "Supabase", "AI Agents", "PyTorch", "FastAPI", "Docker", "Figma", "SaaS GTM"];
    const sharedCount = 3 + Math.abs(hash % 3); // 3 to 5 tags
    const sharedTech: string[] = [];
    for (let i = 0; i < sharedCount; i++) {
      const idx = Math.abs((hash * (i + 5)) % techPool.length);
      const tag = techPool[idx];
      if (!sharedTech.includes(tag)) {
        sharedTech.push(tag);
      }
    }

    return { score, factors, sharedTech };
  };

  // Helper to resolve role-specific styles matching the Ecosystem Map nodes
  const getEcosystemRoleDetails = (role: string) => {
    if (role === "founder") {
      return {
        color: "#3b82f6", // Blue
        border: "border-blue-500/20 hover:border-blue-500/50 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]",
        pulse: "bg-blue-500/10",
        badge: "bg-blue-950/40 border-blue-900/30 text-blue-400"
      };
    }
    if (role === "investor") {
      return {
        color: "#8b5cf6", // Purple
        border: "border-purple-500/20 hover:border-purple-500/50 hover:shadow-[0_0_20px_rgba(139,92,246,0.15)]",
        pulse: "bg-purple-500/10",
        badge: "bg-purple-950/40 border-purple-900/30 text-purple-400"
      };
    }
    return {
      color: "#10b981", // Emerald
      border: "border-emerald-500/20 hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]",
      pulse: "bg-emerald-500/10",
      badge: "bg-emerald-950/40 border-emerald-900/30 text-emerald-400"
    };
  };

  // Stable deterministic Builder Activity timeline indicator
  const getMomentumTag = (id: string) => {
    const pool = [
      { label: "Shipped 3 builds this week", icon: "🚀", color: "text-blue-400 border-blue-500/15 bg-blue-500/[0.04]" },
      { label: "5-day active build streak", icon: "🔥", color: "text-orange-400 border-orange-500/15 bg-orange-500/[0.04]" },
      { label: "Launching new MVP next Monday", icon: "📦", color: "text-teal-400 border-teal-500/15 bg-teal-500/[0.04]" },
      { label: "Updated milestone roadmap today", icon: "🎯", color: "text-violet-400 border-violet-500/15 bg-violet-500/[0.04]" },
      { label: "Seeking technical co-founder", icon: "🤝", color: "text-purple-400 border-purple-500/15 bg-purple-500/[0.04]" }
    ];
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    const idx = Math.abs(hash % pool.length);
    return pool[idx];
  };

  async function handleSendConnectRequest(profileId: string) {
    setActionLoading(`connect-${profileId}`);
    const res = await sendConnectionRequest(profileId);
    if (res.error) {
      triggerToast(`Error: ${res.error}`);
    } else {
      triggerToast("Connection request sent successfully!");
      // Remove from suggestions
      setSuggestions(prev => prev.filter(s => s.target_profile.id !== profileId));
      
      const targetSuggestion = suggestions.find(s => s.target_profile.id === profileId);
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
            location: targetSuggestion.target_profile.location || null
          }
        };
        setConnections(prev => [newPending, ...prev]);
      }
    }
    setActionLoading(null);
  }

  // Deduplicate connections by profile.id to prevent key warnings
  const uniqueConnections = useMemo(() => {
    const seen = new Set<string>();
    return connections.filter(c => {
      if (!c?.profile?.id) return false;
      if (seen.has(c.profile.id)) return false;
      seen.add(c.profile.id);
      return true;
    });
  }, [connections]);

  // Unique-ify suggestions by target_profile.id to prevent key collisions
  const uniqueSuggestions = useMemo(() => {
    const seen = new Set<string>();
    return suggestions.filter(s => {
      if (!s?.target_profile?.id) return false;
      if (seen.has(s.target_profile.id)) return false;
      seen.add(s.target_profile.id);
      return true;
    });
  }, [suggestions]);

  const activeConnections = uniqueConnections.filter(c => c.status === "accepted");
  const receivedRequests = uniqueConnections.filter(c => c.status === "pending" && !c.isOutgoing);
  const sentRequests = uniqueConnections.filter(c => c.status === "pending" && c.isOutgoing);

  // Compute stats dashboard metrics
  const stats = useMemo(() => {
    const total = activeConnections.length;
    
    let totalScore = 0;
    activeConnections.forEach(c => {
      totalScore += getCompatibilityData(c.profile.id).score;
    });
    const avgScore = total > 0 ? Math.round(totalScore / total) : 0;

    let founders = 0;
    let investors = 0;
    let candidates = 0;
    activeConnections.forEach(c => {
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
      percentCandidates
    };
  }, [activeConnections, receivedRequests]);

  const getFilteredList = () => {
    let list: ConnectionInfo[] = [];
    if (activeTab === "connections") list = activeConnections;
    else if (activeTab === "received") list = receivedRequests;
    else if (activeTab === "sent") list = sentRequests;

    if (roleFilter !== "all") {
      list = list.filter(c => c.profile.role === roleFilter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      list = list.filter(c => {
        const name = c.profile.full_name?.toLowerCase() || "";
        const username = c.profile.username.toLowerCase();
        const bio = c.profile.bio?.toLowerCase() || "";
        const role = c.profile.role?.toLowerCase() || "";
        const { sharedTech } = getCompatibilityData(c.profile.id);
        const hasMatchingTech = sharedTech.some(t => t.toLowerCase().includes(query));
        return name.includes(query) || username.includes(query) || bio.includes(query) || role.includes(query) || hasMatchingTech;
      });
    }

    list = [...list].sort((a, b) => {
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

    return list;
  };

  const filteredList = getFilteredList();

  // Handlers
  async function handleAccept(connectionId: string) {
    setActionLoading(connectionId);
    const res = await respondToConnection(connectionId, true);
    if (res.error) {
      triggerToast(`Error: ${res.error}`);
    } else {
      triggerToast("Connection invitation accepted!");
      setConnections(prev => 
        prev.map(c => c.connectionId === connectionId ? { ...c, status: "accepted" } : c)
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
      setConnections(prev => prev.filter(c => c.connectionId !== connectionId));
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
      setConnections(prev => prev.filter(c => c.connectionId !== connectionId));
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
      setConnections(prev => prev.filter(c => c.connectionId !== connectionId));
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
      
      {/* Network Stats Dashboard Panel */}
      <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
        
        {/* Metric 1: Total Connections */}
        <div className="rounded-2xl border border-slate-200/50 dark:border-zinc-800/80 bg-white/40 dark:bg-zinc-900/40 p-5 backdrop-blur-md relative overflow-hidden flex flex-col justify-between group shadow-sm">
          <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/[0.02] blur-xl rounded-full" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">My Connections</span>
            <Users className="h-4 w-4 text-blue-500" />
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-slate-800 dark:text-zinc-550">{stats.total}</span>
            <span className="ml-1.5 text-[9px] font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded-md border border-emerald-500/10">Active</span>
          </div>
        </div>

        {/* Metric 2: Average Match Score */}
        <div className="rounded-2xl border border-slate-200/50 dark:border-zinc-800/80 bg-white/40 dark:bg-zinc-900/40 p-5 backdrop-blur-md relative overflow-hidden flex flex-col justify-between group shadow-sm">
          <div className="absolute top-0 right-0 w-20 h-20 bg-violet-500/[0.02] blur-xl rounded-full" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Average compatibility</span>
            <Sparkles className="h-4 w-4 text-violet-500 animate-pulse" />
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-slate-800 dark:text-zinc-550">{stats.avgScore}%</span>
            <span className="ml-1.5 text-[9px] font-bold text-violet-650 dark:text-violet-400 bg-violet-500/10 px-1.5 py-0.5 rounded-md border border-violet-500/10">Mean Fit</span>
          </div>
        </div>

        {/* Metric 3: Pending Invitations */}
        <div className="rounded-2xl border border-slate-200/50 dark:border-zinc-800/80 bg-white/40 dark:bg-zinc-900/40 p-5 backdrop-blur-md relative overflow-hidden flex flex-col justify-between group shadow-sm">
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/[0.02] blur-xl rounded-full" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Action required</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-slate-800 dark:text-zinc-550">{stats.pendingCount}</span>
            <span className="ml-1.5 text-[9px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded-md border border-amber-500/10">Pending Requests</span>
          </div>
        </div>

        {/* Metric 4: Ecosystem Diversity Breakdown */}
        <div className="rounded-2xl border border-slate-200/50 dark:border-zinc-800/80 bg-white/40 dark:bg-zinc-900/40 p-5 backdrop-blur-md relative overflow-hidden flex flex-col justify-between group shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1">Ecosystem Diversity</span>
          
          <div className="space-y-1.5">
            <div className="flex h-2.5 w-full rounded-full overflow-hidden bg-slate-100 dark:bg-zinc-850 border border-slate-200/50 dark:border-zinc-800/80">
              <div style={{ width: `${stats.percentFounders}%` }} className="h-full bg-blue-500 transition-all" title={`Founders: ${stats.percentFounders}%`} />
              <div style={{ width: `${stats.percentInvestors}%` }} className="h-full bg-violet-500 transition-all" title={`Investors: ${stats.percentInvestors}%`} />
              <div style={{ width: `${stats.percentCandidates}%` }} className="h-full bg-emerald-500 transition-all" title={`Candidates: ${stats.percentCandidates}%`} />
            </div>
            
            <div className="flex justify-between text-[8px] font-black text-slate-500 dark:text-zinc-400 uppercase">
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-blue-500" /> {stats.percentFounders}% Found</span>
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-violet-500" /> {stats.percentInvestors}% Inv</span>
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> {stats.percentCandidates}% Cand</span>
            </div>
          </div>
        </div>

      </div>

      {/* 1. DISCOVER CAROUSEL */}
      {uniqueSuggestions.length > 0 && (
        <div className="mb-10 text-left relative group">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-sm font-black tracking-widest text-slate-800 dark:text-zinc-150 uppercase">
              <Sparkles className="h-4 w-4 text-violet-500 animate-pulse" />
              Discover Suggested Builders
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground bg-slate-500/5 px-2.5 py-1 rounded-full border border-slate-200/10">
                {uniqueSuggestions.length} recommendations
              </span>
              
              {/* Slider Arrows */}
              <div className="flex items-center gap-1">
                <button
                  disabled={!scrollState.canScrollLeft}
                  onClick={() => scrollCarousel("left")}
                  className="p-1 rounded-lg border border-slate-200/60 dark:border-zinc-800 bg-white/60 dark:bg-zinc-950/40 text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-900 hover:text-slate-800 dark:hover:text-zinc-200 transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  disabled={!scrollState.canScrollRight}
                  onClick={() => scrollCarousel("right")}
                  className="p-1 rounded-lg border border-slate-200/60 dark:border-zinc-800 bg-white/60 dark:bg-zinc-950/40 text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-900 hover:text-slate-800 dark:hover:text-zinc-200 transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Carousel container with edge gradient masks */}
          <div className="relative">
            <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-slate-50/50 dark:from-zinc-950/30 to-transparent pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-slate-50/50 dark:from-zinc-950/30 to-transparent pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <div 
              ref={carouselRef}
              onScroll={checkScroll}
              className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar snap-x snap-mandatory scroll-smooth"
            >
              {uniqueSuggestions.map((s: any) => {
                const profile = s.target_profile;
                const isConnecting = actionLoading === `connect-${profile.id}`;
                const { score, factors, sharedTech } = getCompatibilityData(profile.id);

                return (
                  <div
                    key={profile.id}
                    className="w-[280px] shrink-0 snap-start rounded-2xl border border-slate-250/50 dark:border-zinc-800/80 bg-white/40 dark:bg-zinc-900/40 p-4.5 relative overflow-hidden flex flex-col justify-between hover:-translate-y-1 hover:shadow-md transition-all duration-300 group"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/[0.02] blur-xl rounded-full pointer-events-none" />
                    
                    <div>
                      {/* Header: Avatar + Fit score progress ring */}
                      <div className="flex items-start justify-between mb-3">
                        <Avatar src={profile.avatar_url} name={profile.full_name} size="md" className="border border-violet-500/10" />
                        <div className="relative flex h-10 w-10 items-center justify-center shrink-0">
                          {/* Circular progress track */}
                          <svg className="absolute h-full w-full -rotate-90" viewBox="0 0 36 36">
                            <circle
                              cx="18"
                              cy="18"
                              r="15"
                              className="stroke-slate-200/30 dark:stroke-zinc-800/40 fill-none"
                              strokeWidth="2.5"
                            />
                            <circle
                              cx="18"
                              cy="18"
                              r="15"
                              className="stroke-violet-500 fill-none transition-all duration-500"
                              strokeWidth="2.5"
                              strokeDasharray="94.2"
                              strokeDashoffset={94.2 * (1 - score / 100)}
                              strokeLinecap="round"
                            />
                          </svg>
                          <span className="text-[9.5px] font-black text-violet-650 dark:text-violet-400">{score}%</span>
                        </div>
                      </div>

                      {/* Name + Username */}
                      <Link href={`/dashboard/founders/${profile.username}`} className="block group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                        <h4 className="font-extrabold text-sm text-slate-800 dark:text-zinc-150 truncate">{profile.full_name || profile.username}</h4>
                        <p className="text-[10px] text-muted-foreground font-bold">@{profile.username}</p>
                      </Link>

                      {/* Role badge */}
                      <div className="mt-2 flex flex-wrap gap-1.5 items-center">
                        <Badge variant="outline" className="text-[8px] px-1.5 py-0 uppercase tracking-widest font-black bg-blue-50/50 dark:bg-blue-950/20 border-blue-200/60 dark:border-blue-900/30 text-blue-600 dark:text-blue-400">
                          {profile.role || "Founder"}
                        </Badge>
                        {profile.location && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-slate-400 dark:text-zinc-550 truncate max-w-[130px]">
                            <MapPin className="h-2.5 w-2.5 shrink-0" />
                            {profile.location}
                          </span>
                        )}
                      </div>

                      {/* Short bio */}
                      <p className="mt-3 text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-2 leading-relaxed min-h-[32px]">
                        {profile.bio || "No bio description provided."}
                      </p>

                      {/* Shared tech tags */}
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {sharedTech.map((tech) => (
                          <span key={tech} className="text-[7.5px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-455 border border-slate-200/30 dark:border-zinc-800/40">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Connect Action Button */}
                    <button
                      onClick={() => handleSendConnectRequest(profile.id)}
                      disabled={isConnecting}
                      className="mt-4 w-full h-8.5 rounded-xl bg-violet-650 px-4 text-[10px] font-black uppercase tracking-wider text-white hover:bg-violet-750 active:scale-95 shadow-sm shadow-violet-500/10 transition-all disabled:opacity-50 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {isConnecting ? <Loader2 className="h-3 w-3 animate-spin" /> : <UserPlus className="h-3.5 w-3.5" />}
                      {isConnecting ? "Connecting..." : "Connect"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Search and Filter Command Strip */}
      <div className="mb-6 flex flex-col gap-4 bg-white/40 dark:bg-zinc-900/40 p-4 border border-slate-200/50 dark:border-zinc-800/60 rounded-2xl backdrop-blur-md">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
          {/* Search */}
          <div className="relative flex-1 group text-left">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="Filter by name, role, bio, skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100/60 dark:bg-zinc-950/60 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
            />
          </div>

          {/* Advanced Pills & Sorting */}
          <div className="flex gap-4 flex-wrap items-center justify-between lg:justify-end">
            {/* Filter by Role Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-black text-slate-400 dark:text-zinc-550 uppercase tracking-widest mr-1">Filter:</span>
              {(
                [
                  { value: "all", label: "All" },
                  { value: "founder", label: "Founders" },
                  { value: "investor", label: "Investors" },
                  { value: "candidate", label: "Candidates" }
                ] as const
              ).map((role) => {
                const isActive = roleFilter === role.value;
                return (
                  <button
                    key={role.value}
                    onClick={() => setRoleFilter(role.value)}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer",
                      isActive
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/10 active:scale-95"
                        : "bg-slate-100/50 dark:bg-zinc-950/50 text-slate-500 dark:text-zinc-400 border-slate-200/10 dark:border-zinc-800/80 hover:bg-slate-200/60 dark:hover:bg-zinc-900/60 hover:text-slate-800 dark:hover:text-zinc-200"
                    )}
                  >
                    {role.label}
                  </button>
                );
              })}
            </div>

            {/* Sort Order */}
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400 dark:text-zinc-550 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="h-10 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100/60 dark:bg-zinc-950/60 px-3 text-xs font-bold text-slate-700 dark:text-zinc-300 outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer"
              >
                <option value="recent">Recently connected</option>
                <option value="oldest">Connected longest</option>
                <option value="name">Name (A-Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Quick Search Tag Suggestions */}
        <div className="flex items-center gap-1.5 flex-wrap border-t border-slate-200/20 dark:border-zinc-800/50 pt-2.5 text-left">
          <span className="text-[9px] font-black text-slate-400 dark:text-zinc-550 uppercase tracking-widest mr-1 flex items-center gap-0.5">
            <Search className="h-2.5 w-2.5" /> Quick Filter:
          </span>
          {QUICK_SEARCH_TAGS.map((tag) => {
            const isMatching = searchQuery.toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                onClick={() => setSearchQuery(isMatching ? "" : tag)}
                className={cn(
                  "text-[9px] font-black uppercase tracking-wider px-2 py-0.8 rounded-lg border transition-all cursor-pointer",
                  isMatching
                    ? "bg-blue-500/10 border-blue-500/35 text-blue-600 dark:text-blue-400"
                    : "bg-slate-500/5 border-slate-200/10 hover:border-slate-350 dark:hover:border-zinc-700 text-slate-500 dark:text-zinc-400"
                )}
              >
                {tag}
              </button>
            );
          })}
        </div>

        {/* Tab Controllers using sliding Framer Motion indicators */}
        <div className="flex p-1 bg-slate-100/80 dark:bg-zinc-950/80 rounded-xl border border-slate-200/50 dark:border-zinc-800/80 w-full sm:w-auto self-start mt-2 md:mt-0 relative overflow-hidden">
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
                  "flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all relative cursor-pointer",
                  isActive ? "text-blue-650 dark:text-blue-405" : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabPill"
                    className="absolute inset-0 bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-slate-200/40 dark:border-zinc-800/40"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span className={cn(
                  "relative z-10 text-[9px] px-1.5 py-0.5 rounded-full font-bold",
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
              const { score, factors, sharedTech } = getCompatibilityData(profile.id);
              const momentum = getMomentumTag(profile.id);
              const roleStyles = getEcosystemRoleDetails(profile.role);

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  key={profile.id}
                  className={cn(
                    "group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-slate-950 dark:bg-zinc-950 p-5 shadow-lg shadow-black/35 hover:-translate-y-0.5 hover:shadow-black/50 transition-all duration-300",
                    roleStyles.border
                  )}
                >
                  {/* Glowing decoration overlay inside card */}
                  <div 
                    className="absolute -right-12 -top-12 h-32 w-32 rounded-full blur-2xl pointer-events-none opacity-20 group-hover:opacity-30 transition-opacity"
                    style={{ backgroundColor: roleStyles.color }}
                  />

                  {/* Header / Profile info */}
                  <div className="flex gap-4 items-start text-left mb-3 relative z-10">
                    
                    {/* Pulsating Sonar Pulse around Avatar */}
                    <div className="relative shrink-0">
                      <span className={cn("absolute -inset-1 rounded-full animate-ping opacity-30", roleStyles.pulse)} />
                      <Avatar 
                        src={profile.avatar_url} 
                        name={profile.full_name} 
                        size="md" 
                        className="border border-white/10" 
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <Link 
                          href={`/dashboard/founders/${profile.username}`}
                          className="font-black text-slate-100 hover:text-white text-sm truncate flex items-center gap-1"
                        >
                          {profile.full_name ?? profile.username}
                          <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                        
                        {/* 3-Dot Dropdown Option Menu */}
                        <div className="relative">
                          <button
                            onClick={() => setActiveMenuId(activeMenuId === connectionId ? null : connectionId)}
                            className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all cursor-pointer"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>
                          {activeMenuId === connectionId && (
                            <>
                              <div 
                                className="fixed inset-0 z-30" 
                                onClick={() => setActiveMenuId(null)}
                              />
                              <div className="absolute right-0 mt-1.5 w-40 origin-top-right rounded-xl border border-slate-800 bg-zinc-950 p-1 shadow-lg shadow-black/20 z-40 text-left">
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(`${window.location.origin}/dashboard/founders/${profile.username}`);
                                    triggerToast("Copied profile link!");
                                    setActiveMenuId(null);
                                  }}
                                  className="flex w-full items-center gap-1.5 px-3 py-2 text-[10px] font-black uppercase text-zinc-350 hover:bg-white/5 rounded-lg transition-all cursor-pointer"
                                >
                                  Copy Link
                                </button>
                                <button
                                  onClick={() => {
                                    triggerToast("Muted notifications from this user");
                                    setActiveMenuId(null);
                                  }}
                                  className="flex w-full items-center gap-1.5 px-3 py-2 text-[10px] font-black uppercase text-zinc-350 hover:bg-white/5 rounded-lg transition-all cursor-pointer"
                                >
                                  Mute Alerts
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                      
                      <p className="text-[10px] font-bold text-slate-450 text-left">@{profile.username}</p>
                      
                      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                        <Badge variant="outline" className={cn("text-[8px] px-1.5 py-0.2 uppercase tracking-widest font-black", roleStyles.badge)}>
                          {profile.role}
                        </Badge>
                        {profile.location && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-slate-400">
                            <MapPin className="h-2.5 w-2.5 shrink-0" />
                            {profile.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Inline Mini SVG Connection Bridge (Ecosystem Map styling) */}
                  <div className="my-3.5 p-2 bg-slate-900/60 dark:bg-zinc-900/60 border border-slate-800/80 dark:border-zinc-800/80 rounded-xl flex items-center justify-between relative overflow-hidden select-none">
                    <svg className="w-full h-8" viewBox="0 0 240 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <defs>
                        <linearGradient id={`bridge-grad-${profile.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#3b82f6" />
                          <stop offset="100%" stopColor={roleStyles.color} />
                        </linearGradient>
                      </defs>
                      
                      {/* Dotted path */}
                      <line x1="24" y1="16" x2="216" y2="16" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
                      
                      {/* Dynamic Gradient line */}
                      <line 
                        x1="24" y1="16" 
                        x2="216" y2="16" 
                        stroke={`url(#bridge-grad-${profile.id})`} 
                        strokeWidth="2.2" 
                        strokeLinecap="round"
                        className="opacity-90"
                      />

                      {/* Running particle flow */}
                      <circle r="3.2" fill="#ffffff" filter="drop-shadow(0 0 2.5px #fff)">
                        <animateMotion 
                          path="M 24 16 L 216 16" 
                          dur="2s" 
                          repeatCount="indefinite" 
                        />
                      </circle>

                      {/* Left Node: Me */}
                      <circle cx="24" cy="16" r="4.5" fill="#3b82f6" />
                      <circle cx="24" cy="16" r="8" stroke="#3b82f6" strokeWidth="1" strokeOpacity="0.4" className="animate-pulse" />

                      {/* Right Node: Them */}
                      <circle cx="216" cy="16" r="4.5" fill={roleStyles.color} />
                      <circle cx="216" cy="16" r="8" stroke={roleStyles.color} strokeWidth="1" strokeOpacity="0.4" className="animate-pulse" />
                    </svg>

                    {/* Floating compatibility percentage text */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <button
                        type="button"
                        onClick={() => setShowCompatibilityId(showCompatibilityId === connectionId ? null : connectionId)}
                        className="pointer-events-auto bg-slate-950 border border-slate-800 px-2 py-0.5 rounded-full text-[9px] font-black text-slate-100 uppercase tracking-widest font-mono hover:bg-slate-900 transition-colors cursor-pointer"
                      >
                        {score}% Sync
                      </button>
                    </div>
                  </div>

                  {/* Stable Builder Activity Momentum Feed Tag */}
                  <div className={cn(
                    "mb-2.5 inline-flex items-center gap-1 px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-wide rounded-xl border self-start relative z-10",
                    momentum.color
                  )}>
                    <span>{momentum.icon}</span>
                    <span>{momentum.label}</span>
                  </div>

                  {/* Description / Bio */}
                  <p className="text-xs text-slate-400 leading-relaxed font-medium mb-3 min-h-[40px] text-left relative z-10">
                    {profile.bio ? (
                      profile.bio.length > 100 ? `${profile.bio.slice(0, 100)}...` : profile.bio
                    ) : (
                      <span className="italic text-slate-600">No bio description provided.</span>
                    )}
                  </p>

                  {/* Compatibility Breakdown Popover */}
                  {showCompatibilityId === connectionId && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-4 rounded-xl border border-violet-500/15 dark:border-violet-450/20 bg-violet-950/20 p-3 relative overflow-hidden text-left z-10"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[9px] uppercase tracking-wider text-violet-400 font-black flex items-center gap-1">
                          <Network className="h-3 w-3 text-violet-500" />
                          Synergy Factors
                        </span>
                        <span className="text-[10px] font-black text-violet-300 font-mono">
                          {score}% Match
                        </span>
                      </div>
                      
                      <div className="h-1.5 w-full bg-violet-500/10 rounded-full overflow-hidden mb-3">
                        <div
                          style={{ width: `${score}%` }}
                          className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 rounded-full"
                        />
                      </div>

                      <div className="space-y-2.5">
                        {factors.map((factor, i) => (
                          <div key={i} className="space-y-1">
                            <div className="flex items-center justify-between text-[9.5px] font-black">
                              <span className="text-slate-350">{factor.title}</span>
                              <span className="text-violet-400 font-mono">{factor.value}%</span>
                            </div>
                            <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${factor.value}%` }}
                                className="h-full bg-violet-500/60 rounded-full"
                              />
                            </div>
                            <p className="text-[9px] text-slate-500 font-semibold leading-relaxed">{factor.desc}</p>
                          </div>
                        ))}
                      </div>

                      {/* Display Overlapping Tech Stack */}
                      <div className="mt-3.5 pt-3 border-t border-violet-500/10">
                        <span className="text-[9px] uppercase tracking-wider text-slate-500 font-black block mb-1.5">
                          Shared Tech Stack
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {sharedTech.map((tech) => (
                            <span key={tech} className="text-[8px] font-bold px-2 py-0.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Action Buttons */}
                  <div className="pt-3 border-t border-slate-800/60 flex items-center gap-2.5 justify-end relative z-10">
                    
                    {/* Connections Tab */}
                    {activeTab === "connections" && (
                      <>
                        <button
                          onClick={() => handleDisconnect(connectionId)}
                          disabled={isLoading}
                          className="h-8.5 rounded-xl border border-rose-500/20 bg-rose-500/[0.05] px-3.5 text-[10px] font-black uppercase tracking-wider text-rose-400 hover:bg-rose-500/10 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                        >
                          {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <UserX className="h-3.5 w-3.5" />}
                          Disconnect
                        </button>
                        <button
                          onClick={() => handleMessage(profile.id)}
                          disabled={isMsgLoading}
                          className="h-8.5 rounded-xl bg-blue-600 px-4 text-[10px] font-black uppercase tracking-wider text-white hover:bg-blue-700 active:scale-95 shadow-sm shadow-blue-500/10 transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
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
                          className="h-8.5 rounded-xl border border-slate-800 px-3.5 text-[10px] font-black uppercase tracking-wider text-slate-400 hover:bg-white/5 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                        >
                          {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <X className="h-3.5 w-3.5" />}
                          Decline
                        </button>
                        <button
                          onClick={() => handleAccept(connectionId)}
                          disabled={isLoading}
                          className="h-8.5 rounded-xl bg-emerald-600 px-4 text-[10px] font-black uppercase tracking-wider text-white hover:bg-emerald-700 active:scale-95 shadow-sm shadow-emerald-500/10 transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                        >
                          {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                          Accept
                        </button>
                      </>
                    )}

                    {/* Sent Tab */}
                    {activeTab === "sent" && (
                      <>
                        <div className="mr-auto text-[10px] text-slate-500 font-bold flex items-center gap-1">
                          <Clock className="h-3 w-3" /> Pending
                        </div>
                        <button
                          onClick={() => handleWithdraw(connectionId)}
                          disabled={isLoading}
                          className="h-8.5 rounded-xl border border-slate-800 px-3.5 text-[10px] font-black uppercase tracking-wider text-slate-400 hover:bg-rose-500/[0.05] hover:text-rose-500 hover:border-rose-500/25 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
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
              <button className="h-9 px-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl text-xs hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer">
                Discover Builders
              </button>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Premium Clipboard Toast */}
      <AnimatePresence>
        {toast.show && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl border border-blue-500/10 bg-slate-950/90 dark:bg-zinc-900/90 px-4 py-3 text-xs font-bold text-white shadow-xl backdrop-blur-md"
          >
            <Check className="h-4 w-4 text-emerald-400" />
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
      
    </div>
  );
}
