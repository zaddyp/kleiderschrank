// Private Daten einlesen: ZIP aus dem privaten Repo, gespeicherte Produktseite, Strichcode aus einem Foto. Alles auf dem Gerät.
import { TYPEN, MUSTER } from './daten.js';
import { VORLAGEN } from './vorlagen.js';
import { STOFFE } from './stoffe.js';
import { eanZeile, nummer, nurZiffern } from './logik.js';
import { klein } from './foto.js';
const ART = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }, MAX = { datei: 400e6, stueck: 12e6, zahl: 20000 };
const txt = u => new TextDecoder().decode(u), kurz = (s, n = 200) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const schlecht = () => new Error('Diese Datei lässt sich nicht lesen.');

/** Eintrag aus fremden Daten: nur bekannte Felder, geprüft und gekürzt */
export function sauber(x) {
  const p = parseFloat(String(x.preis ?? '').replace(',', '.')), o = { nr: kurz(x.nr, 40), ean: nurZiffern(x.ean).slice(0, 14), marke: kurz(x.marke, 60), name: kurz(x.name, 120) || 'Ohne Namen', typ: Object.hasOwn(TYPEN, x.typ) ? x.typ : typAus(x.name), muster: Object.hasOwn(MUSTER, x.muster) ? x.muster : 'uni', preis: p > 0 && p < 1e6 ? p : 0, material: kurz(x.material), pflege: kurz(x.pflege), groesse: kurz(x.groesse, 20), link: /^https:\/\//.test(x.link || '') ? kurz(x.link, 500) : '' };
  for (const k of ['farbe', 'farbe2']) if (/^#[0-9a-f]{6}$/i.test(x[k] || '')) o[k] = x[k]; if (Object.hasOwn(VORLAGEN, x.vorlage) && VORLAGEN[x.vorlage].typ === o.typ) o.vorlage = x.vorlage; if (Object.hasOwn(STOFFE, x.stoff)) o.stoff = x.stoff; o.farbe ||= farbAus(kurz(x.farbname) + ' ' + o.name); return o;
}
const WORT = [['blazer', /blazer|sakko|suit jacket/i], ['mantel', /mantel|coat|trench/i], ['jacke', /jacke|jacket|parka|bomber|weste/i], ['kleid', /kleid(?!er)|dress/i], ['pullover', /pull|sweat|strick|cardigan|hoodie|knit/i], ['hemd', /hemd|bluse|shirt|blouse/i], ['tshirt', /top\b|polo|tank/i], ['shorts', /shorts|bermuda/i], ['jeans', /jeans|denim/i], ['rock', /rock\b|skirt/i], ['hose', /hose|trouser|pants|chino|legging/i], ['boots', /boot|stiefel/i], ['sandale', /sandal|flip.?flop|badelatsche|zehentrenner/i], ['halbschuh', /loafer|derby|oxford shoe|brogue|pumps|ballerina|halbschuh|mokassin|slipper/i], ['sneaker', /sneaker|(?<!hand)schuh|shoe|trainer/i], ['waesche', /socke|boxer|slip\b|\bbh\b|bikini|badeanzug|strumpf|unterwäsche|handschuh|sock|underwear/i], ['tasche', /tasche|bag|rucksack/i], ['schal', /schal|scarf|tuch/i], ['muetze', /mütze|beanie|\bhut\b|hat\b|cap\b/i], ['guertel', /gürtel|belt/i], ['krawatte', /krawatte|fliege|\btie\b/i], ['brille', /brille|glasses/i], ['schmuck', /uhr\b|kette|ring\b|schmuck|armband|watch|necklace/i]];
export const typAus = n => { if (/(?<![a-z])t-?shirt/i.test(n || '')) return 'tshirt'; return (WORT.find(w => w[1].test(n || '')) || ['tshirt'])[0]; };
const FARB = [['#232225', /schwarz|black/i], ['#f3f1ec', /weiss|weiß|white|ecru|creme/i], ['#25304a', /marine|navy/i], ['#4a6fa5', /blau|blue/i], ['#a5333f', /rot|red\b/i], ['#7a1f35', /bordeaux|burgund|weinrot/i], ['#4d6b50', /grün|green|khaki|oliv/i], ['#cdb48c', /beige|sand|kamel|camel/i], ['#6b4028', /braun|brown/i], ['#8b8a90', /grau|grey|gray|anthrazit/i], ['#d99aa8', /rosa|pink/i], ['#d9b13f', /gelb|yellow|senf/i]];
export const farbAus = s => (FARB.find(f => f[1].test(s)) || ['#9a9a9a'])[0];

/** ZIP lesen: unkomprimiert oder deflate. Gibt Map(Pfad, Bytes) zurück. */
export async function zip(f) {
  if (f.size > MAX.datei) throw new Error('Die Datei ist zu gross (höchstens 400 MB).');
  const u = new Uint8Array(await f.arrayBuffer()), v = new DataView(u.buffer), out = new Map(); let e = u.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw schlecht();
  let p = v.getUint32(e + 16, true); const n = Math.min(v.getUint16(e + 10, true), MAX.zahl);
  for (let i = 0; i < n; i++) {
    if (p + 46 > u.length || v.getUint32(p, true) !== 0x02014b50) throw schlecht();
    const wie = v.getUint16(p + 10, true), gr = v.getUint32(p + 20, true), roh = v.getUint32(p + 24, true), nl = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true), pfad = txt(u.subarray(p + 46, p + 46 + nl)); p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    if (roh > MAX.stueck || /__MACOSX|\/$/.test(pfad) || at + 30 > u.length) continue; const s = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), d = u.subarray(s, s + gr);
    if (wie === 0) out.set(pfad, d); else if (wie === 8) out.set(pfad, await entpackt(d, roh));
  }
  return out;
}
async function entpackt(d, max) { const r = new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), t = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) { r.cancel(); throw schlecht(); } t.push(value); } const o = new Uint8Array(n); n = 0; for (const x of t) { o.set(x, n); n += x.length; } return o; }

