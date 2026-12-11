"""Rendu : préparation des rushes (format 9:16, coupe, zoom, étalonnage),
assemblage avec transitions, sous-titres, filigrane, générique, musique,
normalisation audio et export MP4 H.264 vertical."""
from __future__ import annotations

import time
from dataclasses import dataclass
from pathlib import Path

from .outils import (ICONE, SEUIL_SILENCE, volume_lufs, POLICES, RACINE, ErreurMontage, alerte, echapper_filtre, info, lancer, ok,
                     outil, sonder)
from . import sous_titres as st

FPS = 30
ETALONNAGES = {
    "aucun": "",
    # léger voile violet/rose dans les ombres, hautes lumières crème
    "wisna": "eq=contrast=1.04:saturation=1.06:gamma=1.02,colorbalance=rs=0.03:bs=0.05:rh=0.03:gh=0.01:bh=-0.02",
    "chaud": "eq=contrast=1.03:saturation=1.08,colorbalance=rs=0.05:bs=-0.04:rh=0.04:bh=-0.04",
    "doux": "eq=contrast=0.94:brightness=0.02:saturation=0.94",
}
TRANSITIONS = {"fondu": "fade", "glisse": "slideleft", "cercle": "circleopen"}


@dataclass
class Clip:
    source: Path
    debut: float
    fin: float
    cadrage: str
    zoom: str
    punch_a: float
    vitesse: float
    infos: dict
    son: str = "auto"
    filigrane: bool = True
    figer_fin: float = 0.0
    avant_plan: float | None = None  # cadrage flou : hauteur du 1er plan (fraction de l'image)

    @property
    def duree(self) -> float:
        return (self.fin - self.debut) / self.vitesse + self.figer_fin


def lire_clips(d: Path, conf: dict) -> list[Clip]:
    if not conf["clips"]:
        raise ErreurMontage("Aucun clip dans projet.yaml : utilisez `python3 -m montage importer <projet> <vidéos>`.")
    clips = []
    for i, c in enumerate(conf["clips"], 1):
        if not isinstance(c, dict) or "fichier" not in c:
            raise ErreurMontage(f"Clip n°{i} mal décrit dans projet.yaml (il faut au moins `fichier:`)")
        src = (d / c["fichier"]).resolve()
        if not src.exists():
            raise ErreurMontage(f"Clip n°{i} : fichier introuvable {c['fichier']}")
        infos = sonder(src)
        debut = float(c.get("debut", 0) or 0)
        fin = float(c.get("fin") or infos["duree"])
        fin = min(fin, infos["duree"])
        if fin - debut < 0.3:
            raise ErreurMontage(f"Clip n°{i} ({c['fichier']}) : coupe trop courte ({debut}→{fin})")
        vitesse = min(max(float(c.get("vitesse", 1.0) or 1.0), 0.5), 2.0)
        son = str(c.get("son", "auto"))
        if son not in ("auto", "garder", "muet"):
            raise ErreurMontage(f"Clip n°{i} : `son` doit valoir auto, garder ou muet (pas « {son} »)")
        if son == "auto" and infos["audio"]:
            lufs = volume_lufs(src, debut, fin)
            if lufs is not None and lufs < SEUIL_SILENCE:
                alerte(f"Clip n°{i} ({src.name}) : son à {lufs:.0f} LUFS = bruit de fond → coupé "
                       f"(mettre `son: garder` pour le conserver).")
                son = "muet"
        if son == "muet":
            infos = {**infos, "audio": False}
        ap = c.get("avant_plan")
        clips.append(Clip(src, debut, fin, str(c.get("cadrage", "auto")), str(c.get("zoom", "aucun")),
                          float(c.get("punch_a", 0.0) or 0.0), vitesse, infos, son,
                          bool(c.get("filigrane", True)), max(float(c.get("figer_fin", 0) or 0), 0.0),
                          min(max(float(ap), 0.2), 1.0) if ap else None))
    return clips


def duree_transition(conf: dict, clips: list[Clip]) -> float:
    if conf["effets"].get("transition", "fondu") in (None, "aucune") or len(clips) < 2:
        return 0.0
    d = float(conf["effets"].get("duree_transition", 0.35) or 0)
    return round(min(d, min(c.duree for c in clips) / 3), 3)


