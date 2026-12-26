"use client";

import { useSyncExternalStore } from "react";
import { createStoredList } from "@/features/storedList";
import { ADVANCED_SEARCH_OPTIONS, historyItemKey, type SearchHistoryItem } from "./searchCriteria";

const SEARCH_HISTORY_LIMIT = 8;
const searches = createStoredList("cdri-books:search-history:v1", normalizeHistory);

function normalizeItem(value: unknown): SearchHistoryItem | null {
  // 이전 버전은 일반 검색어만 문자열로 저장했다.
  const item = typeof value === "string" ? { field: "all", query: value } : value;
  if (!item || typeof item !== "object" || !("field" in item) || !("query" in item)) return null;

  const query = typeof item.query === "string" ? item.query.trim() : "";
  if (!query) return null;
  if (item.field === "all") return { field: "all", query };

  const option = ADVANCED_SEARCH_OPTIONS.find((option) => option.value === item.field);
  return option ? { field: option.value, query } : null;
}

function normalizeHistory(value: unknown[]): SearchHistoryItem[] {
  const items = new Map<string, SearchHistoryItem>();
  for (const raw of value) {
    const item = normalizeItem(raw);
    if (!item) continue;
    const key = historyItemKey(item);
    if (!items.has(key)) items.set(key, item);
    if (items.size === SEARCH_HISTORY_LIMIT) break;
  }
  return [...items.values()];
}

function addHistory(item: SearchHistoryItem) {
  const history = searches.read().items;
  searches.write(normalizeHistory([item, ...history]));
}

function removeHistory(item: SearchHistoryItem) {
  const key = historyItemKey(item);
  const history = searches.read().items;
  searches.write(history.filter((entry) => historyItemKey(entry) !== key));
}

export function useSearchHistory() {
  const snapshot = useSyncExternalStore(searches.subscribe, searches.read, () => null);
  return {
    history: snapshot?.items ?? [],
    addHistory,
    removeHistory,
    historySaveFailed: snapshot?.saved === false,
  };
}
