// Offline-Betrieb: Oberfläche liegt nach dem ersten Öffnen im Speicher, Schnitte und Scan-Modell nach dem ersten Gebrauch.
// VERSION erhöhen, wenn sich etwas in lib/ oder icons/ ändert. Alles andere kommt zuerst aus dem Netz.
const VERSION = 'kleiderschrank-1', ICON = 'kleiderschrank-icon', KEEP = [VERSION, ICON];
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'css/scan.css', 'css/einstieg.css', 'css/wissen.css', 'css/planer.css', 'css/schrank.css', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'lib/three.module.min.js', 'lib/OrbitControls.js',
  'js/ablage3d.js', 'js/anprobe.js', 'js/anprobezimmer.js', 'js/ansicht3d.js', 'js/anzeige.js', 'js/app.js', 'js/auffrischen.js', 'js/avatar3d.js', 'js/bilder.js', 'js/bildkern.js', 'js/daten.js', 'js/eigenschnitt.js', 'js/einlesen.js', 'js/einstieg.js', 'js/figur.js', 'js/formen.js', 'js/foto.js', 'js/freistellen.js', 'js/geraet.js', 'js/getragen.js', 'js/kalender.js', 'js/koerper-arbeiter.js', 'js/koerper.js', 'js/koerperblick.js', 'js/koerpermass.js', 'js/koerperscan.js', 'js/logik.js', 'js/looks-ui.js', 'js/material.js', 'js/modell.js', 'js/netz.js', 'js/planer.js', 'js/rechnen.js', 'js/reise.js', 'js/pose.js', 'js/relief.js', 'js/sammlung-business.js', 'js/sammlung-farben.js', 'js/sammlung-mehr-zubehoer.js', 'js/sammlung-mehr.js', 'js/sammlung-stil.js', 'js/sammlung-zubehoer.js', 'js/sammlung.js', 'js/scan-arbeiter.js', 'js/scan.js', 'js/schnitt-arbeiter.js', 'js/schnitt.js', 'js/schrank3d.js', 'js/schrankdesign.js', 'js/schrankbau.js', 'js/oberflaeche.js', 'js/regler.js', 'js/sicherung.js', 'js/speicher.js', 'js/stil.js', 'js/stoffe.js', 'js/stoffsim.js', 'js/symbol.js', 'js/szene.js', 'js/texte.js', 'js/tutorial.js', 'js/vorlagen.js', 'js/wetter.js', 'js/wissen-werte.js', 'js/wissen-seite.js', 'js/wissen-stil.js', 'js/wissen-stoffe.js', 'js/wissen-stuecke.js', 'js/wissen.js', 'js/wissen3d.js', 'js/zubehoer.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
// Nur eigene Speicher aufräumen: Weinkeller und Shakerei liegen unter derselben Adresse
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kleiderschrank-') && !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const stored = req => caches.open(VERSION).then(c => c.match(req, { ignoreSearch: true }));
/** Netz zuerst, damit Aktualisierungen ankommen. Ohne Netz oder nach vier Sekunden der gespeicherte Stand. */
async function fresh(req, page) {
  const old = () => stored(page ? 'index.html' : req), net = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(page ? 'index.html' : req, c)).catch(() => {}); } return r; });
  const late = new Promise(r => setTimeout(async () => { const h = await old(); if (h) r(h); }, 4000));
  return Promise.race([net, late]).catch(async e => { const h = await old(); if (h) return h; throw e; });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), hier = new URL('./', self.location).pathname; if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(hier)) return;
  if (/\/(manifest\.webmanifest|eigen\/icon-\d+\.png)$/.test(u.pathname)) { e.respondWith(caches.open(ICON).then(c => c.match(u.origin + u.pathname)).then(h => h || stored(e.request)).then(h => h || fetch(e.request))); return; } // eigenes Icon
  if (/\/(lib|icons)\//.test(u.pathname)) { e.respondWith(stored(e.request).then(h => h || fresh(e.request))); return; }
  const page = e.request.mode === 'navigate' && [hier, hier + 'index.html'].includes(u.pathname); e.respondWith(fresh(e.request, page));
});
