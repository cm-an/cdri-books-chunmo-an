"use client";

export type BookTab = "search" | "liked";

export interface BookNavigationProps {
  activeTab: BookTab;
  onTabChange?: (tab: BookTab) => void;
}

export function BookNavigation({ activeTab, onTabChange }: BookNavigationProps) {
  return (
    <nav aria-label="도서 메뉴" className="flex gap-7 md:gap-14">
      {([
        ["search", "도서 검색"],
        ["liked", "내가 찜한 책"],
      ] as const).map(([tab, label]) => (
        <button
          key={tab}
          type="button"
          aria-current={activeTab === tab ? "page" : undefined}
          disabled={!onTabChange}
          onClick={() => onTabChange?.(tab)}
          className={`relative min-h-11 cursor-pointer px-0 py-2 disabled:cursor-default text-body1 whitespace-nowrap text-default outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary ${activeTab === tab ? "after:absolute after:inset-x-0 after:bottom-[6px] after:h-px after:bg-primary" : ""}`}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}
