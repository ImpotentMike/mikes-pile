"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X, Check } from "lucide-react";
import type { PsnDiscoveredTitle } from "@/lib/types";
import { DiamondIcon } from "@/components/ui/diamond-icon";

interface PsnReviewModalProps {
  discovered: PsnDiscoveredTitle[];
  onClose: () => void;
  onConfirm: (selected: PsnDiscoveredTitle[]) => void;
}

export function PsnReviewModal({ discovered, onClose, onConfirm }: PsnReviewModalProps) {
  const [picked, setPicked] = useState<Set<string>>(new Set());

  const toggle = (key: string) =>
    setPicked((s) => {
      const next = new Set(s);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const keyOf = (t: PsnDiscoveredTitle) => t.npCommunicationId ?? t.title;

  const handleConfirm = () => {
    const selected = discovered.filter((t) => picked.has(keyOf(t)));
    onConfirm(selected);
  };

  const allOn = picked.size === discovered.length;
  const toggleAll = () =>
    setPicked(allOn ? new Set() : new Set(discovered.map(keyOf)));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-[rgba(5,6,8,0.74)] px-5 py-10 backdrop-blur-[14px]"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Review PSN titles"
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.18, ease: [0.2, 0.8, 0.2, 1] } }}
        transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative my-auto w-full max-w-[640px] overflow-hidden rounded-[20px] border border-white/[0.08] bg-[color:var(--panel)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          aria-label="Close"
          className="absolute right-5 top-5 z-[3] grid h-9 w-9 place-items-center rounded-[10px] border border-white/[0.14] bg-black/60 text-white backdrop-blur-[10px] transition-[background-color,scale] hover:bg-black/90 active:scale-[0.95]"
          onClick={onClose}
        >
          <X size={16} />
        </button>

        <div className="px-6 pb-4 pt-6">
          <div className="mb-2 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] text-[color:var(--ink-dim)]">
            <DiamondIcon size={11} className="text-[color:var(--plat-3)]" /> PSN SYNC
          </div>
          <h3 className="font-display text-[20px] font-bold tracking-[-0.02em]">
            {discovered.length} new {discovered.length === 1 ? "title" : "titles"} found
          </h3>
          <p className="mt-1 text-[13px] text-[color:var(--ink-dim)]">
            Pick which ones to track. Skipped titles show up again on the next sync.
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-2.5 text-[12px] text-[color:var(--ink-dim)]">
          <button
            onClick={toggleAll}
            className="font-semibold text-[color:var(--ink-dim)] hover:text-[color:var(--ink)] transition-colors"
          >
            {allOn ? "Clear all" : "Select all"}
          </button>
          <span>
            <span className="font-mono text-[color:var(--ink)]">{picked.size}</span> / {discovered.length} selected
          </span>
        </div>

        <div className="max-h-[440px] overflow-y-auto border-t border-white/[0.08] pb-2 pt-1">
          {discovered.map((t) => {
            const k = keyOf(t);
            const isPicked = picked.has(k);
            return (
              <div
                key={k}
                role="checkbox"
                aria-checked={isPicked}
                aria-label={t.title}
                tabIndex={0}
                onClick={() => toggle(k)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(k); } }}
                className={[
                  "group mx-3 flex cursor-pointer items-center gap-3.5 rounded-[10px] px-3 py-2.5 transition-colors",
                  isPicked ? "bg-[color-mix(in_srgb,var(--ac)_12%,transparent)]" : "hover:bg-[color:var(--raised)]",
                ].join(" ")}
              >
                <div
                  className={[
                    "grid h-5 w-5 shrink-0 place-items-center rounded-[6px] border transition-colors",
                    isPicked
                      ? "border-[var(--ac)] bg-[var(--ac)] text-[color:var(--ac-ink)]"
                      : "border-white/[0.14] bg-transparent",
                  ].join(" ")}
                >
                  {isPicked && <Check size={13} strokeWidth={3} />}
                </div>

                <div
                  className="h-[64px] w-12 shrink-0 rounded-[6px] border border-white/[0.08] bg-[color:var(--raised)] bg-cover bg-center"
                  style={{ backgroundImage: t.iconUrl ? `url(${t.iconUrl})` : undefined }}
                />

                <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[14px] font-semibold tracking-[-0.01em]">{t.title}</span>
                    {t.platinum && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#B9E5EB]/30 bg-[#B9E5EB]/[0.08] px-1.5 py-px text-[10px] font-semibold text-[#D4F0F4]">
                        <DiamondIcon size={9} /> Plat
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] text-[color:var(--ink-dim)]">
                    {t.playtime > 0 && <span><span className="font-mono text-[color:var(--ink)]">{t.playtime}h</span> played</span>}
                    {t.progress > 0 && <span><span className="font-mono text-[color:var(--ink)]">{t.progress}%</span> trophies</span>}
                    {t.lastPlayed && <span>Last <span className="font-mono">{t.lastPlayed.slice(0, 10)}</span></span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-white/[0.08] px-6 py-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-white/[0.08] px-3 py-2 text-[13px] font-semibold text-[color:var(--ink-dim)] hover:border-white/[0.14] hover:text-[color:var(--ink)] transition-colors"
          >
            Skip all
          </button>
          <button
            onClick={handleConfirm}
            disabled={picked.size === 0}
            className="rounded-lg bg-[var(--ac)] px-4 py-2 text-[13px] font-bold text-[color:var(--ac-ink)] transition-[translate,scale,filter] hover:-translate-y-px hover:brightness-110 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:brightness-100"
          >
            Add {picked.size > 0 ? picked.size : ""}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
