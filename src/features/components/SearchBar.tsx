"use client";

import { useId, type FormEvent, type ReactNode } from "react";

export interface SearchBarProps {
  value: string;
  onValueChange: (value: string) => void;
  onSearch: (query: string) => void;
  onAdvancedSearch?: () => void;
  heading?: string;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  searchIcon?: ReactNode;
}

export function SearchBar({
  value,
  onValueChange,
  onSearch,
  onAdvancedSearch,
  heading = "도서 검색",
  placeholder = "검색어를 입력하세요",
  disabled = false,
  loading = false,
  searchIcon,
}: SearchBarProps) {
  const id = useId();
  const unavailable = disabled || loading;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = value.trim();
    if (!unavailable && query) onSearch(query);
  }

  return (
    <section className="w-full max-w-[568px]" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="mb-6 text-title2 text-default md:mb-8">
        {heading}
      </h2>
      <form role="search" aria-label={heading} aria-busy={loading} onSubmit={handleSubmit}>
        <div className="flex items-center gap-2.5 md:gap-4">
          <div className="flex min-h-[50px] min-w-0 flex-1 items-center gap-3 rounded-full bg-secondary px-4 focus-within:ring-2 focus-within:ring-primary">
            <button
              type="submit"
              aria-label={loading ? "도서 검색 중" : "도서 검색"}
              disabled={unavailable || !value.trim()}
              className="min-h-11 shrink-0 cursor-pointer rounded text-body2 text-default outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default disabled:text-subtitle"
            >
              {loading ? "검색 중" : searchIcon ? <span aria-hidden="true">{searchIcon}</span> : "검색"}
            </button>
            <label htmlFor={id} className="sr-only">검색어</label>
            <input
              id={id}
              type="search"
              value={value}
              onChange={(event) => onValueChange(event.target.value)}
              disabled={unavailable}
              placeholder={placeholder}
              autoComplete="off"
              className="min-h-[50px] min-w-0 flex-1 bg-transparent text-body2 text-default outline-none placeholder:text-subtitle disabled:cursor-default md:text-caption"
            />
          </div>
          <button
            type="button"
            onClick={onAdvancedSearch}
            disabled={unavailable || !onAdvancedSearch}
            className="min-h-11 shrink-0 cursor-pointer rounded-lg border border-[var(--text-color-subtitle)] px-2 text-body2 text-secondary outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-50 md:px-3"
          >
            상세검색
          </button>
        </div>
      </form>
    </section>
  );
}
