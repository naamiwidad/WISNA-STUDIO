import React from "react";
import { useTempoFrame } from "../config/timing";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { FONTS } from "../config/fonts";
import { SETTINGS } from "../config/settings";
import { BRAND, TONES } from "../config/theme";
import { Dust, LightRays } from "../components/layers/Atmosphere";
import { GlowSparkle } from "../components/layers/Glow";
import { Cam, Layer } from "../components/layers/Layer";
import { pop, ramp } from "../components/layers/anim";
import { LivingCharacter, RIGS, blinkAmount } from "../components/layers/Character";

/**
 * SCÈNE 2 — LE PERSONNAGE (1,5 → 3 s)
 * Elle est installée à son bureau et écrit dans son carnet.
 * Des étincelles montent du carnet, une étoile-idée s'allume au-dessus d'elle,
 * annotation manuscrite pleine d'humour.
 */
export const Scene2Personnage: React.FC = () => {
  const f = useTempoFrame();
  const P = SETTINGS.parallax;
  const cam: Cam = {
    zoom: 1.12 - ramp(f, 0, 55, 0, 0.07) * P,
    x: ramp(f, 0, 55, -24, 16) * P,
    y: ramp(f, 0, 55, -30, 0) * P,
  };
  const idea = pop(f, 16);
  const note = ramp(f, 24, 36);

  // étincelles qui s'échappent du carnet (zone ≈ 300-560 × 1040)
  const sparks = Array.from({ length: 14 }).map((_, i) => {
    const start = 2 + i * 2.4;
    const life = ramp(f, start, start + 26);
    if (life <= 0 || life >= 1) return null;
    const x0 = 330 + random(`sx${i}`) * 220;
    const x = x0 + Math.sin(life * 4 + i) * 30 + (random(`dx${i}`) - 0.5) * 120 * life;
    const y = 1060 - life * (260 + random(`dy${i}`) * 220);
    const colors = [BRAND.orange, BRAND.rose, BRAND.violet, "#FFE07A"];
    return (
      <GlowSparkle
        key={i}
        x={x}
        y={y}
        size={8 + random(`s${i}`) * 14}
        rotate={life * 180}
        color={colors[i % 4]}
        opacity={Math.sin(life * Math.PI)}
      />
    );
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: TONES.creme }}>
      <Layer src="scenes/scene1-plate.jpg" cam={cam} depth={0.1} oy={900} />
      <Layer cam={cam} depth={0.35} oy={900}>
        {/* elle écrit (tête penchée vers le carnet), puis relève la tête quand l'idée arrive */}
        <LivingCharacter
          rig={RIGS.bureau}
          f={f}
          headTilt={ramp(f, 12, 24, -2.6, 1.6) + Math.sin(f / 7) * 0.5}
          headShift={[0, ramp(f, 12, 24, 6, -4)]}
          sway={Math.sin(f / 13) * 0.35}
          blink={blinkAmount(f, [5, 30, 47])}
        />
      </Layer>
      <LightRays intensity={0.7} angle={18} />
      <Layer cam={cam} depth={0.5} oy={900}>
        {sparks}
        {/* l'étoile-idée */}
        <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(0, ${(1 - idea) * 40}px)` }}>
          <div
            style={{
              position: "absolute",
              left: 640 - 110,
              top: 300 - 110,
              width: 220,
              height: 220,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255,233,168,0.85) 0%, rgba(255,233,168,0) 70%)",
              opacity: idea,
              transform: `scale(${0.6 + idea * 0.6 + Math.sin(f / 5) * 0.04})`,
            }}
          />
          <GlowSparkle x={640} y={300} size={62 * idea} rotate={f * 1.5} color={BRAND.orange} glow={1.4} />
          <GlowSparkle x={712} y={236} size={20 * idea} rotate={-f * 3} color={BRAND.rose} />
          <GlowSparkle x={580} y={228} size={14 * idea} rotate={f * 3} color={BRAND.violet} />
        </div>
        {/* annotation manuscrite */}
        <div
          style={{
            position: "absolute",
            left: 720,
            top: 330,
            fontFamily: FONTS.hand,
            fontWeight: 700,
            fontSize: 74,
            color: TONES.violetDeep,
            transform: `rotate(-7deg) translateY(${(1 - note) * 20}px)`,
            opacity: note,
            textShadow: "0 2px 10px rgba(255,246,229,0.9)",
          }}
        >
          et si… ?
        </div>
        <svg width={WIDTH_ARROW} height={160} style={{ position: "absolute", left: 680, top: 400, overflow: "visible" }}>
          <path
            d="M90,20 C70,60 40,80 6,90"
            stroke={TONES.violetDeep}
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={160}
            strokeDashoffset={160 * (1 - ramp(f, 30, 40))}
          />
          <path
            d="M24,74 L4,91 L28,100"
            stroke={TONES.violetDeep}
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={ramp(f, 38, 41)}
          />
        </svg>
      </Layer>
      <Dust seed="s2" count={18} />
      {/* feuillage du premier plan, flou */}
      <Layer cam={cam} depth={1.2} oy={900}>
        <Img
          src={staticFile("scenes/foreground-leaves.png")}
          style={{ position: "absolute", left: 770, top: 1330, width: 520, filter: "blur(10px)", opacity: 0.9 }}
        />
      </Layer>
    </AbsoluteFill>
  );
};

const WIDTH_ARROW = 120;
