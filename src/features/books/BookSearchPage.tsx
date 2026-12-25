"use client";

import { skipToken, useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";
import {
  BookListItem,
  EmptyState,
  SearchBar,
  SearchResultCount,
  SiteHeader,
  useSearchHistory,
  type SearchHistoryItem,
} from "@/features/components";
import { bookSearchParams, searchBooks, type BookSearchParams } from "./searchBooks";

export function BookSearchPage() {
  const [input, setInput] = useState("");
  const [params, setParams] = useState<BookSearchParams | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { history, addHistory, removeHistory } = useSearchHistory();
  const search = useQuery({
    queryKey: ["books", params],
    queryFn: params ? ({ signal }) => searchBooks(params, signal) : skipToken,
    refetchOnWindowFocus: false,
    retry: false,
  });

  const books = search.data?.books ?? [];
  const showError = search.isError || search.isPaused;
  const showResults = !search.isFetching && !showError;

  function submit(item: SearchHistoryItem) {
    const next = bookSearchParams(item);
    setInput(next.query);
    setExpandedId(null);
    addHistory(item);
    if (params?.query === next.query && params.target === next.target) {
      void search.refetch();
    } else {
      setParams(next);
    }
  }

  return (
    <>
      <SiteHeader activeTab="search" />
      <main className="mx-auto max-w-[1008px] px-5 pt-14 pb-16 md:px-6 md:pt-[104px]">
        <div className="md:pl-9">
          <SearchBar
            headingAs="h1"
            placeholder="검색어를 입력하세요"
            value={input}
            onValueChange={setInput}
            onSearch={submit}
            onAdvancedSearch={submit}
            history={history}
            onHistoryRemove={removeHistory}
            loading={search.isFetching}
          />
        </div>

        <section aria-label="도서 검색 결과" className="mt-[25px]" aria-busy={search.isFetching}>
          <div aria-live="polite" className="text-caption leading-6 text-secondary md:pl-9">
            {search.isFetching && <p>도서를 검색하고 있습니다.</p>}
            {showError && <p>도서를 불러오지 못했습니다. 잠시 후 다시 검색해 주세요.</p>}
            {showResults && <SearchResultCount total={search.data?.total ?? 0} />}
          </div>
          {showResults && books.length === 0 && (
            <div className="mt-20 md:mt-[120px] md:pl-[60px]">
              <EmptyState
                illustration={
                  <Image src="/images/icon_book.png" alt="" width={80} height={80} unoptimized className="md:relative md:-left-px" />
                }
              />
            </div>
          )}
          {showResults && books.length > 0 && (
            <div className="mt-6">
              {books.map((book) => (
                <BookListItem
                  key={book.id}
                  book={book}
                  expanded={expandedId === book.id}
                  onExpandedChange={(open) => setExpandedId(open ? book.id : null)}
                  liked={false}
                  onPurchase={/^https?:\/\//i.test(book.url)
                    ? () => window.open(book.url, "_blank", "noopener,noreferrer")
                    : undefined}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
