import React from "react";
import { CharacterLook, DEFAULT_LOOK, INK } from "../../config/character";

/**
 * LA CRÉATRICE — mascotte de la série.
 *
 * Personnage original, construit en couches SVG indépendantes
 * (foulard arrière, buste, bras, tête, accessoires) pour pouvoir animer
 * chaque partie et changer la tenue via `look`.
 *
 * Repère : viewBox 0 0 400 1100. Centre de la tête ≈ (200,140).
 * Pour la remplacer plus tard par une illustration PNG, voir
 * `CharacterSlot` dans ./CharacterSlot.tsx.
 */

export type Expression = "smile" | "malice" | "think" | "blink" | "wow";
export type Pose = "standing" | "seated";

export type CharacterProps = {
  look?: CharacterLook;
  pose?: Pose;
  expression?: Expression;
  /** rotation de la tête en degrés (pivot au cou) */
  headTilt?: number;
  /** direction du regard -1 (gauche) … 1 (droite), et vertical -1 (haut) … 1 */
  gazeX?: number;
  gazeY?: number;
  /** rotations des bras (degrés, pivot à l'épaule) */
  armLeft?: number;
  armRight?: number;
  /** avant-bras droit (pose assise : main qui écrit / se lève) */
  forearmRight?: number;
  /** souffle : léger gonflement du buste 0..1 */
  breath?: number;
  /** filtre « trait à la main » (id des HandDrawnDefs) */
  filterId?: string;
  showNotebook?: boolean;
  showPencil?: boolean;
};

const SW = 2.8; // épaisseur de trait

