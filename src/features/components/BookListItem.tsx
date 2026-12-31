"use client";

import { memo, useId, useRef } from "react";
import type { BookItem } from "@/features/books/book";
import { IconChevronDown } from "@/icons/common";
import { BookCover } from "./BookCover";
import { BookPrice } from "./BookPrice";
import { LikeButton } from "./LikeButton";

export interface BookListItemProps {
  book: BookItem;
  expanded: boolean;
  liked: boolean;
  onExpandedChange: (bookId: string | null, row: HTMLElement) => void;
  onLikeToggle: (book: BookItem) => void;
  onPurchase?: (book: BookItem) => void;
}

const actionClass = "min-h-12 cursor-pointer rounded-lg px-2 text-caption outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-50";

export const BookListItem = memo(function BookListItem({
  book,
  expanded,
  liked,
  onExpandedChange,
  onLikeToggle,
  onPurchase,
}: BookListItemProps) {
  const id = useId();
  const headingId = `${id}-title`;
  const detailsId = `${id}-details`;
  const rowRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  function toggleDetails() {
    if (!rowRef.current) return;
    onExpandedChange(expanded ? null : book.id, rowRef.current);
    toggleRef.current?.focus({ preventScroll: true });
  }

  const cover = (
    <div className={expanded ? "relative w-fit" : "relative row-span-2 w-fit md:row-span-1"}>
      <BookCover title={book.title} src={book.thumbnail} size={expanded ? "large" : "small"} />
      <div className={expanded ? "absolute -top-0.5 -right-0.5" : "absolute -top-3.5 -right-3.5 [&_svg]:size-4"}>
        <LikeButton liked={liked} onToggle={() => onLikeToggle(book)} bookTitle={book.title} />
      </div>
    </div>
  );
  const authors = book.authors.length ? book.authors : ["저자 정보 없음"];
  const price = <BookPrice price={book.price} salePrice={book.salePrice} detailed={expanded} />;
  const toggle = (
    <button
      type="button"
      aria-label={`${book.title} 상세 ${expanded ? "접기" : "보기"}`}
      aria-expanded={expanded}
      aria-controls={expanded ? detailsId : undefined}
      ref={toggleRef}
      onClick={toggleDetails}
      className={`${actionClass} flex w-full items-center justify-center gap-1 bg-secondary leading-5.5 text-secondary md:w-28.75`}
    >
      상세보기
      <IconChevronDown className={expanded ? "rotate-180" : undefined} />
    </button>
  );
  const purchase = (
    <button
      type="button"
      disabled={!onPurchase}
      onClick={() => onPurchase?.(book)}
      aria-label={`${book.title} 구매하기`}
      className={`${actionClass} w-full bg-primary leading-5 text-white`}
    >
      구매하기
    </button>
  );

  return (
    <article ref={rowRef} aria-labelledby={headingId} className="border-b border-default">
      {expanded ? (
        <div className="grid grid-cols-[126px_minmax(0,1fr)] gap-x-4 gap-y-6 py-6 md:grid-cols-[210px_minmax(0,1fr)_240px] md:gap-6 md:pr-4 md:pb-9.75 md:pl-4 lg:gap-8 lg:pl-13.5">
          {cover}
          <div className="contents md:block">
            <div className="flex min-w-0 flex-col gap-2 self-center md:items-start md:gap-4 md:pt-6 lg:flex-row lg:flex-wrap lg:items-center lg:gap-y-2">
              <h3 id={headingId} title={book.title} className="text-title3 leading-6.5 wrap-anywhere text-default">
                {book.title}
              </h3>
              <p className="flex max-w-full flex-wrap gap-x-1 text-body2 leading-5.5 text-secondary">
                {authors.map((author, index) => (
                  <span key={index} className="max-w-full wrap-anywhere break-keep">
                    {author}{index < authors.length - 1 && ", "}
                  </span>
                ))}
              </p>
            </div>
            <section id={detailsId} aria-label={`${book.title} 책 소개`} className="col-span-full md:mt-5">
              <h4 className="text-body2-bold leading-5 text-default">책 소개</h4>
              <p className="mt-3 max-w-90 text-body2 leading-6 whitespace-pre-line wrap-anywhere text-default md:text-small md:leading-4">
                {book.contents || "책 소개가 없습니다."}
              </p>
            </section>
          </div>
          <div className="col-span-full grid grid-cols-2 gap-x-3 gap-y-6 md:col-span-1 md:flex md:flex-col md:pt-0.5">
            <div className="order-3 md:order-1 md:self-end">{toggle}</div>
            <div className="order-1 col-span-full md:order-2 md:mt-auto">{price}</div>
            <div className="order-2 md:order-3">{purchase}</div>
          </div>
        </div>
      ) : (
        <div className="grid min-h-24.75 grid-cols-[48px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 py-5 md:grid-cols-[48px_minmax(0,1fr)_auto_238px] md:gap-6 md:px-4 md:py-3 lg:gap-12 lg:pl-12">
          {cover}
          <div className="flex min-w-0 flex-col gap-2 md:flex-row md:items-center md:gap-4">
            <h3 id={headingId} title={book.title} className="text-title3 leading-6 wrap-anywhere text-default md:truncate">
              {book.title}
            </h3>
            <p className="text-body2 leading-5 wrap-anywhere text-secondary md:max-w-1/2 md:shrink-0 md:truncate">
              {authors.join(", ")}
            </p>
          </div>
          <div className="col-start-2 md:col-auto md:pr-2">{price}</div>
          <div className="col-span-full grid grid-cols-2 gap-2 md:col-span-1">{purchase}{toggle}</div>
        </div>
      )}
    </article>
  );
});
