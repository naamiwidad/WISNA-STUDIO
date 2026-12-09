/**
 * ÉPISODES DE LA SÉRIE
 * --------------------
 * Modifiez uniquement ce fichier pour changer les textes du générique.
 *  - seriesTitle : petit texte manuscrit au-dessus du titre (scène 4)
 *  - tagline     : grande phrase dans le cadre illustré (scène 4), identique pour toute la série
 *  - episodeTitle / subtitle : carte de fin (scène 5), propre à chaque épisode
 *
 * Export d'un épisode :  npm run render -- 5     → out/episode-05.mp4
 */
export type Episode = {
  episodeNumber: number;
  episodeTitle: string;
  subtitle?: string;
};

export const SERIES = {
  seriesTitle: "J'ai une idée, ça part en projet",
  tagline: "Je crée ma marque en 23 jours",
};

export const EPISODES: Episode[] = [
  { episodeNumber: 1, episodeTitle: "Je lance ma marque", subtitle: "La naissance de WISNA STUDIO" },
  { episodeNumber: 2, episodeTitle: "Trouver le nom", subtitle: "Comment WISNA est née" },
  { episodeNumber: 3, episodeTitle: "Les couleurs de la marque", subtitle: "Construire la palette" },
  { episodeNumber: 4, episodeTitle: "Dessiner le logo", subtitle: "Du croquis au fichier final" },
  { episodeNumber: 5, episodeTitle: "Ma mission", subtitle: "Pourquoi WISNA STUDIO existe" },
  { episodeNumber: 6, episodeTitle: "Mon premier produit", subtitle: "Choisir par où commencer" },
  { episodeNumber: 7, episodeTitle: "Épisode 7", subtitle: "À compléter" },
  { episodeNumber: 8, episodeTitle: "Épisode 8", subtitle: "À compléter" },
  { episodeNumber: 9, episodeTitle: "Épisode 9", subtitle: "À compléter" },
  { episodeNumber: 10, episodeTitle: "Épisode 10", subtitle: "À compléter" },
  { episodeNumber: 11, episodeTitle: "Épisode 11", subtitle: "À compléter" },
  { episodeNumber: 12, episodeTitle: "Épisode 12", subtitle: "À compléter" },
  { episodeNumber: 13, episodeTitle: "Épisode 13", subtitle: "À compléter" },
  { episodeNumber: 14, episodeTitle: "Épisode 14", subtitle: "À compléter" },
  { episodeNumber: 15, episodeTitle: "Épisode 15", subtitle: "À compléter" },
  { episodeNumber: 16, episodeTitle: "Épisode 16", subtitle: "À compléter" },
  { episodeNumber: 17, episodeTitle: "Épisode 17", subtitle: "À compléter" },
  { episodeNumber: 18, episodeTitle: "Épisode 18", subtitle: "À compléter" },
  { episodeNumber: 19, episodeTitle: "Épisode 19", subtitle: "À compléter" },
  { episodeNumber: 20, episodeTitle: "Épisode 20", subtitle: "À compléter" },
  { episodeNumber: 21, episodeTitle: "Épisode 21", subtitle: "À compléter" },
  { episodeNumber: 22, episodeTitle: "Épisode 22", subtitle: "À compléter" },
  { episodeNumber: 23, episodeTitle: "Le lancement", subtitle: "Jour 23 : WISNA STUDIO ouvre ses portes" },
];

export const getEpisode = (n: number): Episode =>
  EPISODES.find((e) => e.episodeNumber === n) ?? { episodeNumber: n, episodeTitle: `Épisode ${n}` };
