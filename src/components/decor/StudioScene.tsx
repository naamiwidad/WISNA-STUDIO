import React from "react";
import { Character, CharacterProps } from "../character/Character";
import { HandDrawnDefs } from "../graphics/HandDrawn";
import {
  StudioChair,
  StudioDesk,
  StudioForeground,
  StudioFrames,
  StudioLamp,
  StudioMoodBoard,
  StudioShelf,
  StudioWall,
  StudioWindow,
} from "./Studio";

/** Position du personnage assis derrière le bureau (repère 1080×1920) */
export const SEAT = { x: 500, y: 690, scale: 1.55 };
/** ligne du plateau : le personnage est coupé sous cette hauteur */
export const DESK_LINE = 1294;

/** Image clé statique du studio, utilisée par la planche de DA */
export const StudioKeyFrame: React.FC<{ character?: Partial<CharacterProps>; showCharacter?: boolean; id?: string }> = ({
  character,
  showCharacter = true,
  id = "kf",
}) => (
  <svg viewBox="0 0 1080 1920" width="100%" height="100%">
    <HandDrawnDefs id={id} />
    <g filter={`url(#${id}-wobble)`}>
      <StudioWall />
      <StudioWindow />
      <StudioFrames />
      <StudioMoodBoard />
      <StudioShelf />
      <StudioChair />
    </g>
    <g filter={`url(#${id}-wobble)`}>
      <StudioLamp />
      <StudioDesk layer="body" />
      <StudioDesk layer="under" />
    </g>
    <clipPath id={`${id}-above-desk`}>
      <rect x={0} y={0} width={1080} height={DESK_LINE} />
    </clipPath>
    {showCharacter && (
      <g clipPath={`url(#${id}-above-desk)`}>
        <g transform={`translate(${SEAT.x - 200 * SEAT.scale} ${SEAT.y - 150 * SEAT.scale}) scale(${SEAT.scale})`}>
          <Character pose="seated" filterId={`${id}-wobble`} {...character} />
        </g>
      </g>
    )}
    <g filter={`url(#${id}-wobble)`}>
      <StudioDesk layer="items" steam={1} />
      <StudioForeground />
    </g>
  </svg>
);
