#!/usr/bin/env python3
"""Bereitet die CC0-Texturen von MakeHuman für die App auf: python3 -I tools/koerper-bilder.py <ara3d-data>/assets/textures koerper"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
A, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
def haut(n, f):
    a = Image.open(f'{A}/skin_young_{f}_bare.jpg').convert('RGB'); s = a.size[0] / 440
    # Brust und Schritt neutral glätten: Die Figur trägt immer Grundwäsche. Randmarken entfernen
    for x, y, r in ((143, 132, 13), (193, 132, 13), (168, 236, 26), (168, 258, 20)):
        b = [int((x - r) * s), int((y - r) * s), int((x + r) * s), int((y + r) * s)]; t = a.crop(b); q = np.asarray(t).astype(float); h, w = q.shape[:2]; Y, X = np.mgrid[0:h, 0:w]; d = np.hypot(X - w / 2, Y - h / 2) / (w / 2)
        rand = q[(d > .86) & (d < 1)].mean(0); fein = q - np.asarray(t.filter(ImageFilter.GaussianBlur(6 * s / 4.6))).astype(float); m = np.clip((.95 - d) / .3, 0, 1)[..., None]; m = m * m * (3 - 2 * m)
        a.paste(Image.fromarray((q * (1 - m) + (rand + fein * .3).clip(0, 255) * m).clip(0, 255).astype(np.uint8)), b[:2])
    q = np.asarray(a).astype(float) / 255; q = np.where(q <= .04045, q / 12.92, ((q + .055) / 1.055) ** 2.4); S = lambda x0, y0, x1, y1: q[int(y0 * s):int(y1 * s), int(x0 * s):int(x1 * s)].reshape(-1, 3).mean(0).round(4).tolist()
    a.save(f'{OUT}/haut-{n}.webp', quality=86, method=6); print(n, 'Rumpf', S(120, 60, 220, 200), 'Gesicht', S(355, 180, 372, 275))
for n, f in (('hell-m', 'caucasian_male'), ('hell-w', 'caucasian_female'), ('dunkel-m', 'african_male'), ('dunkel-w', 'african_female'), ('mittel-m', 'asian_male'), ('mittel-w', 'asian_female')): haut(n, f)
for n, f in (('braun', 'brown'), ('dunkelbraun', 'darkbrown'), ('bernstein', 'brownlight'), ('blau', 'blue'), ('hellblau', 'lightblue'), ('gruen', 'green'), ('grau', 'grey')):
    q = np.asarray(Image.open(f'{A}/eyes_{f}.png').convert('RGBA').resize((768, 768), Image.LANCZOS)).astype(float)
    if 'braun' in n: m = np.clip((q[..., 0] - 1.5 * q[..., 1]) / 25, 0, 1); hell = .3 * q[..., 0] + .59 * q[..., 1] + .11 * q[..., 2]; q[..., :3] = q[..., :3] * (1 - m[..., None]) + (hell[..., None] * np.array([1.75, 1.02, .55])) * m[..., None]
    Image.fromarray(q.clip(0, 255).astype(np.uint8)).save(f'{OUT}/auge-{n}.webp', quality=86, method=6)
for n in ('eyebrows_eyebrow001', 'eyebrows_eyebrow010', 'eyelashes_eyelashes01'): Image.open(f'{A}/{n}.png').convert('RGBA').save(f'{OUT}/{n.split("_")[1]}.webp', quality=80, method=6)
for n in 'short01 short02 short03 short04 bob01 bob02 long01 ponytail01 braid01 afro01 rehmanpolanski_hair_bun_brown toigo_curled_under_bob toigo_blunt_bob_with_bangs toigo_inverted_bob'.split(): Image.open(f'{A}/hair_{n}_dye.png').convert('RGBA').save(f'{OUT}/haar_{n}.webp', quality=82, method=6)
