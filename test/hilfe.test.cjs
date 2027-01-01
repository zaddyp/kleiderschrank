// Tutorials, Anleitung, Patch Notes und Neuigkeiten: node test/hilfe.test.cjs (Server auf Port 8123). BILD=<pfad> speichert Bildschirmfotos, NUR=handy|klein|computer|rest führt einen Teil aus.
const { chromium } = require(process.env.PW || 'playwright'), a = require('node:assert/strict');
const HIN = { kalender: '[data-act=unter][data-id=kalender]', tag: '.tagz.jetzt', reisen: '[data-act=unter][data-id=reisen]', reiseform: '[data-act=reiseneu]', neu: '#fab', fundus: '[data-act=fundus]', anzug: '.raster [data-act=anzug]', einrichten: '[data-act=einrichten]', stueck: '.karte', look: '[data-act=lookneu]', artikel: '.wtag' };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), err = [];
  const neu = async (o, app) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, ...o }), p = await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => err.push(e.stack)); await require('./ohne-einstieg.cjs')(p); if (app) await p.evaluate(async app => { const DB = await import('/js/speicher.js'); await DB.auf(); const x = { ...await DB.info('app'), ...app }; if (app.seen === null) delete x.seen; await DB.setInfo('app', x); }, app); await p.goto('http://localhost:8123/index.html#mehr'); await p.waitForSelector('[data-act=patch]'); return { c, p }; };
  const shot = async (p, n) => { if (process.env.BILD) { await p.waitForTimeout(500); await p.screenshot({ path: `${process.env.BILD}${n}.png` }); } }, tip = '#tut:not([hidden]) .tip';
  const breit = async (p, w) => a.ok(await p.evaluate(() => { const s = document.querySelector('#sheet'); return document.documentElement.scrollWidth <= innerWidth && s.scrollWidth <= s.clientWidth + 1; }), 'zu breit: ' + w);
  for (const [art, o] of [['handy', {}], ['klein', { viewport: { width: 360, height: 640 } }], ['computer', { viewport: { width: 1280, height: 800 } }]].filter(([art]) => !process.env.NUR || process.env.NUR === art)) {
    const { c, p } = await neu(o), { VERSION, VERLAUF, TUTORIALS, ANLEITUNG } = await p.evaluate(async () => ({ ...await import('/js/texte.js') }));
    await p.waitForTimeout(600); a.equal(await p.locator('#pop[open]').count(), 0, 'keine Neuigkeiten ohne Update');
    if (art === 'handy') {
      a.equal(VERLAUF[0].v, VERSION); a.equal(new Set(VERLAUF.map(v => v.v)).size, VERLAUF.length); for (const v of VERLAUF) a.ok(v.t.length <= 4, 'zu lang: ' + v.v); for (const [t, , n] of ANLEITUNG) for (const i of n) a.ok(TUTORIALS.some(x => x.id === i), t + ': ' + i);
      await shot(p, 'mehr'); await p.click('.zeile[data-act=patch]'); await breit(p, 'patch'); await shot(p, 'patch'); a.equal(await p.locator('.notes h2').count(), VERLAUF.length); await p.click('[data-act=zu]');
      await p.click('[data-act=anleitung]'); await p.locator('.doc summary').nth(1).click(); await breit(p, 'anleitung'); await shot(p, 'anleitung'); await p.fill('#asuche', 'strichcode'); a.ok(await p.locator('.doc').count() < ANLEITUNG.length); await p.fill('#asuche', 'xyzxyz'); a.match(await p.textContent('#kapitel'), /Nichts gefunden/); await p.click('[data-act=zu]');
    }
    for (const t of TUTORIALS) {
      await p.click('nav [data-id=mehr]'); await p.click('[data-act=tutorials]'); if (t.id === 'erfassen') { await breit(p, 'tutorials'); await shot(p, 'tutorials-' + art); } await p.click(`[data-act=tutorial][data-id=${t.id}]`);
      for (let i = 0; i < t.s.length; i++) {
        const [o, sel, titel] = t.s[i], w = `${art} ${t.id} ${i + 1}`; await p.waitForFunction(x => document.querySelector('#tut:not([hidden]) .tip h2')?.textContent === x, titel).catch(() => a.fail('kommt nicht: ' + w)); await p.waitForTimeout(420);
        const l = await p.evaluate(s => { const q = e => { const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right }; }, z = [...document.querySelectorAll(s)].find(e => e.getClientRects().length); return { ring: !document.querySelector('#tut .ring').hidden, z: z && q(z), tip: q(document.querySelector('#tut .tip')), h: innerHeight, w: innerWidth }; }, sel);
        a.ok(l.z && l.ring, 'Element fehlt: ' + w); a.ok(l.tip.t >= 0 && l.tip.b <= l.h + 1 && l.tip.l >= 0 && l.tip.r <= l.w, 'Hinweis ragt hinaus: ' + w + JSON.stringify(l)); const hoch = l.z.b - l.z.t; if (hoch < 200) a.ok(l.tip.b <= l.z.t + 1 || l.tip.t >= l.z.b - 1, 'Hinweis verdeckt das Element: ' + w);
        if (process.env.BILD && (art === 'handy' || i === 1)) await shot(p, `${t.id}-${i + 1}-${art}`);
        const n = t.s[i + 1]; if (!n || n[0] === o) await p.click('[data-tu=w]'); else if (n[0] === 'form') { if (t.id === 'sammlung') { await p.click('[data-act=anzugrein]'); await p.waitForFunction(() => !document.querySelector('#tut')); break; } await p.click('#sbody [data-act=leer]'); } else await p.locator(HIN[n[0]] + ':visible').first().click();
      }
      await p.waitForFunction(() => !document.querySelector('#tut')); if (await p.locator('#sheet[open]').count()) await p.click('#sheet [data-act=zu]');
      a.ok(await p.evaluate(async id => { const DB = await import('/js/speicher.js'); await DB.auf(); return (await DB.info('app')).tuts.done?.[id]; }, t.id), 'nicht als erledigt gemerkt: ' + t.id);
    }
    await c.close();
  }
  if (process.env.NUR && process.env.NUR !== 'rest') { a.deepEqual(err, []); console.log('Hilfe in Ordnung:', process.env.NUR); return b.close(); }
  // Nach einem Update: Neuigkeiten genau einmal. Tutorials kommen beim ersten Benutzen von selbst, aber nur einmal
  const { c, p } = await neu({}, { seen: null, tuts: {} }); await p.waitForSelector('#pop[open]'); a.match(await p.textContent('#pop'), /Neu in Version/); await shot(p, 'neuigkeiten'); while (!/Anleitung/.test(await p.textContent('#pop h2'))) await p.click('[data-act=newsweiter]'); await p.click('[data-act=newsgo]'); await p.waitForSelector('#kapitel'); await p.click('[data-act=zu]');
  await p.click('nav [data-id=kleider]'); await p.waitForSelector(tip); await p.click('[data-tu=x]'); await p.waitForTimeout(700); a.equal(await p.locator('#tut').count(), 0); await p.reload(); await p.click('nav [data-id=kleider]'); await p.waitForTimeout(900); a.equal(await p.locator('#tut').count(), 0); a.equal(await p.locator('#pop[open]').count(), 0);
  // Scan über dem Tutorial: pausiert und endet, wenn man abbricht
  await p.click('#fab'); await p.waitForSelector(tip); await p.click('#sbody [data-act=scan]'); await p.waitForSelector('dialog.scan'); await p.waitForTimeout(700); a.equal(await p.locator(tip).count(), 0); a.equal(await p.locator('#tut').count(), 1); await p.click('[data-s=zu]'); await p.waitForFunction(() => !document.querySelector('#tut'));
  // Ausschalten, leerer Schrank führt zum Erfassen
  await p.click('nav [data-id=mehr]'); await p.click('[data-act=tutorials]'); await p.uncheck('#tutauto'); await p.click('[data-act=zu]'); await p.click('nav [data-id=looks]'); await p.waitForTimeout(700); a.equal(await p.locator('#tut').count(), 0);
  await p.click('nav [data-id=kleider]'); await p.click('[data-act=beispieleweg]'); await p.click('nav [data-id=mehr]'); await p.click('[data-act=tutorials]'); await p.click('[data-act=tutorial][data-id=looks]'); await p.waitForSelector(tip); a.match(await p.textContent(tip), /Stück erfassen/); await c.close();
  a.deepEqual(err, []); console.log('Hilfe in Ordnung'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
