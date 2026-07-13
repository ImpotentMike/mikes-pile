import Link from "next/link";

export const metadata = {
  title: "Not found",
};

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-5 px-6 py-32 text-center">
      <div className="font-mono text-[11px] tracking-[0.22em] text-[color:var(--ink-dim)]">404</div>
      <h1 className="font-display text-[clamp(32px,4vw,44px)] font-bold leading-none tracking-[-0.03em]">
        This page isn&apos;t in the library.
      </h1>
      <p className="max-w-[380px] text-[14px] leading-relaxed text-[color:var(--ink-dim)]">
        The address may be wrong, or the page moved.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-[12px] bg-[color:var(--ac)] px-5 py-2.5 text-[14px] font-bold text-[color:var(--ac-ink)] transition-[filter,scale] hover:brightness-110 active:scale-[0.98]"
      >
        Back to library
      </Link>
    </div>
  );
}
