// Rechnet im Hintergrund, damit die Oberfläche flüssig bleibt. Lädt nur Dateien aus dieser App, Fotos bleiben auf dem Gerät.
import { eingabe, normiert, maske, merkmale, klassen, arten } from './freistellen.js';
import { auffrischen, farben } from './auffrischen.js';
import { anzeigebild } from './anzeige.js';
import * as ort from '../lib/ort/ort.wasm.min.mjs';

ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = new URL('../lib/ort/', import.meta.url).href; ort.env.logLevel = 'error';
let netz = null, K = null;
const lade = () => netz ??= (async () => { const [s, k] = await Promise.all([ort.InferenceSession.create(new URL('../lib/modell/u2netp.onnx', import.meta.url).href, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }), fetch(new URL('../lib/modell/art.json', import.meta.url)).then(r => r.json())]); K = k; return s; })().catch(e => { netz = null; throw e; });
const TUN = {
  laden: async () => { await lade(); return {}; },
  frei: async ({ bild }) => {
    const s = await lade(), r = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', eingabe(bild), [1, 3, 320, 320]) }), a = s.outputNames.map(n => r[n]), p = normiert(a[0].data), M = maske(p, bild), v = merkmale(p, a.slice(1).map(t => [t.data, t.dims[2]])), F = farben(bild, M.maske);
    let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (let i = 0; i < p.length; i++) if (p[i] > .5) { const x = i % 320, y = i / 320 | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return { ...M, arten: v ? arten(klassen(v, K), (y1 - y0 + 1) * bild.h / ((x1 - x0 + 1) * bild.w), F[0].f) : [] };
  },
  // Aus dem Originalfoto mit voller Glättung, oder aus einem schon freigestellten Foto
  anzeige: async ({ bild, maske, o }) => { if (!maske) return anzeigebild(bild, { ...o, uni: o.uni ?? farben(bild, Float32Array.from({ length: bild.w * bild.h }, (_, i) => bild.d[i * 4 + 3] / 255))[0].t > .86 }); const r = auffrischen(bild, maske, { ...o, glatt: .85 }); return r && anzeigebild(r.bild, { ...o, uni: r.uni }); },
  frisch: async ({ bild, maske, o }) => auffrischen(bild, maske, o),
};
onmessage = async ({ data: { nr, art, ...x } }) => { try { postMessage({ nr, ok: await TUN[art](x) }); } catch (e) { postMessage({ nr, fehler: String(e?.message || e) }); } };
