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
  const shouldSkipOptimization = isSvgImage(cleanedSrc) || cleanedSrc.startsWith("data:");

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full border border-border bg-blue-50 shadow-sm",
        container,
        className
      )}
    >
      {cleanedSrc ? (
        <Image
          src={cleanedSrc}
          alt={name ?? "User avatar"}
          fill
          className="object-cover"
          sizes="80px"
          unoptimized={shouldSkipOptimization}
        />
      ) : (
        <div
          className={cn(
            "flex h-full w-full items-center justify-center bg-brand-100 text-brand-700 font-medium",
            "bg-blue-50 text-blue-700 font-bold",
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
