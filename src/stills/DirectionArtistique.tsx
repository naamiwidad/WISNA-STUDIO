import React from "react";
import { AbsoluteFill } from "remotion";
import { Character, Expression } from "../components/character/Character";
import { StudioKeyFrame } from "../components/decor/StudioScene";
import { HandDrawnDefs, PaperTexture, Sparkle, Star } from "../components/graphics/HandDrawn";
import { IdeaBulb } from "../components/graphics/IdeaBulb";
import { LogoSlot } from "../components/graphics/LogoSlot";
import { TitleCard } from "../components/graphics/TitleCard";
import { FONTS } from "../config/fonts";
import { BRAND, TONES } from "../config/theme";

const INK = TONES.ink;
const W = 2400;
const H = 1600;

const Label: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: FONTS.sans, fontWeight: 700, fontSize: 18, letterSpacing: 4, color: TONES.inkSoft, ...style }}>
    {children}
  </div>
);
const Hand: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: FONTS.hand, fontWeight: 700, fontSize: 30, color: TONES.violetDeep, lineHeight: 1.05, ...style }}>
    {children}
  </div>
);

/** Une vignette 9:16 rendue à partir des vrais composants */
const Thumb: React.FC<{ w: number; children: React.ReactNode }> = ({ w, children }) => {
  const s = w / 1080;
  return (
    <div
      style={{
        width: w,
        height: w * (16 / 9),
        overflow: "hidden",
        position: "relative",
        borderRadius: 14,
        border: `3px solid ${INK}`,
        boxShadow: `6px 8px 0 ${TONES.violetLight}`,
      }}
    >
      <div style={{ width: 1080, height: 1920, transform: `scale(${s})`, transformOrigin: "0 0", position: "absolute" }}>
        {children}
      </div>
    </div>
  );
};

const Overlay: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

const ExpressionHead: React.FC<{ e: Expression; label: string; tilt?: number; gx?: number; gy?: number }> = ({
  e,
  label,
  tilt = 0,
  gx = 0,
  gy = 0,
}) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
    <svg viewBox="110 50 180 240" width={150} height={200}>
      <Character pose="seated" expression={e} headTilt={tilt} gazeX={gx} gazeY={gy} filterId="da-wobble" />
    </svg>
    <Hand style={{ fontSize: 26 }}>{label}</Hand>
  </div>
);

