import React from "react";
import { useTempoFrame } from "../../config/timing";
import { random } from "remotion";
import { SETTINGS } from "../../config/settings";
import { HEIGHT, WIDTH } from "../../config/timing";

/** Poussières de lumière flottantes, réparties sur 3 profondeurs (taille, flou, vitesse). */
export const Dust: React.FC<{ count?: number; seed?: string; color?: string; drift?: number }> = ({
  count = SETTINGS.dust,
  seed = "dust",
  color = "255,240,200",
  drift = 1,
}) => {
  const frame = useTempoFrame();
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", mixBlendMode: "screen" }}>
      {Array.from({ length: count }).map((_, i) => {
        const z = random(`${seed}-z-${i}`); // 0 loin … 1 près
        const size = 4 + z * z * 26;
        const x = random(`${seed}-x-${i}`) * WIDTH + Math.sin(frame / (30 + i) + i) * 20 * drift;
        const y =
          ((random(`${seed}-y-${i}`) * HEIGHT - frame * (0.4 + z * 1.6) * drift) % HEIGHT + HEIGHT) % HEIGHT;
        const tw = 0.5 + 0.5 * Math.sin(frame / 9 + i * 2.3);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(${color},${0.9 - z * 0.3}) 0%, rgba(${color},0) 70%)`,
              filter: z > 0.75 ? `blur(${(z - 0.75) * 16}px)` : undefined,
              opacity: (0.35 + 0.5 * tw) * (0.5 + z * 0.5),
            }}
          />
        );
      })}
    </div>
  );
};

/** Rayons de lumière doux venant de la fenêtre (en haut à gauche par défaut). */
export const LightRays: React.FC<{ intensity?: number; angle?: number; origin?: [number, number] }> = ({
  intensity = 1,
  angle = 24,
  origin = [-200, -200],
}) => {
  const frame = useTempoFrame();
  const breathe = 0.8 + 0.2 * Math.sin(frame / 20);
  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: intensity * breathe }}
    >
      <defs>
        <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF1C9" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFF1C9" stopOpacity="0" />
        </linearGradient>
        <filter id="rayblur">
          <feGaussianBlur stdDeviation="28" />
        </filter>
      </defs>
      <g transform={`translate(${origin[0]} ${origin[1]}) rotate(${-angle})`} filter="url(#rayblur)">
        {[0, 1, 2, 3].map((i) => (
          <polygon
            key={i}
            points={`${120 + i * 210},0 ${200 + i * 210},0 ${420 + i * 260},2600 ${180 + i * 260},2600`}
            fill="url(#ray)"
            opacity={0.5 + 0.5 * Math.sin(frame / (14 + i * 3) + i)}
          />
        ))}
      </g>
    </svg>
  );
};

export const Vignette: React.FC<{ strength?: number; tint?: string }> = ({
  strength = SETTINGS.vignette,
  tint = "58,35,64",
}) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background: `radial-gradient(ellipse 75% 60% at 50% 46%, rgba(${tint},0) 55%, rgba(${tint},${0.55 * strength}) 100%)`,
    }}
  />
);

/** Grain papier animé (change toutes les 2 images, comme une pellicule). */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = SETTINGS.grain }) => {
  const frame = useTempoFrame();
  const seed = Math.floor(frame / 2) % 12;
  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity, pointerEvents: "none" }}
    >
      <filter id={`grain-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={3} seed={seed} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.5  0 0 0 0.9 0" />
      </filter>
      <rect width={WIDTH} height={HEIGHT} filter={`url(#grain-${seed})`} />
    </svg>
  );
};
