/** Découpage du générique (en images, 30 i/s). */
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const SCENES = {
  ouverture: { from: 0, duration: 45 }, // 0 → 1,5 s
  personnage: { from: 45, duration: 45 }, // 1,5 → 3 s
  univers: { from: 90, duration: 45 }, // 3 → 4,5 s
  titre: { from: 135, duration: 75 }, // 4,5 → 7 s
  signature: { from: 210, duration: 60 }, // 7 → 9 s
} as const;

export const TOTAL_FRAMES = 270; // 9 s

/** Les scènes continuent quelques images après leur fin, sous la transition. */
export const OVERLAP = 8;
/** Durée totale d'une transition organique (centrée sur la coupe). */
export const WIPE = 16;
