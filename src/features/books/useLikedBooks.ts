import { useMemo, useSyncExternalStore } from "react";
import { createStoredList } from "@/features/storedList";
import { parseBook, type BookItem } from "./book";

const likes = createStoredList("cdri-books:liked-books:v1", (items) =>
  items.map(parseBook).filter((book) => book !== null)
);
const emptyBooks: BookItem[] = [];

function removeLike(book: BookItem) {
  const books = likes.read().items;
  likes.write(books.filter((item) => item.id !== book.id));
}

function toggleLike(book: BookItem) {
  const books = likes.read().items;
  if (books.some((item) => item.id === book.id)) {
    removeLike(book);
  } else {
    likes.write([book, ...books]);
  }
}

export function useLikedBooks() {
  const snapshot = useSyncExternalStore(likes.subscribe, likes.read, () => null);
  const likedBooks = snapshot?.items ?? emptyBooks;
  const likedIds = useMemo(() => new Set(likedBooks.map((book) => book.id)), [likedBooks]);
  return {
    likedBooks,
    likedIds,
    toggleLike,
    removeLike,
    ready: snapshot !== null,
    likesSaveFailed: snapshot?.saved === false,
  };
}
