"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { ADVANCED_SEARCH_OPTIONS, historyItemKey, type SearchHistoryItem } from "./searchCriteria";

export const SEARCH_HISTORY_LIMIT = 8;
const CHANGE_EVENT = "cdri-books:search-history-updated";
const EMPTY_HISTORY = "[]";
const memoryFallback = new Map<string, string>();

function normalizeItem(value: unknown): SearchHistoryItem | null {
  // 기존 문자열 기록은 일반 검색으로 유지한다.
  if (typeof value === "string") return value.trim() || null;
  if (!value || typeof value !== "object" || !("field" in value) || !("query" in value)) return null;

  const option = ADVANCED_SEARCH_OPTIONS.find(({ value: field }) => field === value.field);
  const query = typeof value.query === "string" ? value.query.trim() : "";
  return option && query ? { field: option.value, query } : null;
}

export function normalizeSearchHistory(value: unknown): SearchHistoryItem[] {
  if (!Array.isArray(value)) return [];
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

function parseHistory(value: string): SearchHistoryItem[] {
  try {
    return normalizeSearchHistory(JSON.parse(value));
  } catch {
    return [];
  }
}

function readHistory(storageKey: string): string {
  if (typeof window === "undefined") return EMPTY_HISTORY;
  if (memoryFallback.has(storageKey)) return memoryFallback.get(storageKey)!;
  try {
    return window.localStorage.getItem(storageKey) ?? EMPTY_HISTORY;
  } catch {
    return EMPTY_HISTORY;
  }
}

function writeHistory(storageKey: string, items: readonly SearchHistoryItem[]) {
  const serialized = JSON.stringify(normalizeSearchHistory(items));
  try {
    window.localStorage.setItem(storageKey, serialized);
    memoryFallback.delete(storageKey);
  } catch {
    memoryFallback.set(storageKey, serialized);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  function handleStorage(event: StorageEvent) {
    if (event.key === null) memoryFallback.clear();
    else memoryFallback.delete(event.key);
    onChange();
  }
  window.addEventListener("storage", handleStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

const getServerSnapshot = () => EMPTY_HISTORY;

export function useSearchHistory(storageKey = "cdri-books:search-history:v1") {
  const getSnapshot = useCallback(() => readHistory(storageKey), [storageKey]);
  const serialized = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const history = useMemo(() => parseHistory(serialized), [serialized]);

  const addHistory = useCallback((value: SearchHistoryItem) => {
    const item = normalizeItem(value);
    if (!item) return;
    writeHistory(storageKey, [item, ...parseHistory(readHistory(storageKey))]);
  }, [storageKey]);

  const removeHistory = useCallback((item: SearchHistoryItem) => {
    const key = historyItemKey(item);
    const previous = parseHistory(readHistory(storageKey));
    writeHistory(storageKey, previous.filter((entry) => historyItemKey(entry) !== key));
  }, [storageKey]);

  return { history, addHistory, removeHistory };
}
