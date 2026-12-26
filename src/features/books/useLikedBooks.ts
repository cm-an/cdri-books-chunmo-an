import { useMemo, useSyncExternalStore } from "react";
import type { BookItem } from "@/features/components";

const STORAGE_KEY = "cdri-books:liked-books:v1";
const CHANGE_EVENT = "cdri-books:liked-books-updated";
let memoryFallback: string | undefined;

function readLikedBooks() {
  if (memoryFallback !== undefined) return memoryFallback;
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function parseLikedBooks(value: string): BookItem[] {
  try {
    const books = JSON.parse(value);
    if (!Array.isArray(books)) return [];
    return books.filter((book) =>
      typeof book?.id === "string" && typeof book.title === "string" && Array.isArray(book.authors)
    );
  } catch {
    return [];
  }
}

function saveLikedBooks(books: BookItem[]) {
  const serialized = JSON.stringify(books);
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
    memoryFallback = undefined;
  } catch {
    memoryFallback = serialized;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  function handleStorage(event: StorageEvent) {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    memoryFallback = undefined;
    onChange();
  }
  window.addEventListener("storage", handleStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function removeLike(book: BookItem, books = parseLikedBooks(readLikedBooks())) {
  saveLikedBooks(books.filter((item) => item.id !== book.id));
}

function toggleLike(book: BookItem) {
  const books = parseLikedBooks(readLikedBooks());
  if (books.some((item) => item.id === book.id)) {
    removeLike(book, books);
  } else {
    saveLikedBooks([book, ...books]);
  }
}

export function useLikedBooks() {
  const serialized = useSyncExternalStore(subscribe, readLikedBooks, () => null);
  const likedBooks = useMemo(() => parseLikedBooks(serialized ?? "[]"), [serialized]);
  const likedIds = useMemo(() => new Set(likedBooks.map((book) => book.id)), [likedBooks]);
  return { likedBooks, likedIds, toggleLike, removeLike, ready: serialized !== null };
}
