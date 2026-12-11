"""Sous-titres : lecture/écriture SRT, génération depuis un texte ou par
transcription (faster-whisper), conversion en ASS au style WISNA."""
from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path

from .outils import PALETTE, ErreurMontage, alerte, ass_couleur, info, ok


@dataclass
class Bloc:
    debut: float
    fin: float
    texte: str


# ── SRT ─────────────────────────────────────────────────────────
def _t_srt(s: float) -> str:
    ms = int(round(s * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    sec, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{sec:02d},{ms:03d}"


def _lire_t(t: str) -> float:
    h, m, s = t.strip().replace(".", ",").split(":")
    sec, ms = s.split(",")
    return int(h) * 3600 + int(m) * 60 + int(sec) + int(ms.ljust(3, "0")[:3]) / 1000


def lire_srt(chemin: Path) -> list[Bloc]:
    texte = chemin.read_text(encoding="utf-8-sig").replace("\r\n", "\n")
    blocs = []
    for brut in re.split(r"\n\s*\n", texte.strip()):
        lignes = [l for l in brut.split("\n") if l.strip()]
        idx = next((i for i, l in enumerate(lignes) if "-->" in l), None)
        if idx is None:
            continue
        a, b = lignes[idx].split("-->")
        blocs.append(Bloc(_lire_t(a), _lire_t(b.split()[0]), "\n".join(lignes[idx + 1:])))
    if not blocs:
        raise ErreurMontage(f"Aucun sous-titre lisible dans {chemin}")
    return blocs


def ecrire_srt(blocs: list[Bloc], chemin: Path) -> None:
    chemin.write_text(
        "\n".join(f"{i}\n{_t_srt(b.debut)} --> {_t_srt(b.fin)}\n{b.texte}\n" for i, b in enumerate(blocs, 1)),
        encoding="utf-8",
    )


# ── Génération depuis un texte (script de la vidéo) ─────────────
def decouper(texte: str, max_mots: int = 7) -> list[str]:
    """Découpe un texte en courtes phrases lisibles sur mobile."""
    phrases = re.split(r"(?<=[.!?…])\s+|\n+", texte.strip())
    morceaux = []
    for ph in phrases:
        mots = ph.split()
        if len(mots) > max_mots:  # parts équilibrées (pas de mot orphelin)
            n = -(-len(mots) // max_mots)
            taille = -(-len(mots) // n)
            while len(mots) > taille:
                coupe = taille
                for i in range(taille, max(2, taille - 3), -1):  # couper après une virgule si possible
                    if mots[i - 1].endswith((",", ";", ":")):
                        coupe = i
                        break
                morceaux.append(" ".join(mots[:coupe]))
                mots = mots[coupe:]
        if mots:
            morceaux.append(" ".join(mots))
    return [m for m in morceaux if m.strip()]


def depuis_texte(texte: str, duree: float, debut: float = 0.0) -> list[Bloc]:
    """Répartit les phrases sur la durée, au prorata du nombre de caractères.
    C'est une APPROXIMATION : à vérifier/ajuster dans le .srt."""
    morceaux = decouper(texte)
    if not morceaux:
        raise ErreurMontage("Le texte est vide.")
    poids = [len(m.replace("*", "")) + 8 for m in morceaux]
    total = sum(poids)
    t, blocs = debut, []
    for m, p in zip(morceaux, poids):
        d = (duree - debut) * p / total
        blocs.append(Bloc(round(t, 3), round(t + d - 0.05, 3), m))
        t += d
    return blocs


# ── Transcription automatique ───────────────────────────────────
def transcrire(segments: list[tuple[Path, float, float, float]], modele: str, langue: str = "fr") -> list[Bloc]:
    """segments : (fichier, debut_coupe, fin_coupe, position_dans_le_montage)."""
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        raise ErreurMontage("faster-whisper n'est pas installé : pip install faster-whisper")
    try:
        wm = WhisperModel(modele, device="cpu", compute_type="int8")
    except Exception as e:
        raise ErreurMontage(
            "Impossible de charger le modèle de transcription "
            f"« {modele} » ({type(e).__name__}).\n"
            "Ici, le téléchargement depuis huggingface.co est bloqué par le réseau de l'environnement.\n"
            "Solutions : autoriser huggingface.co, copier un modèle dans montage/modeles/ "
            "(ou WISNA_WHISPER_MODELE=chemin), ou utiliser --texte / un .srt fourni."
        )
    blocs: list[Bloc] = []
    for fichier, a, b, pos in segments:
        info(f"Transcription de {fichier.name} ({b - a:.1f} s)…")
        segs, _ = wm.transcribe(str(fichier), language=langue, word_timestamps=True, vad_filter=True,
                                clip_timestamps=[a, b])
        for s in segs:
            mots = list(s.words or [])
            # regrouper par 7 mots max pour des sous-titres courts
            for i in range(0, max(len(mots), 1), 7):
                groupe = mots[i:i + 7]
                if not groupe:
                    blocs.append(Bloc(pos + s.start - a, pos + s.end - a, s.text.strip()))
                    break
                blocs.append(Bloc(pos + groupe[0].start - a, pos + groupe[-1].end - a,
                                  "".join(w.word for w in groupe).strip()))
    return blocs


# ── Conversion ASS (style WISNA) ────────────────────────────────
def _t_ass(s: float) -> str:
    cs = int(round(max(s, 0) * 100))
    h, cs = divmod(cs, 360_000)
    m, cs = divmod(cs, 6000)
    sec, cs = divmod(cs, 100)
    return f"{h}:{m:02d}:{sec:02d}.{cs:02d}"


def _echapper_ass(t: str) -> str:
    return t.replace("\\", "\\\\").replace("{", "(").replace("}", ")")


def vers_ass(blocs: list[Bloc], chemin: Path, largeur: int, hauteur: int, taille: int = 66,
             position: str = "bas", decalage: float = 0.0) -> None:
    echelle = largeur / 1080
    taille = round(taille * echelle)
    marge_v = round((520 if position == "bas" else 0) * hauteur / 1920)
    align = 2 if position == "bas" else 5
    creme, rose, encre = ass_couleur(PALETTE["creme"]), ass_couleur(PALETTE["rose"]), ass_couleur(PALETTE["encre"])
    ombre = ass_couleur(PALETTE["violet"], 0x30)
    entete = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {largeur}
PlayResY: {hauteur}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Wisna,DM Sans 9pt,{taille},{creme},{rose},{encre},{ombre},-1,0,0,0,100,100,0,0,1,{round(6*echelle)},{round(5*echelle)},{align},{round(90*echelle)},{round(90*echelle)},{marge_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lignes = []
    for b in blocs:
        t = _echapper_ass(b.texte).replace("\n", "\\N")
        t = re.sub(r"\*(.+?)\*", lambda m: "{\\c&H" + rose[4:] + "&}" + m.group(1) + "{\\c&H" + creme[4:] + "&}", t)
        anim = "{\\fad(90,70)\\fscx88\\fscy88\\t(0,160,\\fscx100\\fscy100)}"
        lignes.append(f"Dialogue: 0,{_t_ass(b.debut + decalage)},{_t_ass(b.fin + decalage)},Wisna,,0,0,0,,{anim}{t}")
    chemin.write_text(entete + "\n".join(lignes) + "\n", encoding="utf-8")
