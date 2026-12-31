// Rechnet die Vorlagen einmal vor und legt sie als vorlagen/<id>.bin (gzip) ab: node tools/vorlagen-bauen.mjs [id …] [--neu]
import { writeFileSync, existsSync, mkdirSync } from 'node:fs'; import { gzipSync } from 'node:zlib'; import { Worker, isMainThread, workerData } from 'node:worker_threads'; import { cpus } from 'node:os';
const ziel = new URL('../vorlagen/', import.meta.url);
if (isMainThread) {
  const { VORLAGEN } = await import('../js/vorlagen.js'), a = process.argv.slice(2), nur = a.filter(x => !x.startsWith('--')); mkdirSync(ziel, { recursive: true });
  const L = Object.keys(VORLAGEN).filter(id => !VORLAGEN[id].zubehoer && !VORLAGEN[id].netz && (nur.length ? nur.includes(id) : a.includes('--neu') || !existsSync(new URL(id + '.bin', ziel)))), n = Math.min(cpus().length, L.length); console.log(L.length, 'Vorlagen');
  for (let i = 0; i < n; i++) new Worker(new URL(import.meta.url), { workerData: L.filter((_, k) => k % n === i) }).on('error', e => { console.error(e); process.exitCode = 1; });
} else {
  const { VORLAGEN } = await import('../js/vorlagen.js'), { rechne, schreib } = await import('../js/rechnen.js');
  for (const id of workerData) { const V = VORLAGEN[id], M = rechne(V.bau(V.p || {}).schnitt); if (M.X.some(Number.isNaN)) throw new Error('Simulation instabil: ' + id); const b = gzipSync(Buffer.from(schreib(M)), { level: 9 }); writeFileSync(new URL(id + '.bin', ziel), b); console.log(id, M.n, (b.length / 1024 | 0) + ' KB'); }
}
