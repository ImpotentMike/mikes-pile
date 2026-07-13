"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { X, SquareArrowOutUpRight } from "lucide-react";
import type { Game, GameMood } from "@/lib/types";
import { MOODS } from "@/lib/types";
import { Trophy } from "@/components/ui/trophy";
import { DiamondIcon } from "@/components/ui/diamond-icon";
import { formatDateShort, normaliseYouTube } from "@/lib/utils";
import { generateCoverDataUri } from "@/lib/cover";
import { STATUS_DOT, STATUS_LABEL } from "@/lib/status";

const STATUS_OPTIONS: Game["status"][] = ["playing", "completed", "dropped", "backlog", "wishlist"];

interface DetailModalProps {
  game: Game;
  onClose: () => void;
  onUpdate: (game: Game) => void;
  onDelete: (id: string) => void;
}

export function DetailModal({ game, onClose, onUpdate, onDelete }: DetailModalProps) {
  const [prevId, setPrevId] = useState(game.id);
  const [draft, setDraft] = useState<Game>(game);
  const [coverSrc, setCoverSrc] = useState(game.cover ?? generateCoverDataUri(game.key, game.title));
  const [hoverStars, setHoverStars] = useState<number | null>(null);

  // Reset the draft when a different game is opened (during render, not an effect)
  if (prevId !== game.id) {
    setPrevId(game.id);
    setDraft(game);
    setCoverSrc(game.cover ?? generateCoverDataUri(game.key, game.title));
    setHoverStars(null);
  }

  const patch = (updates: Partial<Game>) => {
    const next = { ...draft, ...updates };
    setDraft(next);
    // Never persist an empty title; the store keeps the last real one.
    onUpdate(next.title.trim() ? next : { ...next, title: game.title });
  };

  const handleDelete = () => {
    if (confirm(`Remove "${draft.title}" from your library?`)) {
      onDelete(draft.id);
      onClose();
    }
  };

  const tint = draft.tint ?? "#6B7C8E";
  // The stored value is whatever the user typed; only a recognized YouTube
  // URL is ever rendered as an iframe.
  const embedUrl = normaliseYouTube(draft.youtube ?? "");
  const hasClip = !!embedUrl;

  // rating: internal score is 0–10 (half-star = odd); stars = score / 2
  const displayStars = hoverStars ?? (draft.score != null ? draft.score / 2 : 0);
  const starPct = (displayStars / 5) * 100;
  const starMove = (e: React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    const frac = (e.clientX - r.left) / r.width;
    setHoverStars(Math.max(0.5, Math.min(5, Math.ceil(frac * 10) / 2)));
  };
  const starClick = () => {
    if (hoverStars != null) patch({ score: Math.round(hoverStars * 2) });
  };
  const starKey = (e: React.KeyboardEvent) => {
    const cur = draft.score ?? 0; // 0–10 internal
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); patch({ score: Math.min(10, cur + 1) }); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); const n = Math.max(0, cur - 1); patch({ score: n === 0 ? null : n }); }
    else if (e.key === "Home") { e.preventDefault(); patch({ score: 1 }); }
    else if (e.key === "End") { e.preventDefault(); patch({ score: 10 }); }
    else if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); patch({ score: null }); }
  };

  const togglePlat = () => {
    if (draft.platinum) {
      patch({ platinum: false, platinumDate: null });
    } else {
      patch({
        platinum: true,
        platinumDate: draft.platinumDate ?? new Date().toISOString().slice(0, 10),
        targetPlat: false,
      });
    }
  };

  const metaBits = [
    draft.year || null,
    `${draft.playtime}H PLAYED`,
    draft.completed
      ? `COMPLETED ${formatDateShort(draft.completed).toUpperCase()}`
      : draft.status === "playing" ? "IN PROGRESS" : null,
    draft.score != null ? `★ ${(draft.score / 2).toFixed(1)}` : null,
  ].filter(Boolean);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[100] overflow-y-auto bg-[rgba(5,6,8,0.74)] backdrop-blur-[14px]"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={draft.title}
        initial={{ opacity: 0, y: 22, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.22, ease: [0.2, 0.8, 0.2, 1] } }}
        transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative mx-auto my-[34px] w-full max-w-[1040px] overflow-hidden rounded-[22px] border border-white/[0.09] bg-[#0C0E11] shadow-[0_60px_140px_rgba(0,0,0,0.72)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Media header */}
        <div
          className="relative flex min-h-[340px] items-end justify-center px-11 pt-11"
          style={{ background: `radial-gradient(120% 105% at 50% 0%, ${tint}52, transparent 66%), linear-gradient(180deg,#14171C,#0C0E11)` }}
        >
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 z-[5] grid h-9 w-9 place-items-center rounded-full border border-white/[0.12] bg-[rgba(10,11,13,0.5)] text-[color:var(--ink-dim)] transition-[background-color,scale] hover:bg-white/10 active:scale-[0.95]"
          >
            <X size={16} />
          </button>

          {draft.platinum && (
            <div className="pointer-events-none absolute bottom-2.5 right-[34px]">
              <Trophy scale={0.6} spin={10} />
            </div>
          )}

          {hasClip ? (
            <div className="relative w-[min(640px,100%)] overflow-hidden rounded-t-[16px] border border-b-0 border-white/[0.12]" style={{ aspectRatio: "16/9" }}>
              <iframe
                src={embedUrl}
                title={`${draft.title} clip`}
                allow="accelerometer; encrypted-media; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          ) : (
            <div
              className="relative overflow-hidden rounded-t-[14px] border border-b-0 border-white/[0.13] bg-cover bg-center"
              style={{ width: 250, height: 334, backgroundImage: `url("${coverSrc}")` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- sr-only probe for background-image load failure */}
              <img src={coverSrc} alt="" className="sr-only" onError={() => setCoverSrc(generateCoverDataUri(game.key, game.title))} />
              <div className="pointer-events-none absolute" style={{ top: "-20%", bottom: "-20%", left: 0, width: "36%", background: "linear-gradient(105deg,transparent,rgba(255,255,255,.13),transparent)", animation: "vSweep 6.5s ease-in-out infinite" }} />
            </div>
          )}
        </div>

        {/* Title block */}
        <div className="px-[clamp(22px,4vw,48px)] pb-1.5 pt-[26px]">
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[color:var(--ink-dim)]">
              <span className="h-[7px] w-[7px] rounded-full" style={{ background: STATUS_DOT[draft.status] }} />
              {STATUS_LABEL[draft.status].toUpperCase()}
            </span>
            {draft.platinum && (
              <span className="surface-platinum inline-flex items-center gap-[7px] rounded-full px-3.5 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.12em]">
                <DiamondIcon size={10} /> PLATINUM{draft.platinumDate ? ` · ${formatDateShort(draft.platinumDate).toUpperCase()}` : ""}
              </span>
            )}
          </div>

          <input
            value={draft.title}
            aria-label="Game title"
            onChange={(e) => patch({ title: e.target.value })}
            onBlur={() => {
              if (!draft.title.trim()) setDraft((d) => ({ ...d, title: game.title }));
            }}
            className="mt-2.5 w-full border-none bg-transparent p-0 font-display font-bold tracking-[-0.03em] text-[color:var(--ink)] outline-none"
            style={{ fontSize: "clamp(36px,5vw,56px)", lineHeight: 1 }}
          />

          <div className="mt-3 font-mono text-[12px] tracking-[0.07em] text-[color:var(--ink-dim)]">
            {metaBits.join(" / ")}
          </div>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-[22px] px-[clamp(22px,4vw,48px)] pb-2 pt-[22px]">
          {/* Left column */}
          <div className="flex flex-col gap-3.5">
            <ToggleRow
              title="Platinum earned"
              subtitle="Places the trophy in your vault"
              on={draft.platinum}
              metal
              onToggle={togglePlat}
            />
            <ToggleRow
              title="Targeting platinum"
              subtitle="Adds it to the platinum hunt"
              on={draft.targetPlat}
              onToggle={() => patch({ targetPlat: !draft.targetPlat })}
            />

            <Field label="Status">
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((s) => (
                  <ChipButton key={s} active={draft.status === s} onClick={() => patch({ status: s })}>
                    {STATUS_LABEL[s]}
                  </ChipButton>
                ))}
              </div>
            </Field>

            <Field label="Mood">
              <div className="flex flex-wrap gap-2">
                <ChipButton active={draft.mood == null} onClick={() => patch({ mood: null })}>None</ChipButton>
                {MOODS.map((m) => (
                  <ChipButton key={m} active={draft.mood === m} onClick={() => patch({ mood: m as GameMood })}>
                    {m.charAt(0) + m.slice(1).toLowerCase()}
                  </ChipButton>
                ))}
              </div>
            </Field>
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-3.5">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Playtime (h)">
                <input
                  type="number"
                  min={0}
                  aria-label="Playtime in hours"
                  value={draft.playtime}
                  onChange={(e) => patch({ playtime: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full rounded-[12px] border border-white/[0.09] bg-white/[0.04] px-3.5 py-[11px] font-mono text-[15px] text-[color:var(--ink)] outline-none focus:border-[color:var(--ac)]"
                />
              </Field>

              <Field label={`Difficulty · ${draft.difficulty || 0}/5`}>
                <div className="flex h-[41px] items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      onClick={() => patch({ difficulty: draft.difficulty === v ? 0 : v })}
                      className="h-[27px] flex-1 rounded-[7px] border border-white/[0.07] transition-[background-color,scale] duration-150 active:scale-[0.96]"
                      style={{
                        background: (draft.difficulty || 0) >= v ? "var(--ac)" : "rgba(255,255,255,.07)",
                      }}
                      aria-label={`Difficulty ${v}`}
                    />
                  ))}
                </div>
              </Field>

              <Field label="Started">
                <input
                  type="date"
                  aria-label="Date started"
                  value={draft.started ?? ""}
                  onChange={(e) => patch({ started: e.target.value || null })}
                  className="w-full rounded-[12px] border border-white/[0.09] bg-white/[0.04] px-3.5 py-[11px] font-mono text-[13px] text-[color:var(--ink)] outline-none [color-scheme:dark] focus:border-[color:var(--ac)]"
                />
              </Field>

              <Field label="Completed">
                <input
                  type="date"
                  aria-label="Date completed"
                  value={draft.completed ?? ""}
                  onChange={(e) => patch({ completed: e.target.value || null })}
                  className="w-full rounded-[12px] border border-white/[0.09] bg-white/[0.04] px-3.5 py-[11px] font-mono text-[13px] text-[color:var(--ink)] outline-none [color-scheme:dark] focus:border-[color:var(--ac)]"
                />
              </Field>
            </div>

            <Field label="Rating">
              <div className="flex items-center gap-4 rounded-[14px] border border-white/[0.07] bg-white/[0.03] px-4 py-3">
                <div
                  onMouseMove={starMove}
                  onMouseLeave={() => setHoverStars(null)}
                  onClick={starClick}
                  onKeyDown={starKey}
                  tabIndex={0}
                  className="relative cursor-pointer select-none rounded text-[29px] leading-none"
                  style={{ letterSpacing: "5px" }}
                  role="slider"
                  aria-label="Rating (arrow keys to adjust, Delete to clear)"
                  aria-valuemin={0}
                  aria-valuemax={5}
                  aria-valuenow={draft.score != null ? draft.score / 2 : 0}
                >
                  <div className="text-white/[0.14]">★★★★★</div>
                  <div className="absolute inset-0 overflow-hidden whitespace-nowrap text-[color:var(--gold)]" style={{ width: `${starPct}%`, textShadow: "0 0 14px rgba(231,184,92,.55)" }}>★★★★★</div>
                </div>
                <span className="min-w-[34px] font-mono text-[17px] font-bold text-[color:var(--gold)]">
                  {displayStars > 0 ? displayStars.toFixed(1) : ""}
                </span>
                {draft.score != null && (
                  <button onClick={() => patch({ score: null })} className="ml-auto font-mono text-[10px] tracking-[0.1em] text-[color:var(--ink-dim)] transition-colors hover:text-[color:var(--ink)]">CLEAR</button>
                )}
              </div>
            </Field>

            <Field label="YouTube clip URL">
              <input
                placeholder="Paste a YouTube link…"
                aria-label="YouTube clip URL"
                value={draft.youtube ?? ""}
                onChange={(e) => patch({ youtube: e.target.value })}
                onBlur={(e) => {
                  const embed = normaliseYouTube(e.target.value);
                  if (embed) patch({ youtube: embed });
                }}
                className="w-full rounded-[12px] border border-white/[0.09] bg-white/[0.04] px-3.5 py-[11px] font-mono text-[13px] text-[color:var(--ink)] outline-none focus:border-[color:var(--ac)]"
              />
            </Field>
          </div>
        </div>

        {/* Notes */}
        <div className="px-[clamp(22px,4vw,48px)] pt-3.5">
          <div className="mb-2 font-mono text-[10px] tracking-[0.16em] text-[color:var(--ink-dim)]">NOTES</div>
          <textarea
            rows={3}
            placeholder="Add a note…"
            aria-label="Notes"
            value={draft.note ?? ""}
            onChange={(e) => patch({ note: e.target.value })}
            className="w-full resize-y rounded-[15px] border border-white/[0.08] bg-gradient-to-b from-[#101318] to-[#0D1014] px-[17px] py-[15px] text-[14.5px] leading-[1.7] text-[color:var(--ink)] outline-none focus:border-[color:var(--ac)]"
          />
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 px-[clamp(22px,4vw,48px)] pb-[26px] pt-[18px]">
          <button
            onClick={handleDelete}
            className="rounded-[12px] border border-[color:var(--danger)]/25 bg-transparent px-[17px] py-2.5 text-[13px] text-[color:var(--danger)]/80 transition-colors hover:bg-[color:var(--danger)]/[0.08]"
          >
            Remove game
          </button>
          {draft.slug && (
            <Link
              href={`/game/${draft.slug}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-[12px] border border-white/[0.1] px-[15px] py-2.5 text-[13px] text-[color:var(--ink-dim)] transition-colors hover:border-white/[0.18] hover:text-[color:var(--ink)]"
            >
              <SquareArrowOutUpRight size={13} strokeWidth={2.2} /> Game page
            </Link>
          )}
          <span className="font-mono text-[10.5px] tracking-[0.1em] text-[color:var(--ink-dim)]">SAVES AS YOU TYPE</span>
          <div className="flex-1" />
          <button
            onClick={onClose}
            className="rounded-[12px] border border-white/[0.14] bg-[color:var(--ac)] px-[26px] py-[11px] text-[14px] font-bold text-[color:var(--ac-ink)] transition-[filter,scale] hover:brightness-110 active:scale-[0.98]"
          >
            Done
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label className="font-mono text-[10px] tracking-[0.16em] text-[color:var(--ink-dim)]">{label.toUpperCase()}</label>
      {children}
    </div>
  );
}

function ChipButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={[
        "inline-flex items-center rounded-full border px-[13px] py-[7px] text-[12.5px] transition-[background-color,border-color,color,scale] active:scale-[0.97]",
        active
          ? "border-transparent bg-[color:var(--ac)] font-bold text-[color:var(--ac-ink)]"
          : "border-white/[0.1] bg-white/[0.04] font-medium text-[color:var(--ink-dim)] hover:text-[color:var(--ink)]",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function ToggleRow({
  title,
  subtitle,
  on,
  metal,
  onToggle,
}: {
  title: string;
  subtitle: string;
  on: boolean;
  metal?: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[15px] border border-white/[0.07] bg-white/[0.03] px-[17px] py-[15px]">
      <div>
        <div className="text-[14px] font-bold">{title}</div>
        <div className="mt-[3px] text-[12px] text-[color:var(--ink-faint)]">{subtitle}</div>
      </div>
      <button
        onClick={onToggle}
        aria-pressed={on}
        aria-label={title}
        className="relative h-[27px] w-12 shrink-0 rounded-full"
        style={{
          background: on ? (metal ? "linear-gradient(180deg,#EDF7F8,#A9CCD2)" : "var(--ac)") : "rgba(255,255,255,.09)",
          boxShadow: on
            ? `0 0 18px ${metal ? "rgba(185,229,235,.4)" : "color-mix(in srgb,var(--ac) 40%,transparent)"}, inset 0 1px 0 rgba(255,255,255,.5)`
            : "inset 0 1px 3px rgba(0,0,0,.5)",
          transition: "box-shadow .2s ease-out, background-color .2s ease-out",
        }}
      >
        <span
          className="absolute left-[3px] top-[3px] h-[21px] w-[21px] rounded-full"
          style={{
            transform: on ? "translateX(21px)" : "translateX(0)",
            background: on ? "linear-gradient(180deg,#FFFFFF,#C9DEE2)" : "linear-gradient(180deg,#3A414C,#262B33)",
            boxShadow: "0 2px 6px rgba(0,0,0,.5)",
            transition: "transform .2s cubic-bezier(.2,.8,.2,1), background .2s ease-out",
          }}
        />
      </button>
    </div>
  );
}
