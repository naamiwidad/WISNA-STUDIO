import React from "react";
import { Img, staticFile } from "remotion";
import { HEIGHT, WIDTH } from "../../config/timing";

/**
 * Personnage peint « vivant » : corps + tête séparés (la tête pivote autour du cou),
 * respiration, léger balancement et clignements des yeux (paupières peintes par-dessus).
 */
export type Eye = { cx: number; cy: number; w: number; h: number; rot: number; skin: string };

export type CharacterRig = {
  body: string;
  head: string;
  neck: [number, number]; // pivot de la tête
  hips: [number, number]; // pivot du balancement du corps
  eyes: Eye[];
};

/** Courbe d'un clignement (0 = ouvert, 1 = fermé) : fermeture rapide, réouverture plus douce. */
export const blinkAmount = (f: number, at: number[]) => {
  for (const a of at) {
    const t = f - a;
    if (t >= 0 && t < 2.2) return t / 2.2;
    if (t >= 2.2 && t < 3.2) return 1;
    if (t >= 3.2 && t < 6.5) return 1 - (t - 3.2) / 3.3;
  }
  return 0;
};

const Eyelid: React.FC<{ eye: Eye; amount: number; id: string }> = ({ eye, amount, id }) => {
  if (amount <= 0.01) return null;
  const { cx, cy, w, h, rot, skin } = eye;
  const top = cy - h * 0.75;
  const lidBottom = top + (h * 1.35) * amount; // la paupière descend
  return (
    <g transform={`rotate(${rot} ${cx} ${cy})`}>
      <defs>
        <clipPath id={id}>
          <rect x={cx - w} y={top - 2} width={w * 2} height={lidBottom - top + 2} />
        </clipPath>
        <radialGradient id={`${id}-g`} cx="50%" cy="35%" r="65%">
          <stop offset="0" stopColor={skin} />
          <stop offset="1" stopColor={skin} stopOpacity={0.92} />
        </radialGradient>
      </defs>
      <ellipse
        cx={cx}
        cy={cy}
        rx={w * 0.62}
        ry={h * 0.78}
        fill={`url(#${id}-g)`}
        clipPath={`url(#${id})`}
        style={{ filter: "blur(0.6px)" }}
      />
      {/* ligne de cils qui accompagne la paupière */}
      <path
        d={`M${cx - w * 0.56},${Math.min(lidBottom, cy + h * 0.1) - 1} Q${cx},${Math.min(lidBottom, cy + h * 0.45) + 2} ${cx + w * 0.56},${Math.min(lidBottom, cy + h * 0.1) - 1}`}
        stroke="#2a1410"
        strokeWidth={Math.max(2, h * 0.16)}
        strokeLinecap="round"
        fill="none"
        opacity={Math.min(1, amount * 1.6)}
      />
    </g>
  );
};

export const LivingCharacter: React.FC<{
  rig: CharacterRig;
  f: number; // temps (images ralenties)
  headTilt: number; // degrés
  headShift?: [number, number];
  sway?: number; // degrés
  breath?: number; // 0..1 amplitude
  blink: number;
}> = ({ rig, f, headTilt, headShift = [0, 0], sway = 0, breath = 1, blink }) => {
  const b = 1 + Math.sin(f / 11) * 0.006 * breath;
  const id = React.useId().replace(/:/g, "");
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: `${rig.hips[0]}px ${rig.hips[1]}px`,
        transform: `rotate(${sway}deg) scale(${1 + (b - 1) * 0.4}, ${b})`,
      }}
    >
      <Img src={staticFile(rig.body)} style={{ position: "absolute", width: WIDTH, height: HEIGHT }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: `${rig.neck[0]}px ${rig.neck[1]}px`,
          transform: `translate(${headShift[0]}px, ${headShift[1]}px) rotate(${headTilt}deg)`,
        }}
      >
        <Img src={staticFile(rig.head)} style={{ position: "absolute", width: WIDTH, height: HEIGHT }} />
        <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", inset: 0 }}>
          {rig.eyes.map((e, i) => (
            <Eyelid key={i} eye={e} amount={blink} id={`${id}-lid${i}`} />
          ))}
        </svg>
      </div>
    </div>
  );
};

/** Réglages des deux illustrations animées */
export const RIGS: Record<"bureau" | "carnet", CharacterRig> = {
  bureau: {
    body: "scenes/scene1-body.png",
    head: "scenes/scene1-head.png",
    neck: [610, 960],
    hips: [560, 1500],
    eyes: [
      { cx: 511, cy: 783, w: 50, h: 26, rot: 12, skin: "#c96a35" },
      { cx: 614, cy: 810, w: 66, h: 24, rot: 5, skin: "#b05b30" },
    ],
  },
  carnet: {
    body: "scenes/scene3-body.png",
    head: "scenes/scene3-head.png",
    neck: [600, 700],
    hips: [600, 1500],
    eyes: [
      { cx: 487, cy: 500, w: 52, h: 28, rot: 15, skin: "#c56d3b" },
      { cx: 590, cy: 529, w: 58, h: 24, rot: 8, skin: "#ab5329" },
    ],
  },
};
