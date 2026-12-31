#!/usr/bin/env python3
"""Bereitet die CC0-Texturen von MakeHuman für die App auf: python3 -I tools/koerper-bilder.py <ara3d-data>/assets/textures koerper"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
A, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
def weich(q, r):
    """Gauss über drei Kastenfilter"""
    q = q.astype(np.float32); k = max(1, int(r * .98)); w = 2 * k + 1
    for ax in (0, 1):
        for _ in range(3):
            p = np.pad(q, [(k + 1, k) if a == ax else (0, 0) for a in range(q.ndim)], mode='edge'); c = np.cumsum(p, ax, dtype=np.float64)
            q = ((np.take(c, range(w, c.shape[ax]), ax) - np.take(c, range(0, c.shape[ax] - w), ax)) / w).astype(np.float32)
    return q
NUR = len(sys.argv) > 3  # nur einzelne Frisuren neu rechnen
def haut(n, f):
    a = Image.open(f'{A}/skin_young_{f}_bare.jpg').convert('RGB'); s = a.size[0] / 440
    # Brust und Schritt neutral glätten: Die Figur trägt immer Grundwäsche. Randmarken entfernen
    for x, y, r in ((143, 132, 13), (193, 132, 13), (168, 236, 26), (168, 258, 20), (241.5, 16.5, 5)):
        b = [int((x - r) * s), int((y - r) * s), int((x + r) * s), int((y + r) * s)]; t = a.crop(b); q = np.asarray(t).astype(float); h, w = q.shape[:2]; Y, X = np.mgrid[0:h, 0:w]; d = np.hypot(X - w / 2, Y - h / 2) / (w / 2)
        rand = q[(d > .86) & (d < 1)].mean(0); fein = q - np.asarray(t.filter(ImageFilter.GaussianBlur(6 * s / 4.6))).astype(float); m = np.clip((.95 - d) / .3, 0, 1)[..., None]; m = m * m * (3 - 2 * m)
        a.paste(Image.fromarray((q * (1 - m) + (rand + fein * .3).clip(0, 255) * m).clip(0, 255).astype(np.uint8)), b[:2])
    # Rötungen an Knien und Beinen an den Rumpf angleichen. Gesicht, Hände und Füsse bleiben
    q = np.asarray(a).astype(np.float32); klein = np.asarray(a.resize((440, 440), Image.BOX)).astype(np.float32); ziel = klein[70:190, 130:215].mean((0, 1)); Y, X = np.mgrid[0:440, 0:440]; m = weich(((X < 268) & (Y < 352)).astype(np.float32), 5)
    d = (weich(klein, 9) - ziel) * m[..., None] * .7; d = np.stack([np.asarray(Image.fromarray(d[..., c]).resize(a.size, Image.BICUBIC)) for c in range(3)], 2); a = Image.fromarray((q - d).clip(0, 255).astype(np.uint8))
    q = np.asarray(a).astype(float) / 255; q = np.where(q <= .04045, q / 12.92, ((q + .055) / 1.055) ** 2.4); S = lambda x0, y0, x1, y1: q[int(y0 * s):int(y1 * s), int(x0 * s):int(x1 * s)].reshape(-1, 3).mean(0).round(4).tolist()
    a.save(f'{OUT}/haut-{n}.webp', quality=86, method=6); print(n, 'Rumpf', S(120, 60, 220, 200), 'Gesicht', S(355, 180, 372, 275))
if not NUR:
  for n, f in (('hell-m', 'caucasian_male'), ('hell-w', 'caucasian_female'), ('dunkel-m', 'african_male'), ('dunkel-w', 'african_female'), ('mittel-m', 'asian_male'), ('mittel-w', 'asian_female')): haut(n, f)
if not NUR:
  for n, f in (('braun', 'brown'), ('dunkelbraun', 'darkbrown'), ('bernstein', 'brownlight'), ('blau', 'blue'), ('hellblau', 'lightblue'), ('gruen', 'green'), ('grau', 'grey')):
      q = np.asarray(Image.open(f'{A}/eyes_{f}.png').convert('RGBA').resize((768, 768), Image.LANCZOS)).astype(float)
      if 'braun' in n: m = np.clip((q[..., 0] - 1.5 * q[..., 1]) / 25, 0, 1); hell = .3 * q[..., 0] + .59 * q[..., 1] + .11 * q[..., 2]; q[..., :3] = q[..., :3] * (1 - m[..., None]) + (hell[..., None] * np.array([1.75, 1.02, .55])) * m[..., None]
      Image.fromarray(q.clip(0, 255).astype(np.uint8)).save(f'{OUT}/auge-{n}.webp', quality=86, method=6)
if not NUR:
  for n in ('eyebrows_eyebrow001', 'eyebrows_eyebrow010', 'eyelashes_eyelashes01'): Image.open(f'{A}/{n}.png').convert('RGBA').save(f'{OUT}/{n.split("_")[1]}.webp', quality=80, method=6)

# Haare: Aus dem Strähnenbild wird die Richtung gelesen und daran entlang feines Einzelhaar gerechnet.
# Ergebnis: R Helligkeit der Strähne, G und B Richtung (cos 2a, sin 2a), A ausgefranste Kante
def haar(n):
    a = np.asarray(Image.open(f'{A}/hair_{n}_dye.png').convert('RGBA')).astype(np.float32) / 255; h, w = a.shape[:2]; al = a[..., 3]; L = a[..., :3].mean(2); in_ = (weich(al, 2) > .97).astype(np.float32); g = weich(L, 1)
    gy, gx = np.gradient(g); gx *= in_; gy *= in_; c2, s2 = weich(gx * gx - gy * gy, 7), weich(2 * gx * gy, 7); en = weich(gx * gx + gy * gy, 7) + 1e-7; c2 /= en; s2 /= en
    # Haar läuft quer zum Helligkeitsgefälle. Wo nichts zu lesen ist, zählt die Umgebung, zuletzt senkrecht
    c2, s2 = -c2, -s2
    for r in (5, 14, 40): k = np.clip(np.hypot(c2, s2) * 1.6, 0, 1); b = weich(k * in_, r) + 1e-3; c3, s3 = weich(c2 * k * in_, r) / b, weich(s2 * k * in_, r) / b; c2, s2 = c2 * k + c3 * (1 - k), s2 * k + s3 * (1 - k)
    if n == 'long01' or n.startswith('toigo'): c2[:], s2[:] = -1, 0  # hier liegen alle Strähnen im Bild senkrecht
    l = np.hypot(c2, s2) + 1e-6; c2 /= l; s2 /= l; th = np.arctan2(s2, c2) / 2; dx, dy = np.cos(th), np.sin(th)
    rng = np.random.default_rng(7); Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
    def linien(rausch, laenge):
        o = rausch.copy(); z = 1
        for v in (1, -1):
            x, y, vx, vy = X.copy(), Y.copy(), dx * v, dy * v
            for _ in range(laenge):
                x += vx; y += vy; i, j = np.clip(y + .5, 0, h - 1).astype(int), np.clip(x + .5, 0, w - 1).astype(int); o += rausch[i, j]; z += 1; nx, ny = dx[i, j], dy[i, j]; s = np.where(nx * vx + ny * vy < 0, -1, 1); vx, vy = nx * s, ny * s
        o /= z; m, s = o[in_ > 0].mean(), o[in_ > 0].std(); return (o - m) / s
    kurz = n in ('short01', 'short02', 'afro01'); fein = linien(rng.random((h, w), np.float32), 12 if kurz else 34); grob = linien(weich(rng.random((h, w), np.float32), 1.4 if kurz else 2.2), 14 if kurz else 46)
    m = weich(L * in_, 26) / (weich(in_, 26) + 1e-3); alt = np.clip((L - m) / .16, -1.5, 1.5) * in_
    hell = np.clip((.56 + (.12 if kurz else .085) * fein + (.07 if kurz else .1) * grob) + .07 * alt, .04, 1)
    kante = weich(al, 4); rand = np.clip((kante - .52 + .16 * fein + .1 * grob) / .3 + .35, 0, 1) * np.clip(al * 1.6, 0, 1); rand = np.where(kante > .985, 1, rand)
    if n == 'afro01': hell, rand = np.clip(.5 + (L - m) * 1.1 + .05 * rng.standard_normal((h, w)), .04, 1), al  # Locken sind schon einzeln gezeichnet
    o = np.stack([hell, c2 * .5 + .5, s2 * .5 + .5, rand], 2); o[int(h * .955):, int(w * .8):] = 0  # Schriftzug am Bildrand
    Image.fromarray((o * 255).round().astype(np.uint8), 'RGBA').save(f'{OUT}/haar_{n}.webp', quality=84, method=6, exact=True); print(n, os.path.getsize(f'{OUT}/haar_{n}.webp'))
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as E: list(E.map(haar, [n for n in sys.argv[3:] if n != 'ohne'] if NUR else 'short01 short02 short03 short04 bob01 bob02 long01 ponytail01 braid01 afro01 rehmanpolanski_hair_bun_brown toigo_curled_under_bob toigo_blunt_bob_with_bangs toigo_inverted_bob'.split()))
