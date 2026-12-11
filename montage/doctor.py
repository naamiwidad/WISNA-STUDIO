"""Diagnostic de l'environnement : ce qui est réellement disponible ici."""
from __future__ import annotations

import importlib.util
import os
import shutil
import subprocess
import urllib.request
from pathlib import Path

from .outils import ICONE, POLICES, RACINE

FILTRES_REQUIS = {
    "scale": "recadrage / mise au format 9:16",
    "crop": "recadrage",
    "gblur": "fond flou pour les vidéos horizontales",
    "overlay": "incrustation (fond flou, logo)",
    "zoompan": "zoom lent / punch-in",
    "eq": "étalonnage",
    "colorbalance": "étalonnage (teinte WISNA)",
    "vignette": "vignettage",
    "noise": "grain",
    "xfade": "transitions vidéo",
    "acrossfade": "transitions audio",
    "ass": "sous-titres stylés incrustés",
    "loudnorm": "normalisation du volume (-14 LUFS)",
    "sidechaincompress": "baisse auto de la musique sous la voix",
    "anullsrc": "piste silencieuse pour les rushes sans son",
}
ENCODEURS_REQUIS = {"libx264": "vidéo H.264", "aac": "audio AAC"}


def _sortie(cmd: list[str]) -> str:
    try:
        return subprocess.run(cmd, capture_output=True, text=True, timeout=30).stdout
    except Exception:
        return ""


def _hote_joignable(url: str) -> tuple[bool, str]:
    try:
        req = urllib.request.Request(url, method="HEAD")
        with urllib.request.urlopen(req, timeout=8) as r:
            return True, f"HTTP {r.status}"
    except urllib.error.HTTPError as e:  # le site répond (même 401/404) => joignable
        if e.code in (403, 407) and "proxy" in str(e.headers).lower():
            return False, f"bloqué par le proxy (HTTP {e.code})"
        return (e.code < 500 and e.code != 403), f"HTTP {e.code}"
    except Exception as e:
        if "403" in str(e):
            return False, "bloqué par le proxy réseau de l'environnement (403)"
        return False, type(e).__name__ + ": " + str(e)[:80]


def modele_whisper_local() -> str | None:
    """Chemin d'un modèle faster-whisper déjà présent sur la machine, s'il y en a un."""
    env = os.environ.get("WISNA_WHISPER_MODELE")
    if env and Path(env).exists():
        return env
    for base in [RACINE / "montage" / "modeles", Path.home() / ".cache" / "huggingface" / "hub"]:
        if base.exists():
            for p in sorted(base.glob("*whisper*")):
                if any(p.rglob("model.bin")):
                    return str(p)
    return None


def diagnostic(reseau: bool = True) -> dict:
    lignes: list[tuple[str, str, str]] = []  # (statut, élément, détail)
    capac = {}

    ffmpeg, ffprobe = shutil.which("ffmpeg"), shutil.which("ffprobe")
    if ffmpeg and ffprobe:
        version = _sortie([ffmpeg, "-version"]).splitlines()[0:1]
        lignes.append(("OK", "ffmpeg / ffprobe", version[0] if version else ffmpeg))
        filtres = _sortie([ffmpeg, "-hide_banner", "-filters"])
        noms = {l.split()[1] for l in filtres.splitlines() if len(l.split()) > 2 and l[:1] == " "}
        manquants = [f for f in FILTRES_REQUIS if f not in noms]
        for f in manquants:
            lignes.append(("MANQUANT", f"filtre {f}", FILTRES_REQUIS[f]))
        if not manquants:
            lignes.append(("OK", f"{len(FILTRES_REQUIS)} filtres ffmpeg", ", ".join(FILTRES_REQUIS)))
        enc = _sortie([ffmpeg, "-hide_banner", "-encoders"])
        for e, desc in ENCODEURS_REQUIS.items():
            lignes.append(("OK" if f" {e} " in enc else "MANQUANT", f"encodeur {e}", desc))
        capac["export"] = not manquants and all(f" {e} " in enc for e in ENCODEURS_REQUIS)
        capac["sous_titres_incrustes"] = "ass" in noms
    else:
        lignes.append(("MANQUANT", "ffmpeg / ffprobe", "indispensable : rien ne peut être exporté"))
        capac["export"] = capac["sous_titres_incrustes"] = False

    yaml_ok = importlib.util.find_spec("yaml") is not None
    lignes.append(("OK" if yaml_ok else "MANQUANT", "python : pyyaml", "lecture de projet.yaml (pip install pyyaml)"))
    capac["export"] = capac["export"] and yaml_ok

    polices = sorted(p.name for p in POLICES.glob("*.ttf"))
    lignes.append(("OK" if len(polices) >= 3 else "MANQUANT", "polices WISNA", ", ".join(polices) or "aucune"))
    lignes.append(("OK" if ICONE.exists() else "MANQUANT", "icône WISNA (filigrane)", str(ICONE.relative_to(RACINE))))

    intros = sorted((RACINE / "out").glob("episode-*.mp4"))
    if intros:
        lignes.append(("OK", "génériques Remotion rendus", ", ".join(p.name for p in intros)))
    else:
        lignes.append(("INFO", "génériques Remotion", "aucun dans out/ — `npm run render -- N` pour en créer"))

    # Transcription automatique
    fw = importlib.util.find_spec("faster_whisper") is not None
    local = modele_whisper_local() if fw else None
    if not fw:
        lignes.append(("LIMITÉ", "transcription auto", "faster-whisper non installé (pip install faster-whisper)"))
        capac["transcription"] = False
    elif local:
        lignes.append(("OK", "transcription auto", f"faster-whisper + modèle local {local}"))
        capac["transcription"] = True
    else:
        detail = "faster-whisper installé, mais aucun modèle local"
        if reseau:
            joignable, pourquoi = _hote_joignable("https://huggingface.co/api/models/Systran/faster-whisper-small")
            detail += f" ; huggingface.co : {'joignable' if joignable else pourquoi}"
            capac["transcription"] = joignable
        else:
            capac["transcription"] = False
        lignes.append(("OK" if capac["transcription"] else "LIMITÉ", "transcription auto", detail))

    node = shutil.which("node")
    lignes.append(("OK" if node else "INFO", "node (Remotion)", _sortie([node, "--version"]).strip() if node else "absent"))

    return {"lignes": lignes, "capacites": capac}


def afficher(reseau: bool = True) -> int:
    d = diagnostic(reseau)
    print("\nWISNA STUDIO — diagnostic du poste de montage\n")
    for statut, element, detail in d["lignes"]:
        print(f"  [{statut:^8}] {element:<28} {detail}")
    c = d["capacites"]
    print("\nCe que ce poste peut faire :")
    print(f"  importer / analyser des rushes       : {'oui' if c['export'] else 'NON'}")
    print(f"  sous-titres depuis .srt ou texte     : {'oui' if c['sous_titres_incrustes'] else 'NON'}")
    print(f"  sous-titres automatiques (whisper)   : {'oui' if c['transcription'] else 'NON — fournir un .srt ou un texte'}")
    print(f"  effets + export MP4 vertical 1080p   : {'oui' if c['export'] else 'NON'}")
    print()
    return 0 if c["export"] else 1
