import React from "react";
import { useTempoFrame } from "../config/timing";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { SETTINGS } from "../config/settings";
import { BRAND_FILES } from "../config/brand";
import { BRAND } from "../config/theme";
import { HEIGHT, WIDTH } from "../config/timing";
import { Dust, LightRays } from "../components/layers/Atmosphere";
import { GlowSparkle } from "../components/layers/Glow";
import { Cam, Layer } from "../components/layers/Layer";
import { WalkCycle } from "../components/layers/WalkCycle";
import { ramp } from "../components/layers/anim";

/**
 * SCÈNE 1 — L'OUVERTURE (0 → 1,5 s)
 * Le studio se dévoile par une forme organique, la caméra recule doucement
 * (parallaxe : décor lointain / personnage / feuillage flou au premier plan)
 * et la créatrice entre en marchant par la droite.
 */
export const Scene1Ouverture: React.FC = () => {
  const f = useTempoFrame();
  const P = SETTINGS.parallax;
  const cam: Cam = {
    zoom: 1 + ramp(f, 0, 54, 0.16, 0.03) * P,
    x: ramp(f, 0, 54, 70, -30) * P,
    y: ramp(f, 0, 54, 40, 0) * P,
  };

  // elle entre par la droite et avance vers le centre, pas posé et élégant
  const walkX = ramp(f, 0, 54, 1180, 600, (t) => t);
  const reveal = ramp(f, 0, 18, 0, 1);
  const R = Math.hypot(WIDTH, HEIGHT) * (0.14 + reveal * 0.5);

  return (
    <AbsoluteFill style={{ background: BRAND_FILES.logoBackground, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: reveal < 1 ? `circle(${R}px at 52% 44%)` : undefined,
        }}
      >
        {/* fond : la pièce vide */}
        <Layer src="scenes/scene2-empty.jpg" cam={cam} depth={0.15} oy={1100} />
        <LightRays intensity={0.9} />
        {/* personnage : plan intermédiaire */}
        <Layer cam={cam} depth={0.45} oy={1100}>
          <WalkCycle frame={f} x={walkX} feetY={1690} scale={1.45} />
        </Layer>
        <Dust seed="s1" />
        {/* premier plan : feuillage flou, très proche */}
        <Layer cam={cam} depth={1.2} oy={1100}>
          <Img
            src={staticFile("scenes/foreground-leaves.png")}
            style={{
              position: "absolute",
              left: -170,
              top: 1180,
              width: 600,
              transform: "scaleX(-1) rotate(-12deg)",
              filter: "blur(9px) brightness(0.92)",
              opacity: 0.95,
            }}
          />
        </Layer>
        <GlowSparkle x={860} y={360} size={26 * ramp(f, 12, 24)} rotate={f * 2} color={BRAND.orange} />
        <GlowSparkle x={210} y={520} size={18 * ramp(f, 18, 30)} rotate={-f * 2} color={BRAND.rose} />
      </div>
    </AbsoluteFill>
  );
};
