"""Sépare la tête du corps sur un personnage détouré, pour animer la tête.
Le corps garde un trou fondu là où était la tête : derrière, on voit le décor.
Usage : python make_head_layers.py cutout.png cx cy rx ry head_out.png body_out.png"""
import sys

import cv2
import numpy as np
from PIL import Image

p, cx, cy, rx, ry, head_out, body_out = sys.argv[1], *map(int, sys.argv[2:6]), sys.argv[6], sys.argv[7]
im = np.array(Image.open(p).convert("RGBA")).astype(np.float32)
h, w = im.shape[:2]
m = np.zeros((h, w), np.float32)
cv2.ellipse(m, (cx, cy), (rx, ry), 0, 0, 360, 1.0, -1)
m = cv2.GaussianBlur(m, (0, 0), 14)
head = im.copy()
head[..., 3] *= m
body = im.copy()
# le corps reste opaque un peu plus haut que le bord de la tête (raccord sans trou visible)
m_body = cv2.GaussianBlur(cv2.erode((m > 0.5).astype(np.float32), np.ones((31, 31), np.uint8)), (0, 0), 10)
body[..., 3] *= 1 - m_body
Image.fromarray(head.clip(0, 255).astype(np.uint8)).save(head_out, optimize=True)
Image.fromarray(body.clip(0, 255).astype(np.uint8)).save(body_out, optimize=True)
