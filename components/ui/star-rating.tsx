"use client";

import { useId, useState } from "react";

interface StarRatingProps {
  value: number | null;
  onChange: (value: number | null) => void;
  size?: number;
}

export function StarRating({ value, onChange, size = 32 }: StarRatingProps) {
  const [hover, setHover] = useState<number | null>(null);
  const display = hover ?? value ?? 0;
  const stars = display / 2;

  const handleClick = (next: number) => {
    onChange(value === next ? null : next);
  };

  return (
    <div className="flex items-center gap-3">
      <div
        className="flex items-center gap-1"
        onMouseLeave={() => setHover(null)}
        role="radiogroup"
        aria-label="Rating"
      >
        {[0, 1, 2, 3, 4].map((i) => {
          const halfScore = i * 2 + 1;
          const fullScore = i * 2 + 2;
          return (
            <div
              key={i}
              className="relative"
              style={{ width: size, height: size }}
            >
              <Star
                size={size}
                leftFilled={display >= halfScore}
                rightFilled={display >= fullScore}
              />
              <button
                type="button"
                aria-label={`${halfScore / 2} stars`}
                aria-checked={value === halfScore}
                role="radio"
                onClick={() => handleClick(halfScore)}
                onMouseEnter={() => setHover(halfScore)}
                className="absolute inset-y-0 left-0 w-1/2 cursor-pointer"
              />
              <button
                type="button"
                aria-label={`${fullScore / 2} stars`}
                aria-checked={value === fullScore}
                role="radio"
                onClick={() => handleClick(fullScore)}
                onMouseEnter={() => setHover(fullScore)}
                className="absolute inset-y-0 right-0 w-1/2 cursor-pointer"
              />
            </div>
          );
        })}
      </div>
      <span className="font-mono text-[20px] font-semibold tracking-[-0.02em] text-[#5BC5D4] tabular-nums">
        {value == null && hover == null ? "—" : stars.toFixed(1)}
      </span>
    </div>
  );
}

function Star({
  size,
  leftFilled,
  rightFilled,
}: {
  size: number;
  leftFilled: boolean;
  rightFilled: boolean;
}) {
  const uid = useId();
  const leftClip = `sr-l-${uid}`;
  const rightClip = `sr-r-${uid}`;
  const path =
    "M12 2.2l2.95 6.55 7.15.62-5.4 4.74 1.62 6.99L12 17.6l-6.32 3.5 1.62-6.99-5.4-4.74 7.15-.62L12 2.2z";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="pointer-events-none block"
      aria-hidden
    >
      <defs>
        <clipPath id={leftClip}>
          <rect x="0" y="0" width="12" height="24" />
        </clipPath>
        <clipPath id={rightClip}>
          <rect x="12" y="0" width="12" height="24" />
        </clipPath>
      </defs>
      <path
        d={path}
        fill="rgba(255,255,255,0.05)"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="0.75"
        strokeLinejoin="round"
      />
      {leftFilled && (
        <path
          d={path}
          fill="#5BC5D4"
          clipPath={`url(#${leftClip})`}
          className="drop-shadow-[0_0_4px_rgba(91,197,212,0.4)]"
        />
      )}
      {rightFilled && (
        <path
          d={path}
          fill="#5BC5D4"
          clipPath={`url(#${rightClip})`}
          className="drop-shadow-[0_0_4px_rgba(91,197,212,0.4)]"
        />
      )}
    </svg>
  );
}
