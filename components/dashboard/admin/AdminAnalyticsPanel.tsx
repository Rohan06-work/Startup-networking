"use client";

import { useEffect, useState, useMemo } from "react";
import { 
  TrendingUp, BarChart3, Users, CreditCard, RefreshCw, AlertTriangle, 
  Award, Activity, Calendar 
} from "lucide-react";
import { getAdminAnalytics } from "@/lib/actions/adminMonitor.actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { addDays, format, differenceInDays } from "date-fns";
import type { DateRange } from "react-day-picker";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from "recharts";

function formatFriendlyDate(dateString: string | Date, includeYear = false) {
  const d = new Date(dateString);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const day = d.getUTCDate();
  const month = months[d.getUTCMonth()];
  if (includeYear) {
    return `${day} ${month} ${d.getUTCFullYear()}`;
  }
  return `${day} ${month}`;
}

export function AdminAnalyticsPanel() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: addDays(new Date(), -14),
    to: new Date(),
  });
  
  const days = dateRange?.from && dateRange?.to ? differenceInDays(dateRange.to, dateRange.from) : 14;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [signups, setSignups] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [billing, setBilling] = useState<any[]>([]);
  const [topUsers, setTopUsers] = useState<any[]>([]);
  const [funnel, setFunnel] = useState<any[]>([]);
  const [cohorts, setCohorts] = useState<any[]>([]);
  const [mrrHistory, setMrrHistory] = useState<any[]>([]);

  const fetchAnalytics = async (timeframe = days, silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const res = await getAdminAnalytics(timeframe);
      if (res.error) {
        setError(res.error);
      } else if (res.data) {
        setSignups(res.data.signupsOverTime || []);
        setEvents(res.data.eventDistribution || []);
        setBilling(res.data.billingTierDistribution || []);
        setTopUsers(res.data.topUsers || []);
        setFunnel(res.data.funnelSteps || []);
        setCohorts(res.data.cohortRetention || []);
        setMrrHistory(res.data.mrrGrowth || []);
      }
    } catch (e: any) {
      setError(e.message || "Failed to load admin analytics");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics(days);
  }, [days]);

  const totalSignups = useMemo(() => signups.reduce((sum, s) => sum + s.count, 0), [signups]);
  const totalSubscribers = useMemo(() => billing.reduce((sum, b) => sum + b.count, 0), [billing]);
  const currentMrr = mrrHistory[mrrHistory.length - 1]?.mrr || 0;

  const BILLING_COLORS: Record<string, string> = {
    FOUNDER: "#3b82f6",
    RECRUITER: "#10b981",
    BUILDER: "#8b5cf6",
    DEFAULT: "#71717a",
  };

  const getCohortColor = (value: number) => {
    if (value === 100) return "bg-emerald-600 text-white font-bold";
    if (value >= 75) return "bg-emerald-500/80 text-white font-bold";
    if (value >= 50) return "bg-emerald-500/50 text-emerald-100 font-bold";
    if (value >= 25) return "bg-emerald-500/20 text-emerald-500 font-semibold";
    if (value > 0) return "bg-emerald-500/10 text-emerald-600/80";
    return "bg-card/80 dark:bg-card/40 text-muted-foreground";
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 py-20">
        <div className="relative">
          <div className="h-12 w-12 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
          <BarChart3 className="absolute inset-0 m-auto h-5 w-5 animate-pulse text-primary" />
        </div>
        <p className="text-xs text-muted-foreground">Compiling metrics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      {/* 1. Header controls & Timeframe */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-extrabold text-foreground flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-brand-400" />
            Ecosystem Metrics & Cohort Intelligence
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Compare signup curves, track conversion funnel metrics, monitor MRR growth, and audit cohort retentions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker date={dateRange} setDate={setDateRange} />
          <button
            onClick={() => fetchAnalytics(days, true)}
            disabled={refreshing}
            className="p-2.5 rounded-xl border border-border bg-card hover:bg-muted/40 transition-colors cursor-pointer text-muted-foreground h-[42px]"
            title="Refresh analytics data"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-xs text-red-500 flex items-start gap-3">
          <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Error loading analytics</p>
            <p className="text-red-400/90 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* 2. Signups Area Chart */}
      <Card variant="glass" className="p-5 flex flex-col justify-between">
        <CardHeader className="p-0 mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-blue-600 dark:text-blue-400">Signup Analysis</span>
            <CardTitle className="mt-1 font-display text-lg font-black flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-blue-500" />
              Signups Curve vs. Previous Period
            </CardTitle>
          </div>
          <div className="flex gap-4 text-xs font-black">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-blue-500 inline-block" />
              <span className="text-foreground">Current Period ({totalSignups})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-zinc-600 inline-block opacity-50" />
              <span className="text-muted-foreground">Previous Period</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 h-72">
          {signups.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={signups} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(val) => formatFriendlyDate(val)} 
                  stroke="#71717a" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px' }}
                  labelFormatter={(val) => formatFriendlyDate(val, true)}
                />
                <Area type="monotone" dataKey="prevCount" name="Previous Period" stroke="#52525b" strokeDasharray="4 4" fill="none" strokeWidth={2} />
                <Area type="monotone" dataKey="count" name="Current Period" stroke="#3b82f6" fillOpacity={1} fill="url(#colorCount)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
              No user signup metrics recorded.
            </div>
          )}
        </CardContent>
      </Card>

      {/* 3. Funnel & Retention */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card variant="glass" className="p-5 flex flex-col justify-between">
          <CardHeader className="p-0 mb-4">
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-purple-400">Performance Funnel</span>
            <CardTitle className="mt-1 font-display text-lg font-black flex items-center gap-2">
              <Activity className="h-4.5 w-4.5 text-purple-500" />
              Onboarding & Upgrade Funnel
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-4">
            {funnel.length > 0 ? (
              <div className="space-y-3 font-sans mt-4">
                {funnel.map((step, idx) => {
                  const dropOff = idx > 0 && funnel[idx - 1] ? Math.round((step.count / funnel[idx - 1].count) * 100) : 100;
                  return (
                    <div key={step.step} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-foreground flex items-center gap-1.5">
                          <Badge variant="outline" className="text-[9px] px-1 py-0">{idx + 1}</Badge>
                          {step.step}
                        </span>
                        <div className="text-[11px] font-extrabold flex items-center gap-2">
                          <span className="text-foreground">{step.count}</span>
                          <span className="text-muted-foreground">({step.percentage}%)</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-border/40 h-3 rounded-full overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${step.percentage}%` }}
                          />
                        </div>
                        {idx > 0 && (
                          <span className="text-[9px] font-black text-rose-400 shrink-0 min-w-[32px] text-right">
                            -{100 - dropOff}%
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-muted-foreground">
                No funnel conversions logged in product_analytics.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Cohort Retention Matrix Heatmap */}
        <Card variant="glass" className="p-5 flex flex-col justify-between">
          <CardHeader className="p-0 mb-4">
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-emerald-600 dark:text-emerald-400">Cohort Retention Matrix</span>
            <CardTitle className="mt-1 font-display text-lg font-black flex items-center gap-2">
              <Calendar className="h-4.5 w-4.5 text-emerald-500" />
              Weekly User Engagement Cohorts
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            {cohorts.length > 0 ? (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border/80 text-muted-foreground font-black uppercase tracking-wider text-[9px]">
                    <th className="pb-2">Cohort Week</th>
                    <th className="pb-2 text-center">Size</th>
                    {["W0", "W1", "W2", "W3"].map((w) => (
                      <th key={w} className="pb-2 text-center">{w}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="font-sans">
                  {cohorts.map((cohort, index) => (
                    <tr key={index} className="hover:bg-muted/10 transition-colors">
                      <td className="py-2.5 font-bold text-foreground whitespace-nowrap text-[11px]">
                        {cohort.cohortName}
                      </td>
                      <td className="py-2.5 text-center font-bold text-zinc-300">
                        {cohort.size}
                      </td>
                      {cohort.retention.map((rate: number, i: number) => (
                        <td key={i} className="py-1 px-1">
                          <div className={`rounded-lg py-1.5 text-center font-bold text-[10px] ${getCohortColor(rate)}`}>
                            {rate}%
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-12 text-center text-xs text-muted-foreground">
                No cohort logs compiled.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 4. MRR Growth & Subscriber Segments */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* MRR Growth Chart */}
        <Card variant="glass" className="md:col-span-2 p-5 flex flex-col justify-between">
          <CardHeader className="p-0 mb-4 flex flex-row items-center justify-between">
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.15em] text-emerald-600 dark:text-emerald-400">MRR Velocity</span>
              <CardTitle className="mt-1 font-display text-lg font-black flex items-center gap-2">
                <CreditCard className="h-4.5 w-4.5 text-emerald-500" />
                Monthly Recurring Revenue (Cumulative)
              </CardTitle>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">${currentMrr}</span>
              <span className="text-[9px] uppercase tracking-wider text-muted-foreground block font-bold">Current MRR</span>
            </div>
          </CardHeader>
          <CardContent className="p-0 h-48">
            {mrrHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mrrHistory} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="mrrColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px' }}
                    labelFormatter={(val) => formatFriendlyDate(val, true)}
                  />
                  <Area type="monotone" dataKey="mrr" stroke="#10b981" fillOpacity={1} fill="url(#mrrColor)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                No active billing history logs.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subscriber Donut */}
        <Card variant="glass" className="p-5 flex flex-col justify-between">
          <CardHeader className="p-0 mb-4">
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-blue-600 dark:text-blue-400">Subscriber Split</span>
            <CardTitle className="mt-1 font-display text-lg font-black flex items-center gap-2">
              <Users className="h-4.5 w-4.5 text-blue-500" />
              Paying Subscriptions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex flex-col items-center h-48 justify-center">
            {totalSubscribers > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={billing}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="tier"
                  >
                    {billing.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={BILLING_COLORS[entry.tier] || BILLING_COLORS.DEFAULT} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                No billing profile distribution logs.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 5. Leaderboard and Activity categories */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card variant="glass" className="p-5 flex flex-col justify-between">
          <CardHeader className="p-0 mb-4">
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-purple-400">Interaction Loops</span>
            <CardTitle className="mt-1 font-display text-lg font-black flex items-center gap-2">
              <BarChart3 className="h-4.5 w-4.5 text-purple-500" />
              Top Platform Activity (Last 30 Days)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 h-64">
            {events.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={events.slice(0, 5)} layout="vertical" margin={{ top: 0, right: 0, left: 20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis type="number" stroke="#71717a" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#71717a" fontSize={10} width={100} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px' }} />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground font-semibold">
                No activity tracking entries captured yet.
              </div>
            )}
          </CardContent>
        </Card>

        <Card variant="glass" className="p-5 flex flex-col justify-between">
          <CardHeader className="p-0 mb-4">
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-indigo-400">Power Builders</span>
            <CardTitle className="mt-1 font-display text-lg font-black flex items-center gap-2">
              <Award className="h-4.5 w-4.5 text-indigo-500" />
              Most Active Members
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {topUsers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border/80 text-muted-foreground font-bold uppercase tracking-wider text-[9px] pb-2">
                      <th>Member</th>
                      <th>Role & Tier</th>
                      <th className="text-right">Event Count</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40 font-sans">
                    {topUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-muted/15 transition-colors">
                        <td className="py-3">
                          <div className="flex flex-col">
                            <span className="font-bold text-foreground text-xs">{user.full_name}</span>
                            <span className="text-[10px] text-muted-foreground">@{user.username}</span>
                          </div>
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-1.5">
                            <Badge variant="outline" className="capitalize text-[10px] py-0 px-1.5 font-bold">
                              {user.role}
                            </Badge>
                            <span className={`h-2 w-2 rounded-full ${
                              user.billing_tier === "founder" ? "bg-blue-500" :
                              user.billing_tier === "recruiter" ? "bg-emerald-500" : "bg-zinc-500"
                            }`} />
                            <span className="text-[10px] text-muted-foreground uppercase font-black">{user.billing_tier}</span>
                          </div>
                        </td>
                        <td className="py-3 text-right">
                          <span className="font-extrabold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/15">
                            {user.activityCount}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-muted-foreground font-semibold">
                No active member stats compiled.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
