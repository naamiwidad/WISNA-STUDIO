import { Easing, interpolate, spring } from "remotion";

/** interpolation bornée avec easing doux par défaut */
export const ramp = (
  f: number,
  a: number,
  b: number,
  from = 0,
  to = 1,
  easing: (t: number) => number = Easing.bezier(0.33, 0, 0.2, 1),
) => interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/** apparition avec très léger rebond */
export const pop = (f: number, start: number, fps = 30, damping = 13) =>
  spring({ frame: f - start, fps, config: { damping, mass: 0.7, stiffness: 120 } });
