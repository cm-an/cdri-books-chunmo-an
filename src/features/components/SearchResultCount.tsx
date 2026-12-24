export interface SearchResultCountProps {
  total: number;
}

const numberFormat = new Intl.NumberFormat("ko-KR");

export function SearchResultCount({ total }: SearchResultCountProps) {
  const count = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;

  return (
    <p className="text-caption leading-6 text-default">
      도서 검색 결과 <span className="ml-3">총 <span className="text-primary">{numberFormat.format(count)}</span>건</span>
    </p>
  );
}
