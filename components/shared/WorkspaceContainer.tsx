"use client";

import React, { useState, useTransition, useEffect, useMemo } from "react";
import { CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  generateAiFounderAssetWithState,
  updateAiFounderAsset,
  toggleAiFounderAssetPublic,
  deleteAiFounderAsset,
  refineAiFounderAsset,
} from "@/lib/actions/growth.actions";
import { Asset } from "@/src/domain/entities/Asset";
import { CustomTool, STATIC_TOOLS } from "./workspace/workspace-markdown";
import { WorkspaceSidebar } from "./workspace/WorkspaceSidebar";
import { WorkspaceGenerator } from "./workspace/WorkspaceGenerator";
import { WorkspaceEditor } from "./workspace/WorkspaceEditor";
import { CustomToolModal } from "./workspace/CustomToolModal";

interface WorkspaceContainerProps {
  initialAssets: Asset[];
  userId: string;
}

export function WorkspaceContainer({ initialAssets, userId }: WorkspaceContainerProps) {
  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [activeAssetId, setActiveAssetId] = useState<string | null>(
    initialAssets.length > 0 ? initialAssets[0].id : null
  );
  const [docTab, setDocTab] = useState<"preview" | "edit">("preview");
  const [isCreating, setIsCreating] = useState(initialAssets.length === 0);
  const [customTools, setCustomTools] = useState<CustomTool[]>([]);
  const [customToolModalOpen, setCustomToolModalOpen] = useState(false);

  const [isRefining, startRefineTransition] = useTransition();
  const [isSaving, startSaveTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();
  const [isTogglingShare, startShareTransition] = useTransition();
  const [isGeneratingNew, startGenerateTransition] = useTransition();

  const [editTitle, setEditTitle] = useState("");
  const [editOutput, setEditOutput] = useState("");
  const [refineText, setRefineText] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyShare, setCopyShare] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [newAssetError, setNewAssetError] = useState("");

  const activeAsset = assets.find((a) => a.id === activeAssetId) || null;

  useEffect(() => {
    try {
      const saved = localStorage.getItem("startupsync-custom-ai-tools");
      if (saved) {
        setCustomTools(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load custom tools", e);
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    if (activeAsset) {
      setEditTitle(activeAsset.title);
      setEditOutput(activeAsset.output);
      setDocTab("preview");
    }
  }, [activeAssetId, activeAsset]);

  const allTools = useMemo(() => {
    return [...STATIC_TOOLS, ...customTools.map((t) => t.name)];
  }, [customTools]);

  const handleCreateCustomTool = (name: string, prompt: string) => {
    const nameNormalized = name.trim().toLowerCase();
    if (STATIC_TOOLS.includes(nameNormalized) || customTools.some((t) => t.name === nameNormalized)) {
      alert("A tool with this name already exists.");
      return;
    }

    const newTool: CustomTool = { name: nameNormalized, prompt: prompt.trim() };
    const updated = [...customTools, newTool];
    setCustomTools(updated);
    try {
      localStorage.setItem("startupsync-custom-ai-tools", JSON.stringify(updated));
      showToast("Custom AI Tool added!");
    } catch (err) {
      console.error(err);
    }
    setCustomToolModalOpen(false);
  };

  const handleDeleteCustomTool = (name: string) => {
    const updated = customTools.filter((t) => t.name !== name);
    setCustomTools(updated);
    try {
      localStorage.setItem("startupsync-custom-ai-tools", JSON.stringify(updated));
      showToast("Custom tool removed.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveDoc = () => {
    if (!activeAsset) return;
    startSaveTransition(async () => {
      const res = await updateAiFounderAsset(activeAsset.id, editTitle, editOutput);
      if (res.error) {
        alert("Failed to save: " + res.error);
      } else {
        setAssets((prev) =>
          prev.map((a) => (a.id === activeAsset.id ? { ...a, title: editTitle, output: editOutput } : a))
        );
        showToast("Document saved!");
      }
    });
  };

  const handleToggleShare = (isPublic: boolean) => {
    if (!activeAsset) return;
    startShareTransition(async () => {
      const res = await toggleAiFounderAssetPublic(activeAsset.id, isPublic);
      if (res.error) {
        alert("Share toggle failed: " + res.error);
      } else {
        setAssets((prev) =>
          prev.map((a) => (a.id === activeAsset.id ? { ...a, is_public: isPublic } : a))
        );
        showToast(isPublic ? "Public link enabled!" : "Document set to private.");
      }
    });
  };

  const handleDeleteDoc = () => {
    if (!activeAsset) return;
    if (!confirm("Are you sure you want to delete this document? This action is irreversible.")) return;

    startDeleteTransition(async () => {
      const res = await deleteAiFounderAsset(activeAsset.id);
      if (res.error) {
        alert("Failed to delete: " + res.error);
      } else {
        const remaining = assets.filter((a) => a.id !== activeAsset.id);
        setAssets(remaining);
        showToast("Document deleted.");
        if (remaining.length > 0) {
          setActiveAssetId(remaining[0].id);
        } else {
          setActiveAssetId(null);
          setIsCreating(true);
        }
      }
    });
  };

  const handleRefineDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAsset || !refineText.trim()) return;

    startRefineTransition(async () => {
      const res = await refineAiFounderAsset(activeAsset.id, refineText);
      if (res.error || !res.data) {
        alert("AI Refinement failed: " + (res.error || "No response"));
      } else {
        setEditOutput(res.data.output);
        setAssets((prev) =>
          prev.map((a) => (a.id === activeAsset.id ? { ...a, output: res.data.output } : a))
        );
        setRefineText("");
        showToast("AI Refined!");
      }
    });
  };

  const handleGenerateNew = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNewAssetError("");
    const formData = new FormData(e.currentTarget);
    const tool = formData.get("tool") as string;
    const context = formData.get("context") as string;

    if (!tool || !context) return;

    const customTool = customTools.find((t) => t.name === tool);
    if (customTool) {
      formData.set(
        "context",
        `[Custom AI Tool Template Instructions]: ${customTool.prompt}\n\n[Startup Context Details]: ${context}`
      );
    }

    startGenerateTransition(async () => {
      const res = await generateAiFounderAssetWithState({ status: "idle", message: "" }, formData);
      if (res.status === "error" || !res.output || !res.assetId) {
        setNewAssetError(res.message || "Failed to generate asset.");
      } else {
        const newDoc: Asset = {
          id: res.assetId,
          profile_id: userId,
          startup_id: null,
          tool,
          title: `${tool
            .split(" ")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ")} (${new Date().toLocaleDateString()})`,
          context,
          output: res.output,
          is_public: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setAssets((prev) => [newDoc, ...prev]);
        setActiveAssetId(newDoc.id);
        setIsCreating(false);
        showToast("Document generated!");
      }
    });
  };

  const copyToClipboard = (text: string, isShare: boolean = false) => {
    navigator.clipboard.writeText(text);
    if (isShare) {
      setCopyShare(true);
      setTimeout(() => setCopyShare(false), 2000);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
    showToast("Copied to clipboard!");
  };

  const handleExport = (format: "md" | "txt") => {
    if (!activeAsset) return;
    const filename = `${activeAsset.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.${format}`;
    const blob = new Blob([editOutput], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported as ${format.toUpperCase()}!`);
  };

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-12 min-h-[calc(100vh-16rem)] relative">
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl bg-muted/60 dark:bg-slate-900 px-4 py-3 text-sm font-semibold text-foreground shadow-xl dark:bg-white dark:text-slate-900"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <WorkspaceSidebar
        assets={assets}
        activeAssetId={activeAssetId}
        isCreating={isCreating}
        onSelectAsset={(id) => {
          setActiveAssetId(id);
          setIsCreating(false);
        }}
        onCreateNew={() => setIsCreating(true)}
        onOpenCustomTools={() => setCustomToolModalOpen(true)}
      />

      <main className="lg:col-span-8 flex flex-col min-w-0">
        <AnimatePresence mode="wait">
          {isCreating ? (
            <WorkspaceGenerator
              allTools={allTools}
              customTools={customTools}
              onOpenCustomTools={() => setCustomToolModalOpen(true)}
              onGenerate={handleGenerateNew}
              onCancel={() => setIsCreating(false)}
              hasAssets={assets.length > 0}
              isGenerating={isGeneratingNew}
              error={newAssetError}
            />
          ) : activeAsset ? (
            <WorkspaceEditor
              activeAsset={activeAsset}
              editTitle={editTitle}
              setEditTitle={setEditTitle}
              editOutput={editOutput}
              setEditOutput={setEditOutput}
              docTab={docTab}
              setDocTab={setDocTab}
              isSaving={isSaving}
              isDeleting={isDeleting}
              isTogglingShare={isTogglingShare}
              isRefining={isRefining}
              refineText={refineText}
              setRefineText={setRefineText}
              copied={copied}
              copyShare={copyShare}
              onSave={handleSaveDoc}
              onDelete={handleDeleteDoc}
              onToggleShare={handleToggleShare}
              onRefine={handleRefineDoc}
              onExport={handleExport}
              onCopy={copyToClipboard}
            />
          ) : null}
        </AnimatePresence>
      </main>

      <CustomToolModal
        isOpen={customToolModalOpen}
        onClose={() => setCustomToolModalOpen(false)}
        customTools={customTools}
        onDeleteCustomTool={handleDeleteCustomTool}
        onCreateCustomTool={handleCreateCustomTool}
      />
    </div>
  );
}
