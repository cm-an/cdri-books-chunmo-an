import { useCallback, useState } from "react";
import { BookListItem, type BookItem } from "@/features/components";

interface BookListProps {
  books: BookItem[];
  likedIds: Set<string>;
  onLikeToggle: (book: BookItem) => void;
  animateRemoval?: boolean;
}

function openPurchasePage({ url }: BookItem) {
  if (url) window.open(url, "_blank", "noopener,noreferrer");
}

export function BookList({ books, likedIds, onLikeToggle, animateRemoval }: BookListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const handleExpandedChange = useCallback((open: boolean, bookId: string) => {
    setExpandedId(open ? bookId : null);
  }, []);

  return books.map((book) => (
    <BookListItem
      key={book.id}
      book={book}
      expanded={expandedId === book.id}
      onExpandedChange={handleExpandedChange}
      liked={likedIds.has(book.id)}
      onLikeToggle={onLikeToggle}
      animateRemoval={animateRemoval}
      onPurchase={/^https?:\/\//i.test(book.url ?? "") ? openPurchasePage : undefined}
    />
  ));
}
