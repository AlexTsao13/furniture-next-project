export default function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4" aria-busy="true" aria-label="商品載入中">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface)]">
          <div className="aspect-[4/3] animate-pulse bg-[var(--surface2)]" />
          <div className="space-y-2 p-4">
            <div className="h-5 w-3/4 animate-pulse rounded bg-[var(--surface2)]" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-[var(--surface2)]" />
            <div className="h-10 animate-pulse rounded-full bg-[var(--surface2)]" />
          </div>
        </div>
      ))}
    </div>
  );
}
