"use client";

import Image from "next/image";
import { useState } from "react";

export interface BookCoverProps {
  src?: string;
  title: string;
  size?: "small" | "large";
}

export function BookCover({ src, title, size = "small" }: BookCoverProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const hasImage = Boolean(src?.trim()) && src !== failedSource;
  const dimensions = size === "large"
    ? "h-[168px] w-[126px] md:h-[280px] md:w-[210px]"
    : "h-[68px] w-12";

  return (
    <div className={`relative grid shrink-0 place-items-center overflow-hidden bg-secondary ${dimensions}`}>
      {hasImage && src ? (
        <Image
          src={src}
          alt={`${title} 표지`}
          fill
          unoptimized
          sizes={size === "large" ? "(min-width: 768px) 210px, 126px" : "48px"}
          onError={() => setFailedSource(src)}
          className="object-cover"
        />
      ) : (
        <span role="img" aria-label={`${title} 표지 없음`} className="px-1 text-center text-small leading-4 text-subtitle">
          표지 없음
        </span>
      )}
    </div>
  );
}
