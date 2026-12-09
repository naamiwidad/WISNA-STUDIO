"""Prépare les illustrations pour le générique (à relancer si vous changez les images source).

Entrées  : src/assets/source/  (1.png … 4.png, walk.mp4)
Sorties  : src/assets/scenes/   plans de décor 1080×1920 + calques personnage détourés
           src/assets/characters/walk/  cycle de marche détouré + walk.json

Étapes :
  1. recadrage des bords blancs et mise à l'échelle 1080×1920 (Lanczos + accentuation douce)
  2. détourage du personnage (rembg, modèle birefnet-portrait)
  3. décor sans personnage :  - scène 1 : reconstruction complète (make_plate.py)
                              - scènes 2-4 : inpainting léger (seuls les bords sont révélés par la parallaxe)

Usage : python scripts/prepare_assets.py [--skip-walk]
Dépendances : pip install "rembg[cpu]" opencv-python-headless pillow
"""
import json
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src/assets/source")
OUT = os.path.join(ROOT, "src/assets/scenes")
WALK = os.path.join(ROOT, "src/assets/characters/walk")
TMP = os.path.join(ROOT, ".cache/assets")
for d in (OUT, WALK, TMP):
    os.makedirs(d, exist_ok=True)

W, H = 1080, 1920


def crop_content(im: Image.Image) -> Image.Image:
    a = np.array(im.convert("RGB")).astype(int)
    ys, xs = np.where(a.sum(2) < 740)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def to_frame(im: Image.Image) -> Image.Image:
    im = im.resize((W, H), Image.LANCZOS)
    return im.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))


def cutout(path_in: str, path_out: str):
    """Détourage dans un processus séparé (le modèle est gourmand en mémoire)."""
    if os.path.exists(path_out):
        return
    code = (
        "import sys;from rembg import remove,new_session;from PIL import Image;"
        "s=new_session('birefnet-portrait');remove(Image.open(sys.argv[1]),session=s).save(sys.argv[2])"
    )
    subprocess.run([sys.executable, "-I", "-c", code, path_in, path_out], check=True)


def light_plate(frame_path: str, cut_path: str, out_path: str):
    img = cv2.imread(frame_path)
    alpha = np.array(Image.open(cut_path))[:, :, 3]
    mask = cv2.dilate((alpha > 8).astype(np.uint8) * 255, np.ones((31, 31), np.uint8))
    # inpainting à basse résolution (plus doux), puis recollage net hors du masque
    k = 4
    small = cv2.resize(img, (W // k, H // k), interpolation=cv2.INTER_AREA)
    ms = cv2.resize(mask, (W // k, H // k), interpolation=cv2.INTER_NEAREST)
    filled = cv2.inpaint(small, ms, 9, cv2.INPAINT_TELEA)
    filled = cv2.GaussianBlur(cv2.resize(filled, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 3)
    f = cv2.GaussianBlur(mask, (0, 0), 3).astype(np.float32)[..., None] / 255.0
    out = img * (1 - f) + filled * f
    cv2.imwrite(out_path, np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93])


def scenes():
    for n in (1, 2, 3, 4):
        src = os.path.join(SRC, f"{n}.png")
        frame = to_frame(crop_content(Image.open(src).convert("RGB")))
        fpath = os.path.join(TMP, f"frame{n}.png")
        frame.save(fpath)
        frame.save(os.path.join(OUT, f"scene{n}-full.jpg"), quality=93)
        cpath = os.path.join(OUT, f"scene{n}-character.png")
        cutout(fpath, cpath)
        if n == 2:
            # scène d'ouverture : décor entièrement vide pour l'entrée en marchant
            floor_y = int(728 * H / 1078)
            subprocess.run(
                [sys.executable, "-I", os.path.join(ROOT, "scripts/make_plate.py"), fpath, cpath, str(floor_y),
                 os.path.join(TMP, "plate2.png")],
                check=True,
            )
            Image.open(os.path.join(TMP, "plate2.png")).save(os.path.join(OUT, "scene2-empty.jpg"), quality=93)
        light_plate(fpath, cpath, os.path.join(OUT, f"scene{n}-plate.jpg"))
        print("scène", n, "ok", flush=True)


# La vidéo de marche fournie contient 5 dessins clés (chacun tenu 18 images).
WALK_KEYS = [1, 19, 37, 55, 73]


def walk(cut_dir: str):
    """Recadre les 5 poses clés détourées et calcule leur point d'ancrage (centre de la tête, pieds)."""
    meta = []
    for i, k in enumerate(WALK_KEYS):
        im = Image.open(os.path.join(cut_dir, f"{k:03d}.png"))
        a = np.array(im)[:, :, 3]
        ys, xs = np.where(a > 8)
        box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        crop = im.crop(box)
        ca = np.array(crop)[:, :, 3] > 8
        head = np.where(ca[: int(crop.height * 0.12)])[1]
        crop.save(os.path.join(WALK, f"pose{i + 1}.png"), optimize=True)
        meta.append({"w": crop.width, "h": crop.height, "anchorX": float(head.mean())})
    with open(os.path.join(WALK, "walk.json"), "w") as fh:
        json.dump({"poses": meta}, fh, indent=1)
    print("marche :", len(meta), "poses", flush=True)


def leaves():
    subprocess.run(
        [sys.executable, "-I", os.path.join(ROOT, "scripts/extract_leaves.py"), os.path.join(SRC, "1.png"),
         "640", "1200", "944", "1680", os.path.join(OUT, "foreground-leaves.png")],
        check=True,
    )


if __name__ == "__main__":
    scenes()
    leaves()
    if "--skip-walk" not in sys.argv:
        raw = os.path.join(TMP, "walk-raw")
        cut = os.path.join(TMP, "walk-cut")
        os.makedirs(raw, exist_ok=True)
        os.makedirs(cut, exist_ok=True)
        if not os.listdir(raw):
            subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(SRC, "walk.mp4"), os.path.join(raw, "%03d.png")], check=True)
        for k in WALK_KEYS:
            f = f"{k:03d}.png"
            cutout(os.path.join(raw, f), os.path.join(cut, f))
        walk(cut)
