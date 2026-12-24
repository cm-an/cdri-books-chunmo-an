import { BookNavigation, type BookNavigationProps } from "./BookNavigation";

export interface SiteHeaderProps extends BookNavigationProps {
  brand?: string;
}

export function SiteHeader({ brand = "CERTICOS BOOKS", ...navigation }: SiteHeaderProps) {
  return (
    <header className="bg-default">
      <div className="mx-auto flex w-full max-w-[1008px] flex-col gap-4 px-5 pt-6 md:min-h-20 md:flex-row md:items-center md:justify-between md:gap-8 md:px-6 md:py-0">
        <strong className="text-title1 text-default">{brand}</strong>
        <BookNavigation {...navigation} />
      </div>
    </header>
  );
}
