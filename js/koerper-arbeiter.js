// Körperscan im Hintergrund. Bilder kommen als Speicherblock an und werden nach dem Auslesen des Umrisses überschrieben. Hier wird nichts gespeichert und nichts verschickt.
import { N, eingabe, ganz, punkte, person, feinerUmriss, haltung, kamera } from './koerperblick.js'; import { vermesse, maengel } from './koerpermass.js';
import * as ort from '../lib/ort/ort.wasm.min.mjs';
ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = new URL('../lib/ort/', import.meta.url).href; ort.env.logLevel = 'error';
let netz = null; const U = { vorn: [], seite: [] };
const lade = () => netz ??= ort.InferenceSession.create(new URL('../lib/pose/pose.onnx', import.meta.url).href, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }).catch(e => { netz = null; throw e; });
async function sieh(bild, A) { const s = await lade(), t = new ort.Tensor('float32', eingabe(bild, A), [1, N, N, 3]), r = await s.run({ [s.inputNames[0]]: t }), [l, da, m] = s.outputNames.map(n => r[n].data); t.data.fill(0); return { P: punkte(l, A), da: da[0], m, A: da[0] > .5 ? person(m, A) : null }; }
const TUN = {
  laden: async () => { await lade(); return true; },
  pruef: async ({ bild, seite }) => { const r = await sieh(bild, ganz(bild)); return { rat: haltung(r.P, r.A, bild, seite) }; },
  /** Ein Bild auslesen. Es bleibt nur der Umriss */
  nimm: async ({ bild, seite, pruefen }) => { const a = await sieh(bild, ganz(bild)); if (!a.A) return { rat: 'da' }; const b = await sieh(bild, a.A), A = b.A || a.A; if (pruefen) { const rat = haltung(b.da > .5 ? b.P : a.P, A, bild, seite); if (rat) return { rat }; } const u = b.da > .5 && feinerUmriss(b.m, a.A, bild); if (!u) return { rat: 'da' }; if (u.rand.oben || u.rand.unten) return { rat: 'weiter' }; U[seite].push({ u, B: { w: bild.w, h: bild.h } }); return { rat: '', n: U[seite].length }; },
  weg: async ({ seite }) => { U[seite] = []; return true; },
  /** Masse als Mittelwert über alle Bilder */
  masse: async ({ k }) => {
    const L = [], M = []; for (let i = 0; i < Math.max(U.vorn.length, U.seite.length); i++) { const v = U.vorn[i % U.vorn.length], s = U.seite[i % U.seite.length]; M.push(...maengel(v.u, s.u)); L.push(vermesse(v.u, s.u, k, { vorn: kamera(v.u, v.B, k.groesse), seite: kamera(s.u, s.B, k.groesse) })); } U.vorn = []; U.seite = [];
    const mitte = f => { const l = L.map(f).filter(x => x > 0).sort((a, b) => a - b); return l.length ? Math.round(l[l.length >> 1] * 2) / 2 : null; }, je = n => Object.fromEntries([...new Set(L.flatMap(x => Object.keys(x[n])))].map(q => [q, mitte(x => x[n][q])]).filter(x => x[1])); const oft = m => M.filter(x => x === m).length > L.length / 2;
    return { masse: je('masse'), mehr: je('mehr'), unstimmig: L.filter(x => x.unstimmig).length > L.length / 2, maengel: [...new Set(M)].filter(oft) };
  },
};
onmessage = async ({ data: { nr, art, ...x } }) => { try { postMessage({ nr, ok: await TUN[art](x) }); } catch (e) { postMessage({ nr, fehler: String(e?.message || e) }); } finally { x.bild?.d.fill(0); } };
