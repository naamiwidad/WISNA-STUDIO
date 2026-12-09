/** Palette officielle WISNA STUDIO */
export const BRAND = {
  violet: "#B27FE0",
  rose: "#F685A2",
  orange: "#FFAA29",
  corail: "#FF8B65",
  pervenche: "#9EB4FF",
  creme: "#FFF3D9",
} as const;

/** Couleurs dérivées (ombres, encre, nuances) — calculées à partir de la palette */
export const TONES = {
  ink: "#3A2340", // trait principal, prune très foncé (jamais noir pur)
  inkSoft: "#6B4A72",
  violetDeep: "#7E4FB3",
  violetLight: "#D9C2F0",
  violetMist: "#EBDDF8",
  roseDeep: "#D9587E",
  roseLight: "#FBC6D3",
  roseMist: "#FDE3EA",
  creme: "#FFF3D9",
  cremeDeep: "#F3DDB0",
  wood: "#E9C99A",
  woodDeep: "#C99B66",
  paper: "#FFF8EA",
} as const;
