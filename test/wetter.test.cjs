// Wetter und Look-Vorschlag im Browser mit erfundener Vorhersage: node test/wetter.test.cjs (Server auf Port 8123). BILD=<pfad> speichert Bildschirmfotos.
const { chromium } = require(process.env.PW || 'playwright'), a = require('node:assert/strict');
const zwei = n => String(n).padStart(2, '0');
/** Sieben Tage: Regen, Schnee, kühl, mild, heiss */
function vorhersage() {
  const H = { time: [] }, tage = [[3, 7, 61, .6], [-4, 0, 73, .5], [2, 9, 3, 0], [8, 17, 1, 0], [18, 31, 0, 0], [12, 21, 95, 1], [5, 12, 45, 0]], n = { temperature_2m: [], apparent_temperature: [], precipitation: [], precipitation_probability: [], weather_code: [], wind_speed_10m: [], snowfall: [] }, d = new Date();
  tage.forEach(([lo, hi, c, mm], i) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i); for (let h = 0; h < 24; h++) { H.time.push(`${x.getFullYear()}-${zwei(x.getMonth() + 1)}-${zwei(x.getDate())}T${zwei(h)}:00`); const t = lo + (hi - lo) * Math.max(0, Math.sin((h - 6) / 24 * Math.PI * 2) * .5 + .5); n.temperature_2m.push(t); n.apparent_temperature.push(t - 2); n.precipitation.push(mm); n.precipitation_probability.push(mm ? 85 : 5); n.weather_code.push(c); n.wind_speed_10m.push(14); n.snowfall.push(c === 73 ? .5 : 0); } });
  for (const [k, v] of Object.entries(n)) { H[k + '_meteoswiss_icon_seamless'] = v.map((x, i) => i < 120 ? x : null); H[k + '_best_match'] = v; } return { hourly: H };
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), err = [], rufe = []; let kaputt = false;
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, geolocation: { latitude: 47.123456, longitude: 8.654321 }, permissions: ['geolocation'], serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => err.push(e.stack));
  const cors = { 'access-control-allow-origin': '*' }; await c.route(/open-meteo\.com/, r => { const u = new URL(r.request().url()); rufe.push(u); if (kaputt) return r.abort(); return r.fulfill({ headers: cors, json: u.host.startsWith('geocoding') ? { results: u.searchParams.get('name') === 'Nirgends' ? undefined : [{ name: 'Bern', admin1: 'Kansas', country: 'USA', country_code: 'US', latitude: 39.9, longitude: -95.9 }, { name: 'Bern', admin1: 'Kanton Bern', country: 'Schweiz', country_code: 'CH', latitude: 46.94809, longitude: 7.44744 }] } : vorhersage() }); });
  const breit = async w => a.ok(await p.evaluate(() => { const s = document.querySelector('#sheet'); return document.documentElement.scrollWidth <= innerWidth && s.scrollWidth <= s.clientWidth + 1; }), 'zu breit: ' + w), shot = async (n, full) => { if (process.env.BILD) { await p.waitForTimeout(2500); await p.screenshot({ path: `${process.env.BILD}${n}.png`, fullPage: !!full }); } };
  await require('./ohne-einstieg.cjs')(p); await p.goto('http://localhost:8123/index.html#looks'); await p.waitForSelector('.wort'); await breit('ohne Ort'); a.equal(rufe.length, 0, 'ohne Ort kein Abruf'); a.equal(await p.locator('#vsaison').count(), 1); await shot('ohne-ort');
  // Ort suchen: Schweiz zuerst, Standort gerundet
  await p.click('[data-act=wetterort]'); await p.fill('#ortname', 'Nirgends'); await p.click('[data-act=ortsuch]'); await p.waitForFunction(() => /Kein Ort/.test(document.querySelector('#ortliste').textContent)); await p.fill('#ortname', 'Bern'); await p.keyboard.press('Enter'); await p.waitForSelector('[data-act=ortnimm]'); a.match(await p.textContent('[data-act=ortnimm]'), /Kanton Bern/); await breit('ort'); await shot('ort'); await p.click('[data-act=ortnimm]');
  await p.waitForSelector('.wtage'); a.equal(await p.locator('.wtage button').count(), 7); a.equal(await p.locator('#vsaison').count(), 0); await breit('wetter'); await shot('looks', true);
  const q = rufe.find(u => u.host === 'api.open-meteo.com').searchParams; a.equal(q.get('latitude'), '46.95'); a.equal(q.get('longitude'), '7.45'); a.ok(!/Bern/.test(q.toString()));
  // Tage wählen, Gründe stehen da
  for (const [i, n] of [[1, 'schnee'], [4, 'heiss']]) { await p.click(`.wtage [data-id="${i}"]`); a.ok(await p.locator('.gruende li').count() > 0); await breit(n); await shot(n); }
  await p.click('[data-act=vorneu]'); await p.waitForSelector('.gruende'); await p.click('[data-act=wetter]'); await p.waitForSelector('.stunden'); await breit('wetterblatt'); await shot('wetterblatt'); await p.click('#sheet [data-act=zu]');
  // Herren: keine Handtasche und kein Rock. Die Wahl bleibt nach dem Neuladen, das Wetter auch ohne Internet
  await p.selectOption('#vfuer', 'herren'); for (let i = 0; i < 12; i++) { const t = await p.locator('.vor .collage img').evaluateAll(l => l.map(x => x.alt)); a.ok(!t.some(x => /Ledertasche|rock|kleid/i.test(x)), t.join()); await p.click('[data-act=vorneu]'); }
  kaputt = true; await p.reload(); await p.waitForSelector('.wtage'); a.equal(await p.inputValue('#vfuer'), 'herren');
  // Fehlende Stücke: ansehen, ausblenden, erfassen
  await p.locator('.fehlt .karte').first().click(); await breit('fehlt'); await shot('fehlt'); const n = await p.textContent('#stitle'); await p.click('[data-act=fehltweg]'); await p.waitForFunction(() => !document.querySelector('#sheet').open); a.ok(!(await p.locator('.fehlt .karte b').allTextContents()).includes(n)); await p.locator('.fehlt .karte').first().click(); await p.click('[data-act=fehltda]'); a.ok((await p.inputValue('#e-name')).length > 3); await p.selectOption('#e-fuer', 'beide'); await p.click('[data-act=speichern]');
  a.equal(await p.evaluate(async () => { const DB = await import('/js/speicher.js'); await DB.auf(); return (await DB.alle('kleider')).filter(x => x.fuer === 'beide').length; }), 1);
  // Standort freigeben, danach Ort entfernen; ohne Netz und ohne Stand bleibt die Wahl von Hand
  await p.click('nav [data-id=mehr]'); await p.click('[data-act=wetterort]'); await p.click('[data-act=ortgps]'); await p.waitForFunction(() => /nicht laden/.test(document.querySelector('.wort')?.textContent)); a.equal(await p.locator('#vsaison').count(), 1); a.equal(rufe.at(-1).searchParams.get('latitude'), '47.12'); await breit('kein Netz'); kaputt = false;
  await p.click('[data-act=wetterort]'); await p.click('[data-act=ortweg]'); await p.waitForFunction(() => /Ort wählen/.test(document.querySelector('.wort').textContent));
  await p.setViewportSize({ width: 1280, height: 800 }); await p.click('[data-act=wetterort]'); await p.click('[data-act=ortgps]'); await p.waitForSelector('.wtage'); await breit('computer'); await shot('computer');
  // Vorhersage im Look-Kalender, nur ab heute
  await p.setViewportSize({ width: 360, height: 760 }); await p.click('[data-act=unter][data-id=kalender]'); await p.waitForSelector('.tagz.jetzt em svg :is(path,circle,g)', { state: 'attached' }); a.ok(await p.locator('.tagz em').count() <= 7); await breit('kalender'); await shot('kalender'); await p.click('.tagz.jetzt'); await p.waitForSelector('.tagwetter'); await breit('kalendertag'); await shot('kalendertag'); await p.click('#sheet [data-act=zu]');
  a.deepEqual(err, []); console.log('Wetter in Ordnung'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
