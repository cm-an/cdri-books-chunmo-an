import Image from "next/image";

export interface EmptyStateProps {
  message?: string;
}

export function EmptyState({ message = "검색된 결과가 없습니다." }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <Image
        src="/images/icon_book.png"
        alt=""
        width={80}
        height={80}
        unoptimized
        className="md:relative md:-left-px"
      />
      <p className="text-caption text-secondary">{message}</p>
    </div>
  );
}