def positions(clips: list[Clip], d: float) -> list[float]:
    """Début de chaque clip dans le montage (hors générique)."""
    pos, t = [], 0.0
    for c in clips:
        pos.append(t)
        t += c.duree - d
    return pos


# ── Étape 1 : préparation d'un rush ─────────────────────────────
def _filtre_clip(c: Clip, W: int, H: int, grade: str) -> str:
    cadrage = c.cadrage
    if cadrage == "auto":
        cadrage = "flou" if c.infos["largeur"] / c.infos["hauteur"] > 0.7 else "remplir"
    v = f"[0:v]setpts=(PTS-STARTPTS)/{c.vitesse},"
    if cadrage == "flou":
        v += (f"split[a][b];[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
              f"scale={W // 8}:{H // 8},gblur=sigma=6,scale={W}:{H},eq=brightness=-0.05:saturation=0.85[fond];"
              + (f"[b]scale=-2:{int(H * c.avant_plan) // 2 * 2},crop='min(iw,{W})':ih[av];" if c.avant_plan else
                 f"[b]scale={W}:{H}:force_original_aspect_ratio=decrease[av];") +
              f"[fond][av]overlay=(W-w)/2:(H-h)/2")
    else:
        v += f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}"
    v += f",fps={FPS},setsar=1"
    if c.figer_fin > 0:
        v += f",tpad=stop_mode=clone:stop_duration={c.figer_fin:.3f}"
    n = max(int(c.duree * FPS), 1)
    if c.zoom == "lent":
        v += f",zoompan=z='1+0.07*on/{n}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s={W}x{H}:fps={FPS}"
    elif c.zoom == "punch":
        p = int(c.punch_a / c.vitesse * FPS)
        v += f",zoompan=z='if(gte(on,{p}),1.14,1)':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s={W}x{H}:fps={FPS}"
    if grade:
        v += "," + grade
    v += ",format=yuv420p[v]"
    if c.infos["audio"]:
        a = f"[0:a]asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo"
        if c.vitesse != 1.0:
            a += f",atempo={c.vitesse}"
        if c.figer_fin > 0:
            a += f",apad=pad_dur={c.figer_fin:.3f}"
        a += "[a]"
    else:
        a = "anullsrc=r=48000:cl=stereo[a]"
    return v + ";" + a


def preparer(c: Clip, sortie: Path, W: int, H: int, grade: str, rapide: bool, verbeux: bool) -> None:
    cmd = [outil("ffmpeg"), "-y", "-v", "error", "-ss", f"{c.debut:.3f}", "-to", f"{c.fin:.3f}",
           "-i", str(c.source), "-filter_complex", _filtre_clip(c, W, H, grade),
           "-map", "[v]", "-map", "[a]", "-t", f"{c.duree:.3f}",
           "-c:v", "libx264", "-preset", "ultrafast" if rapide else "veryfast", "-crf", "24" if rapide else "15",
           "-c:a", "aac", "-b:a", "192k", "-ar", "48000", str(sortie)]
    lancer(cmd, verbeux)


