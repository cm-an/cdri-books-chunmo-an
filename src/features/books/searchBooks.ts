import type { SearchHistoryItem } from "@/features/components";

export interface BookSearchParams {
  query: string;
  target?: "title" | "person" | "publisher";
}

export function bookSearchParams(item: SearchHistoryItem): BookSearchParams {
  if (typeof item === "string") return { query: item };
  return { query: item.query, target: item.field === "author" ? "person" : item.field };
}

interface BookDocument {
  title: string;
  isbn: string;
  authors: string[];
  contents: string;
  price: number;
  sale_price: number;
  thumbnail: string;
  url: string;
}

export async function searchBooks(params: BookSearchParams, page: number, signal: AbortSignal) {
  const search = new URLSearchParams({ query: params.query, page: String(page) });
  if (params.target) search.set("target", params.target);
  const response = await fetch(`/api/books?${search}`, { signal });
  if (!response.ok) throw new Error("도서 검색에 실패했습니다.");

  const data: { meta: { total_count: number; is_end: boolean }; documents: BookDocument[] } = await response.json();
  const total = data.meta?.total_count;
  if (
    !Number.isInteger(total) ||
    !Array.isArray(data.documents) ||
    total < data.documents.length ||
    typeof data.meta.is_end !== "boolean"
  ) {
    throw new Error("검색 결과를 확인할 수 없습니다.");
  }
  if (page === 1 && total > 0 && data.documents.length === 0) {
    throw new Error("검색 결과가 누락되었습니다.");
  }

  const books = data.documents.map((doc) => ({
    id: doc.isbn?.trim() || doc.url,
    title: doc.title,
    authors: doc.authors,
    contents: doc.contents,
    price: doc.price,
    salePrice: doc.sale_price,
    thumbnail: doc.thumbnail,
    url: doc.url,
  }));
  const hasMore = !data.meta.is_end && page < 50 && books.length > 0;
  return { total, books, nextPage: hasMore ? page + 1 : undefined };
}
