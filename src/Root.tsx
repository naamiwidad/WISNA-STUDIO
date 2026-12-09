import React from "react";
import { Still } from "remotion";
import "./config/fonts";
import { CharacterSheet } from "./stills/CharacterSheet";
import { DirectionArtistique } from "./stills/DirectionArtistique";
import { KeyFrame } from "./stills/KeyFrame";

export const RemotionRoot: React.FC = () => (
  <>
    <Still id="DirectionArtistique" component={DirectionArtistique} width={2400} height={1600} />
    <Still id="KeyFrame" component={KeyFrame} width={1080} height={1920} />
    <Still id="CharacterSheet" component={CharacterSheet} width={1200} height={1100} />
  </>
);
