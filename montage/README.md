# WISNA STUDIO — montage vidéo semi-automatique

Prototype en ligne de commande (Python + ffmpeg) : on **importe** des rushes, on
**crée les sous-titres**, on règle les **effets** dans un fichier `projet.yaml`, et on
**exporte** un MP4 vertical 1080×1920 prêt pour TikTok, Reels et Shorts, avec le
générique Remotion de l'épisode en tête.

```
rushes (téléphone, caméra)        projet.yaml (réglages lisibles)
        │                                   │
   importer ──► analyse ffprobe ──► sous-titres (.srt) ──► rendu ──► export/xxx.mp4
                (format, son, durée)  texte / srt / auto      │
                                                              └─ générique out/episode-NN.mp4
```

## Démarrage rapide

```bash
python3 -m montage doctor                      # ce que ce poste sait faire
python3 -m montage nouveau jour-01 --episode 1 --titre "Je lance ma marque"
python3 -m montage importer jour-01 ~/Videos/rushes-jour1/
python3 -m montage sous-titres jour-01 --texte script.txt
# … ajuster projets/jour-01/projet.yaml et sous-titres.srt …
python3 -m montage rendu jour-01 --brouillon   # 540×960, rapide, pour vérifier
python3 -m montage rendu jour-01 --planche     # export final + planche contact
```

`npm run montage -- <commande>` fait la même chose.

Pour voir le pipeline tourner sans vraies vidéos : `python3 -m montage demo`, puis
`python3 -m montage rendu demo --planche`. La démo fabrique des **mires de test
synthétiques** avec ffmpeg. Ce ne sont pas de vraies images.

## Les commandes

| Commande | Rôle |
|---|---|
| `doctor` | Vérifie ffmpeg (15 filtres + encodeurs), pyyaml, polices, logo, génériques et transcription. Code retour 1 si l'export est impossible. |
| `nouveau <projet> [--episode N] [--titre …]` | Crée `projets/<projet>/` (rushes, musique, export) et `projet.yaml`. `--episode` place le générique `out/episode-NN.mp4` en tête. |
| `importer <projet> <fichiers ou dossier> [--lien]` | Analyse chaque vidéo (taille, orientation, i/s, durée, son), la copie dans `rushes/` et l'ajoute à `projet.yaml`. |
| `sous-titres <projet> --texte fichier.txt` | Découpe le script en phrases courtes et répartit les timings sur la durée du montage. Les timings sont **approximatifs** : à caler dans le .srt. |
| `sous-titres <projet> --srt fichier.srt` | Importe un .srt fait ailleurs (CapCut, Premiere, YouTube…). |
| `sous-titres <projet> --auto` | Transcription automatique avec faster-whisper : voir les limites ci-dessous. |
| `rendu <projet> [--brouillon] [--planche] [-v]` | Exporte le MP4, puis **relit le fichier produit** avec ffprobe pour vérifier le résultat. |
| `apercu <video>` | Planche contact JPG d'une vidéo. |
| `demo` | Projet de test avec 3 rushes synthétiques (horizontal, vertical, sans son) et une musique de test. |

## Ce que fait le rendu

1. **Chaque rush** :
   - coupe `debut`/`fin` et `vitesse` ;
   - mise au format 9:16 :
     - `remplir` recadre ;
     - `flou` place la vidéo entière sur un fond flou (choisi automatiquement pour les vidéos horizontales) ;
   - zoom `lent` (zoom progressif de 7 %) ou `punch` (zoom sec à `punch_a` s) ;
   - étalonnage `wisna`, `chaud` ou `doux` ;
   - les rushes sans son reçoivent une piste silencieuse.
2. **Assemblage** :
   - transitions `fondu`, `glisse` ou `cercle` (vidéo et son croisés) ;
   - vignettage et grain en option ;
   - **sous-titres incrustés** au style WISNA :
     - DM Sans gras, crème, contour encre, ombre violette ;
     - légère animation d'apparition ;
     - mots `*entre astérisques*` en rose ;
     - placés au-dessus de la zone des boutons TikTok/Reels ;
   - **filigrane** : l'icône WISNA réelle (`src/assets/logo/wisna-icone.png`), réduite sans déformation.
3. **Générique** de l'épisode en tête, en fondu enchaîné.
4. **Son** :
   - musique en boucle avec ducking (elle baisse quand la voix parle) ;
   - fondus d'entrée et de sortie ;
   - normalisation à **−14 LUFS**.
5. **Export** : H.264 High, 1080×1920, 30 i/s, AAC 48 kHz, `faststart`.

### Réglages par clip (dans `clips:`)

| Clé | Valeurs | Effet |
|---|---|---|
| `debut`, `fin` | secondes | coupe dans le rush |
| `cadrage` | `auto`, `remplir`, `flou` | recadrage plein écran, ou vidéo entière sur fond flou |
| `avant_plan` | 0.2 à 1 | avec `flou` : hauteur du premier plan (0.55 = plus grand, côtés rognés) |
| `zoom` | `aucun`, `lent`, `punch` (+ `punch_a`) | mouvement de caméra |
| `vitesse` | 0.5 à 2 | ralenti / accéléré |
| `son` | `auto`, `garder`, `muet` | `auto` coupe un son quasi inexistant (< −45 LUFS), sinon le bruit de fond serait amplifié par la normalisation |
| `filigrane` | `true` / `false` | masque l'icône WISNA sur ce clip (ex. titre déjà en haut) |
| `figer_fin` | secondes | fige la dernière image pour laisser lire un texte |

`sous-titres --texte` accepte `--debut` / `--fin` (secondes dans le montage) pour ne
sous-titrer qu'une partie, par exemple après une intro qui a déjà son propre texte.

Les sous-titres sont calés sur le **corps** du montage. Le temps 0 correspond au début
du premier rush, pas au début du générique.

## Limites actuelles (environnement cloud)

- **Transcription automatique non disponible ici.** faster-whisper est installable, mais
  le téléchargement de son modèle depuis huggingface.co est bloqué par le réseau de
  l'environnement. `sous-titres --auto` le signale et n'écrit rien. Trois solutions :
  - autoriser `huggingface.co` dans les réglages réseau de l'environnement ;
  - copier un modèle faster-whisper dans `montage/modeles/` (ou indiquer `WISNA_WHISPER_MODELE=chemin`) ;
  - utiliser `--texte` ou `--srt`.
- **Rushes testés** (`rushes/jour-01/`, projet `jour-01`) : vidéo iPhone HEVC 4K horizontale
  (son quasi muet), et export CapCut HEVC 640×1280 à fréquence variable. Pas encore testé :
  vidéo iPhone HDR (Dolby Vision / HLG), dont les couleurs pourraient paraître ternes sans
  conversion de tons.
- Les projets (`projets/`) ne sont pas versionnés : les rushes sont trop lourds pour Git.

## Polices

`montage/polices/` contient DM Sans, Fraunces et Caveat (licence SIL OFL 1.1),
converties depuis les paquets @fontsource du projet pour que libass puisse les lire.
