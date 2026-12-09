import React from "react";
import { useTempoFrame } from "../config/timing";
import { AbsoluteFill, interpolate } from "remotion";
import { FONTS } from "../config/fonts";
import { SETTINGS } from "../config/settings";
import { BRAND, TONES } from "../config/theme";
import { Dust } from "../components/layers/Atmosphere";
import { GlowSparkle } from "../components/layers/Glow";
import { Cam, Layer } from "../components/layers/Layer";
import { pop, ramp } from "../components/layers/anim";
import { LivingCharacter, RIGS, blinkAmount } from "../components/layers/Character";

/**
 * SCÈNE 3 — L'UNIVERS CRÉATIF (3 → 4,5 s)
 * Elle brandit son carnet : des « fenêtres » de produits digitaux,
 * des formes et des étoiles surgissent et se rassemblent autour d'elle.
 */

const CARD_SHADOW = "0 18px 40px rgba(90,50,110,0.28), 0 4px 10px rgba(90,50,110,0.18)";

const Window: React.FC<{ title: string; color: string; children: React.ReactNode; w: number; h: number }> = ({
  title,
  color,
  children,
  w,
  h,
}) => (
  <div
    style={{
      width: w,
      height: h,
      background: "#FFFBF2",
      borderRadius: 22,
      boxShadow: CARD_SHADOW,
      overflow: "hidden",
      border: "2px solid rgba(90,58,99,0.15)",
    }}
  >
    <div style={{ height: 40, background: color, display: "flex", alignItems: "center", gap: 8, padding: "0 16px" }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 11, height: 11, borderRadius: "50%", background: "rgba(255,251,242,0.85)" }} />
      ))}
      <div style={{ marginLeft: 10, fontFamily: FONTS.sans, fontWeight: 700, fontSize: 17, color: "#FFFBF2", letterSpacing: 1 }}>
        {title}
      </div>
    </div>
    <div style={{ padding: 18 }}>{children}</div>
  </div>
);

const Bar: React.FC<{ w: string; c: string; h?: number }> = ({ w, c, h = 14 }) => (
  <div style={{ width: w, height: h, borderRadius: h, background: c, marginBottom: 12 }} />
);

type Item = {
  key: string;
  // position finale (centre) et départ
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  rot: number;
  depth: number; // 0..1, influence taille / flou / parallaxe
  delay: number;
  el: React.ReactNode;
};

