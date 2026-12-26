"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  EmptyState,
  SearchBar,
  SearchResultCount,
  SiteHeader,
  StorageNotice,
  useSearchHistory,
  type SearchHistoryItem,
} from "@/features/components";
import { BookList } from "./BookList";
import { bookSearchParams } from "./searchBooks";
import { useBookSearch } from "./useBookSearch";
import { useLikedBooks } from "./useLikedBooks";

export function BookSearchPage() {
  const { search, startSearch, listEndRef, params } = useBookSearch();
  const [input, setInput] = useState(params?.target ? "" : params?.query ?? "");
  const { likedIds, toggleLike, likesSaveFailed } = useLikedBooks();
  const { history, addHistory, removeHistory, historySaveFailed } = useSearchHistory();

  const pages = search.data?.pages;
  const books = useMemo(() => {
    const results = pages?.flatMap((page) => page.books) ?? [];
    const byId = new Map(results.map((book) => [book.id, book]));
    return Array.from(byId.values());
  }, [pages]);
  const hasBooks = books.length > 0;
  const showError = !pages && (search.isError || search.isPaused);
  const showResults = !search.isLoading && !showError;

  function submit(item: SearchHistoryItem) {
    addHistory(item);
    startSearch(bookSearchParams(item));
  }

  return (
    <>
      <SiteHeader activeTab="search" />
      <main className={`mx-auto max-w-[1008px] px-5 pt-14 pb-16 md:px-6 ${hasBooks ? "md:pt-[76px]" : "md:pt-[104px]"}`}>
        <div className={hasBooks ? "" : "md:pl-9"}>
          <SearchBar
            value={input}
            onValueChange={setInput}
            onSearch={submit}
            history={history}
            onHistoryRemove={removeHistory}
            loading={search.isLoading}
          />
          {historySaveFailed && <StorageNotice name="검색 기록" />}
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
          {likesSaveFailed && <StorageNotice name="찜 목록" />}
          {hasBooks && (
            <div className="mt-6 md:mt-9">
              <BookList books={books} likedIds={likedIds} onLikeToggle={toggleLike} />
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
