import { skipToken, useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { searchBooks, type BookSearchParams } from "./searchBooks";

export function useBookSearch() {
  const [params, setParams] = useState<BookSearchParams | null>(null);
  const queryClient = useQueryClient();
  const listEndRef = useRef<HTMLDivElement>(null);
  const search = useInfiniteQuery({
    queryKey: ["books", params],
    queryFn: params ? ({ pageParam, signal }) => searchBooks(params, pageParam, signal) : skipToken,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });

  const { fetchNextPage, hasNextPage, isFetching, isFetchNextPageError, isPaused } = search;
  const canLoadMore = hasNextPage && !isFetching && !isFetchNextPageError && !isPaused;

  useEffect(() => {
    const end = listEndRef.current;
    if (!end || !canLoadMore) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && end === listEndRef.current) {
        observer.disconnect();
        void fetchNextPage({ cancelRefetch: false });
      }
    }, { rootMargin: "0px 0px 100px" });

    observer.observe(end);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage, search.data?.pages.length]);

  function startSearch(next: BookSearchParams) {
    // 같은 조건으로 다시 검색해도 이전에 불러온 페이지 전체를 재요청하지 않는다.
    void queryClient.resetQueries({ queryKey: ["books", next], exact: true });
    setParams(next);
  }

  return { search, startSearch, listEndRef };
}
