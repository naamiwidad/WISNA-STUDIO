import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { HEIGHT, WIDTH, WIPE } from "../../config/timing";

/** Contour organique « fait main » : cercle déformé par quelques harmoniques */
const blobPath = (cx: number, cy: number, r: number, seed: number, wobble = 0.08) => {
  const pts: [number, number][] = [];
  const N = 48;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const k =
      1 +
      wobble * Math.sin(a * 3 + seed) +
      wobble * 0.6 * Math.sin(a * 5 + seed * 2.1) +
      wobble * 0.4 * Math.cos(a * 7 + seed * 0.7);
    pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]);
  }
  // courbe lissée (Catmull-Rom → Bézier)
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % N];
    const p3 = pts[(i + 2) % N];
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  return d + "Z";
};

/**
 * Transition par formes organiques, centrée sur l'image `at` :
 * des taches de couleur (palette WISNA) envahissent l'écran depuis `from`,
 * puis s'ouvrent depuis `to` pour révéler la scène suivante.
 */
export const OrganicWipe: React.FC<{
  at: number;
  colors: string[];
  from?: [number, number];
  to?: [number, number];
  seed?: number;
}> = ({ at, colors, from = [WIDTH, HEIGHT], to = [WIDTH / 2, HEIGHT / 2], seed = 1 }) => {
  const frame = useCurrentFrame();
  const start = at - WIPE / 2;
  const p = (frame - start) / WIPE;
  if (p <= 0 || p >= 1) return null;
  const R = Math.hypot(WIDTH, HEIGHT) * 1.15;
  const id = `wipe-${at}`;
  const inP = (i: number) =>
    interpolate(p, [0.02 + i * 0.07, 0.5], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.55, 0, 0.75, 0.45),
    });
  const outP = interpolate(p, [0.5, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.55, 0.35, 1),
  });
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <mask id={id}>
          <rect width={WIDTH} height={HEIGHT} fill="white" />
          {outP > 0 && <path d={blobPath(to[0], to[1], outP * R, seed + 3, 0.1)} fill="black" />}
        </mask>
      </defs>
      <g mask={`url(#${id})`}>
        {colors.map((c, i) => {
          const r = inP(i) * R;
          if (r <= 0) return null;
          return <path key={i} d={blobPath(from[0], from[1], r, seed + i * 1.7)} fill={c} />;
        })}
      </g>
    </svg>
  );
};
