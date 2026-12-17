"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { updateProfile } from "@/lib/actions/profile.actions";
import { cn } from "@/lib/utils/helpers";
import type { FounderWithDetails } from "@/types/app.types";
import type { ProfileCompletion } from "@/lib/launch/policies";
import { toast } from "@/components/ui/use-toast";
import { Avatar } from "@/components/shared/Avatar";
import {
  X,
  Plus,
  Info,
  AlertTriangle,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { ImageUploader } from "@/components/shared/ImageUploader";
import { CustomAvatarPicker } from "@/components/settings/CustomAvatarPicker";

const SKILL_PRESETS = [
  "Next.js",
  "React",
  "TypeScript",
  "Python",
  "Go",
  "Rust",
  "AI / LLMs",
  "Product Strategy",
  "UI/UX Design",
  "Growth & GTM",
];

const ROLE_OPTIONS = [
  { id: "founder", label: "Founder", hint: "Building or raising for a startup" },
  { id: "candidate", label: "Builder", hint: "Engineering, product, or GTM talent" },
  { id: "investor", label: "Investor", hint: "Angel, scout, or venture partner" },
] as const;

export function SettingsForm({
  profile,
  allTags = [],
  profileCompletion,
}: {
  profile: FounderWithDetails;
  userEmail?: string | null;
  allTags?: { id: string; name: string }[];
  tab?: string;
  profileCompletion?: ProfileCompletion | null;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  // Live preview + controlled identity states
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [username, setUsername] = useState(profile.username ?? "");
  const [role, setRole] = useState<"founder" | "investor" | "candidate">(
    (profile.role as "founder" | "investor" | "candidate") || "founder",
  );
  const [city, setCity] = useState(profile.city ?? "");
  const [country, setCountry] = useState(profile.country ?? "");
  const [location, setLocation] = useState(profile.location ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "");
  const [bioText, setBioText] = useState(profile.bio ?? "");

  // Tag & array states
  const [selectedTags, setSelectedTags] = useState<{ id: string; name: string }[]>(profile.tags || []);
  const [tagSearch, setTagSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [skills, setSkills] = useState<string[]>(profile.skills || []);
  const [lookingFor, setLookingFor] = useState<string[]>(profile.looking_for || []);
  const [languages, setLanguages] = useState<string[]>(profile.languages || []);
  const [previousStartups, setPreviousStartups] = useState<string[]>(profile.previous_startups || []);
  const [availabilityModes, setAvailabilityModes] = useState<string[]>(profile.availability_mode || []);
  const [openToConnect, setOpenToConnect] = useState<boolean>(Boolean(profile.open_to_connect));
  const [quickDockEnabled, setQuickDockEnabled] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setQuickDockEnabled(localStorage.getItem("startupsync-quick-dock-enabled") !== "false");
    }
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markDirty = () => {
    if (!isDirty) setIsDirty(true);
    if (success) setSuccess(false);
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    const fd = new FormData(e.currentTarget);
    const derivedLocation = location.trim() || [city.trim(), country.trim()].filter(Boolean).join(", ");
    fd.set("location", derivedLocation);
    fd.set("role", role);
    fd.set("avatar_url", avatarUrl);

    fd.delete("tag_ids");
    selectedTags.forEach((t) => fd.append("tag_ids", t.id));

    fd.delete("skills");
    skills.forEach((s) => fd.append("skills", s));

    fd.delete("looking_for");
    lookingFor.forEach((s) => fd.append("looking_for", s));

    fd.delete("languages");
    languages.forEach((s) => fd.append("languages", s));

    fd.delete("previous_startups");
    previousStartups.forEach((s) => fd.append("previous_startups", s));

    fd.delete("availability_mode");
    availabilityModes.forEach((m) => fd.append("availability_mode", m));

    if (openToConnect) {
      fd.set("open_to_connect", "true");
    } else {
      fd.delete("open_to_connect");
    }

    const profileRes = await updateProfile(fd);

    setLoading(false);
    if (profileRes.error) {
      setError(profileRes.error);
      toast({
        title: "Could not save profile",
        description: profileRes.error,
        variant: "destructive",
      });
      return;
    }

    setIsDirty(false);
    setSuccess(true);
    toast({
      title: "Profile updated",
      description: "Your public profile and matching signals are synced.",
    });
    router.refresh();
    setTimeout(() => setSuccess(false), 3500);
  }

  const addTag = (tag: { id: string; name: string }) => {
    if (!selectedTags.find((t) => t.id === tag.id)) {
      setSelectedTags([...selectedTags, tag]);
      markDirty();
    }
    setTagSearch("");
    setDropdownOpen(false);
  };

  const removeTag = (tagId: string) => {
    setSelectedTags(selectedTags.filter((t) => t.id !== tagId));
    markDirty();
  };

  const togglePresetSkill = (skill: string) => {
    if (skills.includes(skill)) {
      setSkills(skills.filter((s) => s !== skill));
    } else {
      setSkills([...skills, skill]);
    }
    markDirty();
  };

  const filteredTags = allTags.filter(
    (tag) =>
      tag.name.toLowerCase().includes(tagSearch.toLowerCase()) &&
      !selectedTags.some((t) => t.id === tag.id),
  );

  const previewLocation = location.trim() || [city.trim(), country.trim()].filter(Boolean).join(", ");

  return (
    <form onSubmit={handleSubmit} onChange={markDirty} className="space-y-6 text-left pb-20">
      {error && (
        <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400 flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400 flex items-start gap-2.5">
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
          <span>Profile updated and synced across StartupSync.</span>
        </div>
      )}

      {/* ── Live Profile Card + Integrated Hover-In Completion ── */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
          <div className="flex items-center gap-4 min-w-0">
            <Avatar src={avatarUrl} name={fullName || username} size="lg" className="ring-1 ring-border shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-foreground truncate">
                  {fullName || `@${username || "builder"}`}
                </h2>
                <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {ROLE_OPTIONS.find((r) => r.id === role)?.label || role}
                </span>
                {profile.verification_status === "trusted" && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-0.5">
                <span>@{username || "username"}</span>
                {previewLocation && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {previewLocation}
                    </span>
                  </>
                )}
              </div>
              {bioText && (
                <p className="text-xs text-muted-foreground mt-2 line-clamp-2 max-w-xl">
                  {bioText}
                </p>
              )}
            </div>
          </div>

          {/* Integrated Profile Completion Pill with Hover-In Details */}
          {profileCompletion && (
            <div className="relative group/completion shrink-0 self-start sm:self-center">
              <div
                tabIndex={0}
                className="rounded-xl border border-border bg-background px-3.5 py-2.5 cursor-default focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <div className="flex items-center justify-between gap-4 text-xs font-semibold">
                  <span className="text-muted-foreground">Profile strength</span>
                  <span className="font-mono font-bold text-foreground">{profileCompletion.percent}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-36 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-300",
                      profileCompletion.percent >= 100 ? "bg-emerald-500" : "bg-blue-500",
                    )}
                    style={{ width: `${profileCompletion.percent}%` }}
                  />
                </div>
              </div>

              {profileCompletion.percent < 100 && profileCompletion.missing.length > 0 && (
                <div className="pointer-events-none opacity-0 translate-y-1 group-hover/completion:opacity-100 group-hover/completion:translate-y-0 group-hover/completion:pointer-events-auto group-focus-within/completion:opacity-100 group-focus-within/completion:translate-y-0 group-focus-within/completion:pointer-events-auto transition-all duration-150 absolute right-0 top-full mt-2 w-60 rounded-xl border border-border bg-white dark:bg-zinc-950 p-3.5 shadow-2xl z-40">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                    Complete to hit 100%
                  </p>
                  <ul className="space-y-1.5">
                    {profileCompletion.missing.map((item) => (
                      <li key={item} className="text-xs text-foreground flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Photo Upload & Custom Avatar Controls */}
        <div className="mt-6 flex flex-col sm:flex-row items-start gap-6">
          <div className="shrink-0">
            <ImageUploader
              label=""
              value={avatarUrl}
              onChange={(url) => {
                setAvatarUrl(url);
                markDirty();
              }}
              aspectRatio="square"
              className="w-28 shrink-0 rounded-2xl overflow-hidden border border-border shadow-xs"
            />
          </div>
          <div className="space-y-3 flex-1 w-full min-w-0">
            <div>
              <h3 className="text-sm font-bold text-foreground">Profile photo &amp; custom avatar</h3>
              <p className="text-xs text-muted-foreground max-w-md leading-relaxed mt-0.5">
                Upload a photo, pick a quick preset, or design a custom avatar for your profile, feed, and messages.
              </p>
            </div>
            <CustomAvatarPicker
              currentUrl={avatarUrl}
              displayName={fullName}
              username={username}
              onSelect={(url) => {
                setAvatarUrl(url);
                markDirty();
              }}
            />
            {avatarUrl && (
              <button
                type="button"
                onClick={() => {
                  setAvatarUrl("");
                  markDirty();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove photo
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ── Basic Identity & Role ── */}
      <section className="rounded-2xl border border-border bg-card p-6 space-y-6">
        <div>
          <h2 className="text-base font-bold text-foreground font-display">Personal details</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Core identity fields shown on your public profile and search cards.</p>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground">Account Role</label>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {ROLE_OPTIONS.map((option) => {
              const selected = role === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setRole(option.id);
                    markDirty();
                  }}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-colors",
                    selected
                      ? "border-blue-500 bg-blue-500/10 text-foreground"
                      : "border-border bg-background hover:bg-muted/60 text-muted-foreground",
                  )}
                >
                  <div className="text-xs font-bold text-foreground">{option.label}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{option.hint}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Full Name</label>
            <input
              name="full_name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                markDirty();
              }}
              placeholder="Ada Lovelace"
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Username</label>
            <input
              name="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value.toLowerCase());
                markDirty();
              }}
              placeholder="ada"
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">City</label>
            <input
              name="city"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                markDirty();
              }}
              placeholder="San Francisco"
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Country</label>
            <input
              name="country"
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                markDirty();
              }}
              placeholder="United States"
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold text-muted-foreground">Display Location</label>
            <input
              name="location"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                markDirty();
              }}
              placeholder="San Francisco, CA (or Remote)"
              className={inputCls}
            />
          </div>
        </div>

        <input type="hidden" name="avatar_url" value={avatarUrl} />

        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-muted-foreground">Bio</label>
            <span className={cn(
              "text-[11px] font-mono",
              bioText.length > 450 ? "text-amber-500" : "text-muted-foreground",
            )}>
              {bioText.length}/500
            </span>
          </div>
          <textarea
            name="bio"
            rows={4}
            value={bioText}
            onChange={(e) => {
              setBioText(e.target.value.slice(0, 500));
              markDirty();
            }}
            placeholder="What are you building right now, and who do you want to meet?"
            className={inputCls}
          />
        </div>
      </section>

      {/* ── Startup & Background ── */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="text-base font-bold text-foreground font-display">Startup &amp; Background</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">Current stage, domain, and past experience.</p>

        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Industry</label>
            <input name="industry" defaultValue={profile.industry ?? ""} placeholder="e.g. AI, FinTech, DevTools" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Current Stage</label>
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
            <label className="text-xs font-semibold text-muted-foreground">Funding Stage / Raised</label>
            <input name="funding_raised" defaultValue={profile.funding_raised ?? ""} placeholder="e.g. Bootstrapped, $1.2M Seed" className={inputCls} />
          </div>
        </div>

        <div className="mt-5 space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">Previous Companies or Startups (Press Enter to add)</label>
          <ArrayInput values={previousStartups} setValues={(v) => { setPreviousStartups(v); markDirty(); }} placeholder="e.g. Stripe, Linear, Acme" />
        </div>
      </section>

      {/* ── Skills & Ecosystem Tags ── */}
      <section className="rounded-2xl border border-border bg-card p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-foreground font-display">Skills &amp; Matching Signals</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Used by the Synergy Engine to pair you with complementary co-founders and roles.</p>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground">Quick-Add Skills</label>
          <div className="flex flex-wrap gap-1.5">
            {SKILL_PRESETS.map((preset) => {
              const active = skills.includes(preset);
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => togglePresetSkill(preset)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                    active
                      ? "border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                      : "border-border bg-background text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active ? "✓ " : "+ "}
                  {preset}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">Skills (Press Enter to add)</label>
          <ArrayInput values={skills} setValues={(v) => { setSkills(v); markDirty(); }} placeholder="e.g. Product Management, Python, UX Design" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Languages</label>
            <ArrayInput values={languages} setValues={(v) => { setLanguages(v); markDirty(); }} placeholder="e.g. English, Hindi, Spanish" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Looking For</label>
            <ArrayInput values={lookingFor} setValues={(v) => { setLookingFor(v); markDirty(); }} placeholder="e.g. Technical Co-founder, Seed Capital" />
          </div>
        </div>

        {/* Ecosystem Tags */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Ecosystem Tags</label>
          <div className="flex flex-wrap gap-2 min-h-11 p-2.5 bg-background rounded-xl border border-border">
            {selectedTags.length > 0 ? (
              selectedTags.map((tag) => (
                <span
                  key={tag.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-muted border border-border text-xs font-semibold text-foreground rounded-lg"
                >
                  {tag.name}
                  <button
                    type="button"
                    onClick={() => removeTag(tag.id)}
                    aria-label={`Remove ${tag.name}`}
                    className="rounded-full p-0.5 hover:bg-background text-muted-foreground hover:text-foreground shrink-0"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground italic p-1 flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5" /> No ecosystem tags selected yet.
              </span>
            )}
          </div>
        </div>

        <div className="relative" ref={dropdownRef}>
          <div className="relative">
            <input
              type="text"
              value={tagSearch}
              onChange={(e) => {
                setTagSearch(e.target.value);
                setDropdownOpen(true);
              }}
              onFocus={() => setDropdownOpen(true)}
              placeholder="Search ecosystem tags (e.g. Next.js, Rust, AI)..."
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
            <div className="absolute z-30 left-0 right-0 mt-2 max-h-56 overflow-y-auto rounded-xl border border-border bg-popover shadow-xl p-2 space-y-1">
              {filteredTags.map((tag) => (
                <button
                  type="button"
                  key={tag.id}
                  onClick={() => addTag(tag)}
                  className="w-full text-left flex items-center justify-between px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted rounded-lg transition-colors group"
                >
                  <span>{tag.name}</span>
                  <Plus className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Presence & Social Links ── */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="text-base font-bold text-foreground font-display">Links &amp; Channels</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">Public links used to verify your work and help builders reach you.</p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Website</label>
            <input name="website" type="text" inputMode="url" defaultValue={profile.website ?? ""} placeholder="https://yourdomain.com" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">LinkedIn URL</label>
            <input name="linkedin_url" type="text" inputMode="url" defaultValue={profile.linkedin_url ?? ""} placeholder="https://linkedin.com/in/your-handle" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">X / Twitter Handle</label>
            <input name="twitter_handle" defaultValue={profile.twitter_handle ?? ""} placeholder="yourhandle" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">GitHub Profile URL</label>
            <input name="github_url" type="text" inputMode="url" defaultValue={profile.github_url ?? ""} placeholder="https://github.com/your-handle" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Portfolio URL</label>
            <input name="portfolio_url" type="text" inputMode="url" defaultValue={profile.portfolio_url ?? ""} placeholder="https://dribbble.com/your-handle" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Calendar / Booking URL</label>
            <input name="calendar_url" type="text" inputMode="url" defaultValue={profile.calendar_url ?? ""} placeholder="https://cal.com/your-handle" className={inputCls} />
          </div>
        </div>
      </section>

      {/* ── Availability & Collaboration ── */}
      <section className="rounded-2xl border border-border/70 bg-card p-6 space-y-5">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Availability &amp; Preferences</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Control how you appear in co-founder and hiring matches.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "cofounder", label: "Cofounder" },
            { id: "founding_engineer", label: "Founding Engineer" },
            { id: "fractional", label: "Fractional" },
            { id: "advisor", label: "Advisor" },
            { id: "intern", label: "Intern" },
            { id: "full-time", label: "Full-Time" },
          ].map((mode) => {
            const active = availabilityModes.includes(mode.id);
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setAvailabilityModes((prev) =>
                    prev.includes(mode.id)
                      ? prev.filter((item) => item !== mode.id)
                      : [...prev, mode.id],
                  );
                  markDirty();
                }}
                className={cn(
                  "rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors",
                  active
                    ? "border-primary/40 bg-primary/10 text-primary font-semibold"
                    : "border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                {active ? "✓ " : ""}
                {mode.label}
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-border/70 space-y-3">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border/60 bg-background/60 px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-foreground">Open to new connections</p>
              <p className="text-[11px] text-muted-foreground">Allow founders and builders to send collaboration invites</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={openToConnect}
              aria-label="Open to new connections"
              onClick={() => {
                setOpenToConnect((prev) => !prev);
                markDirty();
              }}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
                openToConnect ? "bg-primary" : "bg-muted",
              )}
            >
              <span
                className={cn(
                  "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                  openToConnect ? "translate-x-5" : "translate-x-0",
                )}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-border/60 bg-background/60 px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-foreground">Floating quick action dock</p>
              <p className="text-[11px] text-muted-foreground">Show bottom shortcut bar inside the dashboard workspace</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={quickDockEnabled}
              aria-label="Show Floating Quick Action Dock"
              onClick={() => {
                const next = !quickDockEnabled;
                setQuickDockEnabled(next);
                if (typeof window !== "undefined") {
                  localStorage.setItem("startupsync-quick-dock-enabled", next.toString());
                  window.dispatchEvent(new Event("startupsync-dock-toggled"));
                }
              }}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
                quickDockEnabled ? "bg-primary" : "bg-muted",
              )}
            >
              <span
                className={cn(
                  "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                  quickDockEnabled ? "translate-x-5" : "translate-x-0",
                )}
              />
            </button>
          </div>
        </div>
      </section>

      {/* ── Minimal Sticky Save Bar ── */}
      <div className="sticky bottom-4 z-20 rounded-2xl border border-border/80 bg-card/95 backdrop-blur-md px-5 py-3 shadow-lg flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {isDirty ? (
            <>
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              <span className="font-medium text-foreground">Unsaved changes</span>
            </>
          ) : (
            <span>All changes saved</span>
          )}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-foreground text-background dark:bg-white dark:text-black px-5 py-2 text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
        >
          {loading ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}

const inputCls = cn(
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70",
  "focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors font-medium",
);

function ArrayInput({ values, setValues, placeholder }: { values: string[]; setValues: (v: string[]) => void; placeholder: string }) {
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
    <div className="flex flex-wrap gap-2 min-h-10 p-2 bg-background rounded-xl border border-border focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-colors">
      {values.map((v, i) => (
        <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 bg-muted border border-border text-xs font-medium text-foreground rounded-lg">
          {v}
          <button type="button" onClick={() => setValues(values.filter((x) => x !== v))} className="text-muted-foreground hover:text-foreground">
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
        className="flex-1 bg-transparent min-w-[120px] text-xs text-foreground focus:outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}
