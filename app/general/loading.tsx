export default function GeneralLoading() {
  return (
    <div className="pt-7 max-[900px]:pt-4" aria-busy="true" aria-label="Loading discover page">
      <div className="mb-5 h-4 w-[340px] max-w-full animate-pulse rounded bg-[color:var(--panel)]" />
      <div className="min-h-[430px] animate-pulse rounded-[22px] border border-white/[0.06] bg-[color:var(--panel)]" />
      <div className="mt-9 h-6 w-40 animate-pulse rounded bg-[color:var(--panel)]" />
      <div className="mt-4 flex gap-4 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="w-[150px] shrink-0">
            <div className="aspect-[3/4] animate-pulse rounded-[10px] bg-[color:var(--panel)]" />
            <div className="mt-3 h-3.5 w-3/4 animate-pulse rounded bg-[color:var(--panel)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
