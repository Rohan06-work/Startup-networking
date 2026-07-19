"use client";

import { useState, useRef, useEffect } from "react";
import { updateProfile } from "@/lib/actions/profile.actions";
import { signOut } from "@/lib/actions/auth.actions";
import { cn } from "@/lib/utils/helpers";
import type { FounderWithDetails } from "@/types/app.types";
import { Sparkles, X, Plus, Info, AlertTriangle, ShieldCheck, LogOut } from "lucide-react";
import { ImageUploader } from "@/components/shared/ImageUploader";

export function SettingsForm({
  profile,
  allTags = [],
}: {
  profile: FounderWithDetails;
  userEmail?: string | null;
  allTags?: { id: string; name: string }[];
  tab?: string;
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

  // Array states
  const [skills, setSkills] = useState<string[]>(profile.skills || []);
  const [lookingFor, setLookingFor] = useState<string[]>(profile.looking_for || []);
  const [languages, setLanguages] = useState<string[]>(profile.languages || []);
  const [previousStartups, setPreviousStartups] = useState<string[]>(profile.previous_startups || []);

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

    fd.delete("skills");
    skills.forEach(s => fd.append("skills", s));

    fd.delete("looking_for");
    lookingFor.forEach(s => fd.append("looking_for", s));

    fd.delete("languages");
    languages.forEach(s => fd.append("languages", s));

    fd.delete("previous_startups");
    previousStartups.forEach(s => fd.append("previous_startups", s));

    const profileRes = await updateProfile(fd);

    setLoading(false);
    if (profileRes.error) {
      setError(profileRes.error);
      return;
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

      {/* Public Profile & Avatar customizer */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display">Public Identity</h2>
        <p className="mt-1 text-xs text-muted-foreground">How other founders, investors, and builders see you across the platform.</p>

        {/* Live Avatar Preview and Image Uploader */}
        <div className="mt-6 flex flex-col sm:flex-row items-start gap-6 pb-6 border-b border-slate-150 dark:border-zinc-800">
          <ImageUploader
            label="Avatar Image"
            value={avatarUrl}
            onChange={setAvatarUrl}
            aspectRatio="square"
            className="w-36 shrink-0"
          />
          <div className="space-y-2 text-left flex-1 w-full pt-6 sm:pt-4">
            <h4 className="text-sm font-bold text-slate-850 dark:text-zinc-105">Profile Icon Customizer</h4>
            <p className="text-xs text-muted-foreground max-w-sm">Provide a custom file upload, or auto-generate a robot avatar if you want a playful placeholder.</p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={generateRandomAvatar}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-500/10 border border-violet-500/20 px-3.5 py-2 text-xs font-black uppercase tracking-wider text-violet-650 dark:text-violet-400 hover:bg-violet-500/20 transition-all shadow-sm"
              >
                <Sparkles className="h-3.5 w-3.5" /> Generate Seed Bot
              </button>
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
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">City</label>
            <input name="city" defaultValue={profile.city ?? ""} placeholder="San Francisco" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Country</label>
            <input name="country" defaultValue={profile.country ?? ""} placeholder="United States" className={inputCls} />
          </div>
        </div>

        {/* Hidden field to pass avatarUrl in Form submission */}
        <input type="hidden" name="avatar_url" value={avatarUrl} />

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

      {/* Startup & Industry */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display">Startup & Industry</h2>
        <p className="mt-1 text-xs text-muted-foreground">Current stage, industry, and previous experience.</p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Industry</label>
            <input name="industry" defaultValue={profile.industry ?? ""} placeholder="e.g. AI, FinTech, DevTools" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Current Stage</label>
            <select name="current_stage" defaultValue={profile.current_stage ?? ""} className={inputCls}>
              <option value="">Select Stage</option>
              <option value="Idea">Idea</option>
              <option value="Pre-Seed">Pre-Seed</option>
              <option value="Seed">Seed</option>
              <option value="Series A">Series A</option>
              <option value="Series B+">Series B+</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Funding Raised</label>
            <input name="funding_raised" defaultValue={profile.funding_raised ?? ""} placeholder="e.g. $1.2M, Undisclosed, Bootstrapped" className={inputCls} />
          </div>
        </div>

        <div className="mt-5 space-y-1.5">
          <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Previous Startups (Press Enter to add)</label>
          <ArrayInput values={previousStartups} setValues={setPreviousStartups} placeholder="e.g. Stripe, Acme Corp" />
        </div>
      </section>

      {/* Expertise Pill Tags Selector & Skills */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display">Competency & Skill Stack</h2>
        <p className="mt-1 text-xs text-muted-foreground">Select relevant tools, techniques, and tags to drive synergy calculations across the ecosystem.</p>

        <div className="mt-5 space-y-1.5">
          <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Custom Skills (Press Enter to add)</label>
          <ArrayInput values={skills} setValues={setSkills} placeholder="e.g. Product Management, Python, UX Design" />
        </div>
        
        <div className="mt-5 space-y-1.5">
          <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Languages (Press Enter to add)</label>
          <ArrayInput values={languages} setValues={setLanguages} placeholder="e.g. English, Spanish, Mandarin" />
        </div>

        <div className="mt-5 space-y-1.5">
          <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">What I am looking for (Press Enter to add)</label>
          <ArrayInput values={lookingFor} setValues={setLookingFor} placeholder="e.g. Co-founder, Seed Investment, Mentorship" />
        </div>

        {/* Selected Tags Pills */}
        <div className="mt-6">
          <label className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Global Ecosystem Tags</label>
          <div className="flex flex-wrap gap-2 min-h-11 p-2 bg-slate-50 dark:bg-zinc-950/40 rounded-xl border border-slate-150 dark:border-zinc-800/80">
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
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Calendar / Booking URL</label>
            <input name="calendar_url" type="text" inputMode="url" defaultValue={profile.calendar_url ?? ""} placeholder="https://cal.com/your-handle" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Portfolio URL</label>
            <input name="portfolio_url" type="text" inputMode="url" defaultValue={profile.portfolio_url ?? ""} placeholder="https://dribbble.com/your-handle" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">GitHub Profile URL</label>
            <input name="github_url" type="text" inputMode="url" defaultValue={profile.github_url ?? ""} placeholder="https://github.com/your-handle" className={inputCls} />
          </div>
        </div>
      </section>

      {/* Proof of Work & Availability */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display">Availability Modes</h2>
        <p className="mt-1 text-xs text-muted-foreground">State your current employment and collaboration readiness.</p>

        <div className="mt-6 space-y-3">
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
                  defaultChecked={(profile.availability_mode || []).includes(mode.id)}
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

      {/* UI Preferences (Local) */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/60 relative overflow-hidden">
        <h2 className="text-base font-black text-slate-800 dark:text-zinc-100 font-display">UI & Layout</h2>
        <p className="mt-1 text-xs text-muted-foreground">Customize your local dashboard experience.</p>
        <div className="mt-5 flex items-center gap-3">
          <input
            type="checkbox"
            id="quick_action_dock_toggle"
            defaultChecked={typeof window !== "undefined" && localStorage.getItem("startupsync-quick-dock-enabled") !== "false"}
            onChange={(e) => {
              localStorage.setItem("startupsync-quick-dock-enabled", e.target.checked.toString());
              window.dispatchEvent(new Event("startupsync-dock-toggled"));
            }}
            className="h-4.5 w-4.5 rounded border-slate-300 dark:border-zinc-800 accent-violet-650"
          />
          <label htmlFor="quick_action_dock_toggle" className="text-sm font-bold text-slate-700 dark:text-zinc-300 cursor-pointer">
            Show Floating Quick Action Dock
          </label>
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

function ArrayInput({ values, setValues, placeholder }: { values: string[], setValues: (v: string[]) => void, placeholder: string }) {
  const [inputValue, setInputValue] = useState("");
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const val = inputValue.trim();
      if (val && !values.includes(val)) {
        setValues([...values, val]);
      }
      setInputValue("");
    }
  };
  return (
    <div className="flex flex-wrap gap-2 min-h-10 p-2 bg-slate-50 dark:bg-zinc-950/40 rounded-xl border border-slate-150 dark:border-zinc-800/80 focus-within:border-violet-500/50 focus-within:ring-1 focus-within:ring-violet-500/50 transition-all">
      {values.map((v, i) => (
        <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 dark:bg-blue-950/40 border border-blue-200/50 dark:border-blue-800/30 text-[11px] font-bold text-blue-700 dark:text-blue-300 rounded-lg">
          {v}
          <button type="button" onClick={() => setValues(values.filter(x => x !== v))} className="hover:text-blue-900 dark:hover:text-blue-100">
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input 
        type="text" 
        value={inputValue} 
        onChange={(e) => setInputValue(e.target.value)} 
        onKeyDown={handleKeyDown}
        placeholder={values.length === 0 ? placeholder : "Add another..."}
        className="flex-1 bg-transparent min-w-[120px] text-xs focus:outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}
