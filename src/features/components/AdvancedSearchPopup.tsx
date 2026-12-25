"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from "react";
import { IconChevronDown, IconCloseSmall } from "@/icons/common";

export const ADVANCED_SEARCH_OPTIONS = [
  { value: "title", label: "제목" },
  { value: "author", label: "저자명" },
  { value: "publisher", label: "출판사" },
] as const;

export type AdvancedSearchField = (typeof ADVANCED_SEARCH_OPTIONS)[number]["value"];

export interface AdvancedSearchCriteria {
  field: AdvancedSearchField;
  query: string;
}

export interface AdvancedSearchPopupProps {
  id: string;
  anchorRef: RefObject<HTMLButtonElement | null>;
  onSearch: (criteria: AdvancedSearchCriteria) => void;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}

export function AdvancedSearchPopup({ id, anchorRef, onSearch, onOpenChange, disabled = false }: AdvancedSearchPopupProps) {
  const inputId = useId();
  const popupRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const conditionRef = useRef<HTMLDivElement>(null);
  const conditionButtonRef = useRef<HTMLButtonElement>(null);
  const [field, setField] = useState<AdvancedSearchField>("title");
  const [query, setQuery] = useState("");
  const [optionsOpen, setOptionsOpen] = useState(false);
  const selected = ADVANCED_SEARCH_OPTIONS.find((option) => option.value === field)!;
  const availableOptions = ADVANCED_SEARCH_OPTIONS.filter((option) => option.value !== field);
  const optionsId = `${inputId}-options`;

  const positionPopup = useCallback(() => {
    const popup = popupRef.current;
    const anchor = anchorRef.current;
    if (!popup || !anchor) return;
    const rect = anchor.getBoundingClientRect();
    const width = Math.min(360, window.innerWidth - 32);
    const left = Math.max(16, Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - 16));
    const below = rect.bottom + 16;
    const top = below + 160 <= window.innerHeight - 16 ? below : Math.max(16, rect.top - 176);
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

  function openOptions(last = false) {
    setOptionsOpen(true);
    requestAnimationFrame(() => {
      const options = conditionRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]');
      options?.[last ? options.length - 1 : 0]?.focus();
    });
  }

  function handleOptionKeys(event: KeyboardEvent<HTMLUListElement>) {
    const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]'));
    const current = options.indexOf(event.target as HTMLButtonElement);
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setOptionsOpen(false);
      conditionButtonRef.current?.focus();
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1
        : (current + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
      options[next]?.focus();
    }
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
        onOpenChange?.(open);
      }}
      className="fixed inset-auto m-0 h-40 w-[360px] max-w-[calc(100vw-32px)] overflow-visible rounded-lg border-0 bg-default p-0 text-default shadow-[0_4px_14px_6px_rgba(151,151,151,0.15)]"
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
          <div
            ref={conditionRef}
            className="relative"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setOptionsOpen(false);
            }}
          >
            <button
              ref={conditionButtonRef}
              type="button"
              aria-label={`검색 조건: ${selected.label}`}
              aria-haspopup="listbox"
              aria-expanded={optionsOpen}
              aria-controls={optionsOpen ? optionsId : undefined}
              onClick={() => setOptionsOpen((previous) => !previous)}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  openOptions(event.key === "ArrowUp");
                } else if (event.key === "Escape" && optionsOpen) {
                  event.preventDefault();
                  event.stopPropagation();
                  setOptionsOpen(false);
                }
              }}
              className="flex h-9 w-full cursor-pointer items-center justify-between border-b border-default pr-1 pl-2 text-body2-bold leading-5 outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-primary"
            >
              {selected.label}<IconChevronDown />
            </button>
            {optionsOpen ? (
              <ul id={optionsId} role="listbox" aria-label="검색 조건" onKeyDown={handleOptionKeys} className="absolute top-full left-0 z-10 w-full bg-default">
                {availableOptions.map((option) => (
                  <li key={option.value} role="none">
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      tabIndex={-1}
                      onClick={() => {
                        setField(option.value);
                        setOptionsOpen(false);
                        conditionButtonRef.current?.focus();
                      }}
                      className="h-[30px] w-full cursor-pointer px-2 text-left text-body2 leading-[22px] text-subtitle outline-offset-[-2px] hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      {option.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <label htmlFor={inputId} className="sr-only">상세검색 검색어</label>
          <input
            id={inputId}
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="검색어 입력"
            autoComplete="off"
            className="h-9 min-w-0 border-b border-default bg-transparent px-2 text-body2 leading-[22px] text-default outline-none placeholder:text-subtitle focus:border-primary"
          />
        </div>
        <button type="submit" disabled={disabled || !query.trim()} className="h-9 w-full cursor-pointer rounded-lg bg-primary px-2.5 text-body2 leading-[22px] text-white outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default">
          검색하기
        </button>
      </form>
    </div>
  );
}