/** Symétrie horizontale autour de x = 200 */
const mirrorPath = (d: string) =>
  d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${400 - parseFloat(x)},${y}`);

// ---------- Motif de la blouse (feuillage) ----------
const BlousePattern: React.FC<{ id: string; look: CharacterLook }> = ({ id, look }) => {
  const [c1, c2, c3] = look.blousePrint;
  const leaf = (x: number, y: number, r: number, c: string, s = 1) => (
    <path
      key={`${x}-${y}`}
      transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
      d="M0,0 C3,-5 10,-6 13,-1.5 C9,1.5 4,2.4 0,0Z"
      fill={c}
    />
  );
  return (
    <pattern id={id} width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-14) scale(1.15)">
      <rect width="40" height="40" fill={look.blouseBase} />
      {leaf(3, 7, -30, c1)}
      {leaf(13, 5, 40, c2, 0.9)}
      {leaf(25, 12, 160, c1, 1.05)}
      {leaf(32, 27, -70, c3, 0.85)}
      {leaf(7, 26, 110, c2)}
      {leaf(18, 34, 10, c1, 0.8)}
      {leaf(35, 3, 80, c1, 0.7)}
      {leaf(21, 21, -120, c3, 0.7)}
      <path d="M5,17 q5,-3 9,2" stroke={c1} strokeWidth="1" fill="none" />
      <path d="M26,35 q4,-4 10,-2" stroke={c1} strokeWidth="1" fill="none" />
    </pattern>
  );
};

// ---------- Visage ----------
const Eye: React.FC<{ cx: number; cy: number; expression: Expression; gx: number; gy: number; right?: boolean }> = ({
  cx,
  cy,
  expression,
  gx,
  gy,
  right,
}) => {
  const f = right ? 1 : -1; // côté extérieur de l'œil
  const closed = expression === "blink" || (expression === "malice" && right);
  if (closed) {
    return (
      <g>
        <path d={`M${cx - 11},${cy - 1} Q${cx},${cy + 6} ${cx + 11},${cy - 1}`} stroke={INK} strokeWidth={SW + 0.4} fill="none" strokeLinecap="round" />
        <path d={`M${cx + 10 * f},${cy} l${5 * f},-2`} stroke={INK} strokeWidth={SW - 0.8} strokeLinecap="round" />
      </g>
    );
  }
  const o = expression === "wow" ? 1.3 : 1;
  const ox = cx + 11 * f; // coin extérieur légèrement relevé
  const ix = cx - 11 * f;
  return (
    <g>
      <path
        d={`M${ix},${cy + 1} Q${cx - 2 * f},${cy - 9 * o} ${ox},${cy - 3} Q${cx + 2 * f},${cy + 7 * o} ${ix},${cy + 1}Z`}
        fill="#FFF8F0"
      />
      <circle cx={cx + gx * 3.4} cy={cy - 1 + gy * 2.2} r={5.4} fill="#2A1620" />
      <circle cx={cx + gx * 3.4 + 1.8} cy={cy - 3 + gy * 2.2} r={1.7} fill="#fff" />
      <path
        d={`M${ix - 1 * f},${cy + 1.5} Q${cx - 2 * f},${cy - 10 * o} ${ox + 1 * f},${cy - 3.5}`}
        stroke={INK}
        strokeWidth={SW + 0.9}
        fill="none"
        strokeLinecap="round"
      />
      <path d={`M${ox},${cy - 3.5} l${5 * f},-3.5`} stroke={INK} strokeWidth={SW - 0.6} strokeLinecap="round" />
      <path d={`M${ox - 3 * f},${cy - 6} l${3.5 * f},-4.5`} stroke={INK} strokeWidth={SW - 1.1} strokeLinecap="round" />
    </g>
  );
};

const Mouth: React.FC<{ expression: Expression; look: CharacterLook }> = ({ expression, look }) => {
  const lipLine = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: "round" as const };
  switch (expression) {
    case "think":
      return (
        <g>
          <path d="M191,186 Q197,182 201,184 Q206,182 211,186 Q201,192 191,186Z" fill={look.lips} {...lipLine} />
          <path d="M191,186 Q201,188 211,186" stroke={INK} strokeWidth={1.4} fill="none" />
        </g>
      );
    case "wow":
      return <ellipse cx="200" cy="187" rx="6.5" ry="8" fill="#5A2132" stroke={look.lips} strokeWidth={3.2} />;
    case "malice":
      return (
        <g>
          <path d="M188,184 Q201,194 214,180 Q213,186 214,180 Q202,198 188,184Z" fill={look.lips} {...lipLine} />
          <path d="M189,184 Q201,189 213,180" stroke="#FFFDF7" strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <path d="M213,180 l3,-2" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g>
          {/* bouche ouverte, grand sourire */}
          <path d="M186,182 Q200,201 214,182 Q207,184 200,183 Q193,184 186,182Z" fill="#FFFDF7" />
          <path d="M186,182 Q193,178 200,181 Q207,178 214,182 Q207,184.5 200,183.5 Q193,184.5 186,182Z" fill={look.lips} {...lipLine} />
          <path d="M187,184 Q200,201 213,184 Q210,195 200,197 Q190,195 187,184Z" fill="none" />
          <path d="M187.5,185 Q200,203 212.5,185" stroke={look.lips} strokeWidth={3.4} fill="none" strokeLinecap="round" />
          <path d="M186,182 l-2,-1.5 M214,182 l2,-1.5" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
        </g>
      );
  }
};

const Face: React.FC<{ look: CharacterLook; expression: Expression; gazeX: number; gazeY: number }> = ({
  look,
  expression,
  gazeX,
  gazeY,
}) => {
  const bL = expression === "wow" ? -5 : expression === "think" ? -3 : 0;
  const bR = expression === "malice" ? -5 : expression === "wow" ? -5 : expression === "think" ? 2 : 0;
  return (
    <g>
      <path
        d="M200,98 C226,98 242,118 242,148 C242,176 228,200 205,207 C201,208 199,208 195,207 C172,200 158,176 158,148 C158,118 174,98 200,98Z"
        fill={look.skin}
        stroke={INK}
        strokeWidth={SW}
      />
      {/* ombrage doux côté droit + sous la coiffe */}
      <path d="M236,132 C240,166 230,192 210,203 C226,186 234,162 236,132Z" fill={look.skinShadow} opacity={0.6} />
      <path d="M164,124 C176,114 224,114 236,124 C224,118 176,118 164,124Z" fill={look.skinShadow} opacity={0.5} />
      <ellipse cx="179" cy="170" rx="10" ry="5.5" fill={look.blush} opacity={0.5} />
      <ellipse cx="222" cy="170" rx="10" ry="5.5" fill={look.blush} opacity={0.5} />
      {/* sourcils */}
      <path d={`M171,${131 + bL} Q181,${124 + bL} 193,${129 + bL}`} stroke={INK} strokeWidth={SW + 0.6} fill="none" strokeLinecap="round" />
      <path d={`M207,${129 + bR} Q219,${124 + bR} 229,${131 + bR}`} stroke={INK} strokeWidth={SW + 0.6} fill="none" strokeLinecap="round" />
      <Eye cx={183} cy={149} expression={expression} gx={gazeX} gy={gazeY} />
      <Eye cx={217} cy={149} expression={expression} gx={gazeX} gy={gazeY} right />
      {/* nez */}
      <path d="M201,152 Q199,165 194,171 Q198,175.5 203,173.5" stroke={INK} strokeWidth={SW - 0.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="206" cy="171" r="1.2" fill={INK} opacity={0.7} />
      <Mouth expression={expression} look={look} />
      {look.glasses && (
        <g fill="none" stroke={look.glassesColor} strokeWidth={3}>
          <rect x="167" y="135" width="32" height="28" rx="13" fill="rgba(255,255,255,0.10)" />
          <rect x="201" y="135" width="32" height="28" rx="13" fill="rgba(255,255,255,0.10)" />
          <path d="M199,145 Q200,142 201,145" />
          <path d="M172,141 Q177,137 183,138" stroke="#fff" strokeWidth={1.6} opacity={0.75} />
        </g>
      )}
    </g>
  );
};

// ---------- Foulard ----------
const ScarfBack: React.FC<{ look: CharacterLook }> = ({ look }) => (
  <path
    d="M200,72 C248,70 270,104 270,150 C270,186 264,206 258,222 C270,236 278,262 274,300 L126,300 C122,262 130,236 142,222 C136,206 130,186 130,150 C130,104 152,70 200,72Z"
    fill={look.scarf}
    stroke={INK}
    strokeWidth={SW}
    strokeLinejoin="round"
  />
);

const ScarfFront: React.FC<{ look: CharacterLook }> = ({ look }) => (
  <g>
    {/* bandeau qui encadre le visage */}
    <path
      d="M152,190 C138,132 160,86 200,84 C240,86 262,132 248,190 C246,140 232,110 200,109 C168,110 154,140 152,190Z"
      fill={look.scarf}
      stroke={INK}
      strokeWidth={SW}
      strokeLinejoin="round"
    />
    <path d="M168,98 C184,90 216,90 232,98" stroke={look.scarfShadow} strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d="M143,150 C142,176 146,200 156,214" stroke={look.scarfShadow} strokeWidth={4} fill="none" strokeLinecap="round" />
    {/* drapé sous le menton */}
    <path
      d="M154,184 C160,216 180,230 200,230 C220,230 240,216 246,184 C254,208 258,234 250,254 C238,270 218,278 200,278 C182,278 162,270 150,254 C142,234 146,208 154,184Z"
      fill={look.scarf}
      stroke={INK}
      strokeWidth={SW}
      strokeLinejoin="round"
    />
    <path d="M162,232 C180,252 222,252 240,230" stroke={look.scarfShadow} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M156,254 C180,268 222,268 246,252" stroke={INK} strokeWidth={1.4} fill="none" opacity={0.45} />
  </g>
);

/** Long pan du foulard qui retombe sur l'épaule, devant la blouse (peut onduler) */
const ScarfDrape: React.FC<{ look: CharacterLook; sway: number }> = ({ look, sway }) => (
  <g transform={`rotate(${sway} 236 250)`}>
    <path
      d="M226,250 C252,258 270,282 272,316 C274,364 266,420 256,468 C254,480 250,490 246,496 C240,486 236,476 234,466 C240,420 244,364 238,322 C234,296 224,274 226,250Z"
      fill={look.scarf}
      stroke={INK}
      strokeWidth={SW}
      strokeLinejoin="round"
    />
    <path d="M254,300 C258,350 256,410 248,470" stroke={look.scarfShadow} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M242,330 C246,370 246,420 242,456" stroke={INK} strokeWidth={1.3} fill="none" opacity={0.45} />
  </g>
);

// ---------- Corps ----------
const TORSO =
  "M160,258 C178,252 222,252 240,258 C258,264 272,276 278,296 C284,330 282,372 276,410 C272,440 270,466 276,500 C280,530 278,548 270,558 C248,568 152,568 130,558 C122,548 120,530 124,500 C130,466 128,440 124,410 C118,372 116,330 122,296 C128,276 142,264 160,258Z";

const Torso: React.FC<{ patternId: string; breath: number }> = ({ patternId, breath }) => (
  <g transform={`translate(200 560) scale(${1 + breath * 0.012} ${1 + breath * 0.02}) translate(-200 -560)`}>
    <path d={TORSO} fill={`url(#${patternId})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M200,276 L199,560" stroke={INK} strokeWidth={1.4} opacity={0.5} />
    <path d="M132,420 C150,428 170,430 186,426" stroke={INK} strokeWidth={1.3} fill="none" opacity={0.4} />
    <path d="M126,540 C170,552 232,552 274,540" stroke={INK} strokeWidth={1.3} fill="none" opacity={0.4} />
  </g>
);

