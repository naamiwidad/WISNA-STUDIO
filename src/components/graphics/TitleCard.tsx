import React from "react";
import { BRAND, TONES } from "../../config/theme";
import { FONTS } from "../../config/fonts";
import { Sparkle, Star } from "./HandDrawn";

const INK = "#5A3A63"; // trait adouci, en accord avec les illustrations peintes

/**
 * Cadre illustré façon étiquette vintage : arche festonnée violette,
 * intérieur crème, ruban rose. Les progressions (0 → 1) sont calculées
 * par la scène ; ce composant ne fait que dessiner.
 */
export const TitleCard: React.FC<{
  kicker: string;
  title: string;
  ribbon?: string;
  width?: number;
  height?: number;
  frameIn?: number;
  kickerIn?: number;
  titleIn?: number;
  ribbonIn?: number;
  twinkle?: number;
}> = ({
  kicker,
  title,
  ribbon,
  width = 860,
  height = 980,
  frameIn = 1,
  kickerIn = 1,
  titleIn = 1,
  ribbonIn = 1,
  twinkle = 0,
}) => {
  const W = width;
  const H = height;
  const r = W / 2;
  const arch = (inset: number) =>
    `M${inset},${H - inset} V${r} A${r - inset},${r - inset} 0 0 1 ${W - inset},${r} V${H - inset}Z`;
  const words = title.split(" ");
  // taille de police adaptée à la longueur du titre
  const fontSize = title.length > 34 ? 84 : title.length > 24 ? 98 : 112;
  return (
    <div style={{ position: "relative", width: W, height: H + 120 }}>
      <svg
        width={W + 160}
        height={H + 200}
        viewBox={`-80 -60 ${W + 160} ${H + 200}`}
        style={{ position: "absolute", left: -80, top: -60, overflow: "visible" }}
      >
        <g
          opacity={Math.min(1, frameIn * 1.5)}
          transform={`translate(${W / 2} ${H}) scale(${0.85 + 0.15 * frameIn}) translate(${-W / 2} ${-H})`}
        >
          {/* ombre portée papier */}
          <path d={arch(0)} transform="translate(14 18)" fill={TONES.violetDeep} opacity={0.35} />
          <path d={arch(0)} fill={BRAND.violet} stroke={INK} strokeWidth={5} />
          {/* festons */}
          <path
            d={arch(4)}
            fill="none"
            stroke={TONES.violetLight}
            strokeWidth={18}
            strokeDasharray="0 34"
            strokeLinecap="round"
          />
          <path d={arch(34)} fill={TONES.paper} stroke={INK} strokeWidth={4} />
          <path d={arch(50)} fill="none" stroke={BRAND.rose} strokeWidth={3} strokeDasharray="14 10" opacity={0.8} />
          {/* coins décoratifs */}
          <Star x={W / 2} y={34} r={30} color={BRAND.orange} ink={INK} rotate={twinkle * 20} />
          <Sparkle x={-30} y={r + 60} size={26 + Math.sin(twinkle * 3) * 4} color={BRAND.rose} ink={INK} />
          <Sparkle x={W + 34} y={r - 30} size={20 + Math.cos(twinkle * 3) * 4} color={BRAND.pervenche} ink={INK} />
          <Sparkle x={W + 10} y={H - 40} size={14} color={BRAND.orange} ink={INK} />
          <Star x={-20} y={H - 120} r={16} color={BRAND.corail} ink={INK} rotate={-12} />
        </g>
        {/* ruban */}
        {ribbon && ribbonIn > 0 && (
          <g
            opacity={Math.min(1, ribbonIn * 2)}
            transform={`translate(${W / 2} ${H - 10}) scale(${ribbonIn} 1) translate(${-W / 2} ${-(H - 10)})`}
          >
            <path d={`M-40,${H - 70} L40,${H - 70} L40,${H + 40} L-40,${H + 40} L-10,${H - 15}Z`} fill={TONES.roseDeep} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d={`M${W + 40},${H - 70} L${W - 40},${H - 70} L${W - 40},${H + 40} L${W + 40},${H + 40} L${W + 10},${H - 15}Z`} fill={TONES.roseDeep} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d={`M20,${H - 90} H${W - 20} V${H + 20} H20Z`} fill={BRAND.rose} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d={`M34,${H - 78} H${W - 34}`} stroke={TONES.paper} strokeWidth={3} strokeDasharray="10 8" />
            <path d={`M34,${H + 8} H${W - 34}`} stroke={TONES.paper} strokeWidth={3} strokeDasharray="10 8" />
          </g>
        )}
      </svg>

      {/* textes (HTML pour un rendu typographique net) */}
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 190,
          bottom: 170,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: 28,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.hand,
            fontWeight: 700,
            fontSize: 58,
            color: TONES.violetDeep,
            lineHeight: 1,
            opacity: kickerIn,
            transform: `translateY(${(1 - kickerIn) * 20}px) rotate(-3deg)`,
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            fontFamily: FONTS.title,
            fontStyle: "italic",
            fontWeight: 700,
            fontSize,
            lineHeight: 1.02,
            color: INK,
            letterSpacing: -1,
          }}
        >
          {words.map((w, i) => {
            const p = Math.max(0, Math.min(1, titleIn * (words.length + 2) - i));
            const highlight = /\d/.test(w);
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  opacity: p,
                  transform: `translateY(${(1 - p) * 40}px) rotate(${(1 - p) * -6}deg)`,
                  marginRight: "0.24em",
                  color: highlight ? BRAND.rose : INK,
                  position: "relative",
                }}
              >
                {w}
                {highlight && (
                  <svg
                    viewBox="0 0 100 20"
                    preserveAspectRatio="none"
                    style={{ position: "absolute", left: -6, right: -6, bottom: -6, width: "calc(100% + 12px)", height: 18 }}
                  >
                    <path d="M2,12 C30,4 60,18 98,8" stroke={BRAND.orange} strokeWidth={6} fill="none" strokeLinecap="round" />
                  </svg>
                )}
              </span>
            );
          })}
        </div>
      </div>
      {ribbon && (
        <div
          style={{
            position: "absolute",
            left: 20,
            width: W - 40,
            top: H - 90,
            height: 110,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONTS.sans,
            fontWeight: 700,
            fontSize: 44,
            letterSpacing: 8,
            color: TONES.paper,
            opacity: Math.max(0, ribbonIn * 2 - 1),
            textShadow: `0 3px 0 ${TONES.roseDeep}`,
          }}
        >
          {ribbon}
        </div>
      )}
    </div>
  );
};
