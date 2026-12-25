"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

export const SEARCH_HISTORY_LIMIT = 8;
const CHANGE_EVENT = "cdri-books:search-history-updated";
const EMPTY_HISTORY = "[]";
const memoryFallback = new Map<string, string>();

export function normalizeSearchHistory(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const queries = value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean);
  return [...new Set(queries)].slice(0, SEARCH_HISTORY_LIMIT);
}

function parseHistory(value: string): string[] {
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

function writeHistory(storageKey: string, queries: readonly string[]) {
  const serialized = JSON.stringify(normalizeSearchHistory(queries));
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

  const addHistory = useCallback((value: string) => {
    const query = value.trim();
    if (!query) return;
    const previous = parseHistory(readHistory(storageKey));
    writeHistory(storageKey, [query, ...previous.filter((item) => item !== query)]);
  }, [storageKey]);

  const removeHistory = useCallback((query: string) => {
    writeHistory(storageKey, parseHistory(readHistory(storageKey)).filter((item) => item !== query));
  }, [storageKey]);

  return { history, addHistory, removeHistory };
}