const Hand: React.FC<{ d: string; look: CharacterLook; details?: string }> = ({ d, look, details }) => (
  <g>
    <path d={d} fill={look.skin} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    {details && <path d={details} stroke={INK} strokeWidth={1.3} fill="none" opacity={0.65} strokeLinecap="round" />}
  </g>
);

// Bras le long du corps (debout), côté gauche du spectateur ; pivot épaule (122,292)
const ARM_HANG = "M124,286 C108,326 102,384 104,440 C106,478 104,506 108,524 L146,524 C150,500 148,470 148,440 C148,390 150,340 156,304Z";
const CUFF_HANG = "M106,516 C118,526 138,526 148,516 L146,536 C136,544 116,544 108,536Z";
const HAND_HANG = "M112,536 C106,552 108,572 116,586 C122,594 132,594 136,586 C140,574 142,560 144,548 C145,541 144,536 142,534Z";
const HAND_HANG_D = "M124,560 L124,584 M132,558 L132,582";

// Pose assise : bras posé sur le bureau (gauche spectateur)
const ARM_SEAT_UP = "M124,286 C104,330 98,396 102,450 C108,472 130,474 140,460 C146,420 150,344 156,304Z";
const ARM_SEAT_FORE = "M102,446 C110,480 130,504 156,516 L178,496 C160,484 146,470 140,456Z";
const CUFF_SEAT = "M150,520 C160,510 170,500 178,496 L188,508 C180,514 168,524 160,530Z";
const HAND_SEAT = "M160,528 C170,540 196,544 212,536 C220,530 214,518 204,516 L186,506Z";
const HAND_SEAT_D = "M190,534 L206,528 M184,530 L200,522";

