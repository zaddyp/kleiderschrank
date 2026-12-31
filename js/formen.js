// Eigene Zeichnungen je Kleidertyp: Platzhalter, solange kein eigenes Foto da ist. Fläche 200 x 240.
const F = {
  tshirt: 'M70 22Q100 46 130 22L158 34L191 78L163 97L150 82L152 214Q100 222 48 214L50 82L37 97L9 78L42 34Z',
  lang: 'M72 22Q100 42 128 22L154 32Q168 40 173 72L192 190L167 197L150 98L152 214Q100 221 48 214L50 98L33 197L8 190L27 72Q32 40 46 32Z',
  hemd: 'M76 20L100 38L124 20L154 32Q168 40 173 72L192 190L167 197L150 98L153 212Q100 228 47 212L50 98L33 197L8 190L27 72Q32 40 46 32Z',
  blazer: 'M74 20L98 108L102 108L126 20L156 32Q169 40 174 72L190 186L165 192L151 98L156 208Q128 216 104 206L100 150L96 206Q72 216 44 208L49 98L35 192L10 186L26 72Q31 40 44 32Z',
  jacke: 'M74 22Q100 40 126 22L156 33Q170 42 175 74L191 184L166 191L151 98L151 190Q100 195 49 190L49 98L34 191L9 184L25 74Q30 42 44 33Z',
  mantel: 'M76 12L98 74L102 74L124 12L150 21Q162 28 166 54L181 146L159 151L147 74L158 230Q128 237 102 231L100 150L98 231Q72 237 42 230L53 74L41 151L19 146L34 54Q38 28 50 21Z',
  hose: 'M56 12H144L154 112L149 230H107L100 86L93 230H51L46 112Z', shorts: 'M54 42H146L158 166Q132 174 105 168L100 112L95 168Q68 174 42 166Z',
  rock: 'M66 26H134L168 206Q100 222 32 206Z', kleid: 'M72 12L82 12Q100 50 118 12L128 12L138 62Q127 84 129 104L164 224Q100 240 36 224L71 104Q73 84 62 62Z',
  sneaker: 'M22 88Q34 96 52 82L70 78L112 112Q124 122 158 126Q184 132 182 156L18 158Q12 120 22 88Z', boots: 'M40 44H98L100 112Q118 126 152 130Q182 136 180 164H40Q34 100 40 44Z',
  tasche: 'M34 92H166L176 204Q100 214 24 204Z', schal: 'M62 22Q100 6 138 22L146 58Q132 72 118 74L128 216H92L90 82Q70 74 54 58Z', muetze: 'M38 150Q34 56 100 52Q166 56 162 150Z', guertel: 'M14 108H186V134H14Z',
};
const FORM = { pullover: 'lang', jeans: 'hose', halbschuh: 'sneaker', sandale: 'sneaker', krawatte: 'schal', brille: 'guertel', schmuck: 'guertel', waesche: 'shorts' };
export const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
export const hex = f => /^#[0-9a-f]{6}$/i.test(f || '') ? f : '#999999';
const hell = f => [1, 3, 5].reduce((s, i, n) => s + parseInt(f.slice(i, i + 2), 16) * [.3, .59, .11][n], 0) / 255;

export function musterSvg(m, f, g) {
  if (m === 'streifen') return `<pattern id="m" width="20" height="16" patternUnits="userSpaceOnUse"><rect width="20" height="16" fill="${f}"/><rect width="20" height="6" fill="${g}"/></pattern>`;
  if (m === 'karo') return `<pattern id="m" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="${f}"/><path d="M0 0h12v28H0z" fill="${g}" opacity=".5"/><path d="M0 0h28v12H0z" fill="${g}" opacity=".5"/><path d="M20 0v28M0 20h28" stroke="#fff" opacity=".4"/></pattern>`;
  if (m === 'punkte') return `<pattern id="m" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="${f}"/><circle cx="5" cy="5" r="2.400" fill="${g}"/><circle cx="14" cy="14" r="2.400" fill="${g}"/></pattern>`;
  if (m === 'strick') return `<pattern id="m" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${f}"/><path d="M0 0l4 5 4-5M0 5l4 5 4-5" fill="none" stroke="${mix(f, '#000000', .18)}" stroke-width="1.300"/></pattern>`;
  return `<pattern id="m" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${f}"/></pattern>`;
}
export const farbe2 = x => hex(x.farbe2 || mix(hex(x.farbe), hell(hex(x.farbe)) > .5 ? '#000000' : '#ffffff', .55));

