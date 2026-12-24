import type { ReactNode } from "react";

export interface EmptyStateProps {
  message?: string;
  illustration?: ReactNode;
}

export function EmptyState({ message = "검색된 결과가 없습니다.", illustration }: EmptyStateProps) {
  return (
    <div className="flex min-h-60 flex-col items-center justify-center gap-7 px-5 py-16 text-center">
      {illustration ? <div aria-hidden="true">{illustration}</div> : null}
      <p className="text-caption leading-6 text-secondary">{message}</p>
    </div>
  );
}
