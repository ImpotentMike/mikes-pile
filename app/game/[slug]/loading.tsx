export default function GameLoading() {
  return (
    <div className="pt-7 max-[900px]:pt-4" aria-busy="true" aria-label="Loading game">
      <div className="min-h-[340px] animate-pulse rounded-[22px] border border-white/[0.06] bg-[color:var(--panel)]" />
      <div className="mt-8 grid grid-cols-[256px_minmax(0,1fr)] gap-10 max-[900px]:grid-cols-1 max-[900px]:gap-7">
        <div className="flex flex-col gap-5">
          <div className="aspect-[3/4] animate-pulse rounded-[14px] bg-[color:var(--panel)] max-[900px]:hidden" />
          <div className="h-10 animate-pulse rounded-[12px] bg-[color:var(--panel)]" />
        </div>
        <div>
          <div className="h-11 w-[320px] max-w-full animate-pulse rounded-[12px] bg-[color:var(--panel)]" />
          <div className="mt-7 h-3.5 w-24 animate-pulse rounded bg-[color:var(--panel)]" />
          <div className="mt-3 flex flex-col gap-2.5">
            <div className="h-3.5 w-full animate-pulse rounded bg-[color:var(--panel)]" />
            <div className="h-3.5 w-11/12 animate-pulse rounded bg-[color:var(--panel)]" />
            <div className="h-3.5 w-4/5 animate-pulse rounded bg-[color:var(--panel)]" />
          </div>
          <div className="mt-9 flex gap-3.5 overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[150px] w-[266px] shrink-0 animate-pulse rounded-[10px] bg-[color:var(--panel)]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
