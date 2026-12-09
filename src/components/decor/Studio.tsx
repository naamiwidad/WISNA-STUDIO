import React from "react";
import { BRAND, TONES } from "../../config/theme";
import { Sparkle, Star } from "../graphics/HandDrawn";

/**
 * LE STUDIO — décor illustré en couches (pour la parallaxe).
 * Toutes les couches partagent le repère 1080 × 1920.
 *
 *  <StudioWall/>       mur, papier peint, lambris, sol      (plan le plus lointain)
 *  <StudioWallItems/>  fenêtre, tableau d'inspiration, étagère, cadres
 *  <StudioChair/>      dossier de chaise (derrière le personnage)
 *  <StudioDesk/>       bureau + objets (devant le personnage)
 *  <StudioForeground/> plante au premier plan
 *
 * Chaque objet accepte `pop` (0 → 1) pour son apparition animée.
 */

const INK = TONES.ink;
const SW = 4;

export type Pop = { pop?: number };

/** Applique une apparition « pop » douce autour d'un point d'ancrage */
const PopIn: React.FC<{ pop?: number; x: number; y: number; children: React.ReactNode; lift?: number }> = ({
  pop = 1,
  x,
  y,
  children,
  lift = 30,
}) => {
  if (pop <= 0) return null;
  const s = 0.6 + 0.4 * Math.min(pop, 1.2);
  return (
    <g
      opacity={Math.min(1, pop * 1.6)}
      transform={`translate(${x} ${y + (1 - Math.min(pop, 1)) * lift}) scale(${s}) translate(${-x} ${-y})`}
    >
      {children}
    </g>
  );
};

// ---------------------------------------------------------------- MUR
export const StudioWall: React.FC = () => {
  const stripes = [];
  for (let x = 0; x < 1080; x += 90) {
    stripes.push(<rect key={x} x={x} y={0} width={45} height={1200} fill={TONES.violetLight} opacity={0.55} />);
  }
  const motifs = [];
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 7; col++) {
      const x = col * 180 + (row % 2 ? 90 : 0) + 22;
      const y = row * 100 + 60;
      motifs.push(<Sparkle key={`${row}-${col}`} x={x} y={y} size={9} color={BRAND.violet} opacity={0.35} />);
    }
  }
  return (
    <g>
      <rect width={1080} height={1920} fill={TONES.violetMist} />
      {stripes}
      {motifs}
      {/* corniche */}
      <rect x={0} y={0} width={1080} height={40} fill={TONES.creme} />
      <path d="M0,40 H1080" stroke={INK} strokeWidth={SW} />
      <path d="M0,52 H1080" stroke={INK} strokeWidth={2} opacity={0.5} />
      {/* lambris rose */}
      <rect x={0} y={1180} width={1080} height={400} fill={TONES.roseLight} />
      <path d="M0,1180 H1080" stroke={INK} strokeWidth={SW} />
      <rect x={0} y={1164} width={1080} height={18} fill={TONES.creme} stroke={INK} strokeWidth={3} />
      {[30, 300, 570, 840].map((x) => (
        <rect key={x} x={x} y={1220} width={220} height={310} rx={14} fill="none" stroke={TONES.roseDeep} strokeWidth={4} opacity={0.6} />
      ))}
      {/* plinthe + sol */}
      <rect x={0} y={1560} width={1080} height={30} fill={TONES.creme} stroke={INK} strokeWidth={3} />
      <rect x={0} y={1590} width={1080} height={330} fill={TONES.wood} />
      {[1640, 1700, 1770, 1850].map((y, i) => (
        <path key={y} d={`M0,${y} H1080`} stroke={TONES.woodDeep} strokeWidth={3 + i} opacity={0.5} />
      ))}
      {/* tapis */}
      <ellipse cx={560} cy={1800} rx={520} ry={110} fill={BRAND.rose} stroke={INK} strokeWidth={SW} />
      <ellipse cx={560} cy={1800} rx={450} ry={84} fill="none" stroke={TONES.creme} strokeWidth={8} strokeDasharray="2 22" strokeLinecap="round" />
    </g>
  );
};