# ── Étape 2 : assemblage + finitions ────────────────────────────
def rendre(nom: str, d: Path, conf: dict, brouillon: bool = False, verbeux: bool = False) -> Path:
    t0 = time.time()
    W, H = (540, 960) if brouillon else (1080, 1920)
    eff = conf["effets"]
    clips = lire_clips(d, conf)
    dt = duree_transition(conf, clips)
    travail = d / ".travail"
    travail.mkdir(exist_ok=True)

    grade = ETALONNAGES.get(str(eff.get("etalonnage", "wisna")), None)
    if grade is None:
        raise ErreurMontage(f"Étalonnage inconnu : {eff.get('etalonnage')} (choix : {', '.join(ETALONNAGES)})")

    fichiers = []
    for i, c in enumerate(clips, 1):
        info(f"Préparation du rush {i}/{len(clips)} : {c.source.name} [{c.debut:.2f} → {c.fin:.2f} s]")
        f = travail / f"clip_{i:02d}.mp4"
        preparer(c, f, W, H, grade, brouillon, verbeux)
        fichiers.append(f)

    corps = sum(c.duree for c in clips) - dt * (len(clips) - 1)

    # Entrées
    entrees: list[str] = []
    for f in fichiers:
        entrees += ["-i", str(f)]
    n = len(fichiers)
    idx_intro = idx_musique = idx_icone = None
    intro_duree = 0.0
    intro_audio = False
    if conf.get("intro"):
        p_intro = (d / str(conf["intro"])).resolve()
        if not p_intro.exists():
            raise ErreurMontage(f"Générique introuvable : {conf['intro']}\n"
                                f"→ le créer avec `npm run render -- N`, ou vider `intro:` dans projet.yaml.")
        ii = sonder(p_intro)
        intro_duree, intro_audio = ii["duree"], ii["audio"]
        idx_intro = n
        entrees += ["-i", str(p_intro)]
    musique = conf["musique"].get("fichier")
    if musique:
        p_mus = (d / str(musique)).resolve()
        if not p_mus.exists():
            raise ErreurMontage(f"Musique introuvable : {musique}")
        idx_musique = n + (1 if idx_intro is not None else 0)
        entrees += ["-stream_loop", "-1", "-i", str(p_mus)]
    if eff.get("filigrane") and ICONE.exists():
        idx_icone = n + (idx_intro is not None) + (idx_musique is not None)
        entrees += ["-i", str(ICONE)]

    g: list[str] = []
    # Vidéo : enchaînement des clips
    if n == 1:
        g.append("[0:v]null[vc]")
        g.append("[0:a]anull[ac]")
    elif dt == 0:
        g.append("".join(f"[{i}:v][{i}:a]" for i in range(n)) + f"concat=n={n}:v=1:a=1[vc][ac]")
    else:
        trans = TRANSITIONS.get(str(eff.get("transition")), "fade")
        prec_v, prec_a, cumul = "[0:v]", "[0:a]", clips[0].duree
        for i in range(1, n):
            sv, sa = ("[vc]", "[ac]") if i == n - 1 else (f"[v{i}]", f"[a{i}]")
            g.append(f"{prec_v}[{i}:v]xfade=transition={trans}:duration={dt}:offset={cumul - dt:.3f}{sv}")
            g.append(f"{prec_a}[{i}:a]acrossfade=d={dt}:c1=tri:c2=tri{sa}")
            prec_v, prec_a = sv, sa
            cumul += clips[i].duree - dt

    # Finitions sur le corps : vignette, grain, sous-titres, filigrane
    chaine = "[vc]"
    if eff.get("vignette"):
        chaine += "vignette=angle=PI/5:mode=forward,"
    grain = float(eff.get("grain") or 0)
    if grain > 0:
        chaine += f"noise=alls={int(4 + grain * 16)}:allf=t,"
    st_conf = conf["sous_titres"]
    st_fichier = d / str(st_conf.get("fichier") or "sous-titres.srt")
    if st_fichier.exists():
        ass = travail / "sous-titres.ass"
        blocs = st.lire_srt(st_fichier) if st_fichier.suffix.lower() == ".srt" else None
        if blocs is None:
            raise ErreurMontage("Seuls les fichiers .srt sont acceptés pour `sous_titres.fichier`.")
        st.vers_ass(blocs, ass, W, H, int(st_conf.get("taille", 66)), str(st_conf.get("position", "bas")))
        chaine += f"ass={echapper_filtre(ass)}:fontsdir={echapper_filtre(POLICES)},"
        info(f"Sous-titres : {len(blocs)} blocs ({st_fichier.name})")
    else:
        alerte(f"Pas de sous-titres ({st_fichier.name} absent) : `python3 -m montage sous-titres {nom} …`")
    chaine += f"format=yuv420p,settb=1/{FPS}"
    if idx_icone is not None:
        lw = round(120 * W / 1080)
        g.append(chaine + "[vb0]")
        g.append(f"[{idx_icone}:v]scale={lw}:-1,format=rgba,colorchannelmixer=aa=0.85[ico]")
        m = round(56 * W / 1080)
        pos = positions(clips, dt)
        plages = [(p, p + c.duree) for c, p in zip(clips, pos) if c.filigrane]
        actif = "+".join(f"between(t,{a:.3f},{b:.3f})" for a, b in plages) or "0"
        g.append(f"[vb0][ico]overlay=W-w-{m}:{round(150 * H / 1920)}:enable='{actif}'[vb]")
    else:
        g.append(chaine + "[vb]")

    # Générique en tête
    total = corps
    if idx_intro is not None:
        di = min(0.5, intro_duree / 4)
        g.append(f"[{idx_intro}:v]scale={W}:{H}:force_original_aspect_ratio=decrease,"
                 f"pad={W}:{H}:(ow-iw)/2:(oh-ih)/2:color=0xFFF3D9,fps={FPS},setsar=1,format=yuv420p,settb=1/{FPS}[vi]")
        if intro_audio:
            g.append(f"[{idx_intro}:a]aformat=sample_rates=48000:channel_layouts=stereo[ai]")
        else:
            g.append(f"anullsrc=r=48000:cl=stereo,atrim=0:{intro_duree:.3f}[ai]")
        g.append(f"[vi][vb]xfade=transition=fade:duration={di}:offset={intro_duree - di:.3f}[vt]")
        g.append(f"[ai][ac]acrossfade=d={di}[at]")
        total = intro_duree + corps - di
    else:
        g.append("[vb]null[vt]")
        g.append("[ac]anull[at]")

    # Fondus début/fin
    f = float(eff.get("fondu_debut_fin") or 0)
    if f > 0:
        g.append(f"[vt]fade=t=in:st=0:d={f},fade=t=out:st={total - f:.3f}:d={f}[vf]")
        g.append(f"[at]afade=t=in:st=0:d={f},afade=t=out:st={total - f:.3f}:d={f}[af0]")
    else:
        g.append("[vt]null[vf]")
        g.append("[at]anull[af0]")

    # Musique (+ ducking sous la voix)
    if idx_musique is not None:
        vol = float(conf["musique"].get("volume", 0.18))
        g.append(f"[{idx_musique}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
                 f"atrim=0:{total:.3f},volume={vol},afade=t=out:st={max(total - 1.5, 0):.3f}:d=1.5[mus]")
        if conf["musique"].get("ducking", True):
            g.append("[af0]asplit[voix][cle]")
            g.append("[mus][cle]sidechaincompress=threshold=0.02:ratio=6:attack=30:release=500[musd]")
            g.append("[voix][musd]amix=inputs=2:duration=first:normalize=0[af1]")
        else:
            g.append("[af0][mus]amix=inputs=2:duration=first:normalize=0[af1]")
    else:
        g.append("[af0]anull[af1]")
    if conf["audio"].get("normaliser", True):
        g.append("[af1]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[af]")
    else:
        g.append("[af1]anull[af]")

    sortie = d / str(conf.get("sortie") or f"export/{nom}.mp4")
    if brouillon:
        sortie = sortie.with_name(sortie.stem + "-brouillon.mp4")
    sortie.parent.mkdir(parents=True, exist_ok=True)
    (travail / "filtre.txt").write_text(";\n".join(g), encoding="utf-8")
    info(f"Assemblage final ({total:.1f} s, {W}×{H})…")
    cmd = [outil("ffmpeg"), "-y", "-v", "error", *entrees,
           "-filter_complex_script", str(travail / "filtre.txt"),
           "-map", "[vf]", "-map", "[af]", "-t", f"{total:.3f}",
           "-c:v", "libx264", "-preset", "ultrafast" if brouillon else "medium",
           "-crf", "26" if brouillon else "18", "-profile:v", "high", "-pix_fmt", "yuv420p",
           "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
           "-movflags", "+faststart", str(sortie)]
    lancer(cmd, verbeux)

    # Vérification réelle du fichier produit
    if not sortie.exists() or sortie.stat().st_size == 0:
        raise ErreurMontage("ffmpeg n'a produit aucun fichier.")
    r = sonder(sortie)
    ok(f"Export vérifié : {sortie.relative_to(RACINE)} — {r['largeur']}×{r['hauteur']}, {r['fps']} i/s, "
       f"{r['duree']:.2f} s, son {'oui' if r['audio'] else 'non'}, {sortie.stat().st_size / 1e6:.1f} Mo "
       f"(en {time.time() - t0:.0f} s)")
    return sortie


def planche(video: Path, sortie: Path, n: int = 12) -> Path:
    """Planche contact (vérification visuelle rapide d'un export)."""
    r = sonder(video)
    lancer([outil("ffmpeg"), "-y", "-v", "error", "-i", str(video),
            "-vf", f"fps={n}/{r['duree']:.3f},scale=270:-1,tile={min(n, 6)}x{(n + 5) // 6}:padding=6:color=0xFFF3D9",
            "-frames:v", "1", str(sortie)])
    return sortie