export function svg(x) {
  const f = hex(x.farbe), g = farbe2(x), t = F[x.typ] ? x.typ : FORM[x.typ] || 'tshirt', d = F[t];
  const n = mix(f, hell(f) < .22 ? '#ffffff' : '#000000', hell(f) < .22 ? .24 : .3), li = mix(f, '#ffffff', .17), dk = mix(f, '#000000', .28);
  const l = (p, w = 1.4, c = n) => `<path d="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const knopf = (a, c = mix(f, '#ffffff', .6)) => a.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2.400" fill="${c}" stroke="${n}" stroke-width=".7"/>`).join('');
  const naht = l('M50 82Q46 60 44 36M150 82Q154 60 156 36');
  const det = {
    tshirt: () => l('M66 24Q100 56 134 24', 3) + naht + l('M49 207Q100 215 151 207', 1),
    lang: () => l('M68 24Q100 52 132 24', 5, dk) + naht + l('M48 204Q100 211 152 204', 1.6) + l('M10 180L32 186M190 180L168 186', 1.6),
    hemd: () => `<path d="M76 20L100 38L88 58L68 28ZM124 20L100 38L112 58L132 28Z" fill="${li}" stroke="${n}"/>` + l('M100 40V220') + knopf([[104, 66], [104, 96], [104, 126], [104, 156], [104, 186]]) + naht + `<path d="M116 86h22v24l-11 5-11-5z" fill="none" stroke="${n}"/>` + l('M11 176L34 182M189 176L166 182', 1.6),
    blazer: () => `<path d="M74 20L98 108L64 74L72 62L60 56L66 24ZM126 20L102 108L136 74L128 62L140 56L134 24Z" fill="${li}" stroke="${n}"/>` + l('M100 108V152') + knopf([[106, 122], [106, 142]], dk) + l('M58 158H84M116 158H142M118 88L138 84', 2.4) + naht,
    jacke: () => `<path d="M74 22L100 38L84 58L62 30ZM126 22L100 38L116 58L138 30Z" fill="${li}" stroke="${n}"/>` + l('M100 40V192', 2) + l('M49 178Q100 183 151 178M60 84h28v26H60zM112 84h28v26h-28zM74 112L68 178M126 112L132 178') + knopf([[104, 70], [104, 98], [104, 126], [104, 154], [104, 184]], '#d8c9a4') + naht,
    mantel: () => `<path d="M76 12L98 74L70 54L77 46L62 40L68 15ZM124 12L102 74L130 54L123 46L138 40L132 15Z" fill="${li}" stroke="${n}"/>` + l('M100 74V150') + knopf([[92, 88], [108, 88], [92, 110], [108, 110], [92, 132], [108, 132]], dk) + l('M58 138L78 134M122 134L142 138', 2.6) + l('M53 74Q50 50 48 24M147 74Q150 50 152 24'),
    hose: () => l('M55 24H145M100 14V86M62 26Q64 44 52 52M138 26Q136 44 148 52') + (x.typ === 'jeans' ? l('M100 26Q112 50 101 66', 1.3, '#d0a35c') + knopf([[100, 18]], '#c9a25d') : l('M74 40L72 226M126 40L128 226', 1)),
    shorts: () => l('M53 54H147M100 44V112M62 56Q64 72 52 82M138 56Q136 72 148 82') + l('M43 158Q68 166 95 160M105 160Q132 166 157 158', 1),
    rock: () => l('M65 38H135') + l('M76 40L50 206M88 40L76 211M100 40V213M112 40L124 211M124 40L150 206'),
    kleid: () => l('M71 104H129M82 12Q100 54 118 12M84 106L68 226M100 106V230M116 106L132 226') + l('M62 62Q70 50 72 14M138 62Q130 50 128 14'),
    sneaker: () => `<path d="M16 144Q100 150 184 142L182 164Q100 172 18 164Z" fill="${hell(f) > .8 ? '#d9d5cc' : '#f4f1ea'}" stroke="${n}"/>` + l('M52 82Q58 112 34 128M112 112Q100 124 96 144M154 126Q144 134 142 146') + l('M72 88L88 82M82 98L98 92M92 107L108 101', 3, li),
    boots: () => `<path d="M38 160H182V170H76V182H38Z" fill="${dk}"/>` + l('M100 112Q88 122 74 122M41 54H98M54 58V120') + l('M70 60V108', 9, dk),
    tasche: () => `<path d="M66 92Q66 40 100 40Q134 40 134 92" fill="none" stroke="${dk}" stroke-width="7"/>` + l('M34 92Q100 156 166 92', 2) + `<rect x="92" y="120" width="16" height="14" rx="3" fill="#d2ab62"/>` + l('M30 196Q100 205 170 196', 1),
    schal: () => l('M56 58Q100 84 144 56M62 30Q100 46 138 28') + l('M92 200H128M92 192H127', 3, li) + l('M96 216v14M104 216v14M112 216v14M120 216v14M127 216v14', 2.4, f),
    muetze: () => `<rect x="32" y="136" width="136" height="38" rx="10" fill="${dk}"/>` + l('M100 54V134M70 60Q58 96 60 134M130 60Q142 96 140 134') + `<circle cx="100" cy="46" r="17" fill="${li}"/>`,
    guertel: () => `<rect x="86" y="98" width="32" height="46" rx="6" fill="none" stroke="#c9a25d" stroke-width="6"/>` + knopf([[136, 121], [150, 121], [164, 121]], dk),
  }[t]();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" width="400" height="480"><defs>${musterSvg(x.muster, f, g)}<clipPath id="c"><path d="${d}"/></clipPath><linearGradient id="s"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient></defs>${t === 'guertel' ? '' : ''}<path d="${d}" fill="url(#m)" stroke="${n}" stroke-width="1.200" stroke-linejoin="round"/><rect width="200" height="240" fill="url(#s)" clip-path="url(#c)"/>${det}</svg>`;
}
const urls = new Map();
/** Bildadresse eines Stücks: eigenes Foto oder Zeichnung */
export function bild(x) {
  if (x.foto) { if (!(x.foto instanceof Blob)) return x.foto; const o = urls.get(x.id); if (o && o.b === x.foto) return o.u; if (o) URL.revokeObjectURL(o.u); const u = URL.createObjectURL(x.foto); urls.set(x.id, { b: x.foto, u }); return u; }
  return 'data:image/svg+xml,' + encodeURIComponent(svg(x));
}
export const laden = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
