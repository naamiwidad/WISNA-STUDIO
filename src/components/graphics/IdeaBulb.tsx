import React from "react";
import { BRAND, TONES } from "../../config/theme";

/** Ampoule « idée » avec rayons. `glow` 0..1 anime les rayons. */
export const IdeaBulb: React.FC<{ x: number; y: number; scale?: number; glow?: number; rotate?: number }> = ({
  x,
  y,
  scale = 1,
  glow = 1,
  rotate = 0,
}) => {
  const INK = TONES.ink;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <circle r={70 + glow * 10} fill="#FFE9A8" opacity={0.35 * glow} />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const r1 = 62;
        const r2 = 62 + 26 * glow;
        if (i === 4) return null;
        return (
          <path
            key={i}
            d={`M${Math.cos(a) * r1},${Math.sin(a) * r1 - 6} L${Math.cos(a) * r2},${Math.sin(a) * r2 - 6}`}
            stroke={i % 2 ? BRAND.orange : BRAND.rose}
            strokeWidth={8}
            strokeLinecap="round"
            opacity={glow}
          />
        );
      })}
      <path
        d="M0,-48 C-30,-48 -44,-26 -38,-4 C-34,12 -18,20 -18,38 H18 C18,20 34,12 38,-4 C44,-26 30,-48 0,-48Z"
        fill="#FFE07A"
        stroke={INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      <path d="M-22,-24 C-18,-34 -8,-38 0,-38" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />
      <path d="M-8,36 V12 L0,4 L8,12 V36" stroke={BRAND.corail} strokeWidth={3.5} fill="none" strokeLinejoin="round" />
      <rect x={-20} y={38} width={40} height={22} rx={6} fill={BRAND.violet} stroke={INK} strokeWidth={4} />
      <path d="M-18,49 H18" stroke={INK} strokeWidth={3} />
      <path d="M-8,60 H8" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};
