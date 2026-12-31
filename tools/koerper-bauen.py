#!/usr/bin/env python3
"""Baut koerper/koerper.bin aus den CC0-Daten von MakeHuman (Grundnetz, Formziele, Gelenke, Frisuren).

  python3 -I tools/koerper-bauen.py <mpfb2>/src/mpfb/data <ara3d-data>/assets koerper

Es werden nur Daten unter CC0 1.0 gelesen, kein Programmcode von MakeHuman. Herkunft: koerper/LIZENZ.md
"""
import gzip, json, os, struct, sys
import numpy as np
from PIL import Image
M, A, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)

# Grundnetz
V, UV, F, FT, grp, joint = [], [], [], [], None, {}
for l in open(f'{M}/3dobjs/base.obj'):
    p = l.split()
    if not p: continue
    if p[0] == 'v': V.append([float(x) for x in p[1:4]])
    elif p[0] == 'vt': UV.append([float(x) for x in p[1:3]])
    elif p[0] == 'g': grp = p[1]
    elif p[0] == 'f':
        q = [[int(i) - 1 for i in x.split('/')[:2]] for x in p[1:]]
        if grp == 'body': F.append([a for a, _ in q]); FT.append([b for _, b in q])
        elif grp.startswith('joint-'): joint.setdefault(grp[6:], set()).update(a for a, _ in q)
V = np.array(V) / 10; UV = np.array(UV); N = len(V)
joint = {k: sorted(v) for k, v in joint.items()}

def ziel(n):
    d = np.zeros((N, 3))
    for l in gzip.open(f'{M}/targets/{n}.target.gz', 'rt'):
        p = l.split()
        if len(p) == 4 and p[0][0] != '#': d[int(p[0])] = [float(x) for x in p[1:]]
    return d / 10
mac = lambda n: ziel('macrodetails/' + n)
def grund(g):
    e = sum(mac(f'{x}-{g}-young') for x in ('caucasian', 'asian', 'african')) / 3
    return e + mac(f'universal-{g}-young-averagemuscle-averageweight') + .35 * mac(f'proportions/{g}-young-averagemuscle-averageweight-idealproportions')
form = {}
for g in ('female', 'male'):
    m = mac(f'universal-{g}-young-averagemuscle-averageweight'); form[g] = grund(g)
    form[g + '-'] = mac(f'universal-{g}-young-averagemuscle-minweight') - m
    form[g + '+'] = mac(f'universal-{g}-young-averagemuscle-maxweight') - m
# Eigene, ruhige Standardzüge für Frau und Mann aus den Einzelzielen. Bewusst niemandem nachempfunden. Negativ = Gegenrichtung
PAAR = [('incr', 'decr'), ('up', 'down'), ('out', 'in'), ('forward', 'backward'), ('convex', 'concave'), ('uncompress', 'compress')]
def zug(n, w):
    if w < 0:
        for a, b in PAAR:
            if n.endswith('-' + a): n = n[:-len(a)] + b; break
        else: raise ValueError(n)
    o, u = n.split('/')
    return abs(w) * (ziel(n) if not u.startswith('*') else ziel(f'{o}/l{u[1:]}') + ziel(f'{o}/r{u[1:]}'))
ZUEGE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'koerper-zuege.json')))
for g in ('female', 'male'): form[g] = form[g] + sum(zug(n, w) for n, w in {**ZUEGE['beide'], **ZUEGE[g]}.items())
# Leichtes Lächeln, damit das Gesicht freundlich wirkt
smile = .22 * ziel('expression/units/caucasian/mouth-corner-puller')
def mass(n):
    return (ziel(f'torso/measure-{n}-incr') - ziel(f'torso/measure-{n}-decr')) / 2
