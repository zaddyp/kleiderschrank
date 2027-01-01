// Anprobe im Browser: node test/anprobe.test.cjs (Server auf Port 8123). Posen, Räume, Figur und Masse, auf dem Handy und am Computer.
const { chromium } = require(process.env.PW || 'playwright'), a = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), err = [];
  const auf = async o => { const c = await b.newContext(o), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', e => err.push(e.stack)); p.on('console', m => m.type() === 'error' && err.push(m.text())); await require('./ohne-einstieg.cjs')(p); return { c, p }; };
  const { c, p } = await auf({ viewport: { width: 390, height: 844 } }), da = () => p.waitForFunction(() => document.querySelector('.laedt')?.hidden && document.querySelector('#b3d canvas'));
  const kl = s => p.evaluate(s => document.querySelector(s).click(), s), lager = k => p.evaluate(async k => (await import('/js/speicher.js')).info(k), k), breit = w => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth).then(x => a.ok(x, 'zu breit: ' + w));
  await p.goto('http://localhost:8123/index.html#anprobe'); await p.waitForSelector('.teile'); await da();
  // Jeder Bereich lässt sich öffnen, jede Pose und jeder Raum wählen
  await p.click('.teile [data-id=pose]'); await breit('pose'); const posen = await p.locator('[data-act=pose]').evaluateAll(l => l.map(e => e.dataset.id)); a.ok(posen.length >= 8);
  for (const q of posen) { await kl(`[data-act=pose][data-id=${q}]`); a.equal(await p.locator('[data-act=pose][aria-pressed=true]').count(), 1); await p.evaluate(() => new Promise(requestAnimationFrame)); } await kl('[data-act=pose][data-id=sitzend]');
  await p.click('.teile [data-id=raum]'); await breit('raum'); const raeume = await p.locator('[data-act=raum]').evaluateAll(l => l.map(e => e.dataset.id)); a.ok(raeume.length >= 5);
  for (const q of raeume) { await kl(`[data-act=raum][data-id=${q}]`); await p.evaluate(() => new Promise(requestAnimationFrame)); } await kl('[data-act=raum][data-id=loft]');
  // Masse: Schieber und Zahl laufen gemeinsam, Ungültiges wird begrenzt, die Figur bleibt sichtbar
  await p.click('.teile [data-id=figur]'); await breit('figur'); a.equal(await p.locator('[data-act=frisur]').count(), 3);
  await p.fill('#k-taille-n', '91'); a.equal(await p.inputValue('#k-taille'), '91'); await p.evaluate(() => { const e = document.querySelector('#k-brust'); e.value = 104; for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); }); a.equal(await p.inputValue('#k-brust-n'), '104');
  await p.fill('#k-groesse-n', '999'); await p.locator('#k-groesse-n').blur(); a.equal(await p.inputValue('#k-groesse-n'), '205'); await p.fill('#k-groesse-n', '176'); await p.locator('#k-groesse-n').blur();
  await p.evaluate(() => scrollTo(0, 1e5)); await p.waitForTimeout(200); const s = await p.evaluate(() => { const r = document.querySelector('#b3d').getBoundingClientRect(); return [r.top, r.bottom, innerHeight]; }); a.ok(s[0] >= 0 && s[1] <= s[2] && s[1] - s[0] >= 300, 'Figur nicht sichtbar: ' + s); await p.evaluate(() => scrollTo(0, 0));
  await kl('[data-act=frisur][data-id=kurz]'); await da(); await p.waitForTimeout(500); let k = await lager('koerper'); a.deepEqual([k.taille, k.brust, k.groesse, k.frisur], [91, 104, 176, 'kurz']);
  // Alles bleibt nach dem Neuladen, alte Einstellungen werden auf die nächste Auswahl umgestellt
  await p.reload(); await p.waitForSelector('#k-taille-n'); a.equal(await p.inputValue('#k-taille-n'), '91'); a.deepEqual(await lager('probe'), { teil: 'figur', pose: 'sitzend', raum: 'loft' });
  await p.evaluate(async () => { const D = await import('/js/speicher.js'); await D.setInfo('koerper', { ...await D.info('koerper'), figur: 'neutral', frisur: 'zopf', haar: '#ff66cc', augen: 'hellblau' }); await D.setInfo('probe', { teil: 'x', pose: 'toString', raum: 7 }); });
  await p.reload(); await p.waitForSelector('.teile'); await da(); a.equal(await p.locator('.teile [data-id=kleider]').getAttribute('aria-pressed'), 'true'); await p.click('.teile [data-id=figur]'); for (const q of ['bau', 'frisur', 'haar', 'haut', 'augen']) a.equal(await p.locator(`[data-act=${q}][aria-pressed=true]`).count(), 1, q); a.equal(await p.locator('[data-act=augen][aria-pressed=true]').getAttribute('data-id'), 'blau'); await c.close();
  const g = await auf({ viewport: { width: 1280, height: 800 } }); await g.p.goto('http://localhost:8123/index.html#anprobe'); await g.p.waitForSelector('#b3d canvas'); await g.p.click('.teile [data-id=figur]'); await g.p.locator('[data-act=augen]').first().scrollIntoViewIfNeeded(); a.ok(await g.p.evaluate(() => { const r = document.querySelector('#b3d').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; }), 'Computer: Figur nicht sichtbar'); await g.c.close();
  a.deepEqual(err, []); console.log('Anprobe in Ordnung'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
