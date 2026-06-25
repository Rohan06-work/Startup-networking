"use client";

import { useState } from "react";
import { Filter, X, ChevronDown, Sparkles, MapPin, Laptop, Briefcase, DollarSign, Award } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { Input } from "@/components/ui/input";

interface Tag {
  id: string;
  name: string;
  slug: string;
}

interface FilterState {
  search: string;
  is_remote: boolean | undefined;
  type: string;
  location: string;
  salary_min: number;
  equity_min: number;
  stage: string;
  skills: string[];
}

interface JobsFilterPanelProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  allTags: Tag[];
  onClearAll: () => void;
}

const STAGE_OPTIONS = [
  { value: "idea", label: "Idea Stage" },
  { value: "pre-seed", label: "Pre-Seed" },
  { value: "seed", label: "Seed" },
  { value: "series-a", label: "Series A" },
  { value: "series-b", label: "Series B" },
  { value: "growth", label: "Growth" },
];

const TYPE_OPTIONS = [
  { value: "full-time", label: "Full-Time" },
  { value: "part-time", label: "Part-Time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
];

export function JobsFilterPanel({
  filters,
  setFilters,
  allTags,
  onClearAll,
}: JobsFilterPanelProps) {
  const [skillInput, setSkillInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = allTags.filter((tag) => {
    const isAlreadySelected = filters.skills.some(
      (s) => s.toLowerCase() === tag.name.toLowerCase()
    );
    const matchesInput = tag.name.toLowerCase().includes(skillInput.toLowerCase());
    return !isAlreadySelected && matchesInput && skillInput.length > 0;
  });

  const handleSelectSkill = (skillName: string) => {
    setFilters((prev) => ({
      ...prev,
      skills: [...prev.skills, skillName],
    }));
    setSkillInput("");
    setShowSuggestions(false);
  };

  const handleRemoveSkill = (skillName: string) => {
    setFilters((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillName),
    }));
  };

  return (
    <div className="w-full space-y-5 rounded-2xl border border-slate-200/60 bg-white/60 p-5 shadow-sm backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-900/60">
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between border-b border-slate-200/50 pb-3 dark:border-zinc-800/60">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-indigo-500" />
          <h2 className="font-display text-xs font-black uppercase tracking-wider text-slate-700 dark:text-zinc-100">
            Refine Search
          </h2>
        </div>
        <button
          onClick={onClearAll}
          className="text-[10px] font-black uppercase tracking-wider text-slate-400 transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
        >
          Clear All
        </button>
      </div>

      {/* ── Work Mode ──────────────────────────────────────── */}
      <FilterSection label="Work Mode">
        <div className="flex gap-1 rounded-xl border border-slate-200/40 bg-slate-100/80 p-1 dark:border-zinc-800/40 dark:bg-zinc-950/40">
          {[
            { label: "All", value: undefined as boolean | undefined },
            { label: "Remote", value: true as boolean | undefined },
            { label: "Onsite", value: false as boolean | undefined },
          ].map((mode) => (
            <button
              key={mode.label}
              onClick={() =>
                setFilters((prev) => ({ ...prev, is_remote: mode.value }))
              }
              className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
                filters.is_remote === mode.value
                  ? "border border-slate-200/40 bg-white text-indigo-600 shadow-sm dark:border-zinc-700/50 dark:bg-zinc-800 dark:text-indigo-400"
                  : "text-slate-500 hover:text-slate-700 dark:hover:text-zinc-200"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* ── Location ───────────────────────────────────────── */}
      <FilterSection label="Location" icon={<MapPin className="h-3.5 w-3.5" />}>
        <Input
          value={filters.location}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, location: e.target.value }))
          }
          placeholder="e.g. San Francisco, Bangalore"
          className="h-9 rounded-xl border-slate-200 bg-white/70 text-xs focus-visible:ring-indigo-500/30 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-white"
        />
      </FilterSection>

      {/* ── Job Type ───────────────────────────────────────── */}
      <FilterSection label="Job Type">
        <div className="grid grid-cols-2 gap-1.5">
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  type: prev.type === opt.value ? "" : opt.value,
                }))
              }
              className={`rounded-lg border px-3 py-2 text-left text-xs font-bold transition-all ${
                filters.type === opt.value
                  ? "border-indigo-500/30 bg-indigo-500/5 text-indigo-600 dark:text-indigo-400"
                  : "border-slate-200/80 text-slate-600 hover:bg-slate-50/60 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900/40"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* ── Skills & Stack ─────────────────────────────────── */}
      <FilterSection
        label="Skills & Stack"
        icon={<Sparkles className="h-3.5 w-3.5 animate-pulse text-cyan-500" />}
      >
        <div className="relative">
          <Input
            value={skillInput}
            onChange={(e) => {
              setSkillInput(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Type skill e.g. React, Python"
            className="h-9 rounded-xl border-slate-200 bg-white/70 text-xs focus-visible:ring-indigo-500/30 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-white"
          />
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
              {suggestions.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => handleSelectSkill(tag.name)}
                  className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-700 hover:bg-slate-50 dark:text-zinc-300 dark:hover:bg-zinc-900/60"
                >
                  {tag.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Selected skills */}
        {filters.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2">
            {filters.skills.map((skill) => (
              <Badge
                key={skill}
                variant="outline"
                className="flex items-center gap-1 rounded-full border-indigo-500/25 bg-indigo-500/5 px-2.5 py-0.5 text-[9px] font-extrabold uppercase text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
              >
                {skill}
                <button
                  onClick={() => handleRemoveSkill(skill)}
                  className="shrink-0 transition-colors hover:text-red-500"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </FilterSection>

      {/* ── Compensation ───────────────────────────────────── */}
      <div className="space-y-4 border-t border-slate-200/50 pt-4 dark:border-zinc-800/60">
        <FilterSection label="Min Annual Salary" icon={<DollarSign className="h-3.5 w-3.5 text-emerald-500" />}>
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-500">Minimum</span>
            <span className="font-extrabold text-slate-800 dark:text-white">
              {filters.salary_min > 0 ? `$${(filters.salary_min / 1000).toFixed(0)}k+` : "Any"}
            </span>
          </div>
          <Input
            type="number"
            min="0"
            step="10000"
            value={filters.salary_min || ""}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, salary_min: Number(e.target.value) }))
            }
            placeholder="e.g. 80000"
            className="h-9 rounded-xl border-slate-200 bg-white/70 text-xs focus-visible:ring-indigo-500/30 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-white"
          />
        </FilterSection>

        <FilterSection label="Min Equity" icon={<Award className="h-3.5 w-3.5 text-indigo-500" />}>
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-500">Minimum</span>
            <span className="font-extrabold text-slate-800 dark:text-white">
              {filters.equity_min > 0 ? `${filters.equity_min}%+` : "Any"}
            </span>
          </div>
          <select
            value={filters.equity_min}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, equity_min: Number(e.target.value) }))
            }
            aria-label="Min Equity"
            className="h-9 w-full rounded-xl border border-slate-200 bg-white/70 px-3 text-xs outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-white"
          >
            <option value="0">Any Equity</option>
            <option value="0.1">0.1%+</option>
            <option value="0.5">0.5%+</option>
            <option value="1.0">1.0%+</option>
            <option value="2.0">2.0%+</option>
            <option value="5.0">5.0%+</option>
          </select>
        </FilterSection>
      </div>

      {/* ── Startup Stage ──────────────────────────────────── */}
      <div className="border-t border-slate-200/50 pt-4 dark:border-zinc-800/60">
        <FilterSection label="Startup Stage">
          <div className="grid grid-cols-2 gap-1.5">
            {STAGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    stage: prev.stage === opt.value ? "" : opt.value,
                  }))
                }
                className={`rounded-lg border px-3 py-2 text-left text-xs font-bold transition-all ${
                  filters.stage === opt.value
                    ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
                    : "border-slate-200/80 text-slate-600 hover:bg-slate-50/60 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900/40"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </FilterSection>
      </div>
    </div>
  );
}

/* ── Helper component ──────────────────────────────────────────── */
function FilterSection({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-slate-500">
        {icon}
        {label}
      </label>
      {children}
    </div>
  );
}
