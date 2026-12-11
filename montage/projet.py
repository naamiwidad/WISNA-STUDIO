"""Création de projet, import des rushes, lecture de la configuration."""
from __future__ import annotations

import os
import shutil
from pathlib import Path

from .outils import MONTAGE, PROJETS, RACINE, SEUIL_SILENCE, ErreurMontage, alerte, info, ok, sonder, volume_lufs

DEFAUTS = {
    "titre": "",
    "intro": None,
    "sortie": "export/montage.mp4",
    "sous_titres": {"fichier": "sous-titres.srt", "position": "bas", "taille": 66},
    "effets": {
        "etalonnage": "wisna", "vignette": True, "grain": 0.0, "filigrane": True,
        "transition": "fondu", "duree_transition": 0.35, "fondu_debut_fin": 0.4,
    },
    "musique": {"fichier": None, "volume": 0.18, "ducking": True},
    "audio": {"normaliser": True},
    "clips": [],
}
EXTENSIONS = {".mp4", ".mov", ".m4v", ".mkv", ".webm", ".avi", ".mts"}


def dossier(nom: str) -> Path:
    return PROJETS / nom


def creer(nom: str, titre: str | None = None, episode: int | None = None) -> Path:
    d = dossier(nom)
    if (d / "projet.yaml").exists():
        raise ErreurMontage(f"Le projet « {nom} » existe déjà : {d.relative_to(RACINE)}")
    for sous in ("rushes", "musique", "export", ".travail"):
        (d / sous).mkdir(parents=True, exist_ok=True)
    intro = ""
    if episode:
        intro = f"../../out/episode-{episode:02d}.mp4"
    modele = (MONTAGE / "modele" / "projet.yaml").read_text(encoding="utf-8")
    (d / "projet.yaml").write_text(
        modele.replace("{nom}", nom).replace("{titre}", titre or nom).replace("{intro}", intro),
        encoding="utf-8",
    )
    ok(f"Projet créé : {d.relative_to(RACINE)}/projet.yaml")
    return d


def importer(nom: str, fichiers: list[str], lien: bool = False) -> None:
    d = dossier(nom)
    yaml_path = d / "projet.yaml"
    if not yaml_path.exists():
        raise ErreurMontage(f"Projet introuvable : lancez d'abord `python3 -m montage nouveau {nom}`")
    a_importer: list[Path] = []
    for f in fichiers:
        p = Path(f).expanduser().resolve()
        if p.is_dir():
            a_importer += sorted(x for x in p.iterdir() if x.suffix.lower() in EXTENSIONS)
        elif p.exists():
            a_importer.append(p)
        else:
            raise ErreurMontage(f"Fichier introuvable : {f}")
    if not a_importer:
        raise ErreurMontage("Aucune vidéo à importer.")
    lignes = []
    for src in a_importer:
        infos = sonder(src)  # échoue proprement si le fichier n'est pas une vidéo
        dest = d / "rushes" / src.name
        if dest.resolve() != src:
            if lien:
                if dest.exists() or dest.is_symlink():
                    dest.unlink()
                os.symlink(src, dest)
            else:
                shutil.copy2(src, dest)
        sens = "vertical" if infos["hauteur"] > infos["largeur"] else "horizontal"
        lufs = volume_lufs(src) if infos["audio"] else None
        son = "aucun" if lufs is None else f"{lufs:.0f} LUFS"
        info(f"{src.name} : {infos['largeur']}×{infos['hauteur']} {sens}, {infos['fps']} i/s, "
             f"{infos['duree']:.1f} s, son : {son}")
        muet = lufs is not None and lufs < SEUIL_SILENCE
        if muet:
            alerte(f"{src.name} : son quasi inexistant (bruit de fond) → `son: muet` proposé.")
        lignes += [
            f"  - fichier: rushes/{src.name}",
            f"    debut: 0.0",
            f"    fin: {infos['duree']:.2f}",
            f"    cadrage: auto",
            f"    zoom: aucun",
            f"    son: {'muet' if muet else 'auto'}",
        ]
    texte = yaml_path.read_text(encoding="utf-8").rstrip("\n")
    texte = texte.replace("clips: []", "clips:")
    yaml_path.write_text(texte + "\n" + "\n".join(lignes) + "\n", encoding="utf-8")
    ok(f"{len(a_importer)} rush(es) ajouté(s) à {yaml_path.relative_to(RACINE)}")


def _fusion(defaut: dict, donne: dict) -> dict:
    out = dict(defaut)
    for k, v in (donne or {}).items():
        out[k] = _fusion(defaut[k], v) if isinstance(defaut.get(k), dict) and isinstance(v, dict) else v
    return out


def charger(nom: str) -> tuple[Path, dict]:
    import yaml

    d = dossier(nom)
    yaml_path = d / "projet.yaml"
    if not yaml_path.exists():
        raise ErreurMontage(f"Projet introuvable : {yaml_path.relative_to(RACINE)}")
    try:
        brut = yaml.safe_load(yaml_path.read_text(encoding="utf-8")) or {}
    except yaml.YAMLError as e:
        raise ErreurMontage(f"projet.yaml mal formé :\n{e}")
    conf = _fusion(DEFAUTS, brut)
    conf["clips"] = conf.get("clips") or []
    return d, conf
