import React from "react";
import { AbsoluteFill } from "remotion";
import { StudioKeyFrame } from "../components/decor/StudioScene";
import { PaperTexture } from "../components/graphics/HandDrawn";

export const KeyFrame: React.FC = () => (
  <AbsoluteFill>
    <StudioKeyFrame character={{ expression: "malice", headTilt: -5 }} />
    <PaperTexture width={1080} height={1920} />
  </AbsoluteFill>
);