def paar(n): return (ziel(n + '-incr') - ziel(n + '-decr')) / 2
morph = [('f', V + form['female'] + smile), ('m', V + form['male'] + smile), ('f-', form['female-']), ('f+', form['female+']), ('m-', form['male-']), ('m+', form['male+']),
  ('brust', mass('bust-circ')), ('taille', mass('waist-circ')), ('huefte', mass('hips-circ')), ('schulter', mass('shoulder-dist')),
  # Freiwillige Zusatzmasse, etwa aus dem Körperscan
  ('hals', paar('neck/measure-neck-circ')), ('oberarm', paar('arms/measure-upperarm-circ')), ('oberschenkel', paar('legs/measure-thigh-circ')), ('wade', paar('legs/measure-calf-circ')),
  ('beinlaenge', paar('legs/measure-upperleg-height') + paar('legs/measure-lowerleg-height')), ('armlaenge', paar('arms/measure-upperarm-length') + paar('arms/measure-lowerarm-length'))]

# Knochengewichte, über das Netz geglättet, damit Schulter und Achsel weich fallen
W0 = json.load(open(f'{M}/rigs/standard/weights.game_engine.json'))['weights']
knochen = sorted(W0); W = np.zeros((N, len(knochen)))
for i, k in enumerate(knochen):
    for v, w in W0[k]: W[v, i] = w
nb = [set() for _ in range(N)]
for q in F:
    for i in range(len(q)): nb[q[i]].add(q[i - 1]); nb[q[i - 1]].add(q[i])
E = np.array([(a, b) for a in range(N) for b in nb[a]]); grad = np.maximum(1, np.bincount(E[:, 0], minlength=N))[:, None]
def glatt(X, n, l=.5, maske=None):
    for _ in range(n):
        S = np.zeros_like(X); np.add.at(S, E[:, 0], X[E[:, 1]]); Y = X * (1 - l) + l * S / grad; Y[grad[:, 0] <= 1] = X[grad[:, 0] <= 1]
        X = Y if maske is None else X * (1 - maske) + Y * maske
    return X
s = W.sum(1); ohne = s < 1e-6
W[~ohne] /= s[~ohne][:, None]; ki = {k: i for i, k in enumerate(knochen)}
ref = (morph[0][1] + morph[1][1]) / 2
J = lambda X, n: X[joint[n]].mean(0)
W[ohne, ki['head']] = 1  # Haar, Wimpern, Augen hängen am Kopf
schulter = np.zeros((N, 1))
for s_, o in (('l', 1), ('r', -1)):
    d = np.linalg.norm(ref - J(ref, f'{s_}-shoulder'), axis=1); schulter = np.maximum(schulter, np.clip(1.6 - d / .11, 0, 1)[:, None])
    d = np.linalg.norm(ref - J(ref, f'{s_}-upper-leg'), axis=1); schulter = np.maximum(schulter, np.clip(1.6 - d / .12, 0, 1)[:, None])
W = glatt(W, 14, .6, schulter); W /= W.sum(1)[:, None]

