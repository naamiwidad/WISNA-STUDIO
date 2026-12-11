"""Interface en ligne de commande : python3 -m montage <commande>."""
from __future__ import annotations

import argparse
import shutil
import sys
from pathlib import Path

from . import doctor, projet, rendu
from . import sous_titres as st
from .outils import POLICES, RACINE, ErreurMontage, alerte, info, lancer, ok, outil


def cmd_sous_titres(a) -> None:
    d, conf = projet.charger(a.projet)
    cible = d / str(conf["sous_titres"].get("fichier") or "sous-titres.srt")
    if cible.exists() and not a.ecraser and not a.srt:
        raise ErreurMontage(f"{cible.relative_to(RACINE)} existe déjà (ajoutez --ecraser pour le remplacer).")
    if a.srt:
        blocs = st.lire_srt(Path(a.srt))  # validation
        shutil.copy(a.srt, cible)
        ok(f"{len(blocs)} sous-titres importés → {cible.relative_to(RACINE)}")
        return
    clips = rendu.lire_clips(d, conf)
    dt = rendu.duree_transition(conf, clips)
    duree = sum(c.duree for c in clips) - dt * (len(clips) - 1)
    if a.texte:
        p = Path(a.texte)
        texte = p.read_text(encoding="utf-8") if p.exists() else a.texte
        debut = a.debut if a.debut is not None else 0.3
        fin = min(a.fin, duree) if a.fin is not None else duree
        if fin - debut < 1:
            raise ErreurMontage(f"Plage de sous-titres trop courte ({debut}→{fin} s ; montage : {duree:.1f} s)")
        blocs = st.depuis_texte(texte, fin, debut=debut)
        st.ecrire_srt(blocs, cible)
        ok(f"{len(blocs)} sous-titres générés depuis le texte → {cible.relative_to(RACINE)}")
        alerte("Timings APPROXIMATIFS (répartis selon la longueur des phrases) : "
               "ouvrez le .srt pour les caler sur la voix avant l'export final.")
        return
    if a.auto:
        modele = a.modele or doctor.modele_whisper_local() or "small"
        pos = rendu.positions(clips, dt)
        segments = [(c.source, c.debut, c.fin, p) for c, p in zip(clips, pos) if c.infos["audio"]]
        if any(c.vitesse != 1.0 for c in clips):
            alerte("Clips accélérés/ralentis : les timings transcrits peuvent être décalés.")
        blocs = st.transcrire(segments, modele, a.langue)
        if not blocs:
            raise ErreurMontage("Aucune parole détectée dans les rushes.")
        st.ecrire_srt(blocs, cible)
        ok(f"{len(blocs)} sous-titres transcrits → {cible.relative_to(RACINE)} (relire avant export)")
        return
    raise ErreurMontage("Précisez une source : --texte, --srt ou --auto.")


