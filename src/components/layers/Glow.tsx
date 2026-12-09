import React from "react";
import { BRAND } from "../../config/theme";

/** Étoile à 4 branches lumineuse (rendu doux, compatible avec les illustrations peintes) */
export const GlowSparkle: React.FC<{
  x: number;
  y: number;
  size: number;
  color?: string;
  rotate?: number;
  opacity?: number;
  glow?: number;
}> = ({ x, y, size, color = BRAND.orange, rotate = 0, opacity = 1, glow = 1 }) => {
  const s = size;
  const d = `M0,${-s} C${s * 0.12},${-s * 0.22} ${s * 0.22},${-s * 0.12} ${s},0 C${s * 0.22},${s * 0.12} ${s * 0.12},${s * 0.22} 0,${s} C${-s * 0.12},${s * 0.22} ${-s * 0.22},${s * 0.12} ${-s},0 C${-s * 0.22},${-s * 0.12} ${-s * 0.12},${-s * 0.22} 0,${-s}Z`;
  return (
    <svg
      width={s * 4}
      height={s * 4}
      viewBox={`${-s * 2} ${-s * 2} ${s * 4} ${s * 4}`}
      style={{
        position: "absolute",
        left: x - s * 2,
        top: y - s * 2,
        opacity,
        overflow: "visible",
        filter: glow > 0 ? `drop-shadow(0 0 ${s * 0.35 * glow}px ${color}) drop-shadow(0 0 ${s * 0.15}px #fff8e0)` : undefined,
      }}
    >
      <g transform={`rotate(${rotate})`}>
        <path d={d} fill={color} />
        <path d={d} fill="#FFFDF4" transform="scale(0.38)" opacity={0.9} />
      </g>
    </svg>
  );
};
