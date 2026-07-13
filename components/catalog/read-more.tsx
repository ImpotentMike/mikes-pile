"use client";

import { useState } from "react";

/** Long catalog descriptions clamp to a readable block until expanded. */
export function ReadMore({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 700;

  return (
    <div>
      <p
        className={[
          "whitespace-pre-line text-[14.5px] leading-[1.75] text-[color:var(--ink-dim)]",
          long && !open ? "line-clamp-[8]" : "",
        ].join(" ")}
      >
        {text}
      </p>
      {long && (
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mt-2.5 inline-block font-mono text-[10.5px] tracking-[0.14em] text-[color:var(--ac)] transition-[color,scale] hover:text-[color:var(--ink)] active:scale-[0.97]"
        >
          {open ? "SHOW LESS" : "READ MORE"}
        </button>
      )}
    </div>
  );
}
