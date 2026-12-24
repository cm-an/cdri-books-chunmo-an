"use client";

export type BookTab = "search" | "liked";

export interface BookNavigationProps {
  activeTab: BookTab;
  onTabChange: (tab: BookTab) => void;
}

export function BookNavigation({ activeTab, onTabChange }: BookNavigationProps) {
  return (
    <nav aria-label="도서 메뉴" className="flex gap-7 md:gap-[54px]">
      {([
        ["search", "도서 검색"],
        ["liked", "내가 찜한 책"],
      ] as const).map(([tab, label]) => (
        <button
          key={tab}
          type="button"
          aria-current={activeTab === tab ? "page" : undefined}
          onClick={() => onTabChange(tab)}
          className={`min-h-11 cursor-pointer border-b px-0 py-2 text-body1 whitespace-nowrap text-default outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary ${activeTab === tab ? "border-primary" : "border-transparent"}`}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}