# Haltung: Arme locker am Körper, Beine etwas enger. Drehungen sind fest, darum bleibt alles linear in der Form
def zu(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def um(ax, w):
    ax = np.array(ax, float); ax /= np.linalg.norm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + np.sin(w) * K + (1 - np.cos(w)) * K @ K
eltern = {k: v['parent'] for k, v in (lambda b: b.get('bones', b))(json.load(open(f'{M}/rigs/standard/rig.game_engine.json'))).items()}
kopfj = {k: v['head'].get('cube_name', '')[6:] for k, v in (lambda b: b.get('bones', b))(json.load(open(f'{M}/rigs/standard/rig.game_engine.json'))).items()}
R = {k: np.eye(3) for k in eltern}
def setze(k, r, nur=False):
    for q in eltern:
        p = q
        while p and p != k: p = eltern[p]
        if p == k: R[q] = r
for s_, o in (('l', 1), ('r', -1)):
    sh, el, ha = J(ref, f'{s_}-shoulder'), J(ref, f'{s_}-elbow'), J(ref, f'{s_}-hand')
    cl = um([0, 0, 1], -o * .08); setze(f'clavicle_{s_}', cl)
    ro = zu(el - sh, np.array([o * .222, -1, -.03])); setze(f'upperarm_{s_}', um([0, 1, 0], o * .12) @ ro)
    ru = zu(R[f'upperarm_{s_}'] @ (ha - el), np.array([o * .1, -1, .17])) @ R[f'upperarm_{s_}']; setze(f'lowerarm_{s_}', ru)
    mi = J(ref, f'{s_}-finger-3-1'); rh = zu(ru @ (mi - ha), np.array([o * .05, -1, .1])) @ ru; setze(f'hand_{s_}', rh)
    # Finger leicht gekrümmt: um die Querachse der Hand
    quer = rh @ (J(ref, f'{s_}-finger-2-1') - J(ref, f'{s_}-finger-5-1')); quer /= np.linalg.norm(quer)
    for n, k in (('index', .16), ('middle', .22), ('ring', .27), ('pinky', .3)):
        d = rh @ (J(ref, f'{s_}-finger-{dict(index=2, middle=3, ring=4, pinky=5)[n]}-4') - J(ref, f'{s_}-finger-{dict(index=2, middle=3, ring=4, pinky=5)[n]}-1')); m_ = rh @ (J(ref, f'{s_}-finger-3-4') - J(ref, f'{s_}-finger-3-1')); q_ = quer - m_ * (quer @ m_) / (m_ @ m_); q_ /= np.linalg.norm(q_)
        r = zu(d, d - .72 * q_ * (d @ q_)) @ rh  # Finger näher zusammen
        for i in (1, 2, 3): r = um(quer, o * -k * (.8 if i == 1 else 1)) @ r; setze(f'{n}_0{i}_{s_}', r)
    # Daumen ruhig neben den Zeigefinger legen
    d = rh @ (J(ref, f'{s_}-finger-1-4') - J(ref, f'{s_}-finger-1-2')); m_ = rh @ (J(ref, f'{s_}-finger-2-4') - J(ref, f'{s_}-finger-2-1')); d /= np.linalg.norm(d); m_ /= np.linalg.norm(m_); r = zu(d, d * .62 + m_ * .38) @ rh
    for i in (1, 2, 3): setze(f'thumb_0{i}_{s_}', r)
    hu, kn, fu = J(ref, f'{s_}-upper-leg'), J(ref, f'{s_}-knee'), J(ref, f'{s_}-ankle')
    rb = zu(kn - hu, np.array([o * .012, -1, .015])); setze(f'thigh_{s_}', rb)
    rk = zu(rb @ (fu - kn), np.array([o * .0, -1, -.055])) @ rb; setze(f'calf_{s_}', rk); setze(f'foot_{s_}', um([0, 1, 0], o * .06))
reihe = []
def leg(k):
    if k in reihe: return
    if eltern[k]: leg(eltern[k])
    reihe.append(k)
for k in eltern: leg(k)
G = {k: joint['ground'] if kopfj[k] == 'ground' else joint[kopfj[k]] for k in eltern}
def pose(X, basis):
    h = {}; o = np.zeros_like(X)
    for k in reihe:
        p = eltern[k]; j = X[G[k]].mean(0); h[k] = j if not p else h[p] + R[p] @ (j - X[G[p]].mean(0))
        if k in ki: o += W[:, ki[k]][:, None] * ((X - j) @ R[k].T + h[k])
    return o
morph = [(n, pose(X, n in 'fm')) for n, X in morph]
P = (morph[0][1] + morph[1][1]) / 2

# Brustspitzen glätten: Die Figur trägt immer Grundwäsche. Eine ruhige Fläche aus dem Ring darum ersetzt sie, linear und für jede Form gleich
bo = P[:13380, 1].min(); H0 = P[:13380, 1].max() - bo; X = morph[0][1]; y = (X[:, 1] - bo) / H0; ops = []
for o in (1, -1):
    c = np.where((X[:, 0] * o > .03) & (X[:, 0] * o < .14) & (y > .68) & (y < .8) & (np.arange(N) < 13380), X[:, 2], -9).argmax(); d = np.linalg.norm(P - P[c], axis=1); d[13380:] = 9
    inn = np.where(d < .03)[0]; ring = np.where((d >= .021) & (d < .052))[0]; f = lambda q: np.stack([np.ones(len(q)), *(lambda u, v: (u, v, u * u, u * v, v * v))((P[q, 0] - P[c, 0]) / .03, (P[q, 1] - P[c, 1]) / .03)], 1)
    k = np.clip((.03 - d[inn]) / .011, 0, 1)[:, None]; ops.append((inn, ring, f(inn) @ np.linalg.pinv(f(ring)), k * k * (3 - 2 * k)))
# Falte unter der Brust: Stoff überbrückt sie, darum weich auslaufen lassen (nur Frauenform)
yb = (morph[0][1][:, 1] - bo) / H0; falte = np.clip(1 - np.abs(yb - .712) / .04, 0, 1) * np.clip((morph[0][1][:, 2] - .02) / .05, 0, 1) * np.clip((.17 - np.abs(X[:, 0])) / .03, 0, 1) * (np.arange(N) < 13380); falte = glatt(falte[:, None], 2)
morph = [(n, glatt(X, 9, .6, falte)) if n in ('f', 'f-', 'f+') else (n, X) for n, X in morph]; X = morph[0][1]
def ruhig(X):
    X = X.copy()
    for inn, ring, A_, k in ops: X[inn] = X[inn] * (1 - k) + (A_ @ X[ring]) * k
    return X
kuppe = np.zeros(N)
for inn, ring, A_, k in ops: kuppe = np.maximum(kuppe, np.clip(1.5 - np.linalg.norm(P - P[inn[k[:, 0].argmax()]], axis=1) / .034, 0, 1) * (np.arange(N) < 13380))
kuppe = np.maximum(kuppe, np.clip(1.6 - np.abs(P[:, 0]) / .02, 0, 1) * np.clip(1.6 - np.abs((P[:, 1] - bo) / H0 - .605) / .025, 0, 1) * (P[:, 2] > .02) * (np.arange(N) < 13380))  # Nabel unter dem Hemd
morph = [(n, glatt(ruhig(X), 12, .6, kuppe[:, None])) for n, X in morph]; P = (morph[0][1] + morph[1][1]) / 2

# Frisuren, Augen, Brauen, Wimpern
def pack(f):
    b = gzip.open(f).read(); n = struct.unpack('<I', b[4:8])[0]; j = json.loads(b[8:8 + n]); o = 8 + n; r = {}
    for a in j['arrays']:
        t = getattr(np, a['type'].replace('Array', '').lower()); st = o + a['offset']; r[a['name']] = np.frombuffer(b[st:st + a['length'] * t().itemsize], t)
    return j['meta'], r
teile = {}; brauch = set()
LISTE = {'augen': 'eyes_high-poly', 'brauen': 'eyebrows_eyebrow001', 'brauen2': 'eyebrows_eyebrow010', 'wimpern': 'eyelashes_eyelashes01', 'wimpern2': 'eyelashes_eyelashes04'}
for n in 'short01 short02 short03 short04 bob01 bob02 long01 ponytail01 braid01 afro01 rehmanpolanski_hair_bun_brown toigo_curled_under_bob toigo_blunt_bob_with_bangs toigo_inverted_bob'.split(): LISTE['haar_' + n] = 'hair_' + n
def tri(sz, *L):
    o = [[] for _ in L]; i = 0
    for s in map(int, sz):
        for k in range(1, s - 1):
            for q, a in zip(o, L): q += [a[i], a[i + k], a[i + k + 1]]
        i += s
    return [np.array(q) for q in o]
def einzig(v, t):
    paar, inv = np.unique(np.stack([v, t], 1), axis=0, return_inverse=True); return paar, inv.reshape(-1)
for k, f in LISTE.items():
    m, a = pack(f'{A}/proxies/{f}.pack'); v, t = tri(a['faceSizes'], a['faceVerts'], a['faceUVs']); paar, idx = einzig(v, t); al = None
    if k.startswith('haar_'): b = np.asarray(Image.open(f'{A}/textures/hair_{k[5:]}_dye.png').convert('RGBA'))[..., 3]; u = a['uvs'].reshape(-1, 2)[paar[:, 1]]; al = b[np.clip((1 - u[:, 1]) * len(b), 0, len(b) - 1).astype(int), np.clip(u[:, 0] * len(b), 0, len(b) - 1).astype(int)]
    teile[k] = dict(al=al, meta=m, refs=a['refs'].reshape(-1, 3), w=a['weights'].reshape(-1, 3), off=a['offsets'].reshape(-1, 3), paar=paar, uv=a['uvs'].reshape(-1, 2), idx=idx, skala=m['scale'])
    brauch.update(int(x) for x in a['refs']); [brauch.update(x[:2]) for x in m['scale']]

# Nur gebrauchte Punkte behalten: Körper zuerst
koerper = sorted({a for q in F for a in q}); rest = sorted(brauch - set(koerper)); alle = koerper + rest; neu = {a: i for i, a in enumerate(alle)}
sz = [len(q) for q in F]; v, t = tri(sz, [neu[a] for q in F for a in q], [a for q in FT for a in q]); paar, idx = einzig(v, t)

# Körperteil je Punkt: 0 Kopf/Hals, 1 Rumpf, 2/3 Arm l/r, 4/5 Bein l/r, 6/7 Hand, 8/9 Fuss
def teilgew(namen): return sum(W[:, ki[k]] for k in namen if k in ki)
fing = lambda s_: [k for k in knochen if k.endswith('_' + s_) and k.split('_')[0] in ('hand', 'thumb', 'index', 'middle', 'ring', 'pinky')]
arm = np.stack([teilgew([f'upperarm_{s_}', f'lowerarm_{s_}'] + fing(s_)) for s_ in 'lr'], 1); hand = np.stack([teilgew(fing(s_)) for s_ in 'lr'], 1); bein = np.stack([teilgew([f'thigh_{s_}', f'calf_{s_}', f'foot_{s_}', f'ball_{s_}']) for s_ in 'lr'], 1); fuss = np.stack([teilgew([f'foot_{s_}', f'ball_{s_}']) for s_ in 'lr'], 1); kopf = teilgew(['head', 'neck_01'])
gew = np.stack([arm.max(1), hand.max(1), bein.max(1), fuss.max(1), kopf], 1)

# Lage in der Ruheform, daran richtet sich die Grundwäsche aus
ruhe = np.stack([P[:, 0], P[:, 1] - bo, P[:, 2]], 1) / H0

# Zonen je Punkt: Lippen, Nägel, Bartschatten, Ohren
uvp = np.zeros((N, 2)); uvp[[a for q in F for a in q]] = UV[[b for q in FT for b in q]]
def zone(n): b = np.asarray(Image.open(f'{M}/textures/mpfb_{n}.jpg').convert('L')) / 255.; return b[np.clip((1 - uvp[:, 1]) * 2047, 0, 2047).astype(int), np.clip(uvp[:, 0] * 2047, 0, 2047).astype(int)] * (np.arange(N) < 13380)
lippe = zone('lips'); XM = morph[1][1]; d = XM - np.average(XM, axis=0, weights=lippe); sch = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); ax_ = np.abs(d[:, 0])
bart = sch(d[:, 1], .024 + ax_ * .28, .006 + ax_ * .22) * sch(d[:, 1], -.085, -.06) * sch(d[:, 2], -.105, -.08) * (1 - lippe) * sch(W[:, ki['head']], .3, .7) * (np.arange(N) < 13380)
ohr = np.maximum(zone('ears'), 0); zonen = np.stack([lippe, np.maximum(zone('fingernails'), zone('toenails')), glatt(bart[:, None], 2)[:, 0] * (1 - ohr), ohr], 1)

