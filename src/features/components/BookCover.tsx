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
    ? "h-42 w-31.5 md:h-70 md:w-52.5"
    : "h-17 w-12";

  return (
    <div className={`relative grid shrink-0 place-items-center overflow-hidden ${dimensions}`}>
      {/* 상세와 같은 3:4 비율을 유지하고 목록에서는 51px 중 가운데 48px만 보여준다. */}
      <div className="absolute aspect-3/4 h-full bg-secondary">
        {hasImage && src && (
          <Image
            src={src}
            alt={`${title} 표지`}
            fill
            unoptimized
            sizes={size === "large" ? "(min-width: 768px) 210px, 126px" : "48px"}
            onError={() => setFailedSource(src)}
            className="object-cover"
          />
        )}
      </div>
      {!hasImage && (
        <span
          role="img"
          aria-label={`${title} 표지 없음`}
          className="absolute text-small leading-4 whitespace-nowrap text-subtitle"
        >
          표지 없음
        </span>
      )}
    </div>
  );
}
