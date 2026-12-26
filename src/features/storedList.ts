interface ListSnapshot<T> {
  items: T[];
  saved: boolean;
}

export function createStoredList<T>(key: string, parse: (items: unknown[]) => T[]) {
  const listeners = new Set<() => void>();
  let snapshot: ListSnapshot<T> | undefined;

  function read() {
    if (snapshot) return snapshot;

    let items: T[] = [];
    try {
      const stored = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(stored)) items = parse(stored);
    } catch {
      // 저장소 접근이 차단됐거나 기존 데이터가 손상되면 빈 목록으로 시작한다.
    }
    snapshot = { items, saved: true };
    return snapshot;
  }

  function write(items: T[]) {
    try {
      localStorage.setItem(key, JSON.stringify(items));
      snapshot = { items, saved: true };
    } catch {
      snapshot = { items, saved: false };
    }
    // 같은 탭에서는 storage 이벤트가 발생하지 않는다.
    listeners.forEach((notify) => notify());
  }

  function handleStorage(event: StorageEvent) {
    if (event.key !== key && event.key !== null) return;
    snapshot = undefined;
    listeners.forEach((notify) => notify());
  }

  function subscribe(notify: () => void) {
    listeners.add(notify);
    window.addEventListener("storage", handleStorage);
    return () => {
      listeners.delete(notify);
      if (listeners.size === 0) {
        window.removeEventListener("storage", handleStorage);
        if (snapshot?.saved) snapshot = undefined;
      }
    };
  }

  return { read, write, subscribe };
}
