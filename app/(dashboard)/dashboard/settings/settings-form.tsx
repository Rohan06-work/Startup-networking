"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { updateProfile } from "@/lib/actions/profile.actions";
import { signOut } from "@/lib/actions/auth.actions";
import { getUserKeysState, saveUserKeys, type UserKeysState, validateGeminiApiKey } from "@/lib/actions/key.actions";
import { cn } from "@/lib/utils/helpers";
import type { FounderWithDetails } from "@/types/app.types";
import { Sparkles, X, Plus, Info, AlertTriangle, ShieldCheck, LogOut, Code } from "lucide-react";

export function SettingsForm({
  profile,
  userEmail,
  allTags = [],
}: {
  profile: FounderWithDetails;
  userEmail?: string | null;
  allTags?: { id: string; name: string }[];
}) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Avatar states
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "");
  const [avatarLoading, setAvatarLoading] = useState(false);

  // Tag states
  const [selectedTags, setSelectedTags] = useState<{ id: string; name: string }[]>(profile.tags || []);
  const [tagSearch, setTagSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Bio state
  const [bioText, setBioText] = useState(profile.bio ?? "");

  // API keys state
  const [hasKeys, setHasKeys] = useState<UserKeysState>({ hasGeminiKey: false, hasOpenaiKey: false });
  const [testingKey, setTestingKey] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; error: string | null } | null>(null);
  const [geminiKeyInput, setGeminiKeyInput] = useState("");

  const handleTestKey = async () => {
    if (!geminiKeyInput.trim()) return;
    setTestingKey(true);
    setTestResult(null);
    try {
      const res = await validateGeminiApiKey(geminiKeyInput.trim());
      setTestResult(res);
    } catch (e: any) {
      setTestResult({ success: false, error: e.message || "Failed to test key" });
    } finally {
      setTestingKey(false);
    }
  };

  // Load API keys state
  useEffect(() => {
    getUserKeysState().then((res) => {
      if (res.data) setHasKeys(res.data);
    });
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    
    // Append tag_ids to the form data
    fd.delete("tag_ids"); // Clear out any default input fields
    selectedTags.forEach((t) => {
      fd.append("tag_ids", t.id);
    });

    const [profileRes, keysRes] = await Promise.all([
      updateProfile(fd),
      saveUserKeys(fd),
    ]);

    setLoading(false);
    if (profileRes.error) {
      setError(profileRes.error);
      return;
    }
    if (keysRes.error) {
      setError(keysRes.error);
      return;
    }
    if (keysRes.data) {
      setHasKeys(keysRes.data);
    }
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  }

  const generateRandomAvatar = () => {
    setAvatarLoading(true);
    const seed = Math.random().toString(36).substring(7);
    const newAvatar = `https://api.dicebear.com/7.x/bottts/png?seed=${seed}`;
    setAvatarUrl(newAvatar);
    setTimeout(() => setAvatarLoading(false), 350);
  };

  const addTag = (tag: { id: string; name: string }) => {
    if (!selectedTags.find((t) => t.id === tag.id)) {
      setSelectedTags([...selectedTags, tag]);
    }
    setTagSearch("");
    setDropdownOpen(false);
  };

  const removeTag = (tagId: string) => {
    setSelectedTags(selectedTags.filter((t) => t.id !== tagId));
  };

  const filteredTags = allTags.filter(
    (tag) =>
      tag.name.toLowerCase().includes(tagSearch.toLowerCase()) &&
      !selectedTags.some((t) => t.id === tag.id)
  );

  const getInitials = () => {
    const name = profile.full_name || profile.username || "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 text-left">
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3.5 text-sm text-red-400 flex items-start gap-2.5">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3.5 text-sm text-emerald-400 flex items-start gap-2.5">
          <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5" />
          <span>Settings saved successfully!</span>
        </div>
      )}

      {/* Account Settings */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display">Account Heuristics</h2>
        <p className="mt-1 text-xs text-muted-foreground">Core credentials and ecosystem role constraints.</p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Email</label>
            <input value={userEmail ?? "Not available"} readOnly className={readOnlyInputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Ecosystem Role</label>
            <input value={profile.role} readOnly className={readOnlyInputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Member Since</label>
            <input value={new Date(profile.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} readOnly className={readOnlyInputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Authentication Password</label>
            <div className="flex items-center gap-3">
              <input value="••••••••" readOnly className={readOnlyInputCls} />
              <Link
                href="/forgot-password"
                className="whitespace-nowrap rounded-xl border border-slate-200/80 dark:border-zinc-850 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-slate-700 dark:text-zinc-300 transition-colors hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                Reset
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Public Profile & Avatar customizer */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display">Public Identity</h2>
        <p className="mt-1 text-xs text-muted-foreground">How other founders, investors, and builders see you across the platform.</p>

        {/* Live Avatar Preview and Generator */}
        <div className="mt-6 flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-slate-150 dark:border-zinc-800">
          <div className="relative h-20 w-20 shrink-0 rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 flex items-center justify-center">
            {avatarLoading ? (
              <span className="animate-spin h-6 w-6 border-2 border-indigo-500 border-t-transparent rounded-full" />
            ) : avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <span className="text-2xl font-black text-white">{getInitials()}</span>
              </div>
            )}
          </div>
          <div className="space-y-2 text-center sm:text-left flex-1 w-full">
            <h4 className="text-sm font-bold text-slate-850 dark:text-zinc-100">Avatar Image</h4>
            <p className="text-xs text-muted-foreground max-w-sm">Provide a secure URL to your photo or auto-generate a specialized robot builder seed avatar.</p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={generateRandomAvatar}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-500/10 border border-violet-500/20 px-3.5 py-2 text-xs font-black uppercase tracking-wider text-violet-650 dark:text-violet-400 hover:bg-violet-500/20 transition-all shadow-sm"
              >
                <Sparkles className="h-3.5 w-3.5" /> Generate Seed Bot
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl("")}
                  className="rounded-xl border border-slate-200/85 dark:border-zinc-800 px-3.5 py-2 text-xs font-black uppercase tracking-wider text-muted-foreground hover:bg-slate-50 dark:hover:bg-zinc-850 transition-all"
                >
                  Clear Image
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Full Name</label>
            <input name="full_name" defaultValue={profile.full_name ?? ""} className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Username</label>
            <input name="username" defaultValue={profile.username} className={inputCls} />
          </div>
        </div>

        <div className="mt-5 space-y-1.5">
          <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Avatar URL Override</label>
          <input
            name="avatar_url"
            type="text"
            inputMode="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://images.example.com/avatar.jpg"
            className={inputCls}
          />
        </div>

        <div className="mt-5 space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Bio Narrative</label>
            <span className={cn(
              "text-[10px] font-mono font-bold",
              bioText.length > 450 ? "text-amber-500" : "text-muted-foreground"
            )}>
              {bioText.length}/500
            </span>
          </div>
          <textarea
            name="bio"
            rows={4}
            value={bioText}
            onChange={(e) => setBioText(e.target.value.slice(0, 500))}
            placeholder="What are you building right now, and who do you want to meet?"
            className={inputCls}
          />
        </div>
      </section>

      {/* Expertise Pill Tags Selector */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display">Competency & Skill Stack</h2>
        <p className="mt-1 text-xs text-muted-foreground">Select relevant tools, techniques, and tags to drive synergy calculations across the ecosystem.</p>

        {/* Selected Tags Pills */}
        <div className="mt-5 flex flex-wrap gap-2 min-h-11 p-2 bg-slate-50 dark:bg-zinc-950/40 rounded-xl border border-slate-150 dark:border-zinc-800/80">
          {selectedTags.length > 0 ? (
            selectedTags.map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-violet-50 dark:bg-violet-950/40 border border-violet-200/50 dark:border-violet-800/30 text-xs font-extrabold text-violet-750 dark:text-violet-300 rounded-lg group"
              >
                {tag.name}
                <button
                  type="button"
                  onClick={() => removeTag(tag.id)}
                  className="rounded-full p-0.5 hover:bg-violet-200/50 dark:hover:bg-violet-900/40 transition-colors text-violet-500 hover:text-violet-750 shrink-0"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))
          ) : (
            <span className="text-xs text-muted-foreground italic p-2 flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5" /> No tags selected yet. Type below to search.
            </span>
          )}
        </div>

        {/* Search & Selector Dropdown */}
        <div className="mt-4 relative" ref={dropdownRef}>
          <div className="relative">
            <input
              type="text"
              value={tagSearch}
              onChange={(e) => {
                setTagSearch(e.target.value);
                setDropdownOpen(true);
              }}
              onFocus={() => setDropdownOpen(true)}
              placeholder="Search stack tags (e.g. Next.js, Rust, Figma)..."
              className={inputCls}
            />
            {tagSearch && (
              <button
                type="button"
                onClick={() => setTagSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {dropdownOpen && filteredTags.length > 0 && (
            <div className="absolute z-30 left-0 right-0 mt-2 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-950 p-2.5 space-y-1">
              {filteredTags.map((tag) => (
                <button
                  type="button"
                  key={tag.id}
                  onClick={() => addTag(tag)}
                  className="w-full text-left flex items-center justify-between px-3 py-2 text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900 rounded-lg transition-colors group"
                >
                  <span>{tag.name}</span>
                  <Plus className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Presence & Links */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display">Presence & Channels</h2>
        <p className="mt-1 text-xs text-muted-foreground">External coordinates for location verification and profile authenticity.</p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Location</label>
            <input name="location" defaultValue={profile.location ?? ""} placeholder="San Francisco, CA" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Website</label>
            <input name="website" type="text" inputMode="url" defaultValue={profile.website ?? ""} placeholder="https://yourdomain.com" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">LinkedIn URL</label>
            <input name="linkedin_url" type="text" inputMode="url" defaultValue={profile.linkedin_url ?? ""} placeholder="https://linkedin.com/in/your-handle" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Twitter/X Handle</label>
            <input name="twitter_handle" defaultValue={profile.twitter_handle ?? ""} placeholder="yourhandle" className={inputCls} />
          </div>
        </div>
      </section>

      {/* Proof of Work & Availability */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display">Proof of Work & Availability</h2>
        <p className="mt-1 text-xs text-muted-foreground">Boost your trust score by linking your code and stating your current employment readiness.</p>

        <div className="mt-6 space-y-1.5">
          <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">GitHub Profile URL</label>
          <input 
            name="github_url" 
            type="text" 
            inputMode="url" 
            defaultValue={(profile as any).github_url ?? ""} 
            placeholder="https://github.com/your-handle" 
            className={inputCls} 
          />
        </div>

        <div className="mt-6 space-y-3">
          <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Availability Modes</label>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { id: 'cofounder', label: 'Cofounder' },
              { id: 'founding_engineer', label: 'Founding Engineer' },
              { id: 'fractional', label: 'Fractional' },
              { id: 'advisor', label: 'Advisor' },
              { id: 'intern', label: 'Intern' },
              { id: 'full-time', label: 'Full-Time Employee' },
            ].map(mode => (
              <label key={mode.id} className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-zinc-800 p-3 bg-white/50 dark:bg-zinc-900/50 cursor-pointer hover:border-violet-500/50 transition-colors">
                <input
                  type="checkbox"
                  name="availability_mode"
                  value={mode.id}
                  defaultChecked={((profile as any).availability_mode || []).includes(mode.id)}
                  className="h-4.5 w-4.5 rounded border-slate-300 dark:border-zinc-800 accent-violet-650"
                />
                <span className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                  {mode.label}
                </span>
              </label>
            ))}
          </div>
        </div>
      </section>

      {/* Networking permissions */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display">Ecosystem Access</h2>
        <p className="mt-1 text-xs text-muted-foreground">Adjust networking privacy parameters.</p>
        <div className="mt-5 flex items-center gap-3">
          <input
            type="checkbox"
            name="open_to_connect"
            value="true"
            defaultChecked={profile.open_to_connect}
            id="open_to_connect"
            className="h-4.5 w-4.5 rounded border-slate-300 dark:border-zinc-800 accent-violet-650"
          />
          <label htmlFor="open_to_connect" className="text-sm font-bold text-slate-700 dark:text-zinc-300 cursor-pointer">
            Open to new connections & collaboration invitations
          </label>
        </div>
      </section>

      {/* AI Intelligence Keys */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display flex items-center gap-2">
          <Sparkles className="h-4.5 w-4.5 text-violet-500" />
          AI Developer Credentials
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Configure your personal API keys to unlock real-time Gemini/OpenAI matchmaking and pitch critiques.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                Gemini API Key
                {hasKeys.hasGeminiKey && (
                  <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">Saved</span>
                )}
              </span>
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                name="gemini_api_key"
                value={geminiKeyInput}
                onChange={(e) => {
                  setGeminiKeyInput(e.target.value);
                  setTestResult(null);
                }}
                placeholder={hasKeys.hasGeminiKey ? "••••••••••••••••••••••••••••••••" : "AIzaSy..."}
                className={inputCls}
              />
              <button
                type="button"
                onClick={handleTestKey}
                disabled={testingKey || !geminiKeyInput.trim()}
                className="h-11 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 px-4 text-xs font-bold hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all active:scale-95 disabled:opacity-45 shrink-0"
              >
                {testingKey ? "Testing..." : "Test Key"}
              </button>
            </div>
            {testResult && (
              <p className={cn(
                "text-[10px] font-bold mt-1.5",
                testResult.success ? "text-emerald-500" : "text-red-500"
              )}>
                {testResult.success ? "✓ API Key works! Safe to save settings." : `✗ Error: ${testResult.error}`}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              OpenAI API Key
              {hasKeys.hasOpenaiKey && (
                <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">Saved</span>
              )}
            </label>
            <input
              type="password"
              name="openai_api_key"
              placeholder={hasKeys.hasOpenaiKey ? "••••••••••••••••••••••••••••••••" : "sk-proj-..."}
              className={inputCls}
            />
          </div>
        </div>
        <p className="mt-4 text-[10px] font-black text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider">
          <Info className="h-4 w-4 text-violet-500 shrink-0" />
          Keys are stored securely using Supabase RLS and are never shared or readable by other users. Leave blank to keep existing keys.
        </p>
      </section>

      {/* Form Submission Actions */}
      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-500/10 px-8 py-3 text-xs font-black uppercase tracking-wider disabled:opacity-50 transition-colors"
        >
          {loading ? "Saving..." : "Save changes"}
        </button>
        <button
          type="button"
          onClick={() => signOut()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200/85 dark:border-zinc-850 px-6 py-3 text-xs font-black uppercase tracking-wider text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </form>
  );
}

const inputCls = cn(
  "w-full rounded-xl border border-slate-200 bg-background/85 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground",
  "focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all font-medium"
);

const readOnlyInputCls = cn(
  "w-full rounded-xl border border-slate-100 bg-slate-50 dark:border-zinc-800 dark:bg-zinc-950/40 px-4 py-2.5 text-sm text-muted-foreground cursor-default",
  "focus:outline-none font-medium"
);
