"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BookList } from "@/features/books/BookList";
import { useLikedBooks } from "@/features/books/useLikedBooks";
import { EmptyState, SearchResultCount, SiteHeader, StorageNotice } from "@/features/components";

const PAGE_SIZE = 10;

export default function LikedBooksPage() {
  const { likedBooks, likedIds, removeLike, ready, likesSaveFailed } = useLikedBooks();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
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
      <SiteHeader activeTab="liked" />
      <main className="mx-auto max-w-[1008px] px-5 pt-14 pb-16 md:px-6 md:pt-[76px]">
        <h1 className="text-title2 leading-8 text-[#1A1E27]">내가 찜한 책</h1>
        <div className="mt-3 min-h-6" aria-live="polite">
          {ready && <SearchResultCount label="찜한 책" total={likedBooks.length} />}
        </div>
        {likesSaveFailed && <StorageNotice name="찜 목록" />}
        {ready && likedBooks.length === 0 && (
          <div className="mt-20 md:mt-[117px] md:pl-[60px]">
            <EmptyState
              message="찜한 책이 없습니다."
              illustration={
                <Image src="/images/icon_book.png" alt="" width={80} height={80} unoptimized className="md:relative md:-left-px" />
              }
            />
          </div>
        )}
        {likedBooks.length > 0 && (
          <section aria-label="찜한 책 목록" className="mt-6 md:relative md:-left-1 md:mt-9">
            <BookList
              books={likedBooks.slice(0, visibleCount)}
              likedIds={likedIds}
              onLikeToggle={removeLike}
            />
            {hasMore && <div ref={listEndRef} aria-hidden="true" className="h-px" />}
          </section>
        )}
      </main>
    </>
  );
}
