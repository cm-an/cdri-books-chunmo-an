"use client";

import { IconLikeFill, IconLikeLine } from "@/icons/common";

export interface LikeButtonProps {
  liked: boolean;
  onToggle: () => void;
  bookTitle: string;
  disabled?: boolean;
}

export function LikeButton({ liked, onToggle, bookTitle, disabled = false }: LikeButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={`${bookTitle} 찜 ${liked ? "해제" : "추가"}`}
      disabled={disabled}
      onClick={onToggle}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-50"
    >
      {liked ? <IconLikeFill /> : <IconLikeLine />}
    </button>
  );
}