export const Scene3Univers: React.FC = () => {
  const f = useTempoFrame();
  const P = SETTINGS.parallax;
  const cam: Cam = {
    zoom: 1.0 + ramp(f, 0, 55, 0, 0.08) * P,
    x: ramp(f, 0, 55, 20, -10) * P,
    y: ramp(f, 0, 55, 0, -20) * P,
  };

  const items: Item[] = [
    {
      key: "planner",
      x: 230,
      y: 470,
      fromX: -260,
      fromY: 260,
      rot: -8,
      depth: 0.8,
      delay: 0,
      el: (
        <Window title="Planner" color={BRAND.violet} w={300} h={250}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
            {Array.from({ length: 15 }).map((_, i) => (
              <div
                key={i}
                style={{
                  height: 30,
                  borderRadius: 8,
                  background: [4, 8, 11].includes(i) ? BRAND.rose : i === 6 ? BRAND.orange : TONES.violetMist,
                }}
              />
            ))}
          </div>
        </Window>
      ),
    },
    {
      key: "dashboard",
      x: 850,
      y: 560,
      fromX: 1350,
      fromY: 380,
      rot: 7,
      depth: 0.65,
      delay: 4,
      el: (
        <Window title="Dashboard" color={BRAND.rose} w={290} h={240}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 140 }}>
            {[60, 95, 75, 130, 110].map((h, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: h * ramp(f, 14 + i * 2, 30 + i * 2),
                  borderRadius: "10px 10px 4px 4px",
                  background: [BRAND.violet, BRAND.pervenche, BRAND.orange, BRAND.rose, BRAND.corail][i],
                }}
              />
            ))}
          </div>
        </Window>
      ),
    },
    {
      key: "template",
      x: 820,
      y: 1200,
      fromX: 1300,
      fromY: 1500,
      rot: -6,
      depth: 0.9,
      delay: 8,
      el: (
        <Window title="Template" color={BRAND.pervenche} w={270} h={230}>
          <Bar w="70%" c={BRAND.violet} h={18} />
          <Bar w="90%" c={TONES.violetMist} />
          <Bar w="80%" c={TONES.violetMist} />
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <div style={{ flex: 1, height: 56, borderRadius: 12, background: BRAND.rose }} />
            <div style={{ flex: 1, height: 56, borderRadius: 12, background: BRAND.orange }} />
          </div>
        </Window>
      ),
    },
    {
      key: "idea",
      x: 200,
      y: 1130,
      fromX: -300,
      fromY: 1450,
      rot: 9,
      depth: 0.55,
      delay: 6,
      el: (
        <div
          style={{
            width: 210,
            height: 210,
            background: "#FFE9A8",
            boxShadow: CARD_SHADOW,
            padding: 22,
            fontFamily: FONTS.hand,
            fontWeight: 700,
            fontSize: 44,
            lineHeight: 1,
            color: TONES.ink,
          }}
        >
          idée n°1 :<br />
          <span style={{ color: TONES.roseDeep }}>lancer WISNA</span> ✦
        </div>
      ),
    },
  ];

  const shapes = [
    { x: 540, y: 250, s: 70, c: BRAND.orange, d: 2 },
    { x: 120, y: 820, s: 34, c: BRAND.rose, d: 10 },
    { x: 960, y: 900, s: 40, c: BRAND.violet, d: 12 },
    { x: 380, y: 1520, s: 28, c: BRAND.pervenche, d: 14 },
    { x: 700, y: 1560, s: 36, c: BRAND.orange, d: 16 },
    { x: 960, y: 260, s: 26, c: BRAND.rose, d: 9 },
  ];

  const blobs = [
    { x: 80, y: 260, r: 140, c: BRAND.rose, d: 3 },
    { x: 1010, y: 1500, r: 170, c: BRAND.violet, d: 5 },
    { x: 1000, y: 150, r: 90, c: BRAND.pervenche, d: 7 },
  ];

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: TONES.creme }}>
      <Layer src="scenes/scene3-plate.jpg" cam={cam} depth={0.1} oy={900} />
      {/* voile violet léger pour faire ressortir les éléments */}
      <AbsoluteFill style={{ background: BRAND.violet, opacity: ramp(f, 0, 20, 0, 0.12), mixBlendMode: "multiply" }} />
      {/* taches organiques de couleur, très floues, derrière le personnage */}
      <Layer cam={cam} depth={0.2} oy={900}>
        {blobs.map((b, i) => {
          const p = pop(f, b.d, 30, 18);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: b.x - b.r,
                top: b.y - b.r,
                width: b.r * 2,
                height: b.r * 2 * 0.85,
                borderRadius: "46% 54% 60% 40% / 52% 40% 60% 48%",
                background: b.c,
                opacity: 0.55 * p,
                filter: "blur(14px)",
                transform: `scale(${p}) rotate(${f * 0.6}deg)`,
              }}
            />
          );
        })}
      </Layer>
      <Layer cam={cam} depth={0.35} oy={900}>
        {/* elle se balance de joie en montrant son carnet */}
        <LivingCharacter
          rig={RIGS.carnet}
          f={f}
          headTilt={Math.sin(f / 8) * 2.2}
          headShift={[Math.sin(f / 8) * 3, Math.abs(Math.sin(f / 8)) * -4]}
          sway={Math.sin(f / 8 + 0.6) * 0.6}
          blink={blinkAmount(f, [14, 40])}
        />
      </Layer>
      {/* éléments créatifs qui convergent */}
      <Layer cam={cam} depth={0.7} oy={900}>
        {items.map((it) => {
          const p = pop(f, it.delay, 30, 15);
          const x = interpolate(p, [0, 1], [it.fromX, it.x]);
          const y = interpolate(p, [0, 1], [it.fromY, it.y]) + Math.sin(f / 12 + it.delay) * 8;
          const scale = 0.8 + it.depth * 0.3;
          return (
            <div
              key={it.key}
              style={{
                position: "absolute",
                left: x,
                top: y,
                transform: `translate(-50%, -50%) rotate(${it.rot * p + Math.sin(f / 15 + it.delay) * 1.5}deg) scale(${scale})`,
                opacity: Math.min(1, p * 1.4),
              }}
            >
              {it.el}
            </div>
          );
        })}
        {shapes.map((s, i) => {
          const p = pop(f, s.d, 30, 10);
          return <GlowSparkle key={i} x={s.x} y={s.y} size={s.s * p} rotate={f * (i % 2 ? 2 : -2)} color={s.c} />;
        })}
      </Layer>
      <Dust seed="s3" count={16} />
    </AbsoluteFill>
  );
};
