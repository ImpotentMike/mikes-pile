"use client";

import { RefreshCw } from "lucide-react";
import { Trophy } from "@/components/ui/trophy";

interface OnboardingProps {
  onAdd: () => void;
  onSync: () => void;
  isSyncing: boolean;
}

export function Onboarding({ onAdd, onSync, isSyncing }: OnboardingProps) {
  return (
    <section
      className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden"
      style={{ background: "radial-gradient(70% 50% at 50% 0%,#12161C,transparent 72%),#08090B" }}
    >
      {/* light beam */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2"
        style={{ width: 380, height: "78%", background: "linear-gradient(180deg,rgba(212,240,244,.16),rgba(212,240,244,.02) 80%,transparent)", clipPath: "polygon(41% 0,59% 0,100% 100%,0 100%)", filter: "blur(8px)", animation: "vBeam 5.5s ease-in-out infinite" }}
      />
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{ bottom: "16%", width: 520, height: 60, background: "radial-gradient(closest-side,rgba(185,229,235,.14),transparent)", filter: "blur(8px)" }}
      />

      <div className="relative z-[2] flex flex-col items-center gap-0 px-6 py-10 text-center">
        <div style={{ animation: "vFadeUp .9s cubic-bezier(.2,.8,.2,1) both" }}>
          <Trophy scale={1.15} spin={11} />
        </div>
        <h1 className="mt-[26px] font-display text-[clamp(46px,7vw,84px)] font-bold leading-none tracking-[-0.03em]">Mi Pile</h1>
        <p className="mt-[18px] max-w-[400px] text-[17px] leading-[1.6] text-[color:var(--ink-dim)]">
          Your library is empty. Let&apos;s fill it.
        </p>
        <div className="mt-[34px] flex flex-wrap justify-center gap-3.5">
          <button
            onClick={onSync}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 rounded-[12px] border border-white/[0.14] bg-[color:var(--ac)] px-6 py-[13px] text-[14.5px] font-bold text-[color:var(--ac-ink)] shadow-[0_10px_30px_color-mix(in_srgb,var(--ac)_25%,transparent)] transition-[filter,scale] hover:brightness-110 active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
          >
            <RefreshCw size={15} strokeWidth={2.2} className={isSyncing ? "animate-spin" : ""} />
            {isSyncing ? "Syncing…" : "Sync PSN"}
          </button>
          <button
            onClick={onAdd}
            className="rounded-[12px] border border-white/[0.12] bg-white/[0.05] px-6 py-[13px] text-[14.5px] font-medium text-[color:var(--ink)] backdrop-blur-[8px] transition-[background-color,scale] hover:bg-white/[0.09] active:scale-[0.98]"
          >
            Add game
          </button>
        </div>
      </div>
    </section>
  );
}
