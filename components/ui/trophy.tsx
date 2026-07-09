"use client";

import { memo } from "react";

/**
 * A spinning 3D platinum trophy, built entirely from CSS transforms —
 * an octahedron of eight clip-path triangles with brushed-metal gradients.
 * Ported from the Claude Design "The Vault" prototype. No WebGL.
 */

const UP = [
  "linear-gradient(200deg,#F4FCFD,#C3E0E5 45%,#7E9EA6)",
  "linear-gradient(200deg,#CFE8EC,#93B8C0 50%,#5B7A82)",
  "linear-gradient(200deg,#A4C7CE,#70929A 55%,#455B62)",
  "linear-gradient(200deg,#E2F3F6,#ABCED4 50%,#6F8E96)",
];
const LO = [
  "linear-gradient(18deg,#E6F4F6,#A7CBD1 45%,#5E7C84)",
  "linear-gradient(18deg,#BCD9DE,#82A6AE 50%,#4A656D)",
  "linear-gradient(18deg,#93B6BD,#61828A 55%,#3A4F56)",
  "linear-gradient(18deg,#D3E9EC,#98BCC3 50%,#617F87)",
];

interface TrophyProps {
  /** Visual scale multiplier (1 ≈ 64×112px footprint). */
  scale?: number;
  /** Seconds per rotation. */
  spin?: number;
  className?: string;
}

function TrophyImpl({ scale = 1, spin = 9, className }: TrophyProps) {
  const faces: React.ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    faces.push(
      <div
        key={`u${i}`}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 56,
          height: 52,
          clipPath: "polygon(50% 0,100% 100%,0 100%)",
          transformOrigin: "50% 100%",
          transform: `rotateY(${i * 90}deg) translateZ(28px) rotateX(32.5deg)`,
          background: UP[i],
          backfaceVisibility: "hidden",
        }}
      />
    );
    faces.push(
      <div
        key={`l${i}`}
        style={{
          position: "absolute",
          left: 0,
          top: 52,
          width: 56,
          height: 52,
          clipPath: "polygon(0 0,100% 0,50% 100%)",
          transformOrigin: "50% 0%",
          transform: `rotateY(${i * 90}deg) translateZ(28px) rotateX(-32.5deg)`,
          background: LO[i],
          backfaceVisibility: "hidden",
        }}
      />
    );
  }

  return (
    <div
      className={className}
      style={{
        perspective: "700px",
        width: 64 * scale,
        height: 112 * scale,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        filter:
          "drop-shadow(0 20px 32px rgba(0,0,0,.55)) drop-shadow(0 0 20px rgba(185,229,235,.3))",
      }}
    >
      <div style={{ transform: `scale(${scale}) rotateX(-12deg)`, transformStyle: "preserve-3d" }}>
        <div
          style={{
            width: 56,
            height: 104,
            position: "relative",
            transformStyle: "preserve-3d",
            animation: `vSpin ${spin}s linear infinite`,
          }}
        >
          {faces}
        </div>
      </div>
    </div>
  );
}

export const Trophy = memo(TrophyImpl);
