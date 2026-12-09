import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { z } from "zod";
import { Grain, Vignette } from "./components/layers/Atmosphere";
import { OrganicWipe } from "./components/layers/Wipe";
import { getEpisode, SERIES } from "./config/episodes";
import { SETTINGS } from "./config/settings";
import { BRAND } from "./config/theme";
import { HEIGHT, OVERLAP, SCENES, WIDTH } from "./config/timing";
import { Scene1Ouverture } from "./scenes/Scene1Ouverture";
import { Scene2Personnage } from "./scenes/Scene2Personnage";
import { Scene3Univers } from "./scenes/Scene3Univers";
import { Scene4Titre } from "./scenes/Scene4Titre";
import { Scene5Signature } from "./scenes/Scene5Signature";

/**
 * Paramètres du générique. Seul `episodeNumber` est nécessaire :
 * les textes sont lus dans config/episodes.ts. Les autres champs
 * permettent de forcer un texte depuis Remotion Studio ou la ligne de commande.
 */
export const generiqueSchema = z.object({
  episodeNumber: z.number().int().min(1).max(99),
  episodeTitle: z.string().optional(),
  subtitle: z.string().optional(),
  seriesTitle: z.string().optional(),
  tagline: z.string().optional(),
  ribbon: z.string().optional(),
});
export type GeneriqueProps = z.infer<typeof generiqueSchema>;

export const Generique: React.FC<GeneriqueProps> = (props) => {
  const ep = getEpisode(props.episodeNumber);
  const episodeTitle = props.episodeTitle ?? ep.episodeTitle;
  const subtitle = props.subtitle ?? ep.subtitle;
  const seriesTitle = props.seriesTitle ?? SERIES.seriesTitle;
  const tagline = props.tagline ?? SERIES.tagline;
  const ribbon = props.ribbon ?? `JOUR ${props.episodeNumber}`;
  const [c1, c2, c3] = SETTINGS.wipeColors;
  const seq = (s: { from: number; duration: number }, last = false) => ({
    from: s.from,
    durationInFrames: s.duration + (last ? 0 : OVERLAP),
  });

  return (
    <AbsoluteFill style={{ background: BRAND.creme }}>
      <Sequence {...seq(SCENES.ouverture)} name="1 · Ouverture">
        <Scene1Ouverture />
      </Sequence>
      <Sequence {...seq(SCENES.personnage)} name="2 · Le personnage">
        <Scene2Personnage />
      </Sequence>
      <Sequence {...seq(SCENES.univers)} name="3 · L'univers créatif">
        <Scene3Univers />
      </Sequence>
      <Sequence {...seq(SCENES.titre)} name="4 · Le titre">
        <Scene4Titre seriesTitle={seriesTitle} tagline={tagline} ribbon={ribbon} />
      </Sequence>
      <Sequence {...seq(SCENES.signature, true)} name="5 · Signature">
        <Scene5Signature episodeNumber={props.episodeNumber} episodeTitle={episodeTitle} subtitle={subtitle} />
      </Sequence>

      {/* transitions organiques, centrées sur chaque coupe */}
      <OrganicWipe at={SCENES.personnage.from} colors={[c1, c2]} from={[WIDTH + 100, HEIGHT * 0.3]} to={[540, 760]} seed={1} />
      <OrganicWipe at={SCENES.univers.from} colors={[c2, c3]} from={[-100, HEIGHT]} to={[540, 900]} seed={4} />
      <OrganicWipe at={SCENES.titre.from} colors={[c3, c1]} from={[WIDTH / 2, -150]} to={[540, 960]} seed={7} />
      <OrganicWipe at={SCENES.signature.from} colors={[c1, c2, BRAND.creme]} from={[-100, -100]} to={[540, 560]} seed={9} />

      <Vignette />
      <Grain />
    </AbsoluteFill>
  );
};