# Schreiben: Grundformen und Unterschiede als int16. Jede Frisur bekommt eine eigene Datei
class Datei:
    def __init__(s, **k): s.k = k; s.f = []; s.r = []; s.p = 0
    def feld(s, n, a):
        b = a.tobytes(); s.f.append([n, a.dtype.name, s.p, int(a.size)]); b += b'\0' * (-len(b) % 4); s.r.append(b); s.p += len(b)
    def schreib(s, n):
        j = json.dumps({**s.k, 'felder': s.f}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
        with open(f'{OUT}/{n}.bin', 'wb') as g:
            with gzip.GzipFile('', 'wb', 9, g, mtime=0) as f: f.write(struct.pack('<I', len(j)) + j + b''.join(s.r))
        print(n, os.path.getsize(f'{OUT}/{n}.bin'), end=' · ')
D = Datei(n=len(alle), nk=len(koerper), morph={}, gelenke={}, teile={})
for n, X in morph:
    X = X[alle]; s = float(np.abs(X).max() / 32000) or 1e-9; D.k['morph'][n] = s; D.feld('m:' + n, np.round(X / s).astype(np.int16))
wichtig = ['l-shoulder', 'l-elbow', 'l-hand', 'r-shoulder', 'r-elbow', 'r-hand', 'l-upper-leg', 'l-knee', 'l-ankle', 'r-upper-leg', 'r-knee', 'r-ankle', 'neck', 'head', 'l-finger-3-1', 'r-finger-3-1', 'l-eye', 'r-eye']
D.k['gelenke'] = {k: [[round(float(c), 5) for c in X[joint[k]].mean(0)] for _, X in morph] for k in wichtig}
D.k['marken'] = {k: [round(float(c), 5) for c in (P[joint[k]].mean(0) - [0, bo, 0]) / H0] for k in ('l-ankle', 'l-upper-leg', 'l-shoulder', 'l-eye')}
D.feld('uv', np.round(np.clip(UV[paar[:, 1]], 0, 1) * 65535).astype(np.uint16)); D.feld('von', paar[:, 0].astype(np.uint16)); D.feld('idx', idx.astype(np.uint16))
D.feld('gew', np.round(np.clip(gew[alle], 0, 1) * 255).astype(np.uint8)); D.feld('zone', np.round(np.clip(zonen[alle], 0, 1) * 255).astype(np.uint8)); D.feld('ruhe', np.round(ruhe[alle] * 30000).astype(np.int16))
for k, a in teile.items():
    E_ = Datei() if k.startswith('haar_') else D; E_.k.setdefault('teile', {})[k] = dict(skala=[[neu[int(p)], neu[int(q)], r] for p, q, r in a['skala']])
    E_.feld(k + ':r', np.vectorize(neu.get)(a['refs']).astype(np.uint16)); E_.feld(k + ':w', np.round(a['w'] * 4000).clip(-32000, 32000).astype(np.int16)); E_.feld(k + ':o', np.round(a['off'] * 8000).clip(-32000, 32000).astype(np.int16)); E_.feld(k + ':von', a['paar'][:, 0].astype(np.uint16)); E_.feld(k + ':uv', np.round(a['uv'][a['paar'][:, 1]] * 30000).clip(-32000, 32000).astype(np.int16)); E_.feld(k + ':idx', a['idx'].astype(np.uint16))
    if E_ is not D: E_.feld(k + ':a', a['al'].astype(np.uint8)); E_.schreib(k)
D.schreib('koerper'); print(len(alle), len(koerper), len(paar), len(idx) // 3, 'Höhe', H0, {k: (len(a['paar']), round(float(np.abs(a['w']).max()), 2), round(float(np.abs(a['off']).max()), 2)) for k, a in teile.items()})
