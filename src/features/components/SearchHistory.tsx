"use client";

import type { KeyboardEvent } from "react";
import { IconClose } from "@/icons/common";

export interface SearchHistoryProps {
  id: string;
  items: readonly string[];
  onSelect: (query: string) => void;
  onRemove?: (query: string) => void;
  onReturnToInput: () => void;
}

export function SearchHistory({ id, items, onSelect, onRemove, onReturnToInput }: SearchHistoryProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-history-select]"));
    const row = (event.target as HTMLElement).closest("li");
    const index = buttons.findIndex((button) => row?.contains(button));
    if (index < 0) return;
    event.preventDefault();
    if (event.key === "ArrowUp" && index === 0) {
      onReturnToInput();
      return;
    }
    buttons[(index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length]?.focus();
  }

  return (
    <ul id={id} aria-label="검색 기록" onKeyDown={handleKeyDown} className="pb-4 pt-[7px]">
      {items.map((query) => (
        <li key={query} className="flex min-h-10 items-center pr-4">
          <button
            type="button"
            data-history-select
            onClick={() => onSelect(query)}
            aria-label={`${query} 다시 검색`}
            className="min-h-10 min-w-0 flex-1 cursor-pointer py-2 pr-2 pl-[51px] text-left text-caption text-subtitle outline-offset-[-2px] hover:text-default focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="block truncate leading-6 md:leading-4">{query}</span>
          </button>
          {onRemove ? (
            <button
              type="button"
              onClick={() => onRemove(query)}
              aria-label={`${query} 검색 기록 삭제`}
              className="grid h-10 w-11 shrink-0 cursor-pointer place-items-center rounded outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-primary"
            >
              <IconClose />
            </button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
