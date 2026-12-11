"""Petits utilitaires partagés : chemins, appels ffmpeg/ffprobe, journal."""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent  # racine du dépôt
MONTAGE = RACINE / "montage"
PROJETS = RACINE / "projets"
POLICES = MONTAGE / "polices"
ICONE = RACINE / "src" / "assets" / "logo" / "wisna-icone.png"

# Palette WISNA (identique à src/config/theme.ts)
PALETTE = {
    "violet": "#B27FE0",
    "rose": "#F685A2",
    "orange": "#FFAA29",
    "corail": "#FF8B65",
    "pervenche": "#9EB4FF",
    "creme": "#FFF3D9",
    "encre": "#3B2346",
}


class ErreurMontage(Exception):
    """Erreur lisible par l'utilisateur (pas de trace Python)."""


def info(msg: str) -> None:
    print(f"• {msg}", flush=True)


def ok(msg: str) -> None:
    print(f"✔ {msg}", flush=True)


def alerte(msg: str) -> None:
    print(f"⚠ {msg}", file=sys.stderr, flush=True)


def outil(nom: str) -> str:
    chemin = shutil.which(nom)
    if not chemin:
        raise ErreurMontage(
            f"« {nom} » est introuvable. Lancez `python3 -m montage doctor` pour le diagnostic."
        )
    return chemin


def lancer(cmd: list[str], verbeux: bool = False) -> None:
    if verbeux:
        print("  $ " + " ".join(cmd), flush=True)
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        fin = "\n".join(res.stderr.strip().splitlines()[-15:])
        raise ErreurMontage(f"La commande {Path(cmd[0]).name} a échoué :\n{fin}")


def sonder(fichier: Path) -> dict:
    """Infos ffprobe utiles : durée, largeur, hauteur, fps, présence d'audio, rotation."""
    res = subprocess.run(
        [outil("ffprobe"), "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(fichier)],
        capture_output=True, text=True,
    )
    if res.returncode != 0:
        raise ErreurMontage(f"Fichier illisible par ffprobe : {fichier}\n{res.stderr.strip()}")
    data = json.loads(res.stdout)
    video = next((s for s in data["streams"] if s.get("codec_type") == "video"), None)
    audio = next((s for s in data["streams"] if s.get("codec_type") == "audio"), None)
    if video is None:
        raise ErreurMontage(f"Aucune piste vidéo dans {fichier}")
    w, h = int(video["width"]), int(video["height"])
    rotation = 0
    for sd in video.get("side_data_list", []) or []:
        if "rotation" in sd:
            rotation = int(sd["rotation"])
    if abs(rotation) in (90, 270):  # vidéo de téléphone tournée
        w, h = h, w
    num, den = (video.get("avg_frame_rate") or "0/1").split("/")
    fps = float(num) / float(den) if float(den) else 0.0
    duree = float(data["format"].get("duration") or video.get("duration") or 0)
    return {"duree": duree, "largeur": w, "hauteur": h, "fps": round(fps, 3), "audio": audio is not None}


def ass_couleur(hexa: str, alpha: int = 0) -> str:
    """#RRGGBB -> &HAABBGGRR (format ASS)."""
    h = hexa.lstrip("#")
    r, g, b = h[0:2], h[2:4], h[4:6]
    return f"&H{alpha:02X}{b}{g}{r}".upper()


def echapper_filtre(chemin: Path) -> str:
    """Échappe un chemin pour l'utiliser dans une option de filtre ffmpeg."""
    s = str(chemin)
    for c in ("\\", ":", "'", ",", "[", "]", ";"):
        s = s.replace(c, "\\" + c)
    return s


SEUIL_SILENCE = -45.0  # LUFS : en dessous, la piste n'est que du bruit de fond


def volume_lufs(fichier: Path, debut: float = 0.0, fin: float | None = None) -> float | None:
    """Sonie intégrée (LUFS) de la piste audio, ou None s'il n'y a pas de son."""
    cmd = [outil("ffmpeg"), "-nostats", "-ss", f"{debut:.3f}"]
    if fin is not None:
        cmd += ["-to", f"{fin:.3f}"]
    cmd += ["-i", str(fichier), "-vn", "-map", "0:a:0?", "-af", "ebur128=framelog=quiet", "-f", "null", "-"]
    res = subprocess.run(cmd, capture_output=True, text=True)
    valeurs = [l.split("I:")[1].split()[0] for l in res.stderr.splitlines() if l.strip().startswith("I:")]
    if not valeurs:
        return None
    try:
        return float(valeurs[-1])
    except ValueError:  # "-inf" ou "nan"
        return -99.0
