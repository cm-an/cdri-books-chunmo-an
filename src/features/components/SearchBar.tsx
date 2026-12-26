"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent, FocusEvent, FormEvent, KeyboardEvent } from "react";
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
    onValueChange(item.field === "all" ? item.query : "");
    onSearch(item);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = value.trim();
    if (query) search({ field: "all", query });
  }

  function openHistory() {
    setHistoryOpen(true);
  }

  function focusInput() {
    inputRef.current?.focus();
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    onValueChange(event.target.value);
    openHistory();
  }

  function handleFieldBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setHistoryOpen(false);
  }

  function handleFieldKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && showHistory) {
      event.preventDefault();
      focusInput();
      setHistoryOpen(false);
      return;
    }

    if (event.key !== "ArrowDown" || event.target !== inputRef.current || !history.length) return;
    event.preventDefault();
    openHistory();

    // 목록이 닫혀 있었다면 렌더링된 뒤 첫 항목으로 이동한다.
    requestAnimationFrame(() => {
      if (document.activeElement !== inputRef.current) return;
      fieldRef.current?.querySelector<HTMLButtonElement>("[data-history-select]")?.focus();
    });
  }

  function handleHistorySelect(item: SearchHistoryItem) {
    focusInput();
    search(item);
  }

  function handleHistoryRemove(item: SearchHistoryItem) {
    focusInput();
    onHistoryRemove(item);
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
            onBlur={handleFieldBlur}
            onKeyDown={handleFieldKeyDown}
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
                  onChange={handleInputChange}
                  disabled={loading}
                  placeholder="검색어 입력"
                  autoComplete="off"
                  aria-controls={showHistory ? historyId : undefined}
                  onFocus={openHistory}
                  onClick={openHistory}
                  className="min-h-[50px] min-w-0 flex-1 bg-transparent pr-3 text-body2 text-default outline-none placeholder:text-subtitle disabled:cursor-default md:text-caption"
                />
              </div>
              {showHistory && (
                <SearchHistory
                  id={historyId}
                  items={history}
                  onReturnToInput={focusInput}
                  onSelect={handleHistorySelect}
                  onRemove={handleHistoryRemove}
                />
              )}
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
