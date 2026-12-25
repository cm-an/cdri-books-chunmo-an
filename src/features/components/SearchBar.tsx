"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { IconSearch } from "@/icons/common";
import { SearchHistory } from "./SearchHistory";
import { normalizeSearchHistory } from "./useSearchHistory";
import { AdvancedSearchPopup } from "./AdvancedSearchPopup";
import type { AdvancedSearchCriteria, SearchHistoryItem } from "./searchCriteria";

export interface SearchBarProps {
  value: string;
  onValueChange: (value: string) => void;
  onSearch: (query: string) => void;
  onAdvancedSearch?: (criteria: AdvancedSearchCriteria) => void;
  heading?: string;
  headingAs?: "h1" | "h2";
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  searchIcon?: ReactNode;
  history?: readonly SearchHistoryItem[];
  onHistoryRemove?: (item: SearchHistoryItem) => void;
}

export function SearchBar({
  value,
  onValueChange,
  onSearch,
  onAdvancedSearch,
  heading = "도서 검색",
  headingAs: Heading = "h2",
  placeholder = "검색어 입력",
  disabled = false,
  loading = false,
  searchIcon,
  history = [],
  onHistoryRemove,
}: SearchBarProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const advancedButtonRef = useRef<HTMLButtonElement>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const unavailable = disabled || loading;
  const items = normalizeSearchHistory(history).filter((item) => typeof item === "string" || onAdvancedSearch);
  const showHistory = historyOpen && !unavailable && items.length > 0;
  const historyId = `${id}-history`;
  const advancedId = `${id}-advanced`;

  useEffect(() => {
    if (!showHistory) return;
    function handleOutside(event: PointerEvent) {
      if (event.target instanceof Node && !fieldRef.current?.contains(event.target)) setHistoryOpen(false);
    }
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [showHistory]);

  function search(value: string) {
    const query = value.trim();
    if (unavailable || !query) return;
    setHistoryOpen(false);
    onSearch(query);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    search(value);
  }

  return (
    <section className="w-full max-w-[568px]" aria-labelledby={`${id}-heading`}>
      <Heading id={`${id}-heading`} className="mb-4 text-title2 leading-9 text-[#1A1E27]">
        {heading}
      </Heading>
      <form role="search" aria-label={heading} aria-busy={loading} onSubmit={handleSubmit}>
        <div className="flex items-center gap-2.5 md:gap-4">
          <div
            ref={fieldRef}
            className="relative h-[50px] min-w-0 flex-1"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setHistoryOpen(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && showHistory) {
                event.preventDefault();
                inputRef.current?.focus();
                setHistoryOpen(false);
              }
            }}
          >
            <div className={`absolute top-0 right-0 left-0 rounded-[24px] bg-secondary focus-within:ring-2 focus-within:ring-primary ${showHistory ? "z-20" : "z-0"}`}>
              <div className="flex h-[50px] min-w-0 items-center gap-1 pl-[3px] pr-2">
                <button
                  type="submit"
                  aria-label={loading ? "도서 검색 중" : "도서 검색"}
                  disabled={unavailable || !value.trim()}
                  className="grid size-11 shrink-0 cursor-pointer place-items-center rounded text-default outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default"
                >
                  <span aria-hidden="true">{searchIcon ?? <IconSearch />}</span>
                </button>
                <label htmlFor={id} className="sr-only">검색어</label>
                <input
                  id={id}
                  ref={inputRef}
                  type="search"
                  value={value}
                  onChange={(event) => {
                    onValueChange(event.target.value);
                    setHistoryOpen(true);
                  }}
                  disabled={unavailable}
                  placeholder={placeholder}
                  autoComplete="off"
                  aria-controls={showHistory ? historyId : undefined}
                  onFocus={() => setHistoryOpen(true)}
                  onClick={() => setHistoryOpen(true)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown" && items.length > 0 && !unavailable) {
                      event.preventDefault();
                      if (showHistory) {
                        fieldRef.current?.querySelector<HTMLButtonElement>("[data-history-select]")?.focus();
                      } else {
                        setHistoryOpen(true);
                        requestAnimationFrame(() => fieldRef.current?.querySelector<HTMLButtonElement>("[data-history-select]")?.focus());
                      }
                    }
                  }}
                  className="min-h-[50px] min-w-0 flex-1 bg-transparent pr-3 text-body2 text-default outline-none placeholder:text-subtitle disabled:cursor-default md:text-caption"
                />
              </div>
              {showHistory ? (
                <SearchHistory
                  id={historyId}
                  items={items}
                  onReturnToInput={() => inputRef.current?.focus()}
                  onSelect={(item) => {
                    inputRef.current?.focus();
                    setHistoryOpen(false);
                    if (typeof item === "string") {
                      onValueChange(item);
                      onSearch(item);
                    } else {
                      onValueChange(item.query);
                      onAdvancedSearch?.(item);
                    }
                  }}
                  onRemove={onHistoryRemove ? (item) => {
                    inputRef.current?.focus();
                    onHistoryRemove(item);
                  } : undefined}
                />
              ) : null}
            </div>
          </div>
          <button
            ref={advancedButtonRef}
            type="button"
            popoverTarget={onAdvancedSearch ? advancedId : undefined}
            onClick={() => setHistoryOpen(false)}
            aria-haspopup={onAdvancedSearch ? "dialog" : undefined}
            aria-expanded={onAdvancedSearch ? advancedOpen : undefined}
            aria-controls={onAdvancedSearch ? advancedId : undefined}
            disabled={unavailable || !onAdvancedSearch}
            className="min-h-11 w-[72px] shrink-0 cursor-pointer rounded-lg border border-[var(--text-color-subtitle)] px-1 text-body2 whitespace-nowrap text-secondary outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-50 md:relative md:top-[2px] md:min-h-[35.27px]"
          >
            상세검색
          </button>
        </div>
      </form>
      {onAdvancedSearch ? (
        <AdvancedSearchPopup
          id={advancedId}
          anchorRef={advancedButtonRef}
          onSearch={onAdvancedSearch}
          onOpenChange={setAdvancedOpen}
          disabled={unavailable}
        />
      ) : null}
    </section>
  );
}
