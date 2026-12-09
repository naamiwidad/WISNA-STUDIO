import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/700.css";
import "@fontsource/fraunces/600-italic.css";
import "@fontsource/fraunces/700-italic.css";
import "@fontsource/caveat/500.css";
import "@fontsource/caveat/700.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/700.css";
import { continueRender, delayRender } from "remotion";

export const FONTS = {
  title: "'Fraunces', Georgia, serif", // titres expressifs
  hand: "'Caveat', cursive", // annotations manuscrites
  sans: "'DM Sans', Arial, sans-serif", // petites étiquettes
} as const;

// Attendre le chargement des polices avant chaque rendu
if (typeof document !== "undefined") {
  const handle = delayRender("Chargement des polices");
  Promise.all(
    [
      "600 40px Fraunces",
      "italic 700 40px Fraunces",
      "italic 600 40px Fraunces",
      "700 40px Fraunces",
      "500 40px Caveat",
      "700 40px Caveat",
      "500 40px 'DM Sans'",
      "700 40px 'DM Sans'",
    ].map((f) => document.fonts.load(f)),
  )
    .then(() => document.fonts.ready)
    .then(() => continueRender(handle))
    .catch(() => continueRender(handle));
}
