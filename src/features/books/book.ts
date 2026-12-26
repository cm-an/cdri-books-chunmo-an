export interface BookItem {
  id: string;
  title: string;
  authors: readonly string[];
  thumbnail: string;
  url: string;
  contents: string;
  price: number | null;
  salePrice: number | null;
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function price(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
}

// 카카오 응답과 기존 찜 목록은 식별자와 판매가의 필드명이 다르다.
export function parseBook(value: unknown): BookItem | null {
  if (!value || typeof value !== "object") return null;
  const book = value as Record<string, unknown>;
  const url = text(book.url);
  const id = text(book.isbn) || text(book.id) || url;
  if (!id) return null;

  return {
    id,
    title: text(book.title) || "제목 정보 없음",
    authors: Array.isArray(book.authors) ? book.authors.map(text).filter(Boolean) : [],
    contents: text(book.contents),
    thumbnail: text(book.thumbnail),
    url,
    price: price(book.price),
    salePrice: price(book.sale_price ?? book.salePrice),
  };
}