const SeatedArmLeft: React.FC<{ look: CharacterLook; patternId: string; rotate: number }> = ({ look, patternId, rotate }) => (
  <g transform={`rotate(${rotate} 122 292)`}>
    <path d={ARM_SEAT_UP} fill={`url(#${patternId})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d={ARM_SEAT_FORE} fill={`url(#${patternId})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d={CUFF_SEAT} fill={look.blouseBase} stroke={INK} strokeWidth={SW - 0.6} strokeLinejoin="round" />
    <Hand d={HAND_SEAT} look={look} details={HAND_SEAT_D} />
  </g>
);

const SeatedArmRight: React.FC<{
  look: CharacterLook;
  patternId: string;
  rotate: number;
  forearm: number;
  showPencil: boolean;
}> = ({ look, patternId, rotate, forearm, showPencil }) => (
  <g transform={`rotate(${-rotate} 278 292)`}>
    <path d={mirrorPath(ARM_SEAT_UP)} fill={`url(#${patternId})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <g transform={`rotate(${forearm} 290 460)`}>
      <path d={mirrorPath(ARM_SEAT_FORE)} fill={`url(#${patternId})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d={mirrorPath(CUFF_SEAT)} fill={look.blouseBase} stroke={INK} strokeWidth={SW - 0.6} strokeLinejoin="round" />
      {showPencil && (
        <g transform="rotate(28 214 520)">
          <rect x="209" y="462" width="9" height="62" rx="2" fill="#FFAA29" stroke={INK} strokeWidth={2} />
          <path d="M209,524 L213.5,538 L218,524Z" fill="#F3DDB0" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
          <path d="M212,533 L213.5,538 L215,533Z" fill={INK} />
          <rect x="209" y="455" width="9" height="9" rx="2" fill="#F685A2" stroke={INK} strokeWidth={1.8} />
        </g>
      )}
      <Hand d={mirrorPath(HAND_SEAT)} look={look} details={mirrorPath(HAND_SEAT_D)} />
    </g>
  </g>
);

/** Bras plié qui tient le carnet contre la poitrine (pose debout) */
const ArmHoldingNotebook: React.FC<{ look: CharacterLook; patternId: string; showNotebook: boolean }> = ({
  look,
  patternId,
  showNotebook,
}) => (
  <g>
    <path
      d="M276,284 C292,320 296,376 294,420 C292,440 282,450 266,448 L224,436 L230,404 L262,410 C262,366 256,326 244,302Z"
      fill={`url(#${patternId})`}
      stroke={INK}
      strokeWidth={SW}
      strokeLinejoin="round"
    />
    {showNotebook && (
      <g transform="rotate(-10 226 396)">
        <rect x="176" y="330" width="84" height="116" rx="7" fill={look.notebookColor} stroke={INK} strokeWidth={SW} />
        <rect x="176" y="330" width="12" height="116" rx="4" fill="#9566C4" stroke={INK} strokeWidth={2} />
        <rect x="198" y="350" width="48" height="20" rx="4" fill="#FFF3D9" stroke={INK} strokeWidth={1.8} />
        <path d="M204,360 h36" stroke={INK} strokeWidth={1.4} />
        <path d="M238,410 l3.5,8 l8.5,1 l-6.5,6 l2,8.5 l-7.5,-4.5 l-7.5,4.5 l2,-8.5 l-6.5,-6 l8.5,-1z" fill="#FFAA29" stroke={INK} strokeWidth={1.3} />
      </g>
    )}
    <path d="M232,404 C226,414 226,428 230,438" stroke={INK} strokeWidth={1.4} fill="none" opacity={0.6} />
    <Hand
      d="M232,404 C216,398 200,400 196,410 C194,420 204,430 220,432 C228,428 232,416 232,404Z"
      look={look}
      details="M202,412 h14 M202,420 h14"
    />
  </g>
);

const Legs: React.FC<{ look: CharacterLook }> = ({ look }) => (
  <g>
    <path
      d="M198,552 L270,548 L256,780 C258,880 274,960 284,1030 L194,1032 C198,960 202,880 200,780Z"
      fill={look.trousers}
      stroke={INK}
      strokeWidth={SW}
      strokeLinejoin="round"
    />
    <path
      d="M130,548 L202,552 L200,780 C200,880 204,960 208,1030 L116,1032 C124,960 142,880 146,780Z"
      fill={look.trousers}
      stroke={INK}
      strokeWidth={SW}
      strokeLinejoin="round"
    />
    <path d="M172,600 C172,770 166,920 160,1026" stroke="#55405C" strokeWidth={1.8} fill="none" />
    <path d="M230,600 C230,770 236,920 242,1026" stroke="#55405C" strokeWidth={1.8} fill="none" />
    <path d="M128,1030 C118,1044 130,1052 152,1052 L204,1052 C210,1044 208,1034 204,1030Z" fill={look.shoes} stroke={INK} strokeWidth={SW} />
    <path d="M198,1030 C194,1042 200,1052 222,1052 L276,1052 C292,1050 292,1038 284,1030Z" fill={look.shoes} stroke={INK} strokeWidth={SW} />
  </g>
);

export const Character: React.FC<CharacterProps & { drapeSway?: number }> = ({
  look = DEFAULT_LOOK,
  pose = "standing",
  expression = "smile",
  headTilt = 0,
  gazeX = 0,
  gazeY = 0,
  armLeft = 0,
  armRight = 0,
  forearmRight = 0,
  breath = 0,
  filterId,
  showNotebook = true,
  showPencil = true,
  drapeSway = 0,
}) => {
  const pid = React.useId().replace(/:/g, "");
  const patternId = `blouse-${pid}`;
  return (
    <g filter={filterId ? `url(#${filterId})` : undefined}>
      <defs>
        <BlousePattern id={patternId} look={look} />
      </defs>
      {pose === "standing" && <Legs look={look} />}
      <g transform={`rotate(${headTilt * 0.3} 200 250)`}>
        <ScarfBack look={look} />
      </g>
      <Torso patternId={patternId} breath={breath} />
      {pose === "standing" ? (
        <>
          <g transform={`rotate(${armLeft} 122 292)`}>
            <path d={ARM_HANG} fill={`url(#${patternId})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d={CUFF_HANG} fill={look.blouseBase} stroke={INK} strokeWidth={SW - 0.6} strokeLinejoin="round" />
            <Hand d={HAND_HANG} look={look} details={HAND_HANG_D} />
          </g>
          <ScarfDrape look={look} sway={drapeSway} />
          <ArmHoldingNotebook look={look} patternId={patternId} showNotebook={showNotebook} />
        </>
      ) : (
        <>
          <ScarfDrape look={look} sway={drapeSway} />
          <SeatedArmLeft look={look} patternId={patternId} rotate={armLeft} />
          <SeatedArmRight
            look={look}
            patternId={patternId}
            rotate={armRight}
            forearm={forearmRight}
            showPencil={showPencil}
          />
        </>
      )}
      <g transform={`rotate(${headTilt} 200 250)`}>
        <Face look={look} expression={expression} gazeX={gazeX} gazeY={gazeY} />
        <ScarfFront look={look} />
      </g>
    </g>
  );
};
