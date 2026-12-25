export interface BookPriceProps {
  price?: number | null;
  salePrice?: number | null;
  detailed?: boolean;
}

const numberFormat = new Intl.NumberFormat("ko-KR");
const isPrice = (price: number | null | undefined): price is number =>
  typeof price === "number" && Number.isFinite(price) && price >= 0;

export function BookPrice({ price, salePrice, detailed = false }: BookPriceProps) {
  const original = isPrice(price) ? price : null;
  const sale = isPrice(salePrice) ? salePrice : null;
  const amount = sale ?? original;
  const discounted = sale !== null && original !== null && sale < original;

  if (amount === null) {
    return <span className="text-body2 leading-5 text-secondary">가격 정보 없음</span>;
  }

  if (!detailed) {
    return <strong className="text-title3 whitespace-nowrap text-default">{numberFormat.format(amount)}원</strong>;
  }

  return (
    <dl className="grid gap-[18px]">
      {discounted ? (
        <div className="flex items-center justify-between gap-3 md:justify-end">
          <dt className="text-small text-subtitle">원가</dt>
          <dd className="text-title3 font-medium text-default"><del>{numberFormat.format(original)}원</del></dd>
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-3 md:justify-end">
        <dt className="text-small text-subtitle">{discounted ? "할인가" : "가격"}</dt>
        <dd className="text-title3 whitespace-nowrap text-default">{numberFormat.format(amount)}원</dd>
      </div>
    </dl>
  );
}
