# WISNA STUDIO — Générique « J'ai une idée, ça part en projet »

Générique animé vertical (1080 × 1920, 9 s, 30 i/s) pour les 23 épisodes de la série,
développé avec **React + Remotion + TypeScript**.

| Temps | Scène | Contenu |
|---|---|---|
| 0 → 1,5 s | 1 · Ouverture | le studio se dévoile, la caméra recule (parallaxe), elle entre en marchant |
| 1,5 → 3 s | 2 · Le personnage | à son bureau, étincelles du carnet, étoile-idée, « et si… ? » |
| 3 → 4,5 s | 3 · L'univers créatif | fenêtres de produits digitaux, formes et étoiles convergent autour d'elle |
| 4,5 → 7 s | 4 · Le titre | cadre illustré : titre de la série + accroche « Je crée ma marque en 23 jours » |
| 7 → 9 s | 5 · Signature | logo officiel WISNA STUDIO, puis « ÉPISODE n » + titre + sous-titre |

Les scènes s'enchaînent par des transitions en formes organiques aux couleurs de la marque.

## Installation

```bash
npm install
```

## Prévisualiser

```bash
npm run studio
```

Remotion Studio s'ouvre dans le navigateur. La composition **Generique** a un panneau de
propriétés à droite : changez `episodeNumber` (ou forcez un titre) et la prévisualisation se met à jour.
Le dossier **Episodes** contient une composition prête pour chacun des 23 épisodes.

## Modifier les textes des épisodes

Tout se passe dans **`src/config/episodes.ts`** :

```ts
export const SERIES = {
  seriesTitle: "J'ai une idée, ça part en projet",
  tagline: "Je crée ma marque en 23 jours",
};

export const EPISODES = [
  { episodeNumber: 1, episodeTitle: "Je lance ma marque", subtitle: "La naissance de WISNA STUDIO" },
  { episodeNumber: 2, episodeTitle: "Trouver le nom", subtitle: "Comment WISNA est née" },
  // …
];
```

Le ruban du cadre titre affiche automatiquement « JOUR n ». Aucune modification du code d'animation n'est nécessaire.

## Exporter en MP4

```bash
npm run render -- 1      # → out/episode-01.mp4
npm run render -- 12     # → out/episode-12.mp4
npm run render -- all    # les 23 épisodes
```

Les fichiers sont en H.264, 1080 × 1920, 30 i/s, prêts pour TikTok, Reels et Shorts.

> Si Remotion ne trouve pas de navigateur, indiquez un Chrome/Chromium :
> `REMOTION_BROWSER=/chemin/vers/chrome npm run render -- 1`

## Paramètres visuels

`src/config/settings.ts` : intensité de la parallaxe, grain, vignettage, nombre de poussières
de lumière, couleurs des transitions.
`src/config/theme.ts` : palette officielle (violet #B27FE0, rose #F685A2, orange #FFAA29,
corail #FF8B65, pervenche #9EB4FF, crème #FFF3D9).
`src/config/timing.ts` : durée de chaque scène.

## Illustrations et logo

| Fichier | Rôle |
|---|---|
| `src/assets/logo/wisna-studio-logo.png` | logo officiel, affiché tel quel (jamais redessiné) |
| `src/assets/source/1-4.png` | illustrations d'origine (bureau, marche, carnet, ordinateur) |
| `src/assets/source/walk.mp4` | vidéo de marche (5 dessins clés) |
| `src/assets/scenes/` | décors et personnages détourés, générés |
| `src/assets/characters/walk/` | les 5 poses de marche détourées |

Pour changer une illustration : remplacez le fichier dans `src/assets/source/` puis relancez

```bash
pip install "rembg[cpu]" opencv-python-headless pillow
npm run prepare-assets
```

Le script recadre les images, détoure le personnage (rembg), reconstruit le décor derrière elle
pour la profondeur, et extrait le feuillage du premier plan.

## Structure

```
src/
  index.ts            point d'entrée Remotion
  Root.tsx            compositions (Generique + Episode-01…23)
  Generique.tsx       assemblage des scènes et transitions
  scenes/             Scene1Ouverture … Scene5Signature
  components/
    layers/           caméra & parallaxe, cycle de marche, poussières, rayons, grain, transitions
    graphics/         cadre titre, logo, étoiles
  config/             épisodes, palette, polices, durées, réglages
  assets/             logo, illustrations, décors générés
scripts/              préparation des images, export MP4
```
