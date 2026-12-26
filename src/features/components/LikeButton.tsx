"use client";

import { useState, type MouseEvent } from "react";
import { IconLikeFill, IconLikeLine } from "@/icons/common";

export interface LikeButtonProps {
  liked: boolean;
  onToggle: () => void;
  bookTitle: string;
  animateRemoval?: boolean;
  disabled?: boolean;
}

export function LikeButton({ liked, onToggle, bookTitle, animateRemoval, disabled = false }: LikeButtonProps) {
  const [removing, setRemoving] = useState(false);

  async function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (removing) return;
    const icon = event.currentTarget.querySelector("svg");
    if (animateRemoval && liked && icon && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRemoving(true);
      const spring = icon.animate(
        [1, 1.28, 0.9, 1.05, 1].map((scale) => ({ transform: `scale(${scale})` })),
        { duration: 320, easing: "ease-out" },
      );
      // 행을 지우기 전에 하트 반동을 끝낸다. 도중에 탭을 옮겨도 해제는 반영한다.
      await spring.finished.catch(() => {});
      setRemoving(false);
    }
    onToggle();
  }

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={`${bookTitle} 찜 ${liked ? "해제" : "추가"}`}
      disabled={disabled}
      aria-disabled={removing || undefined}
      onClick={handleClick}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-50"
    >
      {liked ? <IconLikeFill /> : <IconLikeLine />}
    </button>
  );
}
