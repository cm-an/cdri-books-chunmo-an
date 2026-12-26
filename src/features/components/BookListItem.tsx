"use client";

import { memo, useId, useRef } from "react";
import { IconChevronDown } from "@/icons/common";
import { BookCover } from "./BookCover";
import { BookPrice } from "./BookPrice";
import { LikeButton } from "./LikeButton";

export interface BookItem {
  id: string;
  title: string;
  authors: readonly string[];
  thumbnail?: string;
  url?: string;
  contents?: string;
  price?: number | null;
  salePrice?: number | null;
}

export interface BookListItemProps {
  book: BookItem;
  expanded: boolean;
  liked: boolean;
  onExpandedChange: (expanded: boolean, bookId: string) => void;
  onLikeToggle?: (book: BookItem) => void;
  onPurchase?: (book: BookItem) => void;
  animateRemoval?: boolean;
  disabled?: boolean;
}

const actionClass = "min-h-12 cursor-pointer rounded-lg px-2 text-caption leading-5 outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-50";

export const BookListItem = memo(function BookListItem({
  book,
  expanded,
  liked,
  onExpandedChange,
  onLikeToggle,
  onPurchase,
  animateRemoval,
  disabled = false,
}: BookListItemProps) {
  const id = useId();
  const headingId = `${id}-title`;
  const detailsId = `${id}-details`;
  const toggleRef = useRef<HTMLButtonElement>(null);

  function toggleDetails() {
    onExpandedChange(!expanded, book.id);
    // 앞선 행이 접히면서 선택한 책이 화면 위로 밀려날 수 있다.
    requestAnimationFrame(() => {
      const row = toggleRef.current?.closest("article");
      if (row && row.getBoundingClientRect().top < 0) row.scrollIntoView({ block: "start" });
      toggleRef.current?.focus({ preventScroll: true });
    });
  }

  const toggle = (
    <button
      type="button"
      aria-label={`${book.title} 상세 ${expanded ? "접기" : "보기"}`}
      aria-expanded={expanded}
      aria-controls={expanded ? detailsId : undefined}
      disabled={disabled}
      ref={toggleRef}
      onClick={toggleDetails}
      className={`${actionClass} flex w-full items-center justify-center gap-1 bg-secondary text-secondary md:w-[115px]`}
    >
      상세보기
      <IconChevronDown className={expanded ? "rotate-180" : undefined} />
    </button>
  );
  const purchase = (
    <button
      type="button"
      disabled={disabled || !onPurchase}
      onClick={() => onPurchase?.(book)}
      aria-label={`${book.title} 구매하기`}
      className={`${actionClass} w-full bg-primary text-white`}
    >
      구매하기
    </button>
  );

  return (
    <article
      aria-labelledby={headingId}
      className={`grid border-b border-default ${expanded
        ? "grid-cols-[126px_minmax(0,1fr)] gap-x-4 gap-y-6 py-6 md:min-h-[344px] md:grid-cols-[210px_minmax(0,1fr)_240px] md:gap-6 md:pr-4 md:pb-[39px] md:pl-4 lg:gap-8 lg:pl-[54px]"
        : "min-h-[100px] grid-cols-[48px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 py-5 md:grid-cols-[48px_minmax(0,1fr)_auto_238px] md:gap-6 md:px-4 md:py-3 lg:gap-12 lg:pl-12"}`}
    >
      <div className={`relative w-fit ${expanded ? "" : "row-span-2 md:row-span-1"}`}>
        <BookCover title={book.title} src={book.thumbnail} size={expanded ? "large" : "small"} />
        {onLikeToggle && (
          <div className={expanded ? "absolute -top-0.5 -right-0.5" : "absolute -top-3.5 -right-3.5 [&_svg]:size-4"}>
            <LikeButton
              liked={liked}
              onToggle={() => onLikeToggle(book)}
              bookTitle={book.title}
              animateRemoval={animateRemoval}
              disabled={disabled}
            />
          </div>
        )}
      </div>
      <div className={expanded ? "contents md:block" : "min-w-0"}>
        <div className={`min-w-0 self-center ${expanded ? "md:pt-6" : ""}`}>
          <div className={`flex min-w-0 flex-col gap-2 md:gap-4 ${expanded
            ? "md:items-start lg:flex-row lg:items-center"
            : "md:flex-row md:items-center"}`}>
            <h3
              id={headingId}
              title={book.title}
              className={`text-title3 leading-6 wrap-anywhere text-default ${expanded ? "" : "md:truncate"}`}
            >
              {book.title}
            </h3>
            <p className={`text-body2 leading-5 wrap-anywhere text-secondary ${expanded ? "" : "md:max-w-1/2 md:shrink-0 md:truncate"}`}>
              {book.authors.join(", ") || "저자 정보 없음"}
            </p>
          </div>
        </div>
        {expanded && (
          <section id={detailsId} aria-label={`${book.title} 책 소개`} className="col-span-full md:mt-5">
            <h4 className="text-body2-bold leading-5 text-default">책 소개</h4>
            <p className="mt-3 max-w-[360px] text-body2 leading-6 whitespace-pre-line wrap-anywhere text-default md:text-small md:leading-4">
              {book.contents?.trim() || "책 소개가 없습니다."}
            </p>
          </section>
        )}
      </div>
      {expanded ? (
        <div className="col-span-full grid grid-cols-2 gap-x-3 gap-y-6 md:col-span-1 md:flex md:flex-col md:pt-0.5">
          <div className="order-3 md:order-1 md:self-end">{toggle}</div>
          <div className="order-1 col-span-full md:order-2 md:mt-auto md:mb-1">
            <BookPrice price={book.price} salePrice={book.salePrice} detailed />
          </div>
          <div className="order-2 md:order-3">{purchase}</div>
        </div>
      ) : (
        <>
          <div className="col-start-2 md:col-auto md:pr-2"><BookPrice price={book.price} salePrice={book.salePrice} /></div>
          <div className="col-span-full grid grid-cols-2 gap-2 md:col-span-1">{purchase}{toggle}</div>
        </>
      )}
    </article>
  );
});
