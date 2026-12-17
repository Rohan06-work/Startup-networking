"use client";

import { useState, useTransition } from "react";
import { 
  Search, User, CreditCard, Gift, Save, Sparkles, CheckCircle2, 
  Activity, ArrowUpRight, ShieldCheck, Mail, Calendar, Key, AlertTriangle 
} from "lucide-react";
import { updateUserSubscriptionDetails } from "@/lib/actions/admin.actions";

interface SearchedUser {
  id: string;
  username: string;
  full_name: string | null;
  role: string | null;
  billing_tier: "builder" | "founder" | "recruiter";
  subscription_status: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  created_at: string;
}

interface AdminSubscriptionManagerProps {
  initialUserQuery?: string;
  initialSearchedUsers?: SearchedUser[];
  initialEditingUser?: SearchedUser | null;
}

export function AdminSubscriptionManager({
  initialUserQuery = "",
  initialSearchedUsers = [],
  initialEditingUser = null,
}: AdminSubscriptionManagerProps) {
  const [query, setQuery] = useState(initialUserQuery);
  const [searchResults, setSearchResults] = useState<SearchedUser[]>(initialSearchedUsers);
  const [editingUser, setEditingUser] = useState<SearchedUser | null>(initialEditingUser);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form states
  const [billingTier, setBillingTier] = useState<"builder" | "founder" | "recruiter">("builder");
  const [subscriptionStatus, setSubscriptionStatus] = useState<string>("none");
  const [stripeCustomerId, setStripeCustomerId] = useState<string>("");
  const [stripeSubscriptionId, setStripeSubscriptionId] = useState<string>("");

  // When editing user is loaded or selected
  const selectEditingUser = (user: SearchedUser) => {
    setEditingUser(user);
    setBillingTier(user.billing_tier || "builder");
    setSubscriptionStatus(user.subscription_status || "none");
    setStripeCustomerId(user.stripe_customer_id || "");
    setStripeSubscriptionId(user.stripe_subscription_id || "");
    setMessage(null);
  };

  const applyPreset = (tier: "founder" | "recruiter", status: "gifted" | "lifetime", months: number | "lifetime") => {
    setBillingTier(tier);
    setSubscriptionStatus(status);
    const dateStr = new Date().toISOString().split("T")[0];
    const randomHex = Math.random().toString(36).substring(2, 8);
    if (status === "lifetime") {
      setStripeCustomerId(`gift_lifetime_${dateStr}_${randomHex}`);
      setStripeSubscriptionId(`sub_lifetime_${randomHex}`);
    } else {
      setStripeCustomerId(`gift_${months}mo_${dateStr}_${randomHex}`);
      setStripeSubscriptionId(`sub_gift_${months}mo_${randomHex}`);
    }
    setMessage({ type: "success", text: `Applied ${tier.toUpperCase()} (${status}) preset! Click Save to apply.` });
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    startTransition(async () => {
      // Re-trigger server search parameters load via redirect
      const params = new URLSearchParams();
      params.set("tab", "billing");
      params.set("user_query", query);
      window.location.search = params.toString();
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    startTransition(async () => {
      const result = await updateUserSubscriptionDetails(editingUser.id, {
        billing_tier: billingTier,
        subscription_status: subscriptionStatus,
        stripe_customer_id: stripeCustomerId,
        stripe_subscription_id: stripeSubscriptionId,
      });

      if (result.error) {
        setMessage({ type: "error", text: result.error });
      } else {
        setMessage({ type: "success", text: `Successfully updated subscription details for ${editingUser.full_name || editingUser.username}!` });
        setEditingUser((prev) => prev ? {
          ...prev,
          billing_tier: billingTier,
          subscription_status: subscriptionStatus,
          stripe_customer_id: stripeCustomerId,
          stripe_subscription_id: stripeSubscriptionId,
        } : null);
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-5 gap-6">
        
        {/* Search Panel */}
        <div className="lg:col-span-2 rounded-2xl border border-border/80 bg-card/85 p-6 backdrop-blur text-left flex flex-col justify-between h-[560px]">
          <div className="w-full">
            <div className="mb-5">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Search className="h-5 w-5 text-brand-400" />
                Search Account Database
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Query profiles to adjust authorization scopes and gift billing bypasses.
              </p>
            </div>

            <form onSubmit={handleSearch} className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Username, full name..."
                  className="w-full rounded-xl border border-border bg-background/50 pl-10 pr-4 py-2.5 text-xs text-foreground outline-none focus:border-brand-500/50 transition-colors"
                />
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
              </div>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-xl bg-brand-500 hover:bg-brand-600 px-5 text-xs font-black text-white cursor-pointer transition-all disabled:opacity-50"
              >
                Search
              </button>
            </form>

            {/* Results Scrollbox */}
            <div className="space-y-2 max-h-[360px] overflow-y-auto custom-scrollbar pr-1">
              {searchResults.map((u) => (
                <div
                  key={u.id}
                  onClick={() => selectEditingUser(u)}
                  className={`flex items-center justify-between rounded-xl border p-3.5 transition-all cursor-pointer ${
                    editingUser?.id === u.id
                      ? "border-brand-500/50 bg-brand-500/[0.03] shadow-md shadow-brand-500/5"
                      : "border-border/60 bg-background/40 hover:bg-background/80 hover:border-border"
                  }`}
                >
                  <div className="max-w-[70%] min-w-0">
                    <p className="text-xs font-bold text-foreground truncate flex items-center gap-1.5">
                      {u.full_name || u.username}
                      <span className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider ${
                        u.billing_tier === "recruiter"
                          ? "bg-purple-500/10 border border-purple-500/20 text-purple-400"
                          : u.billing_tier === "founder"
                          ? "bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400"
                          : "bg-slate-500/10 border border-slate-500/20 text-muted-foreground"
                      }`}>
                        {u.billing_tier || "builder"}
                      </span>
                    </p>
                    <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                      @{u.username} • Status: <span className="font-bold text-brand-400 capitalize">{u.subscription_status || "none"}</span>
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      selectEditingUser(u);
                    }}
                    className="rounded-lg border border-border bg-card/65 px-3 py-1.5 text-[10px] font-black hover:bg-muted transition-colors"
                  >
                    Load HUD
                  </button>
                </div>
              ))}
              {searchResults.length === 0 && query && !isPending && (
                <p className="text-xs text-muted-foreground text-center py-4">No users found matching query.</p>
              )}
              {searchResults.length === 0 && !query && (
                <div className="text-center py-16 text-muted-foreground">
                  <User className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
                  <p className="text-xs">No active search query.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* User Profile HUD & Override Dashboard */}
        <div className="lg:col-span-3 rounded-2xl border border-border/80 bg-card/85 p-6 backdrop-blur text-left flex flex-col justify-between min-h-[560px]">
          {editingUser ? (
            <form onSubmit={handleSave} className="space-y-5 flex-1 flex flex-col justify-between">
              
              {/* User profile HUD banner */}
              <div className="space-y-4">
                <div className="flex items-center gap-4 rounded-xl border border-border/60 bg-background/50 p-4">
                  <div className="h-11 w-11 rounded-full bg-brand-500/10 border border-brand-500/20 flex items-center justify-center font-black text-brand-400">
                    {(editingUser.full_name || editingUser.username).substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-foreground truncate">{editingUser.full_name || editingUser.username}</h4>
                      <span className="inline-flex items-center gap-0.5 rounded border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[8px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                        <ShieldCheck className="h-2.5 w-2.5" /> Verified
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">@{editingUser.username}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-[9px] text-muted-foreground">
                      <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> member-{editingUser.username}@startupsync.io</span>
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Joined {new Date(editingUser.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                {/* Profile Telemetry Statistics Mock */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-border/40 bg-background/35 p-3">
                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">AI Queries Used</p>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-lg font-black text-foreground">4</span>
                      <span className="text-[10px] text-muted-foreground">/ 10 max</span>
                    </div>
                    <div className="w-full bg-border/40 h-1 rounded-full mt-2">
                      <div className="bg-brand-500 h-full rounded-full" style={{ width: "40%" }}></div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border/40 bg-background/35 p-3">
                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Pitch Runs</p>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">3</span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400">Runs</span>
                    </div>
                    <span className="text-[8px] text-emerald-500/80 block mt-1.5 font-bold">100% Score rating</span>
                  </div>
                  <div className="rounded-xl border border-border/40 bg-background/35 p-3">
                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Network Score</p>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-lg font-black text-blue-600 dark:text-blue-400">92</span>
                      <span className="text-[10px] text-muted-foreground">percentile</span>
                    </div>
                    <span className="text-[8px] text-blue-600 dark:text-blue-400 block mt-1.5 font-bold">Top 8% networker</span>
                  </div>
                </div>

                {/* Giveaway Tool Presets */}
                <div className="space-y-2">
                  <p className="text-[10px] uppercase font-black tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-brand-400" />
                    Giveaway Action Presets
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => applyPreset("founder", "gifted", 3)}
                      className="text-left rounded-xl border border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 p-2.5 transition-colors cursor-pointer"
                    >
                      <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400">Founder 3Mo</p>
                      <p className="text-[8px] text-muted-foreground mt-0.5">Gift 90d Access</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset("recruiter", "gifted", 6)}
                      className="text-left rounded-xl border border-purple-500/20 bg-purple-500/5 hover:bg-purple-500/10 p-2.5 transition-colors cursor-pointer"
                    >
                      <p className="text-[10px] font-bold text-purple-400">Recruiter 6Mo</p>
                      <p className="text-[8px] text-muted-foreground mt-0.5">Gift 180d Access</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset("founder", "lifetime", "lifetime")}
                      className="text-left rounded-xl border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 p-2.5 transition-colors cursor-pointer"
                    >
                      <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Founder Lftm</p>
                      <p className="text-[8px] text-muted-foreground mt-0.5">No expiry</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset("recruiter", "lifetime", "lifetime")}
                      className="text-left rounded-xl border border-pink-500/20 bg-pink-500/5 hover:bg-pink-500/10 p-2.5 transition-colors cursor-pointer"
                    >
                      <p className="text-[10px] font-bold text-pink-400">Recruiter Lftm</p>
                      <p className="text-[8px] text-muted-foreground mt-0.5">No expiry</p>
                    </button>
                  </div>
                </div>

                {/* Database inputs */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-wider text-muted-foreground mb-1 block">Override Billing Tier</label>
                    <select
                      value={billingTier}
                      onChange={(e) => setBillingTier(e.target.value as any)}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-brand-500/50"
                    >
                      <option value="builder">Builder (Free Access)</option>
                      <option value="founder">Founder Premium ($49/mo)</option>
                      <option value="recruiter">Recruiter Premium ($199/mo)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-wider text-muted-foreground mb-1 block">Override Status Flag</label>
                    <select
                      value={subscriptionStatus}
                      onChange={(e) => setSubscriptionStatus(e.target.value)}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-brand-500/50"
                    >
                      <option value="none">None (In-active)</option>
                      <option value="active">Active (Stripe Verified)</option>
                      <option value="trialing">Trialing (Stripe Free trial)</option>
                      <option value="past_due">Past Due (Payment Overdue)</option>
                      <option value="canceled">Canceled (Subscription Ended)</option>
                      <option value="gifted">Gifted (Admin Bypass)</option>
                      <option value="lifetime">Lifetime (Permanent Bypass)</option>
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-wider text-muted-foreground mb-1 block">Stripe Customer ID Reference</label>
                    <input
                      type="text"
                      value={stripeCustomerId}
                      onChange={(e) => setStripeCustomerId(e.target.value)}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-brand-500/50 font-mono"
                      placeholder="cus_..."
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-wider text-muted-foreground mb-1 block">Stripe Subscription ID Reference</label>
                    <input
                      type="text"
                      value={stripeSubscriptionId}
                      onChange={(e) => setStripeSubscriptionId(e.target.value)}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-brand-500/50 font-mono"
                      placeholder="sub_..."
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-border/40">
                {message && (
                  <div className={`p-3 rounded-xl border text-[11px] flex items-start gap-2 ${
                    message.type === "success" 
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400" 
                      : "bg-red-500/10 border-red-500/30 text-red-400"
                  }`}>
                    {message.type === "success" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
                    )}
                    <span>{message.text}</span>
                  </div>
                )}

                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingUser(null);
                      setMessage(null);
                    }}
                    className="rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-black text-muted-foreground hover:bg-muted transition-colors cursor-pointer"
                  >
                    Reset Panel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-xl bg-brand-500 hover:bg-brand-600 px-5 py-2.5 text-xs font-black text-white cursor-pointer transition-all flex items-center gap-1.5 disabled:opacity-50 shadow-md shadow-brand-500/10"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Commit Configuration
                  </button>
                </div>
              </div>

            </form>
          ) : (
            <div className="text-center py-36 text-muted-foreground border border-dashed border-border/80 rounded-2xl bg-background/25 flex flex-col items-center justify-center">
              <CreditCard className="h-10 w-10 text-muted-foreground/30 mb-3" />
              <p className="text-xs font-bold text-foreground">Interactive Profile Override HUD</p>
              <p className="text-[10px] text-muted-foreground/80 mt-1 max-w-[240px] leading-relaxed mx-auto">
                Search and load any developer or recruiter profile on the left to override Stripe identifiers and execute subscription giveaways.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
