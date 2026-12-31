import { memo, useCallback, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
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

function animateRows(rows: HTMLElement[], update: () => void) {
  // 연속 클릭해도 높이가 튀지 않도록 애니메이션을 취소하기 전에 현재 높이를 잰다.
  const startHeights = rows.map((row) => row.getBoundingClientRect().height);
  for (const row of rows) {
    for (const animation of row.getAnimations()) animation.cancel();
  }

  // 새 레이아웃을 바로 반영해야 책 소개 길이에 맞는 높이를 잴 수 있다.
  flushSync(update);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return [];

  return rows.map((row, index) => {
    const endHeight = row.getBoundingClientRect().height;
    return row.animate(
      [
        { height: `${startHeights[index]}px`, overflow: "clip", opacity: 0.75 },
        { height: `${endHeight}px`, overflow: "clip", opacity: 1 },
      ],
      { duration: 260, easing: "cubic-bezier(0.2, 0, 0, 1)" },
    );
  });
}

export const BookList = memo(function BookList({ books, likedIds, onLikeToggle, stickyHeaderRef }: BookListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const expandedRow = useRef<HTMLElement | null>(null);

  const handleExpandedChange = useCallback((bookId: string | null, row: HTMLElement) => {
    const previous = expandedRow.current;
    const rows = [row];
    if (previous?.isConnected && previous !== row) rows.push(previous);
    expandedRow.current = bookId ? row : null;
    const [selectedRowAnimation] = animateRows(rows, () => setExpandedId(bookId));

    // 이전 행이 접힐 때 선택한 책이 고정 영역 뒤로 밀리면 다시 보여준다.
    function keepRowVisible() {
      const headerBottom = stickyHeaderRef?.current?.getBoundingClientRect().bottom ?? 0;
      const offset = row.getBoundingClientRect().top - headerBottom;
      if (offset < 0) window.scrollBy(0, offset);
    }
    if (selectedRowAnimation) selectedRowAnimation.onfinish = keepRowVisible;
    else keepRowVisible();
  }, [stickyHeaderRef]);

  return books.map((book) => (
    <BookListItem
      key={book.id}
      book={book}
      expanded={expandedId === book.id}
      onExpandedChange={handleExpandedChange}
      liked={likedIds.has(book.id)}
      onLikeToggle={onLikeToggle}
      onPurchase={/^https?:\/\//i.test(book.url) ? openPurchasePage : undefined}
    />
  ));
});
