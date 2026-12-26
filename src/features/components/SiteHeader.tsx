import { BookNavigation, type BookNavigationProps } from "./BookNavigation";

export function SiteHeader({ activeTab }: BookNavigationProps) {
  return (
    <header className="bg-default md:pt-1">
      <div className="mx-auto flex w-full max-w-[1648px] flex-col gap-4 px-5 pt-6 md:grid md:min-h-20 md:grid-cols-[minmax(max-content,607fr)_auto_757fr] md:items-center md:gap-0 md:px-6 md:py-0">
        <strong className="text-title1 whitespace-nowrap text-default">CERTICOS BOOKS</strong>
        <BookNavigation activeTab={activeTab} />
      </div>
    </header>
  );
}
