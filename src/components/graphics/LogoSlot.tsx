import React from "react";
import { Img, staticFile } from "remotion";
import { BRAND_FILES } from "../../config/brand";
import { FONTS } from "../../config/fonts";
import { TONES } from "../../config/theme";

/**
 * Affiche le VRAI logo (fichier image, proportions conservées via object-fit: contain).
 * Sans fichier configuré : cadre réservé en pointillés, sans aucune imitation du logo.
 */
export const LogoSlot: React.FC<{ width: number; height: number; style?: React.CSSProperties }> = ({
  width,
  height,
  style,
}) => {
  if (BRAND_FILES.logoFile) {
    return (
      <Img
        src={staticFile(BRAND_FILES.logoFile)}
        style={{ width, height, objectFit: "contain", display: "block", ...style }}
      />
    );
  }
  return (
    <div
      style={{
        width,
        height,
        border: `5px dashed ${TONES.inkSoft}`,
        borderRadius: 28,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: TONES.inkSoft,
        fontFamily: FONTS.sans,
        fontWeight: 700,
        fontSize: Math.max(14, width * 0.06),
        letterSpacing: 2,
        background: "rgba(255,248,234,0.7)",
        textAlign: "center",
        ...style,
      }}
    >
      <div>EMPLACEMENT LOGO</div>
      <div style={{ fontFamily: FONTS.hand, fontWeight: 500, fontSize: Math.max(14, width * 0.07), letterSpacing: 0 }}>
        fichier officiel à déposer
      </div>
    </div>
  );
};
