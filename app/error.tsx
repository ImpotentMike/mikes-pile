"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-col items-center gap-5 px-6 py-32 text-center">
      <div className="font-mono text-[11px] tracking-[0.22em] text-[color:var(--ink-dim)]">ERROR</div>
      <h1 className="font-display text-[clamp(32px,4vw,44px)] font-bold leading-none tracking-[-0.03em]">
        Something went wrong.
      </h1>
      <p className="max-w-[380px] text-[14px] leading-relaxed text-[color:var(--ink-dim)]">
        Your library is safe. Try reloading the page.
      </p>
      <button
        onClick={reset}
        className="mt-2 rounded-[12px] bg-[color:var(--ac)] px-5 py-2.5 text-[14px] font-bold text-[color:var(--ac-ink)] transition-[filter,scale] hover:brightness-110 active:scale-[0.98]"
      >
        Reload
      </button>
    </div>
  );
}
