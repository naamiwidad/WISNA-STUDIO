import React from "react";
import { AbsoluteFill } from "remotion";
import { Character } from "../components/character/Character";
import { HandDrawnDefs } from "../components/graphics/HandDrawn";

export const CharacterSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#FFF3D9" }}>
    <svg viewBox="0 0 1200 1100" width="100%" height="100%">
      <HandDrawnDefs id="cs" />
      <Character filterId="cs-wobble" />
      <g transform="translate(400 0)"><Character pose="seated" expression="malice" headTilt={-6} filterId="cs-wobble" /></g>
      <g transform="translate(800 0)"><Character pose="seated" expression="think" gazeX={0.6} gazeY={-1} headTilt={8} forearmRight={-40} filterId="cs-wobble" /></g>
    </svg>
  </AbsoluteFill>
);
