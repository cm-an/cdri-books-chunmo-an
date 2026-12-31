import { memo, useCallback, useState, type RefObject } from "react";
import { BookListItem } from "@/features/components";
import type { BookItem } from "./book";

interface BookListProps {
  books: BookItem[];
  likedIds: Set<string>;
  onLikeToggle: (book: BookItem) => void;
  stickyHeaderRef?: RefObject<HTMLElement | null>;
}

function openPurchasePage({ url }: BookItem) {
  window.open(url, "_blank", "noopener,noreferrer");
}

export const BookList = memo(function BookList({ books, likedIds, onLikeToggle, stickyHeaderRef }: BookListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const keepRowVisible = useCallback((row: HTMLElement) => {
    const headerBottom = stickyHeaderRef?.current?.getBoundingClientRect().bottom ?? 0;
    const offset = row.getBoundingClientRect().top - headerBottom;
    if (offset < 0) window.scrollBy(0, offset);
  }, [stickyHeaderRef]);

  return books.map((book) => (
    <BookListItem
      key={book.id}
      book={book}
      expanded={expandedId === book.id}
      onExpandedChange={setExpandedId}
      onToggleEnd={keepRowVisible}
      liked={likedIds.has(book.id)}
      onLikeToggle={onLikeToggle}
      onPurchase={/^https?:\/\//i.test(book.url) ? openPurchasePage : undefined}
    />
  ));
});
