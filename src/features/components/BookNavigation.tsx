"use client";

import Link from "next/link";

export type BookTab = "search" | "liked";

export interface BookNavigationProps {
  activeTab: BookTab;
  onTabChange?: (tab: BookTab) => void;
}

const tabs = [
  { id: "search", label: "도서 검색", href: "/" },
  { id: "liked", label: "내가 찜한 책", href: "/liked" },
] as const;

export function BookNavigation({ activeTab, onTabChange }: BookNavigationProps) {
  return (
    <nav aria-label="도서 메뉴" className="flex gap-7 md:gap-14">
      {tabs.map(({ id, label, href }) => {
        const active = activeTab === id;
        const className = `relative inline-flex min-h-11 cursor-pointer items-center py-2 text-body1 whitespace-nowrap text-default outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary ${active ? "after:absolute after:inset-x-0 after:bottom-[6px] after:h-px after:bg-primary" : ""}`;

        return onTabChange ? (
          <button key={id} type="button" aria-current={active ? "page" : undefined} className={className} onClick={() => onTabChange(id)}>
            {label}
          </button>
        ) : (
          <Link key={id} href={href} aria-current={active ? "page" : undefined} className={className}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