def cmd_demo(a) -> None:
    """Projet de démonstration avec des rushes SYNTHÉTIQUES (mires) générés par ffmpeg."""
    nom = a.nom
    d = projet.dossier(nom)
    if d.exists():
        if not a.ecraser:
            raise ErreurMontage(f"projets/{nom} existe déjà (ajoutez --ecraser).")
        shutil.rmtree(d)
    intro = RACINE / "out" / "episode-01.mp4"
    if not intro.exists():
        intro = RACINE / "docs" / "episode-01.mp4"
    projet.creer(nom, "Démo — rushes de test synthétiques", None)
    yaml_path = d / "projet.yaml"
    if intro.exists() and not a.sans_intro:
        rel = Path("../..") / intro.relative_to(RACINE)
        yaml_path.write_text(yaml_path.read_text(encoding="utf-8").replace("intro: \n", f"intro: {rel}\n"),
                             encoding="utf-8")
    ff = outil("ffmpeg")
    police = str(POLICES / "DMSans-Bold.ttf").replace(":", "\\:")
    def etiquette(t: str, taille: int) -> str:
        return (f"drawtext=fontfile={police}:text='{t}':fontsize={taille}:fontcolor=white:"
                f"box=1:boxcolor=0x3B2346@0.7:boxborderw=24:x=(w-tw)/2:y=h*0.12")
    rushes = d / "rushes"
    info("Génération de 3 rushes de TEST (mires ffmpeg, pas de vraies images) …")
    specs = [
        ("test-1-horizontal.mp4", "testsrc2=s=1920x1080:r=30", "sine=f=220:r=48000", 6,
         "RUSH TEST 1 - horizontal 16/9", 64),
        ("test-2-vertical.mp4", "gradients=s=1080x1920:r=30:c0=0xB27FE0:c1=0xF685A2:c2=0xFFAA29:speed=0.02",
         "sine=f=330:r=48000", 5, "RUSH TEST 2 - vertical", 70),
        ("test-3-sans-son.mp4", "testsrc=s=1280x720:r=25", None, 4, "RUSH TEST 3 - sans son", 48),
    ]
    for fichier, vsrc, asrc, dur, txt, taille in specs:
        cmd = [ff, "-y", "-v", "error", "-f", "lavfi", "-i", f"{vsrc}:d={dur}"]
        if asrc:
            # « voix » simulée : bips rythmés pour faire réagir le ducking
            cmd += ["-f", "lavfi", "-i", f"{asrc}:d={dur}"]
        cmd += ["-vf", etiquette(txt, taille)]
        if asrc:
            cmd += ["-af", "volume='0.5*gt(sin(2*PI*t*1.6),0)':eval=frame", "-c:a", "aac"]
        cmd += ["-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", str(rushes / fichier)]
        lancer(cmd)
    # musique de test : accord tenu synthétique
    lancer([ff, "-y", "-v", "error", "-f", "lavfi", "-i",
            "aevalsrc='0.2*sin(2*PI*261.6*t)+0.15*sin(2*PI*329.6*t)+0.15*sin(2*PI*392*t)':s=48000:d=8",
            "-c:a", "libmp3lame", "-q:a", "4", str(d / "musique" / "test-accord.mp3")])
    projet.importer(nom, [str(rushes / s[0]) for s in specs])
    # réglages de démonstration : coupes, zooms, musique
    texte = yaml_path.read_text(encoding="utf-8")
    texte = texte.replace("    fin: 6.00\n    cadrage: auto\n    zoom: aucun",
                          "    fin: 5.50\n    cadrage: auto\n    zoom: lent", 1)
    texte = texte.replace("    fin: 5.00\n    cadrage: auto\n    zoom: aucun",
                          "    fin: 5.00\n    cadrage: auto\n    zoom: punch\n    punch_a: 2.0", 1)
    texte = texte.replace("  fichier:                      # ex. musique/fond.mp3",
                          "  fichier: musique/test-accord.mp3  # ex. musique/fond.mp3")
    yaml_path.write_text(texte, encoding="utf-8")
    (d / "script.txt").write_text(
        "Bienvenue dans les coulisses de *WISNA STUDIO*.\n"
        "Aujourd'hui, je teste mon outil de montage automatique.\n"
        "Import des rushes, *sous-titres*, effets et export vertical.\n"
        "Tout ça en une seule commande !\n", encoding="utf-8")
    a2 = argparse.Namespace(projet=nom, texte=str(d / "script.txt"), srt=None, auto=False,
                            ecraser=True, modele=None, langue="fr", debut=None, fin=None)
    cmd_sous_titres(a2)
    ok(f"Démo prête. Rendu : python3 -m montage rendu {nom}")


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="python3 -m montage",
                                description="WISNA STUDIO — montage vidéo vertical semi-automatique")
    sp = p.add_subparsers(dest="cmd", required=True)

    s = sp.add_parser("doctor", help="vérifier les outils disponibles")
    s.add_argument("--hors-ligne", action="store_true", help="ne pas tester l'accès réseau")

    s = sp.add_parser("nouveau", help="créer un projet de montage")
    s.add_argument("projet")
    s.add_argument("--titre")
    s.add_argument("--episode", type=int, help="ajoute le générique out/episode-NN.mp4 en tête")

    s = sp.add_parser("importer", help="ajouter des vidéos (fichiers ou dossier) au projet")
    s.add_argument("projet")
    s.add_argument("fichiers", nargs="+")
    s.add_argument("--lien", action="store_true", help="lien symbolique au lieu d'une copie")

    s = sp.add_parser("sous-titres", help="créer le fichier de sous-titres")
    s.add_argument("projet")
    g = s.add_mutually_exclusive_group()
    g.add_argument("--texte", help="texte (ou fichier .txt) du script : timings approximatifs")
    g.add_argument("--srt", help="importer un .srt existant (CapCut, Premiere, etc.)")
    g.add_argument("--auto", action="store_true", help="transcription automatique (faster-whisper)")
    s.add_argument("--modele", help="modèle whisper (nom ou dossier local)")
    s.add_argument("--langue", default="fr")
    s.add_argument("--debut", type=float, help="avec --texte : début des sous-titres (s, dans le montage)")
    s.add_argument("--fin", type=float, help="avec --texte : fin des sous-titres (s)")
    s.add_argument("--ecraser", action="store_true")

    s = sp.add_parser("rendu", help="exporter le montage MP4 1080×1920")
    s.add_argument("projet")
    s.add_argument("--brouillon", action="store_true", help="540×960 rapide pour vérifier")
    s.add_argument("--planche", action="store_true", help="créer aussi une planche contact JPG")
    s.add_argument("-v", "--verbeux", action="store_true")

    s = sp.add_parser("apercu", help="planche contact d'une vidéo")
    s.add_argument("video")

    s = sp.add_parser("demo", help="projet de test avec des rushes synthétiques")
    s.add_argument("--nom", default="demo")
    s.add_argument("--sans-intro", action="store_true")
    s.add_argument("--ecraser", action="store_true")

    a = p.parse_args(argv)
    try:
        if a.cmd == "doctor":
            return doctor.afficher(reseau=not a.hors_ligne)
        if a.cmd == "nouveau":
            projet.creer(a.projet, a.titre, a.episode)
            if a.episode and not (RACINE / "out" / f"episode-{a.episode:02d}.mp4").exists():
                alerte(f"Générique non rendu : lancez `npm run render -- {a.episode}` avant le rendu.")
        elif a.cmd == "importer":
            projet.importer(a.projet, a.fichiers, a.lien)
        elif a.cmd == "sous-titres":
            cmd_sous_titres(a)
        elif a.cmd == "rendu":
            d, conf = projet.charger(a.projet)
            sortie = rendu.rendre(a.projet, d, conf, a.brouillon, a.verbeux)
            if a.planche:
                pl = rendu.planche(sortie, sortie.with_suffix(".jpg"))
                ok(f"Planche contact : {pl.relative_to(RACINE)}")
        elif a.cmd == "apercu":
            v = Path(a.video)
            pl = rendu.planche(v, v.with_suffix(".jpg"))
            ok(f"Planche contact : {pl}")
        elif a.cmd == "demo":
            cmd_demo(a)
    except ErreurMontage as e:
        print(f"\n✘ {e}", file=sys.stderr)
        return 1
    return 0
