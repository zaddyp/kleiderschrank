// Erinnerung an die Sicherung in der App: node test/sicherung.test.cjs (Server auf Port 8123). BILD=<pfad> speichert Bildschirmfotos.
const { chromium } = require(process.env.PW || 'playwright'), a = require('node:assert/strict'), fs = require('node:fs'), TAG = 864e5;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), err = [], shot = async (p, n) => { if (process.env.BILD) { await p.waitForTimeout(400); await p.screenshot({ path: `${process.env.BILD}${n}.png` }); } };
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true }), p = await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => err.push(e.stack)); await require('./ohne-einstieg.cjs')(p);
  const db = (f, x) => p.evaluate(async ([f, x]) => { const DB = await import('/js/speicher.js'); await DB.auf(); return new Function('DB', 'x', 'return (' + f + ')(DB, x)')(DB, x); }, [f.toString(), x]), stand = () => db(DB => DB.info('sich')), setz = x => db((DB, x) => DB.setInfo('sich', x), x);
  const auf = async () => { await p.goto('http://localhost:8123/js/daten.js'); await p.goto('http://localhost:8123/index.html#mehr'); await p.waitForSelector('#sichtext'); await p.waitForTimeout(700); }, offen = () => p.locator('#pop[open]').count(), punkt = () => p.locator('nav .punkt').count();
  // Nur Beispiele: nichts zu melden
  await auf(); a.match(await p.textContent('#sichtext'), /nichts Eigenes/); a.equal(await offen() + await punkt(), 0);
  // Erstes eigenes Stück: gemerkt, aber noch nicht gemeldet. Beispiele entfernen zählt nicht
  await p.click('nav [data-id=kleider]'); await p.click('[data-act=beispieleweg]'); await p.click('#fab'); await p.click('#sbody [data-act=leer]'); await p.fill('#e-name', 'Mein Hemd'); await p.click('[data-act=speichern]'); await p.waitForFunction(() => !document.querySelector('#sheet').open); await p.waitForTimeout(300);
  a.ok((await stand()).seit); await auf(); a.equal(await offen() + await punkt(), 0); a.match(await p.textContent('#sichtext'), /1 Teil liegt nur/);
  // Zwei Wochen später: Hinweis, «Später» schiebt auf, der Punkt bleibt
  await setz({ seit: Date.now() - 15 * TAG, tage: 14 }); await auf(); a.equal(await offen(), 1); await shot(p, 'hinweis'); await p.click('#pop [data-act=newszu]'); await auf(); a.equal(await offen(), 0); a.equal(await punkt(), 1); await shot(p, 'mehr');
  a.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  // Abbrechen mit «Nicht geklappt?», danach richtig sichern
  await setz({ seit: Date.now() - 15 * TAG, tage: 14 }); await auf(); let [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=sichjetzt]')]); await p.waitForFunction(() => !document.querySelector('nav .punkt')); a.ok((await stand()).am); await shot(p, 'gesichert');
  await p.click('#toast button'); await p.waitForSelector('nav .punkt'); a.equal((await stand()).am, 0); a.ok(Date.now() - (await stand()).seit > 14 * TAG);
  [d] = await Promise.all([p.waitForEvent('download'), p.locator('[data-act=sichern]').first().click()]); const f = await d.path(), j = JSON.parse(fs.readFileSync(f, 'utf8')); a.equal(j.kleider[0].name, 'Mein Hemd'); await p.waitForFunction(() => /nichts dazugekommen/.test(document.querySelector('#sichtext').textContent)); a.equal(await p.locator('.hinw.sichern').count(), 0);
  // Abstand wählen, «Nie» schaltet aus
  await setz({ am: Date.now() - 40 * TAG, seit: Date.now() - 10 * TAG, tage: 30 }); await auf(); a.equal(await offen() + await punkt(), 0); await p.selectOption('#erinnern', '7'); await p.waitForSelector('nav .punkt'); await p.locator('#erinnern').scrollIntoViewIfNeeded(); await shot(p, 'auswahl'); await p.selectOption('#erinnern', '0'); await p.waitForFunction(() => !document.querySelector('nav .punkt')); await auf(); a.equal(await offen(), 0); a.equal(await p.inputValue('#erinnern'), '0');
  // Neues Gerät: eingelesen gilt als gesichert, mit dem Datum der Datei. Alles löschen setzt zurück
  await p.click('[data-act=alles]'); await p.click('[data-act=allesja]'); await p.waitForFunction(() => /Alles gelöscht/.test(document.querySelector('#toast').textContent)); await p.click('nav [data-id=mehr]'); a.equal(await p.inputValue('#erinnern'), '14');
  await p.setInputFiles('#fsich', f); await p.waitForFunction(() => /Letzte Sicherung/.test(document.querySelector('#sichtext').textContent)); const s = await stand(); a.equal(s.seit, 0); a.equal(s.am, Date.parse(j.am));
  // Bestehende Kleider ohne Vermerk, wie nach dem Update
  await p.goto('http://localhost:8123/js/daten.js'); await db(DB => DB.setInfo('sich', undefined)); await db(DB => DB.setz('kleider', Array.from({ length: 12 }, (_, i) => ({ id: 'alt' + i, name: 'Alt ' + i, typ: 'hemd', farbe: '#336699', getragen: 0, seit: Date.now() })))); await auf(); a.equal(await offen(), 1); a.match(await p.textContent('#pop'), /13 Teile/);
  a.deepEqual(err, []); console.log('Sicherung in Ordnung'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
