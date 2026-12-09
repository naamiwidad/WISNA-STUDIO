"""Reconstruit un décor vide (sans personnage) à partir d'une illustration.

Le trou laissé par le personnage ne couvre que des surfaces simples (mur, parquet) :
on les resynthétise en ajustant un champ de couleur lisse sur les pixels visibles,
puis on ajoute grain + lattes de parquet pour garder l'aspect peint.

Usage : python make_plate.py image.png cutout_rgba.png floor_y out.png
"""
import sys

import cv2
import numpy as np
from PIL import Image

img_p, cut_p, floor_y, out_p = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
img = cv2.imread(img_p).astype(np.float32)
alpha = np.array(Image.open(cut_p).convert("RGBA"))[:, :, 3]
h, w = alpha.shape
sc = h / 1078  # réglages pensés pour une image de 1078 px de haut
I = lambda v: max(1, int(round(v * sc)))
mask = (alpha > 8).astype(np.uint8) * 255
mask = cv2.dilate(mask, np.ones((I(25), I(25)), np.uint8))
# au sol, on agrandit le masque pour effacer aussi les ombres portées des pieds
big = cv2.dilate(mask, np.ones((I(61), I(61)), np.uint8))
mask[floor_y + I(40) :] = big[floor_y + I(40) :]
# pixels exclus de l'ajustement : tapis violet (bleu > rouge)
excluded = img[..., 0] > img[..., 2]
ys, xs = np.where(mask > 0)
x0, x1 = max(xs.min() - I(60), 0), min(xs.max() + I(60), w - 1)


def fit_fill(region_rows, deg=3):
    """Ajuste un polynôme 2D sur les pixels visibles de la zone et renvoie l'image de fit."""
    r0, r1 = region_rows
    yy, xx = np.mgrid[r0:r1, x0 : x1 + 1]
    m = (mask[r0:r1, x0 : x1 + 1] == 0) & ~excluded[r0:r1, x0 : x1 + 1]
    X = xx[m] / w
    Y = yy[m] / h
    terms = lambda X, Y: np.stack([X**i * Y**j for i in range(deg + 1) for j in range(deg + 1 - i)], 1)
    A = terms(X, Y)
    sub = img[r0:r1, x0 : x1 + 1]
    fit = np.zeros_like(sub)
    At = terms(xx.ravel() / w, yy.ravel() / h)
    for c in range(3):
        coef, *_ = np.linalg.lstsq(A, sub[..., c][m], rcond=None)
        fit[..., c] = (At @ coef).reshape(fit.shape[:2])
    return fit


out = img.copy()
fill = np.zeros_like(img)
fill[0:floor_y, x0 : x1 + 1] = fit_fill((0, floor_y), deg=3)
# sol : interpolation douce depuis les bords du trou (inpainting à basse résolution)
k = 8
small = cv2.resize(img, (w // k, h // k), interpolation=cv2.INTER_AREA).astype(np.uint8)
msmall = cv2.resize(mask, (w // k, h // k), interpolation=cv2.INTER_NEAREST)
sm = cv2.inpaint(small, cv2.dilate(msmall, np.ones((3, 3), np.uint8)), 12, cv2.INPAINT_TELEA)
smooth = cv2.GaussianBlur(cv2.resize(sm, (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32), (0, 0), 6)
fill[floor_y:h] = smooth[floor_y:h]

# lattes de parquet (traits légers, inclinés comme dans l'illustration)
planks = np.zeros((h, w), np.float32)
rng = np.random.default_rng(4)
for k in range(-40, 60):
    yb = floor_y + k * I(38)
    cv2.line(planks, (0, yb + int(w * 0.16)), (w, yb), 1.0, 2, cv2.LINE_AA)
    for _ in range(3):  # joints de bout
        xj = int(rng.uniform(0, w))
        yj = int(yb + w * 0.16 * (1 - xj / w))
        cv2.line(planks, (xj, yj), (xj + I(6), yj + I(36)), 0.7, 1, cv2.LINE_AA)
planks[:floor_y] = 0
planks = cv2.GaussianBlur(planks, (0, 0), 1.6 * sc)
fill -= planks[..., None] * np.array([7, 10, 12], np.float32)

# baguette du mur (plinthe claire)
fill[floor_y - I(6) : floor_y + I(2)] *= 0.94

# grain papier
fill += np.random.default_rng(1).normal(0, 2.0, fill.shape)

feather = cv2.GaussianBlur(mask, (0, 0), 6 * sc).astype(np.float32)[..., None] / 255.0
out = out * (1 - feather) + fill * feather
cv2.imwrite(out_p, np.clip(out, 0, 255).astype(np.uint8))
