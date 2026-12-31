export interface BookPriceProps {
  price: number | null;
  salePrice: number | null;
  detailed?: boolean;
}

const numberFormat = new Intl.NumberFormat("ko-KR");

export function BookPrice({ price, salePrice, detailed = false }: BookPriceProps) {
  const amount = salePrice ?? price;
  const discounted = salePrice !== null && price !== null && salePrice < price;

  if (amount === null) {
    return <span className="text-body2 leading-5 text-secondary">가격 정보 없음</span>;
  }

  if (!detailed) {
    return <strong className="text-title3 whitespace-nowrap text-default">{numberFormat.format(amount)}원</strong>;
  }

  return (
    <dl className="grid gap-2.5">
      {discounted ? (
        <div className="flex items-center justify-between gap-3 md:justify-end">
          <dt className="text-small leading-5.5 text-subtitle">원가</dt>
          <dd className="text-title3 leading-6.5 font-[350] text-default"><del>{numberFormat.format(price)}원</del></dd>
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-3 md:justify-end">
        <dt className="text-small leading-5.5 text-subtitle">{discounted ? "할인가" : "가격"}</dt>
        <dd className="text-title3 leading-6.5 whitespace-nowrap text-default">{numberFormat.format(amount)}원</dd>
      </div>
    </dl>
  );
}
