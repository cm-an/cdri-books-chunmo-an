"use client";

import type { KeyboardEvent } from "react";
import { IconClose } from "@/icons/common";
import { ADVANCED_SEARCH_OPTIONS, historyItemKey, type SearchHistoryItem } from "./searchCriteria";

export interface SearchHistoryProps {
  id: string;
  items: readonly SearchHistoryItem[];
  onSelect: (item: SearchHistoryItem) => void;
  onRemove?: (item: SearchHistoryItem) => void;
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
    <ul
      id={id}
      aria-label="검색 기록"
      onKeyDown={handleKeyDown}
      // Safari에서는 버튼 클릭 전에 입력창의 blur가 목록을 닫을 수 있다.
      onMouseDown={(event) => event.preventDefault()}
      className="pb-4 pt-[7px]"
    >
      {items.map((item) => {
        const query = typeof item === "string" ? item : item.query;
        const fieldLabel = typeof item === "string" ? undefined : ADVANCED_SEARCH_OPTIONS.find(({ value }) => value === item.field)?.label;
        const label = fieldLabel ? `${fieldLabel} ${query}` : query;
        return (
          <li key={historyItemKey(item)} className="flex min-h-10 items-center pr-4">
            <button
              type="button"
              data-history-select
              onClick={() => onSelect(item)}
              aria-label={`${label} 다시 검색`}
              className="min-h-10 min-w-0 flex-1 cursor-pointer py-2 pr-2 pl-[51px] text-left text-caption text-subtitle outline-offset-[-2px] hover:text-default focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className="flex items-center gap-2 leading-6 md:leading-4">
                {fieldLabel && <span className="shrink-0 text-body2 text-secondary">{fieldLabel}</span>}
                <span className="truncate">{query}</span>
              </span>
            </button>
            {onRemove ? (
              <button
                type="button"
                onClick={() => onRemove(item)}
                aria-label={`${label} 검색 기록 삭제`}
                className="grid h-10 w-11 shrink-0 cursor-pointer place-items-center rounded outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-primary"
              >
                <IconClose />
              </button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
