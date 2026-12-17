"use client";

import { useState } from "react";
import { GraduationCap, Plus, Edit2, Trash2, Building2, Calendar, Award } from "lucide-react";
import { EducationEntry, updateEducationHistoryAction } from "@/lib/actions/profile-education.actions";
import { EducationModal } from "./EducationModal";
import { toast } from "@/components/ui/use-toast";

interface EducationSectionProps {
  initialEducation: EducationEntry[];
  isOwnProfile?: boolean;
}

export function EducationSection({
  initialEducation = [],
  isOwnProfile = false,
}: EducationSectionProps) {
  const [educationList, setEducationList] = useState<EducationEntry[]>(initialEducation);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<EducationEntry | null>(null);

  const handleAdd = () => {
    setEditingEntry(null);
    setIsModalOpen(true);
  };

  const handleEdit = (entry: EducationEntry) => {
    setEditingEntry(entry);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    const nextList = educationList.filter((item) => item.id !== id);
    setEducationList(nextList);
    const res = await updateEducationHistoryAction(nextList);
    if (res.error) {
      toast({ title: "Error", description: res.error, variant: "destructive" });
      setEducationList(educationList);
    } else {
      toast({ title: "Education entry removed" });
    }
  };

  const handleSave = async (entry: EducationEntry) => {
    let nextList: EducationEntry[];
    const exists = educationList.some((item) => item.id === entry.id);
    if (exists) {
      nextList = educationList.map((item) => (item.id === entry.id ? entry : item));
    } else {
      nextList = [entry, ...educationList];
    }

    setEducationList(nextList);
    const res = await updateEducationHistoryAction(nextList);
    if (res.error) {
      toast({ title: "Error saving education", description: res.error, variant: "destructive" });
      setEducationList(educationList);
    } else {
      toast({ title: exists ? "Education updated" : "Education added" });
    }
  };

  return (
    <div className="rounded-[2rem] border border-slate-200/80 dark:border-border/80 bg-white/70 dark:bg-card/40 p-6 backdrop-blur-2xl text-left shadow-sm space-y-4 relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Education & Qualifications
            </h3>
            <p className="text-[10px] font-semibold text-muted-foreground dark:text-zinc-500">
              Academic background, degrees & university achievements
            </p>
          </div>
        </div>

        {isOwnProfile && (
          <button
            onClick={handleAdd}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 border border-blue-200/50 dark:border-blue-800/50 transition-all active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Education</span>
          </button>
        )}
      </div>

      {/* List */}
      {educationList.length === 0 ? (
        <div className="py-8 text-center border border-dashed border-slate-200 dark:border-zinc-800 rounded-2xl p-4">
          <GraduationCap className="mx-auto h-8 w-8 text-muted-foreground dark:text-zinc-600 mb-2" />
          <p className="text-xs font-bold text-slate-600 dark:text-zinc-400">No education listed yet</p>
          {isOwnProfile && (
            <p className="text-[10px] text-muted-foreground dark:text-zinc-500 mt-1">
              Add your university or degree to showcase your credibility.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200/60 dark:before:bg-zinc-800">
          {educationList.map((edu) => (
            <div
              key={edu.id}
              className="relative pl-10 group/edu rounded-2xl p-3 hover:bg-slate-50/60 dark:hover:bg-card/80 dark:bg-card/40 transition-all"
            >
              {/* Timeline marker icon */}
              <div className="absolute left-2 top-3 h-5 w-5 rounded-full bg-blue-100 dark:bg-blue-900/40 border-2 border-blue-500 text-blue-600 dark:text-blue-400 flex items-center justify-center text-[9px] font-bold">
                <Building2 className="h-2.5 w-2.5" />
              </div>

              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug">
                    {edu.institution}
                  </h4>
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                    {edu.degree} {edu.field_of_study ? `in ${edu.field_of_study}` : ""}
                  </p>
                  <p className="text-[10px] text-muted-foreground dark:text-zinc-500 font-medium flex items-center gap-1 mt-1">
                    <Calendar className="h-3 w-3" />
                    <span>{edu.start_year || "Start"} – {edu.end_year || "Present"}</span>
                    {edu.grade && <span className="ml-2 font-bold text-slate-700 dark:text-zinc-300">Grade: {edu.grade}</span>}
                  </p>
                  {edu.description && (
                    <p className="text-xs text-slate-600 dark:text-zinc-400 mt-2 leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-card/60 p-2.5 rounded-xl border border-slate-100 dark:border-border/60">
                      {edu.description}
                    </p>
                  )}
                </div>

                {isOwnProfile && (
                  <div className="flex items-center gap-1 opacity-0 group-hover/edu:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEdit(edu)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-muted-foreground hover:text-slate-700 dark:hover:text-zinc-300 transition-all"
                      title="Edit entry"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(edu.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-muted-foreground hover:text-red-500 transition-all"
                      title="Delete entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <EducationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        initialData={editingEntry}
      />
    </div>
  );
}
