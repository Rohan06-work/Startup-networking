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

  // Autocomplete suggestions for skills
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
    <div className="w-full space-y-6 rounded-2xl border border-slate-200/60 bg-white/45 p-5 shadow-sm backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-900/40">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/50 dark:border-zinc-800/60">
        <div className="flex items-center gap-2">
          <Filter className="h-4.5 w-4.5 text-indigo-500" />
          <h2 className="font-display font-black text-slate-800 dark:text-zinc-100 text-sm uppercase tracking-wider">
            Refine Search
          </h2>
        </div>
        <button
          onClick={onClearAll}
          className="text-[10px] font-black uppercase tracking-wider text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          Clear All
        </button>
      </div>

      {/* Work Mode */}
      <div className="space-y-2">
        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
          Work Mode
        </label>
        <div className="flex gap-1.5 p-1 rounded-xl bg-slate-100/80 dark:bg-zinc-950/40 border border-slate-200/30 dark:border-zinc-800/40">
          {[
            { label: "All", value: undefined },
            { label: "Remote", value: true },
            { label: "Onsite", value: false },
          ].map((mode) => (
            <button
              key={mode.label}
              onClick={() =>
                setFilters((prev) => ({ ...prev, is_remote: mode.value }))
              }
              className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
                filters.is_remote === mode.value
                  ? "bg-white dark:bg-zinc-800 text-indigo-650 dark:text-indigo-400 shadow-sm border border-slate-200/30 dark:border-zinc-700/50"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-zinc-200"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Location */}
      <div className="space-y-1.5">
        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" /> Location
        </label>
        <Input
          value={filters.location}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, location: e.target.value }))
          }
          placeholder="e.g. San Francisco, Bangalore"
          className="h-10 text-xs rounded-xl border-slate-200 bg-white/70 focus-visible:ring-indigo-500/30 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-white"
        />
      </div>

      {/* Job Types */}
      <div className="space-y-2.5">
        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
          Job Type
        </label>
        <div className="grid grid-cols-2 gap-2">
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  type: prev.type === opt.value ? "" : opt.value,
                }))
              }
              className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition-all truncate ${
                filters.type === opt.value
                  ? "border-indigo-500/30 bg-indigo-500/5 text-indigo-600 dark:text-indigo-400"
                  : "border-slate-200/80 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-50/50 dark:hover:bg-zinc-900/40"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Skills & Technologies */}
      <div className="space-y-2 relative">
        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1">
          <Sparkles className="h-3.5 w-3.5 text-cyan-500 animate-pulse" /> Skills & Stack
        </label>
        <div className="relative">
          <Input
            value={skillInput}
            onChange={(e) => {
              setSkillInput(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Type skill e.g. React, Python"
            className="h-10 text-xs rounded-xl border-slate-200 bg-white/70 focus-visible:ring-indigo-500/30 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-white"
          />
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-950/90 backdrop-blur-md">
              {suggestions.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => handleSelectSkill(tag.name)}
                  className="w-full px-4 py-2.5 text-left text-xs text-slate-700 hover:bg-slate-50 dark:text-zinc-300 dark:hover:bg-zinc-900/60 font-bold"
                >
                  {tag.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Selected Skills */}
        {filters.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {filters.skills.map((skill) => (
              <Badge
                key={skill}
                variant="outline"
                className="flex items-center gap-1 text-[9px] font-extrabold uppercase bg-indigo-500/5 text-indigo-600 dark:text-indigo-400 dark:bg-indigo-500/10 border-indigo-500/25 px-2.5 py-0.5 rounded-full"
              >
                {skill}
                <button
                  onClick={() => handleRemoveSkill(skill)}
                  className="hover:text-red-500 shrink-0 transition-colors"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Compensation (Salary & Equity) */}
      <div className="space-y-4 pt-3 border-t border-slate-200/50 dark:border-zinc-800/60">
        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
          Compensation
        </label>
        
        {/* Min Salary Input */}
        <div className="space-y-1.5">
          <span className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-zinc-400">
            <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5 text-emerald-500" /> Min Annual Salary</span>
            <span className="font-extrabold text-slate-900 dark:text-white">
              {filters.salary_min > 0 ? `$${(filters.salary_min / 1000).toFixed(0)}k+` : "Undisclosed / Any"}
            </span>
          </span>
          <Input
            type="number"
            min="0"
            step="10000"
            value={filters.salary_min || ""}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, salary_min: Number(e.target.value) }))
            }
            placeholder="e.g. 80000"
            className="h-10 text-xs rounded-xl border-slate-200 bg-white/70 focus-visible:ring-indigo-500/30 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-white"
          />
        </div>

        {/* Min Equity Slider/Select */}
        <div className="space-y-1.5">
          <span className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-zinc-400">
            <span className="flex items-center gap-1"><Award className="h-3.5 w-3.5 text-indigo-500" /> Min Equity Offered</span>
            <span className="font-extrabold text-slate-900 dark:text-white">
              {filters.equity_min > 0 ? `${filters.equity_min}%+` : "Any"}
            </span>
          </span>
          <select
            value={filters.equity_min}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, equity_min: Number(e.target.value) }))
            }
            className="h-10 w-full rounded-xl border border-slate-200 bg-white/70 px-3 text-xs outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-white"
          >
            <option value="0">Any Equity</option>
            <option value="0.1">0.1%+</option>
            <option value="0.5">0.5%+</option>
            <option value="1.0">1.0%+</option>
            <option value="2.0">2.0%+</option>
            <option value="5.0">5.0%+</option>
          </select>
        </div>
      </div>

      {/* Startup Funding Stage */}
      <div className="space-y-2.5 pt-3 border-t border-slate-200/50 dark:border-zinc-800/60">
        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
          Startup Stage
        </label>
        <div className="grid grid-cols-2 gap-2">
          {STAGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  stage: prev.stage === opt.value ? "" : opt.value,
                }))
              }
              className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition-all truncate ${
                filters.stage === opt.value
                  ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
                  : "border-slate-200/80 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-50/50 dark:hover:bg-zinc-900/40"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
