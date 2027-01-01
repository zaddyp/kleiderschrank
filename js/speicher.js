// Alles bleibt in der IndexedDB dieses Geräts. Nichts wird verschickt.
let db = null; const NAMEN = ['kleider', 'looks', 'katalog', 'info'];
let melde = () => {};
/** f(Speicher, Schlüssel) läuft nach jeder gespeicherten Änderung, siehe sicherung.js */
export const beiAenderung = f => { melde = f; };
export async function auf() {
  try { db = await new Promise((ok, no) => { const r = indexedDB.open('kleiderschrank', 1); r.onupgradeneeded = () => NAMEN.forEach(n => r.result.createObjectStore(n, n === 'info' ? undefined : { keyPath: 'id' })); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); } catch (_) { db = null; }
  return !!db;
}
const tx = (n, m, f) => !db ? Promise.resolve() : new Promise((ok, no) => { const t = db.transaction(n, m), q = f(t.objectStore(n)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error || new Error('Speicher voll')); });
export const alle = n => tx(n, 'readonly', s => s.getAll()).then(x => x || []);
export const setz = (n, x) => tx(n, 'readwrite', s => { for (const y of [].concat(x)) s.put(y); }).then(() => { if ([].concat(x).length) melde(n); });
export const weg = (n, id) => tx(n, 'readwrite', s => { for (const y of [].concat(id)) s.delete(y); }).then(() => melde(n));
export const leer = n => tx(n, 'readwrite', s => { s.clear(); });
export const info = k => tx('info', 'readonly', s => s.get(k));
export const setInfo = (k, v) => tx('info', 'readwrite', s => { s.put(v, k); }).then(() => melde('info', k));
