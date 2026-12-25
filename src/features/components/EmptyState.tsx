import type { ReactNode } from "react";

export interface EmptyStateProps {
  message?: string;
  illustration?: ReactNode;
}

export function EmptyState({ message = "검색된 결과가 없습니다.", illustration }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      {illustration ? <div aria-hidden="true">{illustration}</div> : null}
      <p className="text-caption text-secondary">{message}</p>
    </div>
  );
}
