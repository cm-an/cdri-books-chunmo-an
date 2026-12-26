export const ADVANCED_SEARCH_OPTIONS = [
  { value: "title", label: "제목" },
  { value: "author", label: "저자명" },
  { value: "publisher", label: "출판사" },
] as const;

export type AdvancedSearchField = (typeof ADVANCED_SEARCH_OPTIONS)[number]["value"];

export interface SearchHistoryItem {
  field: "all" | AdvancedSearchField;
  query: string;
}

export function historyItemKey(item: SearchHistoryItem) {
  return `${item.field}:${item.query}`;
}
