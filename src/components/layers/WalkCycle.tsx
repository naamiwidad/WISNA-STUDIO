import React from "react";
import { Img, staticFile } from "remotion";
import walk from "../../assets/characters/walk/walk.json";

/**
 * Cycle de marche à partir des 5 dessins clés fournis (characters/walk/pose1…5.png).
 * Chaque pose est ancrée sur le centre de la tête (x) et les pieds (y),
 * pendant que le personnage avance de façon continue.
 *
 *  - `frame`        : image courante
 *  - `x`, `feetY`   : position à l'écran (centre de la tête, ligne des pieds)
 *  - `scale`        : taille (1 = taille de la vidéo source, ~720 px)
 *  - `framesPerPose`: tenue de chaque dessin (4 → 7,5 dessins/s, rendu « animation dessinée »)
 */
type Pose = { w: number; h: number; anchorX: number };
const POSES = (walk as { poses: Pose[] }).poses;

export const WalkCycle: React.FC<{
  frame: number;
  x: number;
  feetY: number;
  scale: number;
  framesPerPose?: number;
  shadow?: boolean;
}> = ({ frame, x, feetY, scale, framesPerPose = 4, shadow = true }) => {
  const i = Math.floor(Math.max(0, frame) / framesPerPose) % POSES.length;
  const p = POSES[i];
  const w = p.w * scale;
  const h = p.h * scale;
  return (
    <>
      {shadow && (
        <div
          style={{
            position: "absolute",
            left: x - 170 * scale,
            top: feetY - 26 * scale,
            width: 380 * scale,
            height: 52 * scale,
            borderRadius: "50%",
            background: "radial-gradient(ellipse at center, rgba(110,70,60,0.35) 0%, rgba(110,70,60,0) 70%)",
          }}
        />
      )}
      <Img
        src={staticFile(`characters/walk/pose${i + 1}.png`)}
        style={{ position: "absolute", left: x - p.anchorX * scale, top: feetY - h, width: w, height: h }}
      />
    </>
  );
};
