"use client";

import { useEffect, useRef, useState } from "react";
import { BookList } from "@/features/books/BookList";
import { useLikedBooks } from "@/features/books/useLikedBooks";
import { EmptyState, SearchResultCount, SiteHeader, StorageNotice } from "@/features/components";

const PAGE_SIZE = 10;

export default function LikedBooksPage() {
  const { likedBooks, likedIds, removeLike, ready, likesSaveFailed } = useLikedBooks();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const stickyHeaderRef = useRef<HTMLDivElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const hasMore = visibleCount < likedBooks.length;

  useEffect(() => {
    const end = listEndRef.current;
    if (!end || !hasMore) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setVisibleCount(visibleCount + PAGE_SIZE);
    }, { rootMargin: "0px 0px 100px" });

    observer.observe(end);
    return () => observer.disconnect();
  }, [hasMore, visibleCount]);

  return (
    <>
      <div ref={stickyHeaderRef} className="sticky top-0 z-10 bg-default">
        <SiteHeader activeTab="liked" />
        <div className="mx-auto max-w-252 px-5 pt-14 pb-3 md:px-6 md:pt-20 [@media(max-height:30rem)]:pt-2">
          <h1 id="liked-title" className="text-title2 leading-8 text-[#1A1E27]">내가 찜한 책</h1>
          <div className="mt-3 min-h-6" aria-live="polite">
            {ready && <SearchResultCount label="찜한 책" total={likedBooks.length} />}
          </div>
        </div>
      </div>
      <main aria-labelledby="liked-title" className="mx-auto max-w-252 px-5 pb-16 md:px-6">
        {likesSaveFailed && <StorageNotice name="찜 목록" />}
        {ready && likedBooks.length === 0 && (
          <div className="mt-17 md:mt-26.25 md:pl-15">
            <EmptyState message="찜한 책이 없습니다." />
          </div>
        )}
        {likedBooks.length > 0 && (
          <section aria-label="찜한 책 목록" className="mt-3 md:relative md:-left-1 md:mt-6 [&_button]:scroll-mt-64">
            <BookList
              books={likedBooks.slice(0, visibleCount)}
              likedIds={likedIds}
              onLikeToggle={removeLike}
              stickyHeaderRef={stickyHeaderRef}
            />
            {hasMore && <div ref={listEndRef} aria-hidden="true" className="h-px" />}
          </section>
        )}
      </main>
    </>
  );
}
