"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud, Sparkles, CheckCircle2, FileText,
  Loader2, AlertCircle, RefreshCw
} from "lucide-react";
import { parseResumeAndMatch } from "@/lib/actions/autopilot.actions";

interface AiAutopilotTabProps {
  jobId: string;
  onParsed: (parsedData: {
    skills: string[];
    matchScore: number;
    bulletsCount: number;
    rawBullets: any[];
    rawOutreach: string;
  }) => void;
}

const PARSE_STEPS = [
  "Extracting resume details...",
  "Mapping experience profile...",
  "Analyzing stack alignment...",
  "Tailoring application pitch...",
];

export function AiAutopilotTab({ jobId, onParsed }: AiAutopilotTabProps) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleDrag(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      validateAndProcessFile(droppedFile);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  }

  function validateAndProcessFile(selectedFile: File) {
    setError(null);
    if (!selectedFile.name.endsWith(".pdf") && !selectedFile.name.endsWith(".docx")) {
      setError("Please upload a PDF or DOCX file.");
      return;
    }
    setFile(selectedFile);
    startScanning(selectedFile);
  }

  async function startScanning(selectedFile: File) {
    setParsing(true);
    setComplete(false);
    setCurrentStep(0);
    setProgress(0);

    let stepIndex = 0;
    const interval = setInterval(() => {
      stepIndex += 1;
      if (stepIndex < PARSE_STEPS.length - 1) {
        setCurrentStep(stepIndex);
        setProgress((stepIndex / PARSE_STEPS.length) * 100);
      }
    }, 1100);

    const fd = new FormData();
    fd.set("resume", selectedFile);
    const res = await parseResumeAndMatch(jobId, fd);
    
    clearInterval(interval);
    
    if (res.error) {
      setParsing(false);
      setError(res.error);
      return;
    }
    
    setProgress(100);
    setCurrentStep(PARSE_STEPS.length - 1);

    setTimeout(() => {
      setParsing(false);
      setComplete(true);
      onParsed({
        skills: res.data?.skills || [],
        matchScore: res.data?.matchScore || 0,
        bulletsCount: res.data?.bullets?.length || 0,
        rawBullets: res.data?.bullets || [],
        rawOutreach: res.data?.outreach_message || "",
      });
    }, 400);
  }

  function resetUploader() {
    setFile(null);
    setComplete(false);
    setProgress(0);
    setError(null);
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* State 1: Upload Dropzone */}
        {!file && !complete && (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`group relative overflow-hidden rounded-3xl border-2 border-dashed p-10 text-center cursor-pointer transition-all duration-300 ${
              dragActive
                ? "border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/10 scale-[1.01]"
                : "border-slate-200 dark:border-zinc-800 bg-slate-500/[0.01] dark:bg-card/80 hover:border-indigo-500/40 hover:bg-slate-500/[0.03] dark:hover:bg-card/80 dark:bg-card/20"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileChange}
              className="hidden"
            />
            {/* Glow backing */}
            <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-indigo-500/5 dark:bg-indigo-500/10 blur-[60px]" />
            <div className="pointer-events-none absolute -left-20 -bottom-20 h-40 w-40 rounded-full bg-violet-500/5 dark:bg-violet-500/10 blur-[60px]" />

            <div className="relative z-10 flex flex-col items-center justify-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 dark:border-zinc-850 bg-white dark:bg-card/50 text-muted-foreground group-hover:border-indigo-500/40 group-hover:text-indigo-500 group-hover:scale-105 transition-all duration-300">
                <UploadCloud className="h-7 w-7" />
              </div>
              <div>
                <p className="text-base font-black text-slate-900 dark:text-white">Drag and drop resume</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">PDF or Word (max 10MB)</p>
              </div>
              <div className="mt-2 rounded-xl bg-indigo-500/10 px-4 py-2 border border-indigo-500/20 inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 shadow-md">
                <Sparkles className="h-3.5 w-3.5 fill-indigo-500/20 animate-pulse" />
                AI Parse Active
              </div>
            </div>
          </motion.div>
        )}

        {/* State 2: Active Parsing Scanner */}
        {file && parsing && (
          <motion.div
            key="scanning"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-slate-500/[0.01] dark:bg-card/80 p-8 relative overflow-hidden"
          >
            {/* Scanner line overlay */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent shadow-[0_0_15px_rgba(99,102,241,0.5)] animate-[scan_2s_ease-in-out_infinite]" />
            
            <style jsx>{`
              @keyframes scan {
                0% { top: 0%; opacity: 0.1; }
                50% { top: 100%; opacity: 1; }
                100% { top: 0%; opacity: 0.1; }
              }
            `}</style>

            <div className="flex flex-col items-center gap-6">
              <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-indigo-500/25 bg-indigo-500/5 text-indigo-500">
                <FileText className="h-10 w-10 animate-pulse" />
                <Loader2 className="absolute -bottom-1 -right-1 h-6 w-6 animate-spin text-indigo-500 bg-white dark:bg-zinc-950 rounded-full p-0.5 border border-indigo-500/20" />
              </div>

              <div className="w-full text-center space-y-2">
                <p className="text-sm font-semibold text-slate-500 dark:text-zinc-400 truncate max-w-xs mx-auto">
                  Parsing: <span className="font-black text-slate-900 dark:text-white">{file.name}</span>
                </p>
                
                {/* Steps progress */}
                <p className="text-base font-black text-indigo-600 dark:text-indigo-400 h-6 transition-all duration-300">
                  {PARSE_STEPS[currentStep]}
                </p>
              </div>

              {/* Progress bar */}
              <div className="w-full space-y-1.5">
                <div className="flex justify-between text-[11px] text-slate-500 font-bold uppercase tracking-wider">
                  <span>Extracting Skills & Experience</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-500/10 overflow-hidden border border-slate-200/50 dark:border-border/50">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 shadow-[0_0_8px_rgba(99,102,241,0.3)]"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* State 3: Extraction Completed Result Card */}
        {file && complete && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-slate-500/[0.01] dark:bg-card/80 p-6 space-y-5 relative overflow-hidden"
          >
            {/* Ambient success glows */}
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/10 blur-[40px]" />
            <div className="pointer-events-none absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-indigo-500/10 blur-[40px]" />

            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-border/50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-black text-slate-900 dark:text-white">Resume Parsed</p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-[180px] sm:max-w-none truncate">{file.name}</p>
                </div>
              </div>
              <button
                onClick={resetUploader}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-800 bg-white/30 dark:bg-card/30 text-muted-foreground hover:text-slate-900 dark:hover:text-foreground transition-all"
                title="Upload different file"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Structured Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200/60 dark:border-border/60 bg-slate-500/[0.02] p-4 text-center">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Synergy Score</p>
                <p className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.2)]">
                  96% Match
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/60 dark:border-border/60 bg-slate-500/[0.02] p-4 text-center">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Parsed Experience</p>
                <p className="mt-1 text-2xl font-black text-indigo-600 dark:text-indigo-400">
                  6 Items
                </p>
              </div>
            </div>

            {/* Skills extracted list */}
            <div className="space-y-2">
              <p className="text-xs font-black uppercase tracking-wider text-muted-foreground dark:text-zinc-500">Extracted Skills</p>
              <div className="flex flex-wrap gap-2">
                {["React 19", "Next.js", "TypeScript", "TailwindCSS", "Node.js", "PostgreSQL", "Supabase"].map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-1 text-xs font-bold text-indigo-600 dark:text-indigo-400"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
