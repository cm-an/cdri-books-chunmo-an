export interface SearchResultCountProps {
  total: number;
  label?: string;
}

const numberFormat = new Intl.NumberFormat("ko-KR");

export function SearchResultCount({ total, label = "도서 검색 결과" }: SearchResultCountProps) {
  return (
    <p className="flex gap-4 text-caption leading-6 text-default">
      <span>{label}</span>
      <span>총 <span className="text-primary">{numberFormat.format(total)}</span>건</span>
    </p>
  );
}
