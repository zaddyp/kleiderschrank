// Erinnerung an die Sicherung: merkt sich, seit wann etwas nur auf diesem Gerät liegt.
// stand: { am: letzte Sicherung, seit: erste Änderung danach, pause: bis dann nicht melden, tage: Abstand, 0 = nie }
export const TAG = 864e5, ABSTAND = { 7: 'Jede Woche', 14: 'Alle zwei Wochen', 30: 'Jeden Monat', 0: 'Nie' }, VIELE = 10, PAUSE = 3 * TAG;
/** Was in der Sicherung steht. Kommt dort etwas dazu, gehört es auch hierher, sonst erinnert die App nicht daran. Ausnahme: «probe» (Pose, Raum) ist keine Erinnerung wert */
const DRIN = { kleider: 1, looks: 1, info: ['schrank', 'koerper', 'ablage', 'kalender', 'reisen'] };
export const zaehlt = (n, schluessel) => Array.isArray(DRIN[n]) ? DRIN[n].includes(schluessel) : !!DRIN[n];

const zeit = (v, jetzt) => Number.isFinite(v) && v > 0 ? Math.min(v, jetzt) : 0;
export const pruef = (s, jetzt = Date.now()) => ({ am: zeit(s?.am, jetzt), seit: zeit(s?.seit, jetzt), pause: Number.isFinite(s?.pause) ? Math.min(s.pause, jetzt + PAUSE) : 0, tage: Object.hasOwn(ABSTAND, s?.tage) ? +s.tage : 14 });
/** Beispiele und Stücke aus dem Testschrank zählen nicht */
const eigen = x => !x.beispiel && !x.test;
export const eigene = (kleider, looks) => kleider.some(eigen) || looks.some(x => !x.beispiel);
/** Eigene Stücke, die nach der letzten Sicherung dazukamen */
export const neue = (s, kleider) => kleider.filter(x => eigen(x) && (!s.am || (x.seit || 0) > s.am)).length;
/** Fällig: Der Abstand ist um, oder es sind viele neue Stücke dazugekommen */
export const faellig = (s, kleider, looks, jetzt = Date.now()) => !!(s.tage && s.seit && eigene(kleider, looks) && (jetzt - s.seit >= s.tage * TAG || neue(s, kleider) >= VIELE));
export const melden = (s, kleider, looks, jetzt = Date.now()) => faellig(s, kleider, looks, jetzt) && jetzt >= s.pause;

const datum = t => new Date(t).toLocaleDateString('de-CH', { day: 'numeric', month: 'long', year: 'numeric' });
export function text(s, kleider, looks) {
  const n = neue(s, kleider), teile = n === 1 ? '1 Teil' : `${n} Teile`;
  if (!eigene(kleider, looks)) return 'Noch nichts Eigenes zum Sichern.';
  if (!s.am) return n ? `Noch keine Sicherung. ${teile} ${n === 1 ? 'liegt' : 'liegen'} nur auf diesem Gerät.` : 'Noch keine Sicherung. Deine Looks liegen nur auf diesem Gerät.';
  return `Letzte Sicherung am ${datum(s.am)}. ${!s.seit ? 'Seither ist nichts dazugekommen.' : n ? `Seither ${n === 1 ? 'kam' : 'kamen'} ${teile} dazu.` : 'Seither hast du etwas geändert.'}`;
}
