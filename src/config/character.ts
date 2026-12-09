import { BRAND, TONES } from "./theme";

/**
 * Apparence du personnage « la créatrice ».
 * Modifiez ces valeurs pour changer tenue, couleurs ou accessoires
 * sans toucher au dessin ni à l'animation.
 */
export type CharacterLook = {
  skin: string;
  skinShadow: string;
  scarf: string; // foulard / hijab
  scarfShadow: string;
  blouseBase: string;
  blousePrint: [string, string, string]; // 3 couleurs du motif feuillage
  trousers: string;
  shoes: string;
  lips: string;
  blush: string;
  glasses: boolean;
  glassesColor: string;
  notebookColor: string;
};

export const DEFAULT_LOOK: CharacterLook = {
  skin: "#8A5A3E",
  skinShadow: "#6B412C",
  scarf: "#FFF6EC",
  scarfShadow: "#E4D3EE",
  blouseBase: "#FBE7E6",
  blousePrint: ["#5A2A4C", BRAND.rose, BRAND.violet],
  trousers: "#2B1D30",
  shoes: "#FFFDF8",
  lips: "#C24D6E",
  blush: BRAND.rose,
  glasses: true,
  glassesColor: BRAND.orange,
  notebookColor: BRAND.violet,
};

export const INK = TONES.ink;
