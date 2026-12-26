"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type RefObject } from "react";
import { IconCloseSmall } from "@/icons/common";
import { SearchConditionSelect } from "./SearchConditionSelect";
import type { AdvancedSearchField, SearchHistoryItem } from "./searchCriteria";

const POPUP_WIDTH = 360;
const POPUP_HEIGHT = 160;
const VIEWPORT_MARGIN = 16;
const BUTTON_GAP = 16;

export interface AdvancedSearchPopupProps {
  id: string;
  anchorRef: RefObject<HTMLButtonElement | null>;
  onSearch: (criteria: SearchHistoryItem) => void;
  onOpenChange: (open: boolean) => void;
  disabled: boolean;
}

export function AdvancedSearchPopup({ id, anchorRef, onSearch, onOpenChange, disabled }: AdvancedSearchPopupProps) {
  const inputId = useId();
  const popupRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [field, setField] = useState<AdvancedSearchField>("title");
  const [query, setQuery] = useState("");
  const [optionsOpen, setOptionsOpen] = useState(false);

  const positionPopup = useCallback(() => {
    const popup = popupRef.current;
    const anchor = anchorRef.current;
    if (!popup || !anchor) return;

    const button = anchor.getBoundingClientRect();
    const width = Math.min(POPUP_WIDTH, window.innerWidth - VIEWPORT_MARGIN * 2);
    const centeredLeft = button.left + (button.width - width) / 2;
    const maxLeft = window.innerWidth - width - VIEWPORT_MARGIN;
    const left = Math.max(VIEWPORT_MARGIN, Math.min(centeredLeft, maxLeft));

    const below = button.bottom + BUTTON_GAP;
    const above = button.top - BUTTON_GAP - POPUP_HEIGHT;
    const fitsBelow = below + POPUP_HEIGHT <= window.innerHeight - VIEWPORT_MARGIN;
    const top = fitsBelow ? below : Math.max(VIEWPORT_MARGIN, above);

    popup.style.width = `${width}px`;
    popup.style.left = `${left}px`;
    popup.style.top = `${top}px`;
  }, [anchorRef]);

  useEffect(() => {
    function updatePosition() {
      if (popupRef.current?.matches(":popover-open")) positionPopup();
    }
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [positionPopup]);

  useEffect(() => {
    if (disabled && popupRef.current?.matches(":popover-open")) popupRef.current.hidePopover();
  }, [disabled]);

  function closePopup() {
    popupRef.current?.hidePopover();
    anchorRef.current?.focus({ preventScroll: true });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    if (disabled || !value) return;
    closePopup();
    onSearch({ field, query: value });
  }

  return (
    <div
      id={id}
      ref={popupRef}
      popover="auto"
      role="dialog"
      aria-label="상세검색"
      onBeforeToggle={(event) => {
        if (event.newState === "open") {
          setField("title");
          setQuery("");
          setOptionsOpen(false);
          positionPopup();
        }
      }}
      onToggle={(event) => {
        const open = event.newState === "open";
        if (open) {
          positionPopup();
          inputRef.current?.focus({ preventScroll: true });
        } else setOptionsOpen(false);
        onOpenChange(open);
      }}
      style={{ height: POPUP_HEIGHT }}
      className="fixed inset-auto m-0 overflow-visible rounded-lg border-0 bg-default p-0 text-default shadow-[0_4px_14px_6px_rgba(151,151,151,0.15)]"
    >
      <button
        type="button"
        onClick={closePopup}
        aria-label="상세검색 닫기"
        className="absolute top-0 right-0 grid size-9 cursor-pointer place-items-center rounded-lg outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-primary"
      >
        <IconCloseSmall />
      </button>
      <form aria-label="상세검색 조건" onSubmit={handleSubmit} className="px-6 py-9">
        <div className="mb-4 grid grid-cols-[100px_minmax(0,1fr)] gap-1">
          <SearchConditionSelect
            field={field}
            onChange={setField}
            open={optionsOpen}
            onOpenChange={setOptionsOpen}
          />
          <label htmlFor={inputId} className="sr-only">상세검색 검색어</label>
          <input
            id={inputId}
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="검색어 입력"
            autoComplete="off"
            className={`h-9 min-w-0 border-b bg-transparent px-2 text-body2 leading-[22px] text-default outline-none placeholder:text-subtitle focus:border-primary ${optionsOpen ? "border-primary" : "border-default"}`}
          />
        </div>
        <button type="submit" disabled={disabled || !query.trim()} className="h-9 w-full cursor-pointer rounded-lg bg-primary px-2.5 text-body2 leading-[22px] text-white outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default">
          검색하기
        </button>
      </form>
    </div>
  );
}
