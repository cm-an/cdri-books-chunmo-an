"use client";

import { useId } from "react";
import { BookCover } from "./BookCover";
import { BookPrice } from "./BookPrice";
import { LikeButton } from "./LikeButton";

export interface BookItem {
  id: string;
  title: string;
  authors: readonly string[];
  thumbnail?: string;
  contents?: string;
  price?: number | null;
  salePrice?: number | null;
}

export interface BookListItemProps {
  book: BookItem;
  expanded: boolean;
  liked: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onLikeToggle?: () => void;
  onPurchase?: (book: BookItem) => void;
  disabled?: boolean;
}

const actionClass = "min-h-12 cursor-pointer rounded-lg px-4 text-caption leading-5 outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-50 md:px-6";

export function BookListItem({ book, expanded, liked, onExpandedChange, onLikeToggle, onPurchase, disabled = false }: BookListItemProps) {
  const id = useId();
  const headingId = `${id}-title`;
  const detailsId = `${id}-details`;
  const toggle = (
    <button
      type="button"
      aria-label={`${book.title} 상세 ${expanded ? "접기" : "보기"}`}
      aria-expanded={expanded}
      aria-controls={detailsId}
      disabled={disabled}
      onClick={() => onExpandedChange(!expanded)}
      className={`${actionClass} bg-secondary text-secondary`}
    >
      {expanded ? "상세접기" : "상세보기"}
    </button>
  );
  const purchase = (
    <button
      type="button"
      disabled={disabled || !onPurchase}
      onClick={() => onPurchase?.(book)}
      aria-label={`${book.title} 구매하기`}
      className={`${actionClass} bg-primary text-white`}
    >
      구매하기
    </button>
  );

  return (
    <article
      aria-labelledby={headingId}
      className={`grid border-b border-default ${expanded
        ? "grid-cols-[126px_minmax(0,1fr)] gap-x-4 gap-y-6 py-6 md:min-h-[344px] md:grid-cols-[210px_minmax(0,1fr)_240px] md:gap-8 md:p-8"
        : "min-h-[100px] grid-cols-[48px_minmax(0,1fr)] items-center gap-x-4 gap-y-5 py-6 md:grid-cols-[48px_minmax(0,1fr)_auto_auto] md:gap-6 md:px-8 md:py-4"}`}
    >
      <div className="relative w-fit self-start md:self-auto">
        <BookCover title={book.title} src={book.thumbnail} size={expanded ? "large" : "small"} />
        {onLikeToggle && (
          <div className="absolute -top-2 -right-2">
            <LikeButton liked={liked} onToggle={onLikeToggle} bookTitle={book.title} disabled={disabled} />
          </div>
        )}
      </div>
      <div className={expanded ? "contents md:block" : "min-w-0"}>
        <div className={`min-w-0 self-center ${expanded ? "md:pt-6" : ""}`}>
          <div className="flex min-w-0 flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:gap-4">
            <h3 id={headingId} className="text-title3 leading-6 break-words text-default">{book.title}</h3>
            <p className="text-body2 leading-5 break-words text-secondary">{book.authors.join(", ") || "저자 정보 없음"}</p>
          </div>
        </div>
        <section id={detailsId} hidden={!expanded} aria-label={`${book.title} 책 소개`} className="col-span-full md:mt-8">
          <h4 className="text-body2-bold leading-5 text-default">책 소개</h4>
          <p className="mt-4 text-body2 leading-6 whitespace-pre-line break-words text-default md:text-small md:leading-4">
            {book.contents?.trim() || "책 소개가 없습니다."}
          </p>
        </section>
      </div>
      {expanded ? (
        <div className="col-span-full grid grid-cols-2 gap-x-3 gap-y-6 md:col-span-1 md:flex md:flex-col">
          <div className="order-3 md:order-1 md:self-end">{toggle}</div>
          <div className="order-1 col-span-full md:order-2 md:mt-auto md:mb-1">
            <BookPrice price={book.price} salePrice={book.salePrice} detailed />
          </div>
          <div className="order-2 [&>button]:w-full md:order-3">{purchase}</div>
        </div>
      ) : (
        <>
          <div className="col-start-2 md:col-auto"><BookPrice price={book.price} salePrice={book.salePrice} /></div>
          <div className="col-span-full grid grid-cols-2 gap-2 md:col-span-1 md:flex">{purchase}{toggle}</div>
        </>
      )}
    </article>
  );
}
