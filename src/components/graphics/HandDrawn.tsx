import React from "react";

/**
 * Filtres SVG qui donnent le rendu « dessiné à la main » :
 *  - wobble  : contours légèrement irréguliers (déplacement par bruit)
 *  - grain   : grain de crayon / papier sur les aplats
 * `seed` permet de faire « vibrer » le trait (line boil) en le changeant
 * toutes les quelques images.
 */
export const HandDrawnDefs: React.FC<{ id: string; seed?: number; strength?: number }> = ({
  id,
  seed = 1,
  strength = 1.8,
}) => (
  <defs>
    <filter id={`${id}-wobble`} x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves={2} seed={seed} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={strength} xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={seed + 7} result="noise" />
      <feColorMatrix
        in="noise"
        type="matrix"
        values="0 0 0 0 0.23  0 0 0 0 0.14  0 0 0 0 0.25  0 0 0 0.55 -0.12"
        result="tint"
      />
      <feComposite in="tint" in2="SourceGraphic" operator="in" result="grainIn" />
      <feBlend in="SourceGraphic" in2="grainIn" mode="multiply" />
    </filter>
  </defs>
);

/** Superposition texture papier sur toute l'image */
export const PaperTexture: React.FC<{ width: number; height: number; opacity?: number; seed?: number }> = ({
  width,
  height,
  opacity = 0.22,
  seed = 3,
}) => (
  <svg
    width={width}
    height={height}
    viewBox={`0 0 ${width} ${height}`}
    style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity, pointerEvents: "none" }}
  >
    <filter id={`paper-${seed}`}>
      <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={4} seed={seed} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.42  0 0 0 0 0.45  0 0 0 0.9 0" />
    </filter>
    <filter id={`fibers-${seed}`}>
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.08" numOctaves={2} seed={seed + 2} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.5 -0.15" />
    </filter>
    <rect width={width} height={height} filter={`url(#paper-${seed})`} />
    <rect width={width} height={height} filter={`url(#fibers-${seed})`} />
  </svg>
);

/** Petite étoile à 4 branches dessinée à la main */
export const Sparkle: React.FC<{
  x: number;
  y: number;
  size: number;
  color: string;
  ink?: string;
  rotate?: number;
  opacity?: number;
}> = ({ x, y, size, color, ink, rotate = 0, opacity = 1 }) => {
  const s = size;
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${rotate})`}
      d={`M0,${-s} C${s * 0.12},${-s * 0.25} ${s * 0.25},${-s * 0.12} ${s},0 C${s * 0.25},${s * 0.12} ${s * 0.12},${s * 0.25} 0,${s} C${-s * 0.12},${s * 0.25} ${-s * 0.25},${s * 0.12} ${-s},0 C${-s * 0.25},${-s * 0.12} ${-s * 0.12},${-s * 0.25} 0,${-s}Z`}
      fill={color}
      stroke={ink}
      strokeWidth={ink ? Math.max(1.5, s * 0.06) : 0}
      strokeLinejoin="round"
      opacity={opacity}
    />
  );
};

/** Étoile à 5 branches légèrement irrégulière */
export const Star: React.FC<{ x: number; y: number; r: number; color: string; ink?: string; rotate?: number }> = ({
  x,
  y,
  r,
  color,
  ink,
  rotate = 0,
}) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r * (1 + (i % 4 === 0 ? 0.04 : -0.03)) : r * 0.46;
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return (
    <polygon
      transform={`translate(${x} ${y}) rotate(${rotate})`}
      points={pts.join(" ")}
      fill={color}
      stroke={ink}
      strokeWidth={ink ? Math.max(1.5, r * 0.08) : 0}
      strokeLinejoin="round"
    />
  );
};
