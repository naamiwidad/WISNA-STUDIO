import { useCurrentFrame } from "remotion";

/**
 * Découpage du générique.
 * TEMPO règle la vitesse globale : 1 = rythme d'origine (9 s), 1.5 = 50 % plus lent.
 * Toutes les animations, transitions et durées suivent ce réglage.
 */
export const TEMPO = 1.5;

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

const t = (frames: number) => Math.round(frames * TEMPO);

/** Durées de base (au tempo 1), en images */
const BASE = {
  ouverture: [0, 45],
  personnage: [45, 45],
  univers: [90, 45],
  titre: [135, 75],
  signature: [210, 60],
} as const;

export const SCENES = Object.fromEntries(
  Object.entries(BASE).map(([k, [from, duration]]) => [k, { from: t(from), duration: t(duration) }]),
) as Record<keyof typeof BASE, { from: number; duration: number }>;

export const TOTAL_FRAMES = t(270); // 13,5 s au tempo 1.5

/** Les scènes continuent quelques images après leur fin, sous la transition. */
export const OVERLAP = t(8);
/** Durée totale d'une transition organique (centrée sur la coupe). */
export const WIPE = t(16);

/** Image courante ralentie selon TEMPO : à utiliser dans les scènes à la place de useCurrentFrame(). */
export const useTempoFrame = () => useCurrentFrame() / TEMPO;