// ---------------------------------------------------------------- OBJETS MURAUX
export const StudioWindow: React.FC<Pop & { cloudShift?: number }> = ({ pop = 1, cloudShift = 0 }) => (
  <PopIn pop={pop} x={260} y={500}>
    {/* cadre arrondi */}
    <path d="M90,760 V380 C90,270 170,200 260,200 C350,200 430,270 430,380 V760Z" fill={TONES.creme} stroke={INK} strokeWidth={SW} />
    <clipPath id="win-glass">
      <path d="M116,740 V384 C116,290 184,226 260,226 C336,226 404,290 404,384 V740Z" />
    </clipPath>
    <g clipPath="url(#win-glass)">
      <rect x={100} y={200} width={320} height={560} fill={BRAND.pervenche} />
      <rect x={100} y={560} width={320} height={200} fill="#B9C9FF" />
      <circle cx={330} cy={330} r={40} fill={BRAND.orange} opacity={0.9} />
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${((cloudShift + i * 220) % 440) - 60} ${i ? 470 : 380})`}>
          <path d="M0,40 C0,20 20,10 36,18 C44,0 76,0 84,20 C100,14 116,26 112,40Z" fill={TONES.paper} stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <path d="M100,640 C160,600 220,630 280,600 C340,570 380,600 420,590 V760 H100Z" fill="#8FC3A0" stroke={INK} strokeWidth={3} />
    </g>
    <path d="M260,226 V740 M116,480 H404" stroke={INK} strokeWidth={SW} />
    <path d="M116,740 V384 C116,290 184,226 260,226 C336,226 404,290 404,384 V740Z" fill="none" stroke={INK} strokeWidth={3} />
    {/* rebord */}
    <rect x={70} y={752} width={380} height={26} rx={6} fill={TONES.creme} stroke={INK} strokeWidth={SW} />
    {/* rideau */}
    <path d="M380,190 C420,260 440,420 420,560 C410,620 440,700 470,780 L400,780 C392,700 404,620 396,560 C384,420 380,300 350,200Z" fill={BRAND.rose} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M396,260 C410,360 412,460 404,560" stroke={TONES.roseDeep} strokeWidth={4} fill="none" />
    <path d="M396,555 C410,565 430,565 440,552" stroke={BRAND.orange} strokeWidth={10} strokeLinecap="round" fill="none" />
    <rect x={330} y={172} width={180} height={18} rx={9} fill={TONES.woodDeep} stroke={INK} strokeWidth={3} />
    {/* petit vase sur le rebord */}
    <path d="M140,752 C130,720 140,700 156,700 C172,700 182,720 172,752Z" fill={BRAND.pervenche} stroke={INK} strokeWidth={3} />
    <path d="M156,700 C150,670 140,656 132,650 M156,700 C162,668 176,660 186,656" stroke={INK} strokeWidth={3} fill="none" />
    <circle cx={132} cy={648} r={9} fill={BRAND.corail} stroke={INK} strokeWidth={2.5} />
    <circle cx={188} cy={654} r={9} fill={BRAND.orange} stroke={INK} strokeWidth={2.5} />
  </PopIn>
);

export const StudioMoodBoard: React.FC<Pop & { wiggle?: number }> = ({ pop = 1, wiggle = 0 }) => (
  <PopIn pop={pop} x={810} y={470}>
    <rect x={610} y={250} width={400} height={420} rx={10} fill={TONES.woodDeep} stroke={INK} strokeWidth={SW} />
    <rect x={628} y={268} width={364} height={384} rx={6} fill="#E7C38E" stroke={INK} strokeWidth={2.5} />
    {/* guirlande de fil */}
    <path d="M628,300 C720,340 900,340 992,300" stroke={INK} strokeWidth={2} fill="none" />
    {[
      { x: 650, y: 312, r: -8, c: TONES.paper, label: "logo?" },
      { x: 760, y: 330, r: 5, c: BRAND.pervenche, label: "" },
      { x: 870, y: 316, r: -4, c: TONES.paper, label: "" },
    ].map((p, i) => (
      <g key={i} transform={`rotate(${p.r + Math.sin(wiggle + i) * 1.5} ${p.x + 45} ${p.y})`}>
        <rect x={p.x} y={p.y} width={90} height={104} fill={p.c} stroke={INK} strokeWidth={2.5} />
        <rect x={p.x + 8} y={p.y + 8} width={74} height={66} fill={i === 1 ? TONES.paper : TONES.violetMist} />
        {i === 0 && <Star x={p.x + 45} y={p.y + 42} r={22} color={BRAND.orange} ink={INK} />}
        {i === 1 && <circle cx={p.x + 45} cy={p.y + 42} r={22} fill={BRAND.rose} stroke={INK} strokeWidth={2.5} />}
        {i === 2 && (
          <path d={`M${p.x + 18},${p.y + 60} C${p.x + 30},${p.y + 20} ${p.x + 60},${p.y + 20} ${p.x + 72},${p.y + 60}`} stroke={BRAND.violet} strokeWidth={8} fill="none" strokeLinecap="round" />
        )}
        <circle cx={p.x + 45} cy={p.y + 4} r={6} fill={BRAND.corail} stroke={INK} strokeWidth={2} />
      </g>
    ))}
    {/* post-it */}
    {[
      { x: 648, y: 470, c: BRAND.orange, r: -6 },
      { x: 742, y: 486, c: BRAND.rose, r: 4 },
      { x: 836, y: 466, c: BRAND.pervenche, r: -3 },
      { x: 912, y: 520, c: "#FFE07A", r: 7 },
    ].map((n, i) => (
      <g key={i} transform={`rotate(${n.r} ${n.x + 40} ${n.y + 40})`}>
        <rect x={n.x} y={n.y} width={80} height={80} fill={n.c} stroke={INK} strokeWidth={2.5} />
        <path d={`M${n.x + 12},${n.y + 28} h52 M${n.x + 12},${n.y + 44} h40 M${n.x + 12},${n.y + 60} h46`} stroke={INK} strokeWidth={2} opacity={0.55} strokeLinecap="round" />
      </g>
    ))}
    <path d="M650,600 C700,580 760,620 820,596" stroke={BRAND.violet} strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray="1 9" />
  </PopIn>
);

export const StudioShelf: React.FC<Pop> = ({ pop = 1 }) => (
  <PopIn pop={pop} x={850} y={800}>
    <rect x={640} y={820} width={400} height={22} rx={4} fill={TONES.creme} stroke={INK} strokeWidth={SW} />
    <path d="M680,842 L700,880 H720 M1000,842 L980,880 H960" stroke={INK} strokeWidth={3} fill="none" />
    {/* livres */}
    {[
      { x: 660, w: 30, h: 110, c: BRAND.violet },
      { x: 692, w: 26, h: 96, c: BRAND.corail },
      { x: 720, w: 34, h: 120, c: BRAND.pervenche },
      { x: 756, w: 24, h: 90, c: BRAND.orange },
    ].map((b) => (
      <g key={b.x}>
        <rect x={b.x} y={820 - b.h} width={b.w} height={b.h} rx={3} fill={b.c} stroke={INK} strokeWidth={3} />
        <path d={`M${b.x + 5},${820 - b.h + 16} h${b.w - 10}`} stroke={INK} strokeWidth={2} opacity={0.5} />
      </g>
    ))}
    <rect x={790} y={716} width={28} height={104} rx={3} fill={BRAND.rose} stroke={INK} strokeWidth={3} transform="rotate(14 790 820)" />
    {/* bocal à étoiles */}
    <path d="M860,820 V752 C860,740 870,736 880,736 H920 C930,736 940,740 940,752 V820Z" fill="rgba(255,255,255,0.55)" stroke={INK} strokeWidth={3} />
    <rect x={866} y={722} width={68} height={16} rx={4} fill={BRAND.violet} stroke={INK} strokeWidth={3} />
    <Star x={884} y={790} r={13} color={BRAND.orange} />
    <Star x={914} y={800} r={11} color={BRAND.rose} rotate={20} />
    <Star x={900} y={768} r={10} color={BRAND.violet} rotate={-10} />
    {/* petit cactus */}
    <path d="M966,820 L960,786 H1016 L1010,820Z" fill={BRAND.corail} stroke={INK} strokeWidth={3} />
    <path d="M976,786 C970,740 980,720 988,720 C996,720 1006,740 1000,786Z" fill="#7DB88A" stroke={INK} strokeWidth={3} />
    <circle cx={988} cy={716} r={7} fill={BRAND.rose} stroke={INK} strokeWidth={2} />
  </PopIn>
);

export const StudioFrames: React.FC<Pop> = ({ pop = 1 }) => (
  <PopIn pop={pop} x={540} y={200}>
    {/* cadre festonné ovale « idée » */}
    <g transform="rotate(-3 540 190)">
      <ellipse cx={540} cy={190} rx={74} ry={92} fill={BRAND.orange} stroke={INK} strokeWidth={SW} />
      <ellipse cx={540} cy={190} rx={58} ry={76} fill={TONES.paper} stroke={INK} strokeWidth={3} />
      <path d="M540,150 C516,150 506,170 512,188 C516,200 528,206 528,220 H552 C552,206 564,200 568,188 C574,170 564,150 540,150Z" fill="#FFE07A" stroke={INK} strokeWidth={3} />
      <path d="M530,228 H550 M532,236 H548" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    </g>
  </PopIn>
);

// ---------------------------------------------------------------- LAMPE
export const StudioLamp: React.FC<Pop & { glow?: number }> = ({ pop = 1, glow = 1 }) => (
  <PopIn pop={pop} x={210} y={1290} lift={60}>
    <g transform="translate(-60 0)">
    <path d="M300,1040 L560,1300 L40,1300 Z" fill="#FFE9A8" opacity={0.28 * glow} />
    <ellipse cx={210} cy={1286} rx={70} ry={14} fill={TONES.woodDeep} stroke={INK} strokeWidth={SW} />
    <path d="M200,1280 C170,1160 190,1040 270,960" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M200,1280 C170,1160 190,1040 270,960" stroke={BRAND.orange} strokeWidth={7} fill="none" strokeLinecap="round" />
    <circle cx={186} cy={1130} r={10} fill={BRAND.violet} stroke={INK} strokeWidth={3} />
    <g transform="rotate(32 290 990)">
      <path d="M240,960 C240,920 340,920 340,960 L362,1036 H218Z" fill={BRAND.rose} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M226,1010 H354" stroke={TONES.roseDeep} strokeWidth={4} />
      <ellipse cx={290} cy={1036} rx={72} ry={12} fill="#FFF4C2" stroke={INK} strokeWidth={3} />
    </g>
    </g>
  </PopIn>
);

// ---------------------------------------------------------------- CHAISE
export const StudioChair: React.FC<Pop> = ({ pop = 1 }) => (
  <PopIn pop={pop} x={500} y={1200}>
    <path d="M290,1300 V1000 C290,880 390,820 500,820 C610,820 710,880 710,1000 V1300Z" fill={BRAND.violet} stroke={INK} strokeWidth={SW} />
    <path d="M322,1290 V1004 C322,908 404,856 500,856 C596,856 678,908 678,1004 V1290" fill="none" stroke={TONES.violetDeep} strokeWidth={5} strokeDasharray="2 16" strokeLinecap="round" />
  </PopIn>
);

// ---------------------------------------------------------------- BUREAU
export const StudioDesk: React.FC<{
  popDesk?: number;
  popMonitor?: number;
  popCup?: number;
  popNotebook?: number;
  popMug?: number;
  screen?: React.ReactNode;
  steam?: number;
  notebookOpen?: number;
  /** body = meuble ; under = carnet (sous les mains) ; items = ordinateur, pot, tasse */
  layer?: "body" | "under" | "items" | "all";
}> = ({
  popDesk = 1,
  popMonitor = 1,
  popCup = 1,
  popNotebook = 1,
  popMug = 1,
  screen,
  steam = 0,
  notebookOpen = 1,
  layer = "all",
}) => {
  const show = (l: string) => layer === "all" || layer === l;
  return (
  <g>
    {show("body") && <PopIn pop={popDesk} x={540} y={1500} lift={80}>
      {/* corps du bureau */}
      <path d="M60,1330 H1020 V1660 H60Z" fill={TONES.wood} stroke={INK} strokeWidth={SW} />
      <path d="M60,1330 H1020 V1360 H60Z" fill={TONES.woodDeep} opacity={0.5} />
      {/* tiroirs */}
      {[1390, 1480, 1570].map((y) => (
        <g key={y}>
          <rect x={700} y={y} width={290} height={76} rx={8} fill={TONES.creme} stroke={INK} strokeWidth={3} />
          <path d={`M815,${y + 38} h60`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d={`M815,${y + 38} h60`} stroke={BRAND.orange} strokeWidth={4} strokeLinecap="round" />
        </g>
      ))}
      <rect x={90} y={1390} width={580} height={250} rx={10} fill={TONES.creme} stroke={INK} strokeWidth={3} />
      <path d="M120,1420 C220,1460 360,1400 460,1450 C540,1490 600,1440 640,1460" stroke={BRAND.rose} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
      <Sparkle x={380} y={1560} size={24} color={BRAND.violet} ink={INK} />
      <Sparkle x={560} y={1520} size={14} color={BRAND.orange} ink={INK} />
      {/* pieds */}
      <path d="M80,1660 L90,1780 H130 L140,1660 M940,1660 L950,1780 H990 L1000,1660" fill={TONES.woodDeep} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {/* plateau */}
      <rect x={30} y={1288} width={1020} height={46} rx={14} fill={TONES.wood} stroke={INK} strokeWidth={SW} />
      <path d="M50,1300 H1030" stroke="#F6DDB6" strokeWidth={6} strokeLinecap="round" />
    </PopIn>}

    {/* ordinateur rétro */}
    {show("items") && <PopIn pop={popMonitor} x={810} y={1290}>
      <path d="M770,1290 L790,1240 H850 L870,1290Z" fill={TONES.cremeDeep} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={650} y={960} width={340} height={286} rx={26} fill={TONES.creme} stroke={INK} strokeWidth={SW} />
      <rect x={676} y={984} width={288} height={200} rx={12} fill={TONES.ink} stroke={INK} strokeWidth={3} />
      <svg x={682} y={990} width={276} height={188} viewBox="0 0 276 188" overflow="hidden">
        {screen ?? <DefaultScreen />}
      </svg>
      <circle cx={940} cy={1216} r={8} fill={BRAND.rose} stroke={INK} strokeWidth={2.5} />
      <path d="M690,1216 h80" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.4} />
      {/* post-it collés */}
      <g transform="rotate(8 990 990)">
        <rect x={962} y={962} width={58} height={58} fill={BRAND.orange} stroke={INK} strokeWidth={2.5} />
        <path d="M972,984 h36 M972,998 h26" stroke={INK} strokeWidth={2} opacity={0.6} />
      </g>
      <g transform="rotate(-10 650 1180)">
        <rect x={622} y={1150} width={52} height={52} fill={BRAND.pervenche} stroke={INK} strokeWidth={2.5} />
        <Star x={648} y={1176} r={12} color={BRAND.rose} />
      </g>
    </PopIn>}

    {/* pot à crayons */}
    {show("items") && <PopIn pop={popCup} x={150} y={1290}>
      {[
        { a: -14, c: BRAND.orange, h: 120 },
        { a: -4, c: BRAND.violet, h: 140 },
        { a: 8, c: BRAND.rose, h: 126 },
        { a: 18, c: BRAND.pervenche, h: 110 },
      ].map((p, i) => (
        <g key={i} transform={`rotate(${p.a} 150 1290)`}>
          <rect x={142} y={1290 - p.h - 40} width={16} height={p.h} rx={3} fill={p.c} stroke={INK} strokeWidth={2.5} />
          <path d={`M142,${1290 - p.h - 40} L150,${1290 - p.h - 62} L158,${1290 - p.h - 40}Z`} fill={TONES.cremeDeep} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      ))}
      <path d="M100,1196 H200 L192,1292 H108Z" fill={BRAND.corail} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M106,1230 H194" stroke={TONES.creme} strokeWidth={6} strokeDasharray="10 8" />
    </PopIn>}

    {/* carnet ouvert */}
    {show("under") && <PopIn pop={popNotebook} x={460} y={1300}>
      <g>
        <path d="M300,1300 L330,1250 H460 L470,1300Z" fill={TONES.paper} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path
          d={`M470,1300 L460,1250 H${460 + 130 * notebookOpen} L${470 + 150 * notebookOpen},1300Z`}
          fill={notebookOpen > 0.5 ? TONES.paper : BRAND.violet}
          stroke={INK}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <path d="M344,1264 h100 M338,1278 h110 M332,1290 h70" stroke={BRAND.violet} strokeWidth={2} opacity={0.7} />
        {notebookOpen > 0.6 && <Star x={540} y={1276} r={14} color={BRAND.orange} ink={INK} rotate={10} />}
        <path d="M296,1302 H624" stroke={BRAND.violet} strokeWidth={6} strokeLinecap="round" />
      </g>
    </PopIn>}

    {/* tasse */}
    {show("items") && <PopIn pop={popMug} x={1000} y={1290}>
      <path d="M960,1210 H1030 V1270 C1030,1286 1016,1292 1004,1292 H986 C974,1292 960,1286 960,1270Z" fill={BRAND.pervenche} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M960,1226 C940,1226 938,1258 962,1258" stroke={INK} strokeWidth={SW} fill="none" />
      <path d="M972,1240 C980,1232 990,1248 1000,1240" stroke={TONES.creme} strokeWidth={4} fill="none" strokeLinecap="round" />
      {steam > 0 &&
        [0, 1].map((i) => (
          <path
            key={i}
            d={`M${985 + i * 22},1196 C${975 + i * 22},${1176 - steam * 4} ${995 + i * 22},${1160} ${985 + i * 22},${1140 - steam * 6}`}
            stroke={TONES.paper}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
            opacity={0.7}
          />
        ))}
    </PopIn>}
  </g>
  );
};

/** Écran par défaut de l'ordinateur : interface rose de WISNA */
export const DefaultScreen: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <g>
    <rect width={276} height={188} fill={BRAND.rose} />
    <rect width={276} height={188} fill="url(#none)" />
    <rect x={16} y={18} width={150} height={100} rx={8} fill={TONES.paper} stroke={INK} strokeWidth={2.5} />
    <rect x={16} y={18} width={150} height={18} rx={8} fill={BRAND.violet} stroke={INK} strokeWidth={2.5} />
    <circle cx={28} cy={27} r={3} fill={TONES.paper} />
    <circle cx={38} cy={27} r={3} fill={TONES.paper} />
    <rect x={28} y={48} width={80} height={10} rx={5} fill={BRAND.pervenche} />
    <rect x={28} y={66} width={110} height={8} rx={4} fill={TONES.violetLight} />
    <rect x={28} y={82} width={60} height={22} rx={11} fill={BRAND.orange} stroke={INK} strokeWidth={2} />
    <rect x={150} y={84} width={110} height={88} rx={8} fill={TONES.paper} stroke={INK} strokeWidth={2.5} />
    <circle cx={205} cy={126} r={24} fill={BRAND.violet} stroke={INK} strokeWidth={2.5} />
    <Sparkle x={205} y={126} size={13} color={TONES.paper} rotate={t * 40} />
    <Sparkle x={240} y={34} size={12} color={TONES.paper} rotate={t * -30} />
    <rect x={16} y={134} width={110} height={36} rx={8} fill={BRAND.pervenche} stroke={INK} strokeWidth={2.5} />
  </g>
);

// ---------------------------------------------------------------- PREMIER PLAN
export const StudioForeground: React.FC<Pop & { sway?: number }> = ({ pop = 1, sway = 0 }) => (
  <PopIn pop={pop} x={90} y={1900} lift={80}>
    <g transform={`rotate(${sway} 90 1760)`}>
      {[
        { d: "M90,1760 C60,1640 -10,1560 -40,1520 C30,1540 80,1620 96,1740", c: "#6FAF84" },
        { d: "M96,1760 C110,1620 90,1500 60,1430 C130,1480 150,1620 112,1760", c: "#86C497" },
        { d: "M100,1760 C150,1650 200,1600 250,1590 C220,1650 160,1720 112,1766", c: "#6FAF84" },
        { d: "M92,1760 C40,1700 -20,1690 -50,1700 C0,1660 60,1690 96,1750", c: "#5E9C73" },
      ].map((l, i) => (
        <path key={i} d={l.d} fill={l.c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      ))}
    </g>
    <path d="M20,1750 H180 L160,1920 H40Z" fill={BRAND.corail} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M26,1790 H174" stroke={TONES.creme} strokeWidth={8} strokeDasharray="4 14" strokeLinecap="round" />
  </PopIn>
);
