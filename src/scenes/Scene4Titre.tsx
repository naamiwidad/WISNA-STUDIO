import React from "react";
import { useTempoFrame } from "../config/timing";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { SETTINGS } from "../config/settings";
import { BRAND } from "../config/theme";
import { Dust } from "../components/layers/Atmosphere";
import { GlowSparkle } from "../components/layers/Glow";
import { TitleCard } from "../components/graphics/TitleCard";
import { pop, ramp } from "../components/layers/anim";

/**
 * SCÈNE 4 — LE TITRE (4,5 → 7 s)
 * Le studio passe en arrière-plan (flou + voile violet), un cadre illustré
 * se pose au centre : titre de la série + accroche.
 */
export const Scene4Titre: React.FC<{ seriesTitle: string; tagline: string; ribbon: string }> = ({
  seriesTitle,
  tagline,
  ribbon,
}) => {
  const f = useTempoFrame();
  const zoom = 1.08 + ramp(f, 0, 80, 0, 0.06) * SETTINGS.parallax;
  const frameIn = pop(f, 2, 30, 14);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: BRAND.violet }}>
      <Img
        src={staticFile("scenes/scene4-full.jpg")}
        style={{
          width: "100%",
          height: "100%",
          transform: `scale(${zoom})`,
          filter: `blur(${ramp(f, 0, 14, 2, 11)}px) saturate(1.05)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${BRAND.violet} 0%, ${BRAND.rose} 100%)`,
          mixBlendMode: "multiply",
          opacity: ramp(f, 0, 14, 0.15, 0.62),
        }}
      />
      <Dust seed="s4" count={22} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `translateY(${(1 - frameIn) * 90 - 30}px) rotate(${(1 - frameIn) * -4}deg)` }}>
          <TitleCard
            kicker={seriesTitle}
            title={tagline}
            ribbon={ribbon}
            frameIn={frameIn}
            kickerIn={ramp(f, 8, 20)}
            titleIn={ramp(f, 12, 40)}
            ribbonIn={pop(f, 30, 30, 15)}
            twinkle={f / 30}
          />
        </div>
      </AbsoluteFill>
      <GlowSparkle x={150} y={420} size={30 * pop(f, 20)} rotate={f * 2} color={BRAND.orange} />
      <GlowSparkle x={940} y={1560} size={36 * pop(f, 26)} rotate={-f * 2} color={BRAND.creme} />
      <GlowSparkle x={960} y={380} size={18 * pop(f, 32)} rotate={f * 3} color={BRAND.pervenche} />
    </AbsoluteFill>
  );
};
