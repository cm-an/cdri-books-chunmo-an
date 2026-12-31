"use client";

import { memo, useEffect, useId, useRef, useState, type TransitionEvent } from "react";
import type { BookItem } from "@/features/books/book";
import { IconChevronDown } from "@/icons/common";
import { BookCover } from "./BookCover";
import { BookPrice } from "./BookPrice";
import { LikeButton } from "./LikeButton";

export interface BookListItemProps {
  book: BookItem;
  expanded: boolean;
  liked: boolean;
  onExpandedChange: (bookId: string | null) => void;
  onToggleEnd: (row: HTMLElement) => void;
  onLikeToggle: (book: BookItem) => void;
  onPurchase?: (book: BookItem) => void;
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const actionClass = "min-h-12 cursor-pointer rounded-lg px-2 text-caption antialiased outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-50";

export const BookListItem = memo(function BookListItem({
  book,
  expanded,
  liked,
  onExpandedChange,
  onToggleEnd,
  onLikeToggle,
  onPurchase,
}: BookListItemProps) {
  const detailsId = useId();
  const rowRef = useRef<HTMLElement>(null);
  const authors = book.authors.length ? book.authors : ["저자 정보 없음"];

  // 접는 동안에는 책 소개를 남겨 둬야 행 높이가 서서히 줄어든다.
  const [keepDetailsMounted, setKeepDetailsMounted] = useState(false);
  const showDetails = expanded || keepDetailsMounted;

  useEffect(() => {
    if (!showDetails) return;
    const motion = window.matchMedia(reducedMotionQuery);
    const handleChange = () => setKeepDetailsMounted(!motion.matches);
    motion.addEventListener("change", handleChange);
    return () => motion.removeEventListener("change", handleChange);
  }, [showDetails]);

  function toggleDetails() {
    onExpandedChange(expanded ? null : book.id);

    // 동작 줄이기를 켜면 transitionend가 발생하지 않는다.
    if (!window.matchMedia(reducedMotionQuery).matches) return;
    requestAnimationFrame(() => {
      if (rowRef.current) onToggleEnd(rowRef.current);
    });
  }

  function handleTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (!expanded) setKeepDetailsMounted(false);

    const row = rowRef.current;
    if (row && (expanded || row.matches(":focus-within"))) onToggleEnd(row);
  }

  const heart = <LikeButton liked={liked} onToggle={() => onLikeToggle(book)} bookTitle={book.title} />;
  const purchase = (
    <button
      type="button"
      disabled={!onPurchase}
      onClick={() => onPurchase?.(book)}
      aria-label={`${book.title} 구매하기`}
      className={`${actionClass} w-full bg-primary text-white ${showDetails ? "leading-6" : ""}`}
    >
      구매하기
    </button>
  );

  const summary = (
    <div
      inert={showDetails}
      className={`col-start-1 row-start-1 grid min-h-24.75 grid-cols-[48px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 self-start py-5 md:grid-cols-[48px_minmax(0,1fr)_auto_238px] md:gap-6 md:px-4 md:py-3 lg:gap-12 lg:pl-12 ${showDetails ? "invisible" : ""}`}
    >
      <div className="relative row-span-2 w-fit md:row-span-1">
        <BookCover title={book.title} src={book.thumbnail} />
        <div className="absolute -top-3.5 -right-3.5 [&_svg]:size-4">{!showDetails && heart}</div>
      </div>
      <div className="flex min-w-0 flex-col gap-2 md:flex-row md:items-center md:gap-4">
        <h3 title={book.title} className="text-title3 wrap-anywhere text-default md:truncate">
          {book.title}
        </h3>
        <p className="text-body2 wrap-anywhere text-secondary md:max-w-1/2 md:shrink-0 md:truncate">
          {authors.join(", ")}
        </p>
      </div>
      <div className="col-start-2 md:col-auto md:pr-2">
        <BookPrice price={book.price} salePrice={book.salePrice} />
      </div>
      <div className="col-span-full grid min-h-12 grid-cols-2 gap-2 md:col-span-1">{!showDetails && purchase}</div>
    </div>
  );

  const details = showDetails && (
    <div className="grid grid-cols-[126px_minmax(0,1fr)] gap-x-4 gap-y-6 py-6 md:grid-cols-[210px_minmax(0,1fr)_240px] md:gap-6 md:pr-4 md:pb-9.75 md:pl-4 lg:gap-8 lg:pl-13.5">
      <div className="relative w-fit">
        <BookCover title={book.title} src={book.thumbnail} size="large" />
        <div className="absolute -top-0.5 -right-0.5">{heart}</div>
      </div>
      <div className="contents md:block">
        <div className="flex min-w-0 flex-col gap-2 self-center md:items-start md:gap-4 md:pt-6 lg:flex-row lg:flex-wrap lg:items-center lg:gap-y-2">
          <h3 className="text-title3 leading-6.5 wrap-anywhere text-default">{book.title}</h3>
          <p className="flex max-w-full flex-wrap gap-x-1 text-body2 leading-5.5 text-secondary">
            {authors.map((author, index) => (
              <span key={index} className="max-w-full wrap-anywhere break-keep">
                {author}{index < authors.length - 1 && ", "}
              </span>
            ))}
          </p>
        </div>
        <section aria-label={`${book.title} 책 소개`} className="col-span-full md:mt-5">
          <h4 className="text-body2-bold leading-6.5 text-default">책 소개</h4>
          <p className="mt-3 max-w-90 text-body2 leading-6 whitespace-pre-line wrap-anywhere text-default md:text-small md:leading-4">
            {book.contents || "책 소개가 없습니다."}
          </p>
        </section>
      </div>
      <div className="col-span-full grid grid-cols-2 gap-x-2 gap-y-6 md:col-span-1 md:flex md:flex-col md:justify-end md:pt-18">
        <div className="col-span-full">
          <BookPrice price={book.price} salePrice={book.salePrice} detailed />
        </div>
        {purchase}
      </div>
    </div>
  );

  return (
    <article ref={rowRef} aria-label={book.title} className="relative grid grid-cols-1 overflow-clip border-b border-default">
      {/* 접힌 행이 차지하는 높이를 유지하고 같은 자리에 상세 내용을 펼친다. */}
      {summary}

      <div
        id={detailsId}
        inert={!expanded}
        className={`col-start-1 row-start-1 grid self-start transition-[grid-template-rows] duration-250 ease-in-out motion-reduce:transition-none ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
        onTransitionRun={() => setKeepDetailsMounted(true)}
        onTransitionEnd={handleTransitionEnd}
      >
        <div className="min-h-0">{details}</div>
      </div>
      <button
        type="button"
        aria-label={`${book.title} 상세 ${expanded ? "접기" : "보기"}`}
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={toggleDetails}
        className={`${actionClass} absolute right-0 flex w-[calc(50%-0.25rem)] items-center justify-center gap-1 bg-secondary text-secondary md:top-6.5 md:right-4 md:bottom-auto md:w-28.75 ${showDetails ? "bottom-6 leading-5.5" : "bottom-5"}`}
      >
        상세보기
        <IconChevronDown className={`transition-transform duration-250 ease-in-out motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} />
      </button>
    </article>
  );
});
