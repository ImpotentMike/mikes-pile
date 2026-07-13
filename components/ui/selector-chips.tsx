"use client";

import * as React from "react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export type SelectorChipsProps = {
  options: string[];
  /** Controlled selection. Omit to let the component manage its own state. */
  value?: string[];
  /** Initial selection when uncontrolled. */
  defaultValue?: string[];
  onChange?: (selected: string[]) => void;
  className?: string;
};

const SelectorChips: React.FC<SelectorChipsProps> = ({
  options,
  value,
  defaultValue,
  onChange,
  className,
}) => {
  const [internal, setInternal] = useState<string[]>(defaultValue ?? []);
  const isControlled = value !== undefined;
  const selected = isControlled ? value : internal;

  const toggleChip = (option: string) => {
    const updated = selected.includes(option)
      ? selected.filter((o) => o !== option)
      : [...selected, option];
    if (!isControlled) setInternal(updated);
    onChange?.(updated);
  };

  return (
    <div
      className={cn(
        "flex flex-wrap gap-2 rounded-[18px] border border-white/[0.08] bg-[color:var(--panel)] p-3 shadow-[0_18px_40px_rgba(0,0,0,0.35)]",
        className
      )}
    >
      {options.map((option) => {
        const isSelected = selected.includes(option);
        return (
          <motion.button
            key={option}
            type="button"
            onClick={() => toggleChip(option)}
            aria-pressed={isSelected}
            initial={false}
            whileTap={{ scale: 0.97 }}
            className={cn(
              "flex items-center justify-center rounded-full border px-4 py-2 text-sm font-medium cursor-pointer transition-colors duration-150",
              isSelected
                ? "border-transparent bg-[color:var(--ac)] font-semibold text-[color:var(--ac-ink)]"
                : "border-white/[0.12] bg-white/[0.04] text-[color:var(--ink-dim)] hover:border-white/25 hover:text-[color:var(--ink)]"
            )}
          >
            <span className="flex items-center">
              <span>{option}</span>
              {/* Reserve space for the tick, animating it in on select */}
              <motion.span
                animate={{ width: isSelected ? 18 : 0, marginLeft: isSelected ? 8 : 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="flex items-center overflow-hidden"
              >
                <AnimatePresence>
                  {isSelected && (
                    <motion.span
                      key="tick"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1.15, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 20 }}
                      style={{ pointerEvents: "none" }}
                    >
                      {/* Tickmark — draws itself in; inherits the chip's ink via currentColor */}
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden>
                        <motion.path
                          d="M5 10.5L9 14.5L15 7.5"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.25 }}
                        />
                      </svg>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
};

export { SelectorChips };
