"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { IconSearch } from "@/icons/common";
import { SearchHistory } from "./SearchHistory";
import { AdvancedSearchPopup } from "./AdvancedSearchPopup";
import type { SearchHistoryItem } from "./searchCriteria";

export interface SearchBarProps {
  value: string;
  onValueChange: (value: string) => void;
  onSearch: (item: SearchHistoryItem) => void;
  loading: boolean;
  history: readonly SearchHistoryItem[];
  onHistoryRemove: (item: SearchHistoryItem) => void;
}

export function SearchBar({
  value,
  onValueChange,
  onSearch,
  loading,
  history,
  onHistoryRemove,
}: SearchBarProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const advancedButtonRef = useRef<HTMLButtonElement>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const showHistory = historyOpen && !loading && history.length > 0;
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

  function search(item: SearchHistoryItem) {
    if (loading) return;
    setHistoryOpen(false);
    onValueChange(typeof item === "string" ? item : "");
    onSearch(item);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = value.trim();
    if (query) search(query);
  }

  return (
    <section className="w-full max-w-[568px]" aria-labelledby={`${id}-heading`}>
      <h1 id={`${id}-heading`} className="mb-4 text-title2 leading-9 text-[#1A1E27]">
        도서 검색
      </h1>
      <form role="search" aria-label="도서 검색" aria-busy={loading} onSubmit={handleSubmit}>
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
                  disabled={loading || !value.trim()}
                  className="grid size-11 shrink-0 cursor-pointer place-items-center rounded text-default outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default"
                >
                  <span aria-hidden="true"><IconSearch /></span>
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
                  disabled={loading}
                  placeholder="검색어 입력"
                  autoComplete="off"
                  aria-controls={showHistory ? historyId : undefined}
                  onFocus={() => setHistoryOpen(true)}
                  onClick={() => setHistoryOpen(true)}
                  onKeyDown={(event) => {
                    if (event.key !== "ArrowDown" || !history.length) return;
                    event.preventDefault();
                    setHistoryOpen(true);
                    requestAnimationFrame(() => {
                      fieldRef.current?.querySelector<HTMLButtonElement>("[data-history-select]")?.focus();
                    });
                  }}
                  className="min-h-[50px] min-w-0 flex-1 bg-transparent pr-3 text-body2 text-default outline-none placeholder:text-subtitle disabled:cursor-default md:text-caption"
                />
              </div>
              {showHistory ? (
                <SearchHistory
                  id={historyId}
                  items={history}
                  onReturnToInput={() => inputRef.current?.focus()}
                  onSelect={(item) => {
                    inputRef.current?.focus();
                    search(item);
                  }}
                  onRemove={(item) => {
                    inputRef.current?.focus();
                    onHistoryRemove(item);
                  }}
                />
              ) : null}
            </div>
          </div>
          <button
            ref={advancedButtonRef}
            type="button"
            popoverTarget={advancedId}
            onClick={() => setHistoryOpen(false)}
            aria-haspopup="dialog"
            aria-expanded={advancedOpen}
            aria-controls={advancedId}
            disabled={loading}
            className="min-h-11 w-[72px] shrink-0 cursor-pointer rounded-lg border border-[var(--text-color-subtitle)] px-1 text-body2 whitespace-nowrap text-secondary outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-50 md:relative md:top-[2px] md:min-h-[35.27px]"
          >
            상세검색
          </button>
        </div>
      </form>
      <AdvancedSearchPopup
        id={advancedId}
        anchorRef={advancedButtonRef}
        onSearch={search}
        onOpenChange={setAdvancedOpen}
        disabled={loading}
      />
    </section>
  );
}
