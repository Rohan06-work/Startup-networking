"use client";

import React, { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface ImageUploaderProps {
  value?: string;
  onChange: (value: string) => void;
  label?: string;
  aspectRatio?: "square" | "banner";
  className?: string;
}

export function ImageUploader({
  value,
  onChange,
  label = "Upload Image",
  aspectRatio = "square",
  className,
}: ImageUploaderProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isSquare = aspectRatio === "square";

  // Compress & resize image client-side
  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file");
      return;
    }

    setLoading(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;

          // Target dimensions
          const targetWidth = isSquare ? 300 : 1200;
          const targetHeight = isSquare ? 300 : 400;

          if (isSquare) {
            // Square cropping: crop center square
            const size = Math.min(width, height);
            const x = (width - size) / 2;
            const y = (height - size) / 2;

            canvas.width = targetWidth;
            canvas.height = targetHeight;
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = "high";
              ctx.drawImage(img, x, y, size, size, 0, 0, targetWidth, targetHeight);
            }
          } else {
            // Aspect ratio resize (e.g. 3:1 for banner)
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = "high";
              // Stretch/draw to fit banner dimensions
              ctx.drawImage(img, 0, 0, width, height, 0, 0, targetWidth, targetHeight);
            }
          }

          // Compress to low-size JPEG
          const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
          onChange(dataUrl);
        } catch (err) {
          console.error("Canvas processing failed:", err);
          setError("Failed to process image");
        } finally {
          setLoading(false);
        }
      };
      img.onerror = () => {
        setError("Failed to load image");
        setLoading(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className={cn(isSquare ? "w-fit" : "w-full", label ? "space-y-2" : "", "text-left", className)}>
      {label && (
        <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          {label}
        </span>
      )}

      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        className={cn(
          "group relative border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all select-none bg-slate-50/50 hover:bg-slate-100/50 dark:bg-background/80 dark:hover:bg-card",
          isSquare ? "h-36 w-36" : "h-44 w-full",
          isDragActive 
            ? "border-indigo-500 bg-indigo-500/5" 
            : "border-slate-200 hover:border-indigo-500/50 dark:border-zinc-800 dark:hover:border-indigo-500/40",
          loading && "pointer-events-none"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="hidden"
        />

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
            <span className="text-[10px] font-bold text-muted-foreground dark:text-zinc-500">Processing...</span>
          </div>
        ) : value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Preview"
              className="h-full w-full object-cover"
            />
            {/* Hover / touch overlay with Clear Action */}
            <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button
                type="button"
                onClick={handleClear}
                aria-label="Remove Image"
                className="p-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition-colors shadow-lg active:scale-95"
                title="Remove Image"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center p-4 text-center">
            <div className="h-10 w-10 bg-slate-200/50 dark:bg-zinc-900 rounded-xl flex items-center justify-center text-slate-500 mb-2 border border-slate-200/30 dark:border-zinc-800">
              <Upload className="h-5 w-5" />
            </div>
            <span className="text-[11px] font-bold text-slate-700 dark:text-zinc-300">
              Drag file or Click
            </span>
            <span className="text-[9px] font-medium text-muted-foreground dark:text-zinc-500 mt-1 max-w-[120px] leading-tight">
              {isSquare ? "1:1 Aspect Ratio (Square)" : "3:1 Aspect Ratio (Wide Banner)"}
            </span>
          </div>
        )}
      </div>

      {error && (
        <p className="text-[10px] font-bold text-red-500 animate-pulse">{error}</p>
      )}
    </div>
  );
}
