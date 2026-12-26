export function StorageNotice({ name }: { name: string }) {
  return (
    <p role="status" className="mt-3 text-body2 leading-5 text-secondary">
      {name}을 저장하지 못했습니다. 새로고침하면 변경 사항이 사라질 수 있습니다.
    </p>
  );
}
