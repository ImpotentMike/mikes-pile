"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Trash2, Crosshair } from "lucide-react";
import type { Game } from "@/lib/types";
import { DiamondIcon } from "@/components/ui/diamond-icon";
import { formatDateShort, normaliseYouTube } from "@/lib/utils";
import { generateCoverDataUri } from "@/lib/cover";

const STATUS_OPTIONS = ["playing", "backlog", "completed", "dropped"] as const;
const STATUS_LABELS: Record<string, string> = { playing: "Playing", backlog: "Backlog", completed: "Completed", dropped: "Dropped" };
const STATUS_DOT: Record<string, string> = {
  playing: "bg-[#34C77B] shadow-[0_0_6px_rgba(52,199,123,0.5)]",
  backlog: "bg-[#9A9AA3]",
  completed: "bg-[#38ADBE]",
  dropped: "bg-[#E86A5C]/60",
};
const MOOD_OPTIONS = [
  { key: "", label: "None" },
  { key: "loved", label: "Loved" },
  { key: "liked", label: "Liked" },
  { key: "meh", label: "Meh" },
];

interface DetailModalProps {
  game: Game;
  onClose: () => void;
  onUpdate: (game: Game) => void;
  onDelete: (id: string) => void;
}

export function DetailModal({ game, onClose, onUpdate, onDelete }: DetailModalProps) {
  const [draft, setDraft] = useState<Game>(game);
  const [coverSrc, setCoverSrc] = useState(game.cover ?? generateCoverDataUri(game.key, game.title));

  useEffect(() => {
    setDraft(game);
    setCoverSrc(game.cover ?? generateCoverDataUri(game.key, game.title));
  }, [game.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = (updates: Partial<Game>) => {
    const next = { ...draft, ...updates };
    setDraft(next);
    onUpdate(next);
  };

  const handleDelete = () => {
    if (confirm(`Remove "${draft.title}" from your pile?`)) {
      onDelete(draft.id);
      onClose();
    }
  };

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
        className="relative my-auto w-full max-w-[880px] overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#1A1A1D]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute right-5 top-5 z-[3] grid h-9 w-9 place-items-center rounded-[10px] border border-white/[0.14] bg-black/60 text-white backdrop-blur-[10px] hover:bg-black/90"
          onClick={onClose}
        >
          <X size={16} />
        </button>

        {/* Cover / embed */}
        {draft.youtube ? (
          <div className="aspect-video bg-black">
            <iframe
              src={draft.youtube}
              title={`${draft.title} — clip`}
              allow="accelerometer; encrypted-media; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        ) : (
          <div
            className="relative h-[280px] bg-cover bg-center"
            style={{ backgroundImage: `url(${coverSrc})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1D] via-[#1A1A1D]/30 to-transparent" />
          </div>
        )}

        {/* Body */}
        <div className="relative z-[1] -mt-20 px-8 pb-8">
          {/* Title block */}
          <div className="mb-2 flex items-center gap-2.5">
            <span className={`h-2 w-2 rounded-full ${STATUS_DOT[draft.status]}`} />
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9A9AA3]">
              {STATUS_LABELS[draft.status]}
            </span>
            {draft.platinum && (
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#D4F0F4]">
                <DiamondIcon size={11} /> Platinum
              </span>
            )}
          </div>

          <h2 className="font-display text-[38px] font-extrabold leading-[1.02] tracking-[-0.035em] text-balance">
            {draft.title}
          </h2>

          <div className="mb-7 mt-2.5 flex flex-wrap items-center gap-3.5 text-[13px] text-[#9A9AA3]">
            <span className="font-mono">{draft.year}</span>
            <span>·</span>
            <span><span className="font-mono">{draft.playtime}</span>h played</span>
            {draft.completed && (<><span>·</span><span>Completed <span className="font-mono">{formatDateShort(draft.completed)}</span></span></>)}
            {draft.score != null && (<><span>·</span><b className="font-mono text-white">{draft.score}/10</b></>)}
          </div>

          {/* Toggles */}
          <div className="mb-6 flex flex-wrap gap-3">
            <button
              onClick={() => patch({ platinum: !draft.platinum, targetPlat: !draft.platinum ? false : draft.targetPlat })}
              className={[
                "inline-flex items-center gap-2.5 rounded-[10px] border px-3.5 py-2.5 text-[13px] font-medium transition-all",
                draft.platinum
                  ? "border-[#B9E5EB]/40 bg-[#B9E5EB]/[0.08] text-[#D4F0F4]"
                  : "border-white/[0.08] text-[#9A9AA3] hover:border-white/[0.14] hover:text-[#EDEDEF]",
              ].join(" ")}
            >
              <span className={`grid h-4 w-4 place-items-center rounded-[5px] border border-current opacity-60 transition-all ${draft.platinum ? "bg-current opacity-100" : ""}`}>
                {draft.platinum && <span className="h-2 w-1 border-b-2 border-r-2 border-[#1A1A1D] rotate-45 -mt-0.5" />}
              </span>
              <DiamondIcon size={12} /> Platinum earned
            </button>
            <button
              onClick={() => patch({ targetPlat: !draft.targetPlat })}
              className={[
                "inline-flex items-center gap-2.5 rounded-[10px] border px-3.5 py-2.5 text-[13px] font-medium transition-all",
                draft.targetPlat
                  ? "border-[#38ADBE]/45 bg-[#38ADBE]/12 text-[#5BC5D4]"
                  : "border-white/[0.08] text-[#9A9AA3] hover:border-white/[0.14] hover:text-[#EDEDEF]",
              ].join(" ")}
            >
              <span className={`grid h-4 w-4 place-items-center rounded-[5px] border border-current opacity-60 transition-all ${draft.targetPlat ? "bg-current opacity-100" : ""}`}>
                {draft.targetPlat && <span className="h-2 w-1 border-b-2 border-r-2 border-[#1A1A1D] rotate-45 -mt-0.5" />}
              </span>
              <Crosshair size={13} /> Targeting platinum
            </button>
          </div>

          {/* Fields grid */}
          <div className="mb-6 grid grid-cols-2 gap-4 gap-x-6">
            <Field label="Status">
              <select
                className="w-full appearance-none rounded-[10px] border border-white/[0.08] bg-[#101013] px-3.5 py-[11px] text-[14px] text-[#EDEDEF] outline-none transition-colors focus:border-[#38ADBE] focus:bg-[#0c0c0f]"
                value={draft.status}
                onChange={(e) => patch({ status: e.target.value as Game["status"] })}
              >
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            </Field>

            <Field label="Mood">
              <select
                className="w-full appearance-none rounded-[10px] border border-white/[0.08] bg-[#101013] px-3.5 py-[11px] text-[14px] text-[#EDEDEF] outline-none transition-colors focus:border-[#38ADBE] focus:bg-[#0c0c0f]"
                value={draft.mood ?? ""}
                onChange={(e) => patch({ mood: (e.target.value || null) as Game["mood"] })}
              >
                {MOOD_OPTIONS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
              </select>
            </Field>

            <Field label="Playtime (hours)">
              <input
                className="w-full rounded-[10px] border border-white/[0.08] bg-[#101013] px-3.5 py-[11px] text-[14px] text-[#EDEDEF] outline-none transition-colors focus:border-[#38ADBE] focus:bg-[#0c0c0f]"
                type="number"
                min={0}
                value={draft.playtime ?? 0}
                onChange={(e) => patch({ playtime: Number(e.target.value) || 0 })}
              />
            </Field>

            <Field label="Difficulty">
              <input
                className="w-full rounded-[10px] border border-white/[0.08] bg-[#101013] px-3.5 py-[11px] text-[14px] text-[#EDEDEF] outline-none transition-colors focus:border-[#38ADBE] focus:bg-[#0c0c0f]"
                value={draft.difficulty ?? ""}
                placeholder="e.g. Hard"
                onChange={(e) => patch({ difficulty: e.target.value })}
              />
            </Field>

            <Field label="Started">
              <input
                className="w-full rounded-[10px] border border-white/[0.08] bg-[#101013] px-3.5 py-[11px] text-[14px] text-[#EDEDEF] outline-none transition-colors focus:border-[#38ADBE] focus:bg-[#0c0c0f] [color-scheme:dark]"
                type="date"
                value={draft.started ?? ""}
                onChange={(e) => patch({ started: e.target.value || null })}
              />
            </Field>

            <Field label="Completed">
              <input
                className="w-full rounded-[10px] border border-white/[0.08] bg-[#101013] px-3.5 py-[11px] text-[14px] text-[#EDEDEF] outline-none transition-colors focus:border-[#38ADBE] focus:bg-[#0c0c0f] [color-scheme:dark]"
                type="date"
                value={draft.completed ?? ""}
                onChange={(e) => patch({ completed: e.target.value || null })}
              />
            </Field>

            {/* Score - full width */}
            <div className="col-span-2">
              <Field label="Score">
                <div className="flex items-center gap-3">
                  <span className="w-[60px] font-mono text-[24px] font-semibold tracking-[-0.03em] text-[#5BC5D4]">
                    {draft.score ?? "—"}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    value={draft.score ?? 0}
                    onChange={(e) => patch({ score: Number(e.target.value) })}
                    className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/[0.08] accent-[#38ADBE] outline-none [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#38ADBE] [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110"
                  />
                  <span className="w-8 text-right text-[12px] text-[#9A9AA3]">/10</span>
                </div>
              </Field>
            </div>

            {/* YouTube - full width */}
            <div className="col-span-2">
              <Field label="YouTube clip URL">
                <input
                  className="w-full rounded-[10px] border border-white/[0.08] bg-[#101013] px-3.5 py-[11px] text-[14px] text-[#EDEDEF] outline-none transition-colors focus:border-[#38ADBE] focus:bg-[#0c0c0f]"
                  placeholder="https://www.youtube.com/embed/…"
                  value={draft.youtube ?? ""}
                  onChange={(e) => patch({ youtube: normaliseYouTube(e.target.value) })}
                />
              </Field>
            </div>

            {/* Notes - full width */}
            <div className="col-span-2">
              <Field label="Notes">
                <textarea
                  className="min-h-[92px] w-full resize-y rounded-[10px] border border-white/[0.08] bg-[#101013] px-3.5 py-[11px] text-[14px] leading-relaxed text-[#EDEDEF] outline-none transition-colors focus:border-[#38ADBE] focus:bg-[#0c0c0f]"
                  placeholder="Thoughts, where you left off, what to do next…"
                  value={draft.note ?? ""}
                  onChange={(e) => patch({ note: e.target.value })}
                />
              </Field>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-white/[0.08] pt-4">
            <button
              onClick={handleDelete}
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#E86A5C]/28 px-4 py-2.5 text-[14px] font-semibold text-[#E86A5C] transition-all hover:bg-[#E86A5C]/[0.08]"
            >
              <Trash2 size={14} /> Remove
            </button>
            <button
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-[10px] border border-white/[0.08] px-4 py-2.5 text-[14px] font-semibold text-[#EDEDEF] transition-all hover:border-white/[0.14] hover:bg-[#222226]"
            >
              Done
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6A6A73]">{label}</label>
      {children}
    </div>
  );
}
