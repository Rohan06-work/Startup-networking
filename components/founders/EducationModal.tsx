"use client";

import { useState } from "react";
import { X, GraduationCap, Building2, Calendar, Award, Loader2 } from "lucide-react";
import { EducationEntry } from "@/lib/actions/profile-education.actions";
import { Input } from "../ui/input";

interface EducationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: EducationEntry) => Promise<void>;
  initialData?: EducationEntry | null;
}

export function EducationModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: EducationModalProps) {
  const [institution, setInstitution] = useState(initialData?.institution || "");
  const [degree, setDegree] = useState(initialData?.degree || "");
  const [fieldOfStudy, setFieldOfStudy] = useState(initialData?.field_of_study || "");
  const [startYear, setStartYear] = useState(initialData?.start_year || "");
  const [endYear, setEndYear] = useState(initialData?.end_year || "");
  const [grade, setGrade] = useState(initialData?.grade || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!institution.trim() || !degree.trim()) return;

    setLoading(true);
    try {
      await onSave({
        id: initialData?.id || `edu-${Date.now()}`,
        institution: institution.trim(),
        degree: degree.trim(),
        field_of_study: fieldOfStudy.trim(),
        start_year: startYear.trim(),
        end_year: endYear.trim() || "Present",
        grade: grade.trim(),
        description: description.trim(),
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200/80 dark:border-zinc-800 bg-white/95 dark:bg-background/80 backdrop-blur-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-border/60 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {initialData ? "Edit Education" : "Add Educational Qualification"}
              </h3>
              <p className="text-xs text-muted-foreground dark:text-zinc-500">
                Display your academic background and degrees
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-600 dark:hover:text-zinc-300 transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-left">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
              School / University *
            </label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="e.g. Stanford University, IIT Bombay, MIT"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                required
                className="pl-9 h-10 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                Degree *
              </label>
              <Input
                placeholder="e.g. Bachelor of Science, B.Tech"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                required
                className="h-10 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                Field of Study
              </label>
              <Input
                placeholder="e.g. Computer Science, AI"
                value={fieldOfStudy}
                onChange={(e) => setFieldOfStudy(e.target.value)}
                className="h-10 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                Start Year
              </label>
              <Input
                placeholder="e.g. 2020"
                value={startYear}
                onChange={(e) => setStartYear(e.target.value)}
                className="h-10 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                End Year (or Present)
              </label>
              <Input
                placeholder="e.g. 2024"
                value={endYear}
                onChange={(e) => setEndYear(e.target.value)}
                className="h-10 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                Grade / GPA
              </label>
              <Input
                placeholder="e.g. 3.9 / 4.0"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="h-10 text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
              Achievements / Description
            </label>
            <textarea
              placeholder="Dean's List, Research lab projects, hackathon victories..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full text-xs font-medium p-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-card/50 outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-border/60">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !institution.trim() || !degree.trim()}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md hover:shadow-lg disabled:opacity-50 transition-all active:scale-95 flex items-center gap-1.5"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{initialData ? "Save Changes" : "Add Education"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
