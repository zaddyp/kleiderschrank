// App-Icon als SVG: diagonaler Verlauf, helles Liniensymbol, wahlweise mit Beschriftung.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const BG = [['rosenholz', 'Rosenholz', '#c98f86', '#5e2a33'], ['bordeaux', 'Bordeaux', '#8a2742', '#3d0817'], ['puder', 'Puder', '#f8e9e5', '#dfbcb4'], ['kamel', 'Kamel', '#c39a68', '#5a3a1c'], ['salbei', 'Salbei', '#8a9f82', '#2f4234'], ['marine', 'Marine', '#4a6188', '#141d33'], ['flieder', 'Flieder', '#9c83b4', '#3b2a55'], ['nacht', 'Nacht', '#3d4146', '#0d0f11']];
export const FG = [['auto', 'Automatisch', ''], ['creme', 'Crème', '#f6efe3'], ['gold', 'Gold', '#e4bf78'], ['rose', 'Rosé', '#f7c9c2'], ['weinrot', 'Weinrot', '#7a1f35'], ['dunkel', 'Dunkel', '#21161a']];
// 24er-Raster, nur Linien
export const SYM = [
  ['buegel', 'Kleiderbügel', 'M12 9.800V8.300a2.500 2.500 0 1 0-2.500-2.500M12 9.800l9 6.300c1 .7.5 2.400-.8 2.400H3.800c-1.300 0-1.800-1.700-.8-2.400z'],
  ['shirt', 'T-Shirt', 'M8.500 4L3 7l2 4.500 2.500-1V20h9v-9.500l2.500 1L21 7l-5.500-3a3.500 3.500 0 0 1-7 0z'],
  ['kleid', 'Kleid', 'M9 3v3.500L7.500 9l2 3L5.500 21h13l-4-9 2-3L15 6.500V3M9 6.500c1.500 1.800 4.500 1.800 6 0M9.500 12h5'],
  ['hose', 'Hose', 'M7 3h10l1.500 18h-4.700L12 10l-1.800 11H5.500zM6.700 6.500h10.600'],
  ['jacke', 'Jacke', 'M8.500 3L4 6v14h16V6l-4.500-3L12 8zM12 8v12M7.500 14.500h1.700M14.800 14.500h1.700'],
  ['schrank', 'Schrank', 'M4 3h16v16.500H4zM12 3v16.500M9.300 10v2.500M14.700 10v2.500M6.500 19.500v2M17.500 19.500v2'],
  ['tasche', 'Handtasche', 'M5 9.500h14l1.500 11h-17zM8.500 12.500V7a3.500 3.500 0 0 1 7 0v5.500'],
  ['initial', 'Initialen', ''],
];
export const LABEL = [['none', 'Ohne Schrift'], ['name', 'App-Name'], ['eigen', 'Eigener Text']];
export const DEFAULT = { bg: 'rosenholz', sym: 'buegel', fg: 'auto', lab: 'eigen', txt: 'by zaddyp', oben: '' }; // Signatur im Standardicon, im eigenen Icon frei änderbar
export const initials = t => String(t || '').split(/[\s-]+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'K';
// Gleiche Masse wie bei Weinkeller und Shakerei, damit die Icons zusammenpassen. mask: Inhalt im sicheren Bereich für runde Icons (Android)
export function appSvg(cfg = {}, name = '') {
  const o = { ...DEFAULT, ...cfg }, bg = BG.find(x => x[0] === o.bg) || BG[0], f = FG.find(x => x[0] === o.fg)?.[2] || (o.bg === 'puder' ? '#7a1f35' : '#f6efe3'), sym = SYM.find(x => x[0] === o.sym) || SYM[0];
  const kurz = t => String(t || '').trim().slice(0, 16).toUpperCase(), oben = kurz(o.oben), lab = kurz(o.lab === 'name' ? name : o.lab === 'eigen' ? o.txt : ''), fs = Math.min(19, 126 / Math.max(1, Math.max(lab.length, oben.length) * .74)), box = lab || oben ? 78 : 100, cy = lab && oben ? 90.5 : lab ? 78 : oben ? 102 : 90;
  const id = 'g' + bg[0], text = (t, y, s, w, ls) => `<text x="90" y="${y.toFixed(1)}" text-anchor="middle" font-family="-apple-system,'SF Pro Display','Helvetica Neue',Arial,sans-serif" font-weight="${w}" font-size="${s.toFixed(1)}" letter-spacing="${ls}" fill="${f}">${esc(t)}</text>`;
  const mark = sym[0] === 'initial' ? text(initials(name), cy + box * .21, box * .6, 300, 1) : `<path transform="translate(${90 - box / 2} ${cy - box / 2}) scale(${box / 24})" d="${sym[2]}" fill="none" stroke="${f}" stroke-width="${(5 / (box / 24)).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const inhalt = `${mark}${lab ? text(lab, 148, fs, 600, 1.5) : ''}${oben ? text(oben, 32 + fs * .72, fs, 600, 1.5) : ''}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg[2]}"/><stop offset="1" stop-color="${bg[3]}"/></linearGradient></defs><rect width="180" height="180" fill="url(#${id})"/>${o.mask ? `<g transform="translate(14.4 14.4) scale(.84)">${inhalt}</g>` : inhalt}</svg>`;
}
export const svgUrl = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
export const png = (svg, size) => new Promise((res, rej) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(i, 0, 0, size, size); c.toBlob(b => b ? res(b) : rej(new Error('Kein Bild')), 'image/png'); }; i.onerror = () => rej(new Error('Kein Bild')); i.src = svgUrl(svg); });
