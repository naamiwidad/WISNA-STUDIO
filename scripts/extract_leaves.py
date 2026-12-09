"""Extrait le feuillage vert d'une illustration (pour un premier plan flou en parallaxe).
Usage : python extract_leaves.py image.png x0 y0 x1 y1 out.png"""
import sys

import cv2
import numpy as np
from PIL import Image

p, x0, y0, x1, y1, out = sys.argv[1], *map(int, sys.argv[2:6]), sys.argv[6]
im = np.array(Image.open(p).convert("RGB"))[y0:y1, x0:x1]
a = im.astype(float) / 255
r, g, b = a[..., 0], a[..., 1], a[..., 2]
sat = (a.max(2) - a.min(2)) / (a.max(2) + 1e-6)
m = ((g > r) & (g > b * 0.98) & (sat > 0.08)).astype(np.uint8) * 255
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
# remplir les trous intérieurs (reflets clairs des feuilles)
ff = m.copy()
h, w = m.shape
cv2.floodFill(ff, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 255)
m = m | cv2.bitwise_not(ff)
m = cv2.GaussianBlur(m, (0, 0), 1.2)
rgba = np.dstack([im, m])
Image.fromarray(rgba).save(out)