/** Private Datei: kleider.json und b/<Bild> */
export async function privat(f) {
  const z = await zip(f), k = [...z.keys()].find(x => /(^|\/)kleider\.json$/.test(x)); if (!k) throw new Error('In der ZIP fehlt kleider.json. Ist es die richtige Datei?');
  let j; try { j = JSON.parse(txt(z.get(k))); } catch (_) { throw schlecht(); } if (j.app !== 'kleiderschrank' || j.art !== 'kleider' || !Array.isArray(j.kleider)) throw new Error('Das ist keine private Datei für den Kleiderschrank.');
  const w = k.slice(0, -'kleider.json'.length), ids = new Set();
  return { name: kurz(j.name, 60), kleider: j.kleider.slice(0, MAX.zahl).map((x, i) => { const o = sauber(x), d = z.get(w + x.bild), t = ART[String(x.bild).split('.').pop().toLowerCase()]; o.id = o.nr || o.ean || 'k' + i; if (ids.has(o.id)) o.id += '#' + i; ids.add(o.id); if (d && t) o.foto = new Blob([d], { type: t }); return o; }) };
}

/* Gespeicherte Produktseite: .html, .mhtml (Chrome, Edge) oder .webarchive (Safari) */
export async function seite(f) {
  if (f.size > 60e6) throw new Error('Die Seite ist zu gross.'); const u = new Uint8Array(await f.arrayBuffer());
  const { html, bilder, url } = txt(u.subarray(0, 8)) === 'bplist00' ? archiv(u) : /^(From|MIME-Version|Snapshot|Subject|Content-Type):/im.test(txt(u.subarray(0, 400))) ? mht(u) : { html: txt(u), bilder: [], url: '' };
  const d = lies(html, url); if (!d) throw new Error('Auf dieser Seite wurden keine Produktangaben gefunden.');
  const basis = s => String(s || '').split('?')[0].split('/').pop(), treffer = d.bilder.map(b => bilder.find(x => x.url.split('?')[0] === String(b).split('?')[0]) || bilder.find(x => basis(b).length > 6 && basis(x.url) === basis(b))).find(Boolean), g = treffer || bilder.filter(x => ART[x.art.split('/')[1]]).sort((a, b) => b.d.length - a.d.length)[0];
  const o = sauber(d); if (g && g.d.length > 4000) o.foto = new Blob([g.d], { type: g.art }); return o;
}
export function lies(html, url = '') {
  const D = new DOMParser().parseFromString(html, 'text/html'), meta = n => D.querySelector(`meta[property="${n}"],meta[name="${n}"]`)?.content || ''; let p = null;
  const such = (o, t = 0) => { if (!o || typeof o !== 'object' || p || t > 6) return; const T = [].concat(o['@type'] || []); if (T.includes('Product') || T.includes('ProductGroup')) { p = o; return; } for (const x of Array.isArray(o) ? o : [o['@graph'], o.mainEntity, o.itemListElement]) such(x, t + 1); };
  for (const s of D.querySelectorAll('script[type="application/ld+json"]')) try { such(JSON.parse(s.textContent)); } catch (_) {}
  const v = p && [].concat(p.hasVariant || [])[0] || {}, a = p && [].concat(p.offers || v.offers || [])[0] || {}, t1 = x => typeof x === 'object' && x ? x.name || '' : x || '', name = t1(p?.name) || meta('og:title') || D.title; if (!name || !p && !meta('og:title')) return null;
  const text = D.body?.textContent.slice(0, 2e5) || '', link = [a.url, meta('og:url'), url].find(x => /^https:/.test(x || '')) || '', nr = [p?.mpn, p?.sku, v.sku, p?.productID].map(x => nummer(x)).find(n => n?.art === 'artikel')?.nr || text.match(/\b\d{4}\/\d{3}(?:\/\d{3})?\b/)?.[0] || kurz(p?.sku || p?.mpn, 40);
  return { name: name.split(/ \| | – ZARA/)[0], marke: t1(p?.brand) || meta('og:site_name'), nr, ean: p?.gtin13 || p?.gtin || v.gtin13 || v.gtin || '', preis: a.price ?? a.lowPrice ?? meta('product:price:amount'), material: t1(p?.material || v.material), farbname: t1(p?.color || v.color), link, bilder: [].concat(p?.image || [], v.image || [], meta('og:image') || []).map(b => typeof b === 'object' ? b.url || b.contentUrl : b).filter(Boolean) };
}
function mht(u) {
  const roh = new TextDecoder('latin1').decode(u), gr = roh.match(/boundary="?([^"\r\n;]+)"?/i)?.[1]; if (!gr) throw schlecht(); let html = '', url = ''; const bilder = [];
  for (const t of roh.split('--' + gr).slice(1)) {
    const m = t.match(/\r?\n\r?\n/); if (!m) continue; const kopf = t.slice(0, m.index).replace(/\r?\n[ \t]+/g, ' '), h = n => kopf.match(new RegExp('^' + n + ':\\s*(.+)$', 'im'))?.[1].trim() || '', art = h('Content-Type').split(';')[0].toLowerCase(), wie = h('Content-Transfer-Encoding').toLowerCase(); let k = t.slice(m.index + m[0].length);
    if (!/^(text\/html|image\/)/.test(art)) continue; if (wie === 'base64') k = atob(k.replace(/[^A-Za-z0-9+/=]/g, '')); else if (wie === 'quoted-printable') k = k.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, x) => String.fromCharCode(parseInt(x, 16)));
    const d = Uint8Array.from(k, c => c.charCodeAt(0) & 255); if (art === 'text/html') { if (!html) { html = txt(d); url = h('Content-Location'); } } else bilder.push({ url: h('Content-Location'), art, d });
  }
  return { html, bilder, url };
}
function archiv(u) { // binäre Property List, wie Safari sie schreibt
  const v = new DataView(u.buffer), e = u.length - 32, og = u[e + 6], rg = u[e + 7], z = (p, n) => { let r = 0; for (let i = 0; i < n; i++) r = r * 256 + u[p + i]; return r; }, zahl = z(e + 8, 8), top = z(e + 16, 8), tab = z(e + 24, 8); let last = 0;
  const obj = (i, t = 0) => {
    if (i >= zahl || t > 8 || ++last > 2e5) throw schlecht(); let p = z(tab + i * og, og); const b = u[p++], k = b >> 4; let n = b & 15; if (k >= 4 && n === 15) { const l = 1 << (u[p] & 15); n = z(p + 1, l); p += 1 + l; }
    if (k === 4) return u.subarray(p, p + n); if (k === 5) return new TextDecoder('latin1').decode(u.subarray(p, p + n)); if (k === 6) return new TextDecoder('utf-16be').decode(u.subarray(p, p + n * 2)); if (k === 10) return Array.from({ length: n }, (_, j) => obj(z(p + j * rg, rg), t + 1));
    if (k === 13) { const o = {}; for (let j = 0; j < n; j++) o['$' + obj(z(p + j * rg, rg), t + 1)] = obj(z(p + (n + j) * rg, rg), t + 1); return o; } return null;
  };
  const w = obj(top), m = w?.$WebMainResource; if (!m?.$WebResourceData) throw schlecht();
  return { html: txt(m.$WebResourceData), url: m.$WebResourceURL || '', bilder: (w.$WebSubresources || []).filter(x => /^image\//.test(x.$WebResourceMIMEType || '') && x.$WebResourceData).map(x => ({ url: x.$WebResourceURL || '', art: x.$WebResourceMIMEType, d: x.$WebResourceData })) };
}

/** Strichcode in einem Foto suchen: Browserfunktion, sonst eigener EAN-13-Leser (Safari hat keine) */
export async function strichcode(datei) {
  const c = await klein(datei, 1600);
  if ('BarcodeDetector' in self) try { const r = await new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'qr_code', 'code_128'] }).detect(c); if (r[0]) return r[0].rawValue; } catch (_) {}
  for (const quer of [false, true]) {
    let q = c; if (quer) { q = Object.assign(document.createElement('canvas'), { width: c.height, height: c.width }); const x = q.getContext('2d'); x.translate(q.width, 0); x.rotate(Math.PI / 2); x.drawImage(c, 0, 0); }
    const { width: w, height: h } = q, d = q.getContext('2d').getImageData(0, 0, w, h).data;
    for (const nei of [0, .06, -.06, .13, -.13]) for (let k = 1; k < 40; k++) { const z = new Uint8ClampedArray(w); for (let i = 0; i < w; i++) { let s = 0, m = 0; for (const o of [-1, 0, 1]) { const y = Math.round(h * k / 40 + (i - w / 2) * nei) + o; if (y >= 0 && y < h) { const p = (y * w + i) * 4; s += d[p] * .3 + d[p + 1] * .59 + d[p + 2] * .11; m++; } } z[i] = m ? s / m : 255; } const r = eanZeile(z); if (r) return r; }
  }
  return null;
}
