"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn, getInitials, cleanImageSrc } from "@/lib/utils/helpers";

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeMap = {
  xs: { container: "h-6 w-6", text: "text-xs" },
  sm: { container: "h-8 w-8", text: "text-sm" },
  md: { container: "h-10 w-10", text: "text-sm" },
  lg: { container: "h-14 w-14", text: "text-base" },
  xl: { container: "h-20 w-20", text: "text-xl" },
};

export function Avatar({ src, name, size = "md", className }: AvatarProps) {
  const { container, text } = sizeMap[size];
  const cleanedSrc = cleanImageSrc(src);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [cleanedSrc]);

  const shouldSkipOptimization = isSvgImage(cleanedSrc) || cleanedSrc.startsWith("data:");

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full border border-border bg-blue-50 dark:bg-blue-950/50 shadow-sm",
        container,
        className
      )}
    >
      {cleanedSrc && !imgError ? (
        <Image
          src={cleanedSrc}
          alt={name ?? "User avatar"}
          fill
          className="object-cover"
          sizes="80px"
          unoptimized={shouldSkipOptimization}
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className={cn(
            "flex h-full w-full items-center justify-center bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold select-none",
            text
          )}
        >
          {getInitials(name)}
        </div>
      )}
    </div>
  );
}

function isSvgImage(src?: string | null) {
  return !!src && (src.includes(".svg") || src.includes("/svg?"));
}
