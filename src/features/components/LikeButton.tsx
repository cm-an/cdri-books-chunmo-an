"use client";

import { useRef, useState } from "react";
import { IconLikeFill, IconLikeLine } from "@/icons/common";

export interface LikeButtonProps {
  liked: boolean;
  onToggle: () => void;
  bookTitle: string;
  disabled?: boolean;
}

export function LikeButton({ liked, onToggle, bookTitle, disabled = false }: LikeButtonProps) {
  const iconRef = useRef<HTMLSpanElement>(null);
  const [animating, setAnimating] = useState(false);

  async function handleClick() {
    if (animating) return;
    onToggle();
    if (liked) return;

    const icon = iconRef.current;
    if (!icon?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    setAnimating(true);
    const spring = icon.animate(
      [1, 1.28, 0.9, 1.05, 1].map((scale) => ({ transform: `scale(${scale})` })),
      { duration: 320, easing: "ease-out" },
    );
    await spring.finished.catch(() => {});
    setAnimating(false);
  }

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={`${bookTitle} 찜 ${liked ? "해제" : "추가"}`}
      disabled={disabled}
      aria-disabled={animating || undefined}
      onClick={handleClick}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-50"
    >
      <span ref={iconRef} className="block">
        {liked ? <IconLikeFill /> : <IconLikeLine />}
      </span>
    </button>
  );
}