export const DirectionArtistique: React.FC = () => (
  <AbsoluteFill style={{ background: TONES.paper, fontFamily: FONTS.sans }}>
    <svg width={0} height={0} style={{ position: "absolute" }}>
      <HandDrawnDefs id="da" />
    </svg>

    {/* En-tête */}
    <div style={{ position: "absolute", left: 70, top: 46, right: 70, display: "flex", alignItems: "baseline", gap: 30 }}>
      <div style={{ fontFamily: FONTS.title, fontWeight: 700, fontStyle: "italic", fontSize: 64, color: INK }}>
        J'ai une idée, ça part en projet
      </div>
      <Hand style={{ fontSize: 40, color: BRAND.rose }}>— générique · direction artistique v1</Hand>
      <div style={{ flex: 1 }} />
      <Label>WISNA STUDIO · 1080×1920 · 9 s · 30 i/s</Label>
    </div>
    <div style={{ position: "absolute", left: 70, right: 70, top: 140, height: 4, background: INK, borderRadius: 2 }} />

    {/* 1. Image clé */}
    <div style={{ position: "absolute", left: 70, top: 180 }}>
      <Label>01 · IMAGE CLÉ — LE STUDIO</Label>
      <div style={{ height: 14 }} />
      <Thumb w={700}>
        <StudioKeyFrame id="kfa" character={{ expression: "malice", headTilt: -5 }} />
        <Overlay>
          <IdeaBulb x={760} y={560} scale={1.1} rotate={10} />
        </Overlay>
        <PaperTexture width={1080} height={1920} />
      </Thumb>
    </div>

    {/* 2. Personnage */}
    <div style={{ position: "absolute", left: 840, top: 180, width: 700 }}>
      <Label>02 · LA CRÉATRICE — MASCOTTE</Label>
      <div style={{ position: "relative", height: 860 }}>
        <svg viewBox="60 40 300 1030" width={250} height={860} style={{ position: "absolute", left: 10, top: 10 }}>
          <Character expression="smile" filterId="da-wobble" />
        </svg>
        <div style={{ position: "absolute", left: 270, top: 30, width: 430 }}>
          <Hand>lunettes rondes orange : sa signature</Hand>
          <div style={{ height: 70 }} />
          <Hand>foulard crème — le pan avant ondule quand elle bouge</Hand>
          <div style={{ height: 70 }} />
          <Hand>blouse à feuillage rose / violet / prune (motif modifiable)</Hand>
          <div style={{ height: 70 }} />
          <Hand>carnet violet étoilé = « le carnet des idées »</Hand>
          <div style={{ height: 70 }} />
          <Hand>pantalon évasé prune, baskets blanches</Hand>
          <div style={{ height: 50 }} />
          <div style={{ fontFamily: FONTS.sans, fontSize: 19, color: TONES.inkSoft, lineHeight: 1.45 }}>
            Personnage original, inspiré de l'allure de la tenue (foulard, blouse fleurie, pantalon évasé), sans
            reproduire de traits physiques réels. Couleurs, tenue et accessoires sont des paramètres
            (<b>config/character.ts</b>).
          </div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
        <ExpressionHead e="smile" label="ravie" />
        <ExpressionHead e="malice" label="malicieuse" tilt={-6} />
        <ExpressionHead e="think" label="réfléchit" tilt={6} gx={0.7} gy={-1} />
        <ExpressionHead e="wow" label="eurêka !" />
      </div>
    </div>

    {/* 3. Palette + typo */}
    <div style={{ position: "absolute", left: 1620, top: 180, width: 710 }}>
      <Label>03 · PALETTE</Label>
      <div style={{ display: "flex", gap: 14, marginTop: 16 }}>
        {(Object.entries(BRAND) as [string, string][]).map(([k, v]) => (
          <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div
              style={{
                width: 100,
                height: k === "violet" || k === "rose" ? 120 : 84,
                background: v,
                borderRadius: "48% 52% 46% 54% / 55% 45% 55% 45%",
                border: `3px solid ${INK}`,
              }}
            />
            <div style={{ fontFamily: FONTS.hand, fontSize: 26, fontWeight: 700, color: INK }}>{k}</div>
            <div style={{ fontSize: 15, color: TONES.inkSoft }}>{v}</div>
          </div>
        ))}
      </div>
      <Hand style={{ marginTop: 6, fontSize: 26 }}>violet + rose dominants · prune foncé pour le trait (jamais de noir pur)</Hand>

      <Label style={{ marginTop: 34 }}>04 · TYPOGRAPHIE</Label>
      <div style={{ marginTop: 10, fontFamily: FONTS.title, fontStyle: "italic", fontWeight: 700, fontSize: 56, color: INK, lineHeight: 1 }}>
        Je crée ma marque en <span style={{ color: BRAND.rose }}>23</span> jours
      </div>
      <div style={{ fontSize: 16, color: TONES.inkSoft, marginTop: 4 }}>Fraunces italique — titres d'épisode</div>
      <div style={{ fontFamily: FONTS.hand, fontWeight: 700, fontSize: 48, color: TONES.violetDeep, marginTop: 10 }}>
        J'ai une idée, ça part en projet
      </div>
      <div style={{ fontSize: 16, color: TONES.inkSoft }}>Caveat — annotations manuscrites</div>
      <div style={{ fontFamily: FONTS.sans, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: INK, marginTop: 12 }}>ÉPISODE 01</div>
      <div style={{ fontSize: 16, color: TONES.inkSoft }}>DM Sans — étiquettes, numéros</div>

      <Label style={{ marginTop: 34 }}>05 · TEXTURES & TRAIT</Label>
      <div style={{ fontSize: 19, color: TONES.inkSoft, lineHeight: 1.45, marginTop: 8 }}>
        Contour légèrement tremblé (filtre de bruit SVG, qui « vibre » toutes les 3 images à l'animation),
        grain papier multiplié sur toute l'image, motifs étoiles sur le papier peint, aplats sans dégradés
        « vectoriels ». Décor vintage chaleureux : fenêtre en arche, tableau d'inspiration, ordinateur rétro.
      </div>
    </div>

    {/* 6. Storyboard */}
    <div style={{ position: "absolute", left: 1620, top: 1000, width: 720 }}>
      <Label>06 · STORYBOARD (9 s)</Label>
      <div style={{ display: "flex", gap: 16, marginTop: 14 }}>
        {[
          {
            t: "0–1,5 s",
            n: "Ouverture",
            d: "le studio se construit, travelling doux",
            el: (
              <>
                <StudioKeyFrame id="sb1" showCharacter={false} />
              </>
            ),
          },
          {
            t: "1,5–3 s",
            n: "Elle",
            d: "s'installe, cligne, l'ampoule s'allume",
            el: (
              <>
                <StudioKeyFrame id="sb2" character={{ expression: "think", gazeX: 0.6, gazeY: -1, headTilt: 6 }} />
                <Overlay>
                  <IdeaBulb x={720} y={540} scale={1.3} />
                </Overlay>
              </>
            ),
          },
          {
            t: "3–4,5 s",
            n: "L'univers",
            d: "idées, formes et fenêtres s'envolent",
            el: (
              <>
                <StudioKeyFrame id="sb3" character={{ expression: "wow" }} />
                <Overlay>
                  <rect width={1080} height={1920} fill={BRAND.violet} opacity={0.35} />
                  <Star x={200} y={420} r={70} color={BRAND.orange} ink={INK} />
                  <Sparkle x={880} y={360} size={70} color={BRAND.rose} ink={INK} />
                  <rect x={640} y={560} width={300} height={200} rx={20} fill={TONES.paper} stroke={INK} strokeWidth={6} transform="rotate(8 790 660)" />
                  <rect x={120} y={700} width={260} height={180} rx={20} fill={BRAND.pervenche} stroke={INK} strokeWidth={6} transform="rotate(-10 250 790)" />
                  <circle cx={540} cy={300} r={80} fill={BRAND.rose} stroke={INK} strokeWidth={6} />
                </Overlay>
              </>
            ),
          },
          {
            t: "4,5–7 s",
            n: "Le titre",
            d: "cadre festonné, mots qui se posent",
            el: (
              <>
                <StudioKeyFrame id="sb4" />
                <div style={{ position: "absolute", inset: 0, background: "rgba(178,127,224,0.55)" }} />
                <div style={{ position: "absolute", left: 110, top: 380 }}>
                  <TitleCard kicker="J'ai une idée, ça part en projet" title="Je crée ma marque en 23 jours" />
                </div>
              </>
            ),
          },
          {
            t: "7–9 s",
            n: "Signature",
            d: "logo officiel puis « Épisode 1 »",
            el: (
              <div style={{ position: "absolute", inset: 0, background: BRAND.creme, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 80 }}>
                <LogoSlot width={640} height={360} />
                <div style={{ fontFamily: FONTS.sans, fontWeight: 700, fontSize: 64, letterSpacing: 14, color: BRAND.rose }}>ÉPISODE 1</div>
                <div style={{ fontFamily: FONTS.title, fontStyle: "italic", fontWeight: 700, fontSize: 92, color: INK, textAlign: "center", lineHeight: 1, padding: "0 60px" }}>
                  Je lance ma marque
                </div>
              </div>
            ),
          },
        ].map((s, i) => (
          <div key={i} style={{ width: 130 }}>
            <Thumb w={130}>{s.el}</Thumb>
            <div style={{ fontFamily: FONTS.sans, fontWeight: 700, fontSize: 14, color: BRAND.rose, marginTop: 10 }}>{s.t}</div>
            <div style={{ fontFamily: FONTS.title, fontWeight: 700, fontStyle: "italic", fontSize: 22, color: INK }}>{s.n}</div>
            <div style={{ fontSize: 14, color: TONES.inkSoft, lineHeight: 1.3 }}>{s.d}</div>
          </div>
        ))}
      </div>
    </div>

    <PaperTexture width={W} height={H} opacity={0.14} seed={9} />
  </AbsoluteFill>
);
