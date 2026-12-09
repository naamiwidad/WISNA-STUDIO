import React from "react";
import { Composition, Folder } from "remotion";
import "./config/fonts";
import { EPISODES } from "./config/episodes";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./config/timing";
import { Generique, generiqueSchema } from "./Generique";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Composition principale : changez episodeNumber dans le panneau de droite de Remotion Studio */}
    <Composition
      id="Generique"
      component={Generique}
      schema={generiqueSchema}
      defaultProps={{ episodeNumber: 1 }}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    {/* Une composition prête à l'emploi par épisode */}
    <Folder name="Episodes">
      {EPISODES.map((e) => (
        <Composition
          key={e.episodeNumber}
          id={`Episode-${String(e.episodeNumber).padStart(2, "0")}`}
          component={Generique}
          schema={generiqueSchema}
          defaultProps={{ episodeNumber: e.episodeNumber }}
          durationInFrames={TOTAL_FRAMES}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
      ))}
    </Folder>
  </>
);
