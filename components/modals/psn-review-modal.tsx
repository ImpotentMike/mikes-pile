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
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/72 px-5 py-10 backdrop-blur-[14px]"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative my-auto w-full max-w-[640px] overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#1A1A1D]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute right-5 top-5 z-[3] grid h-9 w-9 place-items-center rounded-[10px] border border-white/[0.14] bg-black/60 text-white backdrop-blur-[10px] hover:bg-black/90"
          onClick={onClose}
        >
          <X size={16} />
        </button>

        <div className="px-6 pb-4 pt-6">
          <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D4F0F4]">
            <DiamondIcon size={11} className="text-[#B9E5EB]" /> PSN sync
          </div>
          <h3 className="font-display text-[20px] font-bold tracking-[-0.02em]">
            {discovered.length} {discovered.length === 1 ? "title" : "titles"} not in your pile
          </h3>
          <p className="mt-1 text-[13px] text-[#9A9AA3]">
            Pick the ones worth tracking. Skipped titles won&apos;t be re-suggested unless you sync again.
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-2.5 text-[12px] text-[#9A9AA3]">
          <button
            onClick={toggleAll}
            className="font-semibold text-[#9A9AA3] hover:text-[#EDEDEF] transition-colors"
          >
            {allOn ? "Clear all" : "Select all"}
          </button>
          <span>
            <span className="font-mono text-[#EDEDEF]">{picked.size}</span> / {discovered.length} selected
          </span>
        </div>

        <div className="max-h-[440px] overflow-y-auto border-t border-white/[0.08] pb-2 pt-1">
          {discovered.map((t) => {
            const k = keyOf(t);
            const isPicked = picked.has(k);
            return (
              <div
                key={k}
                onClick={() => toggle(k)}
                className={[
                  "group mx-3 flex cursor-pointer items-center gap-3.5 rounded-[10px] px-3 py-2.5 transition-colors",
                  isPicked ? "bg-[#38ADBE]/[0.10]" : "hover:bg-[#222226]",
                ].join(" ")}
              >
                <div
                  className={[
                    "grid h-5 w-5 shrink-0 place-items-center rounded-[6px] border transition-colors",
                    isPicked
                      ? "border-[#38ADBE] bg-[#38ADBE] text-white"
                      : "border-white/[0.14] bg-transparent",
                  ].join(" ")}
                >
                  {isPicked && <Check size={13} strokeWidth={3} />}
                </div>

                <div
                  className="h-[64px] w-12 shrink-0 rounded-[6px] border border-white/[0.08] bg-[#222226] bg-cover bg-center"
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
                  <div className="flex items-center gap-2.5 text-[12px] text-[#9A9AA3]">
                    {t.playtime > 0 && <span><span className="font-mono text-[#EDEDEF]">{t.playtime}h</span> played</span>}
                    {t.progress > 0 && <span><span className="font-mono text-[#EDEDEF]">{t.progress}%</span> trophies</span>}
                    {t.lastPlayed && <span>Last {t.lastPlayed.slice(0, 10)}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-white/[0.08] px-6 py-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-white/[0.08] px-3 py-2 text-[13px] font-semibold text-[#9A9AA3] hover:border-white/[0.14] hover:text-[#EDEDEF] transition-colors"
          >
            Skip all
          </button>
          <button
            onClick={handleConfirm}
            disabled={picked.size === 0}
            className="rounded-lg bg-[#38ADBE] px-4 py-2 text-[13px] font-semibold text-white transition-all hover:bg-[#5BC5D4] hover:-translate-y-px hover:shadow-[0_8px_24px_-8px_rgba(56,173,190,0.6)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:bg-[#38ADBE] disabled:hover:shadow-none"
          >
            Add {picked.size > 0 ? picked.size : ""} to pile
          </button>
        </div>
      </motion.div>
    </div>
  );
}
