import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  const likedIds = useMemo(() => new Set(likedBooks.map((book) => book.id)), [likedBooks]);
  const hasChanged = useRef(false);

  const toggleLike = useCallback((book: BookItem) => {
    hasChanged.current = true;
    setLikedBooks((previous) => {
      const liked = previous.some((item) => item.id === book.id);
      return liked ? previous.filter((item) => item.id !== book.id) : [book, ...previous];
    });
  }, []);

  useEffect(() => {
    if (!hasChanged.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(likedBooks));
    } catch {
      // 저장 공간이 부족하거나 차단된 경우 현재 화면에서만 유지한다.
    }
  }, [likedBooks]);

  return { likedIds, toggleLike };
}
