"use client";

import Image from "next/image";
import { useCallback, useMemo, useState } from "react";
import {
  BookListItem,
  EmptyState,
  SearchBar,
  SearchResultCount,
  SiteHeader,
  useSearchHistory,
  type BookItem,
  type SearchHistoryItem,
} from "@/features/components";
import { bookSearchParams } from "./searchBooks";
import { useBookSearch } from "./useBookSearch";
import { useLikedBooks } from "./useLikedBooks";

function openPurchasePage({ url }: BookItem) {
  if (url) window.open(url, "_blank", "noopener,noreferrer");
}

export function BookSearchPage() {
  const [input, setInput] = useState("");
  const { search, startSearch, listEndRef } = useBookSearch();
  const { likedIds, toggleLike } = useLikedBooks();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { history, addHistory, removeHistory } = useSearchHistory();

  const pages = search.data?.pages;
  const books = useMemo(() => {
    const results = pages?.flatMap((page) => page.books) ?? [];
    const byId = new Map(results.map((book) => [book.id, book]));
    return Array.from(byId.values());
  }, [pages]);
  const hasBooks = books.length > 0;
  const showError = !pages && (search.isError || search.isPaused);
  const showResults = !search.isLoading && !showError;

  const handleExpandedChange = useCallback((open: boolean, bookId: string) => {
    setExpandedId(open ? bookId : null);
  }, []);

  function submit(item: SearchHistoryItem) {
    const next = bookSearchParams(item);
    setInput(next.query);
    setExpandedId(null);
    addHistory(item);
    startSearch(next);
  }

  return (
    <>
      <SiteHeader activeTab="search" />
      <main className={`mx-auto max-w-[1008px] px-5 pt-14 pb-16 md:px-6 ${hasBooks ? "md:pt-[76px]" : "md:pt-[104px]"}`}>
        <div className={hasBooks ? "" : "md:pl-9"}>
          <SearchBar
            headingAs="h1"
            placeholder="검색어를 입력하세요"
            value={input}
            onValueChange={setInput}
            onSearch={submit}
            onAdvancedSearch={submit}
            history={history}
            onHistoryRemove={removeHistory}
            loading={search.isLoading}
          />
        </div>

        <section aria-label="도서 검색 결과" className="mt-[25px]" aria-busy={search.isFetching}>
          <div aria-live="polite" className={`text-caption leading-6 text-secondary ${hasBooks ? "" : "md:pl-9"}`}>
            {search.isLoading && <p>도서를 검색하고 있습니다.</p>}
            {showError && <p>도서를 불러오지 못했습니다. 잠시 후 다시 검색해 주세요.</p>}
            {showResults && <SearchResultCount total={pages?.[0].total ?? 0} />}
          </div>
          {showResults && !hasBooks && (
            <div className="mt-20 md:mt-[120px] md:pl-[60px]">
              <EmptyState
                illustration={
                  <Image src="/images/icon_book.png" alt="" width={80} height={80} unoptimized className="md:relative md:-left-px" />
                }
              />
            </div>
          )}
          {hasBooks && (
            <div className="mt-6 md:mt-9">
              {books.map((book) => (
                <BookListItem
                  key={book.id}
                  book={book}
                  expanded={expandedId === book.id}
                  onExpandedChange={handleExpandedChange}
                  liked={likedIds.has(book.id)}
                  onLikeToggle={toggleLike}
                  onPurchase={/^https?:\/\//i.test(book.url) ? openPurchasePage : undefined}
                />
              ))}
              {search.hasNextPage && <div ref={listEndRef} aria-hidden="true" className="h-px" />}
              <div role="status" className="text-center text-body2 leading-6 text-secondary">
                {search.isFetchingNextPage && <p className="pt-6">도서를 더 불러오고 있습니다.</p>}
                {search.isPaused && <p className="pt-6">네트워크 연결을 기다리고 있습니다.</p>}
                {search.isFetchNextPageError && (
                  <div className="pt-6">
                    도서를 더 불러오지 못했습니다.
                    <button
                      type="button"
                      className="ml-3 min-h-11 cursor-pointer px-2 text-primary underline"
                      onClick={() => void search.fetchNextPage({ cancelRefetch: false })}
                    >
                      다시 시도
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
