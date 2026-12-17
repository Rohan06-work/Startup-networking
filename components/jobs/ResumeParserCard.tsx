"use client";

import { useState } from "react";
import { FileText, Sparkles, Loader2, Check, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseResumeTextAction, parseResumeFileAction, type ParsedResumeData } from "@/lib/actions/resume-parser.actions";

export function ResumeParserCard() {
  const [resumeText, setResumeText] = useState("");
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [fileMime, setFileMime] = useState<string>("application/pdf");
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [parsedResult, setParsedResult] = useState<ParsedResumeData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setFileMime(file.type || "application/pdf");
    setErrorMsg(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        setFileBase64(base64);
        setResumeText(`[PDF Document: ${file.name}] Click "Parse Resume" below to extract skills directly.`);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleParse = async () => {
    setParsing(true);
    setErrorMsg(null);

    let res;
    if (fileBase64) {
      res = await parseResumeFileAction(fileBase64, fileMime);
    } else if (resumeText && resumeText.trim().length >= 30) {
      res = await parseResumeTextAction(resumeText);
    } else {
      setParsing(false);
      setErrorMsg("Please paste or upload a resume file.");
      return;
    }

    setParsing(false);

    if (res.success && res.data) {
      setParsedResult(res.data);
    } else {
      setErrorMsg(res.error || "Failed to extract skills from resume.");
    }
  };

  return (
    <div className="premium-glass-card rounded-[2rem] p-6 text-left relative overflow-hidden space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-base font-black text-slate-900 dark:text-white">
              AI Resume Parser & Skill Extractor
            </h3>
            <p className="text-xs text-muted-foreground font-semibold">
              Upload a PDF/Word resume or paste your text to extract skills and match jobs
            </p>
          </div>
        </div>
      </div>

      {!parsedResult ? (
        <div className="space-y-3">
          {/* File Upload Zone */}
          <div className="relative rounded-2xl border-2 border-dashed border-border/80 bg-muted/20 p-4 text-center hover:bg-muted/40 transition-colors">
            <input
              type="file"
              accept=".pdf,.txt,.doc,.docx"
              onChange={handleFileUpload}
              aria-label="Upload a resume file"
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
            />
            <div className="flex flex-col items-center justify-center gap-1.5 pointer-events-none">
              <UploadCloud className="h-6 w-6 text-blue-500" />
              <p className="text-xs font-bold text-foreground">
                {fileName ? `File Selected: ${fileName}` : "Click or drag PDF / Word / Text resume file here"}
              </p>
              <p className="text-[10px] font-semibold text-muted-foreground">
                Supports PDF, DOCX, TXT up to 10MB
              </p>
            </div>
          </div>

          <div className="text-center text-[10px] font-black uppercase tracking-wider text-muted-foreground/60">
            — Or Paste Resume Text Directly —
          </div>

          <textarea
            rows={3}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            aria-label="Paste resume text or CV summary"
            placeholder="Paste your resume text or CV summary here (e.g. experience, tech stack, projects, education)..."
            className="w-full rounded-2xl border border-border/70 bg-background/50 p-4 text-xs font-medium text-foreground placeholder:text-muted-foreground focus:border-blue-500 focus:outline-none"
          />

          {errorMsg && <p className="text-xs font-bold text-rose-500">{errorMsg}</p>}

          <div className="flex justify-end">
            <Button
              disabled={parsing || !resumeText.trim()}
              onClick={handleParse}
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-500 transition-all flex items-center gap-2 shadow-sm"
            >
              {parsing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Extracting Skills...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Parse Resume & Auto-Update Skills</span>
                </>
              )}
            </Button>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-3">
          <div className="flex items-center gap-2 text-xs font-black text-emerald-600 dark:text-emerald-400">
            <Check className="h-4 w-4" />
            <span>Resume parsed successfully! Extracted Profile Headline:</span>
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">{parsedResult.headline}</p>

          <div>
            <span className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">
              Detected Core Skills:
            </span>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {parsedResult.skills.map((skill, i) => (
                <span
                  key={i}
                  className="rounded-md bg-background border border-border px-2.5 py-1 text-[10px] font-extrabold text-foreground"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              onClick={() => {
                setParsedResult(null);
                setFileName(null);
                setResumeText("");
              }}
              variant="outline"
              className="rounded-xl text-xs font-bold"
            >
              Parse Another Resume
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
