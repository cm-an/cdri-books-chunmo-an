import { useState } from "react";
import type { BookItem } from "@/features/components";

const STORAGE_KEY = "cdri-books:liked-books:v1";

function readLikedBooks(): BookItem[] {
  if (typeof window === "undefined") return [];
  try {
    const books = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(books) ? books.filter((book) => typeof book?.id === "string") : [];
  } catch {
    return [];
  }
}

export function useLikedBooks() {
  const [likedBooks, setLikedBooks] = useState(readLikedBooks);
  const likedIds = new Set(likedBooks.map((book) => book.id));

  function toggleLike(book: BookItem) {
    const next = likedIds.has(book.id)
      ? likedBooks.filter((item) => item.id !== book.id)
      : [book, ...likedBooks];
    setLikedBooks(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // 저장 공간이 부족하거나 차단된 경우 현재 화면에서만 유지한다.
    }
  }

  return { likedIds, toggleLike };
}
