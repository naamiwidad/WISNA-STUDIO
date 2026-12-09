import React from "react";
import { useTempoFrame } from "../config/timing";
import { AbsoluteFill } from "remotion";
import { BRAND_FILES } from "../config/brand";
import { FONTS } from "../config/fonts";
import { BRAND, TONES } from "../config/theme";
import { GlowSparkle } from "../components/layers/Glow";
import { LogoSlot } from "../components/graphics/LogoSlot";
import { pop, ramp } from "../components/layers/anim";

/**
 * SCÈNE 5 — SIGNATURE (7 → 9 s)
 * Le vrai logo WISNA STUDIO (fichier fourni, non modifié) apparaît,
 * puis la carte de l'épisode : numéro, titre, sous-titre.
 */
export const Scene5Signature: React.FC<{ episodeNumber: number; episodeTitle: string; subtitle?: string }> = ({
  episodeNumber,
  episodeTitle,
  subtitle,
}) => {
  const f = useTempoFrame();
  const logoIn = pop(f, 2, 30, 16);
  const lift = ramp(f, 20, 34, 0, 1);
  const epIn = pop(f, 22, 30, 14);
  const titleIn = ramp(f, 26, 40);
  const subIn = ramp(f, 34, 46);

  const blobs = [
    { x: -60, y: 120, r: 260, c: BRAND.violet },
    { x: 1140, y: 380, r: 220, c: BRAND.rose },
    { x: -40, y: 1700, r: 240, c: BRAND.orange },
    { x: 1100, y: 1820, r: 280, c: BRAND.pervenche },
  ];

  return (
    <AbsoluteFill style={{ background: BRAND_FILES.logoBackground, overflow: "hidden" }}>
      {blobs.map((b, i) => {
        const p = pop(f, i * 3, 30, 20);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: b.x - b.r,
              top: b.y - b.r,
              width: b.r * 2,
              height: b.r * 2,
              borderRadius: "42% 58% 63% 37% / 46% 38% 62% 54%",
              background: b.c,
              opacity: 0.32 * p,
              filter: "blur(30px)",
              transform: `scale(${p}) rotate(${f * (i % 2 ? 0.5 : -0.5)}deg)`,
            }}
          />
        );
      })}

      {/* logo officiel */}
      <div
        style={{
          position: "absolute",
          left: 540 - 400,
          top: 520 - 400 - lift * 170,
          width: 800,
          height: 800,
          opacity: Math.min(1, logoIn * 1.4),
          transform: `scale(${0.88 + 0.12 * logoIn})`,
        }}
      >
        <LogoSlot width={800} height={800} />
      </div>
      <GlowSparkle x={250} y={360 - lift * 170} size={22 * pop(f, 10)} rotate={f * 3} color={BRAND.orange} />
      <GlowSparkle x={860} y={700 - lift * 170} size={16 * pop(f, 14)} rotate={-f * 3} color={BRAND.rose} />

      {/* carte épisode */}
      <div
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          top: 1020,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: FONTS.sans,
            fontWeight: 700,
            fontSize: 46,
            letterSpacing: 14,
            color: "#FFFBF2",
            background: BRAND.rose,
            padding: "16px 34px 14px 48px",
            borderRadius: 60,
            boxShadow: `0 10px 0 ${TONES.roseDeep}`,
            opacity: Math.min(1, epIn * 1.5),
            transform: `scale(${0.7 + 0.3 * epIn}) rotate(${(1 - epIn) * -6}deg)`,
          }}
        >
          ÉPISODE {episodeNumber}
        </div>
        <div
          style={{
            marginTop: 54,
            fontFamily: FONTS.title,
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: episodeTitle.length > 22 ? 92 : 112,
            lineHeight: 1.02,
            color: TONES.ink,
            letterSpacing: -1,
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 40}px)`,
            clipPath: `inset(0 ${(1 - titleIn) * 100}% 0 0)`,
          }}
        >
          {episodeTitle}
        </div>
        {subtitle && (
          <div
            style={{
              marginTop: 26,
              fontFamily: FONTS.hand,
              fontWeight: 700,
              fontSize: 62,
              color: TONES.violetDeep,
              opacity: subIn,
              transform: `translateY(${(1 - subIn) * 20}px) rotate(-2deg)`,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
