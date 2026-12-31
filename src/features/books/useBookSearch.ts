import { skipToken, useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { searchBooks, type BookSearchParams } from "./searchBooks";

const lastSearchKey = ["lastBookSearch"] as const;

export function useBookSearch() {
  const queryClient = useQueryClient();
  // 찜 목록에서 돌아올 때 마지막 검색 조건을 복원한다.
  const { data: params } = useQuery<BookSearchParams>({ queryKey: lastSearchKey, queryFn: skipToken });
  const listEndRef = useRef<HTMLDivElement>(null);
  const search = useInfiniteQuery({
    queryKey: ["books", params],
    queryFn: params ? ({ pageParam, signal }) => searchBooks(params, pageParam, signal) : skipToken,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });

  const { fetchNextPage, hasNextPage, isFetching, isFetchNextPageError, isPaused } = search;
  const canLoadMore = hasNextPage && !isFetching && !isFetchNextPageError && !isPaused;

  useEffect(() => {
    // 새 검색으로 구독이 바뀐 뒤에만 이전 결과를 비워 찜 탭에서 돌아올 때는 목록을 유지한다.
    if (params) queryClient.removeQueries({ queryKey: ["books"], type: "inactive" });
  }, [params, queryClient]);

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
    queryClient.setQueryData(lastSearchKey, next);
  }

  return { search, startSearch, listEndRef, params };
}
