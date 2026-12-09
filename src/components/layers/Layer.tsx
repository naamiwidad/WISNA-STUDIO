import React from "react";
import { Img, staticFile } from "remotion";
import { HEIGHT, WIDTH } from "../../config/timing";

export type Cam = { x: number; y: number; zoom: number };

/**
 * Calque plein cadre (1080×1920) placé dans l'espace de la caméra.
 * `depth` : 0 = fond (bouge peu) … 1 = premier plan (bouge beaucoup).
 * La caméra zoome autour de (ox, oy).
 */
export const Layer: React.FC<{
  src?: string;
  cam: Cam;
  depth: number;
  ox?: number;
  oy?: number;
  extraScale?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ src, cam, depth, ox = WIDTH / 2, oy = HEIGHT / 2, extraScale = 1, style, children }) => {
  const k = 0.55 + depth * 0.9; // facteur de parallaxe
  const s = (1 + (cam.zoom - 1) * k) * extraScale;
  const tx = -cam.x * k;
  const ty = -cam.y * k;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: WIDTH,
        height: HEIGHT,
        transformOrigin: `${ox}px ${oy}px`,
        transform: `translate(${tx}px, ${ty}px) scale(${s})`,
        ...style,
      }}
    >
      {src && <Img src={staticFile(src)} style={{ width: WIDTH, height: HEIGHT, display: "block" }} />}
      {children}
    </div>
  );
};
