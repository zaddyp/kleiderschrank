// Wettervorhersage für einen Ort: Modelle von MeteoSchweiz, abgerufen bei Open-Meteo (CC BY 4.0, ohne Schlüssel, nur für nicht kommerzielle Nutzung).
// Verschickt werden nur der gerundete Standort oder der gesuchte Ortsname. Der letzte Stand bleibt auf dem Gerät und gilt auch ohne Internet.
import { info, setInfo } from './speicher.js';
const API = 'https://api.open-meteo.com/v1/forecast', SUCHE = 'https://geocoding-api.open-meteo.com/v1/search', FRISCH = 90 * 6e4;
const FELDER = { temp: 'temperature_2m', gef: 'apparent_temperature', mm: 'precipitation', p: 'precipitation_probability', code: 'weather_code', wind: 'wind_speed_10m', schnee: 'snowfall' };
// MeteoSchweiz rechnet rund fünf Tage voraus, danach und ausserhalb von Mitteleuropa füllt Open-Meteo mit anderen Modellen auf
const MODELLE = ['meteoswiss_icon_seamless', 'best_match'];
/** ort: { name, lat, lon }, am: Zeitpunkt des Abrufs, h: Stunden { t: 'JJJJ-MM-TTThh', temp, gef, mm, p, code, wind, schnee, ms } */
let Z = { ort: null, am: 0, h: [] };

const zwei = n => String(n).padStart(2, '0');
/** Datum als 'JJJJ-MM-TT' in Ortszeit, plus n Tage */
export const datum = (n = 0, d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return `${x.getFullYear()}-${zwei(x.getMonth() + 1)}-${zwei(x.getDate())}`; };
export const ort = () => Z.ort, stand = () => Z.am;

/** Antwort des Wetterdienstes in Stunden umformen, geprüft. Fehlt ein Wert bei MeteoSchweiz, zählt das Ersatzmodell */
export function stunden(j) {
  const H = j?.hourly, zahl = (k, m, i) => { const v = H[`${k}_${m}`]?.[i]; return Number.isFinite(v) ? v : null; }; if (!Array.isArray(H?.time)) throw new Error('Die Wetterdaten sind unvollständig.');
  return H.time.slice(0, 400).map((t, i) => { const o = { t: String(t).slice(0, 13) }; for (const [k, f] of Object.entries(FELDER)) { const a = zahl(f, MODELLE[0], i); o[k] = a ?? zahl(f, MODELLE[1], i) ?? (Number.isFinite(H[f]?.[i]) ? H[f][i] : null); if (k === 'temp') o.ms = a != null; } return o; }).filter(o => /^\d{4}-\d\d-\d\dT\d\d$/.test(o.t) && o.temp != null);
}
const CODES = [[[0], 'Sonnig', 'sonne'], [[1, 2], 'Teils sonnig', 'teils'], [[3], 'Bewölkt', 'wolke'], [[45, 48], 'Nebel', 'nebel'], [[51, 53, 55, 56, 57], 'Nieselregen', 'regen'], [[61, 63, 65, 66, 67, 80, 81, 82], 'Regen', 'regen'], [[71, 73, 75, 77, 85, 86], 'Schnee', 'schnee'], [[95, 96, 99], 'Gewitter', 'blitz']];
export const art = c => { const x = CODES.find(q => q[0].includes(c)) || CODES[2]; return { text: x[1], icon: x[2] }; };
const mittel = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : null, summe = a => a.reduce((s, v) => s + (v || 0), 0);
/** Ein Tag aus den Stunden. gefuehlt und Regen gelten für die Zeit, in der man draussen ist: 8 bis 20 Uhr, heute ab jetzt */
export function tagAus(h, d, jetzt = new Date()) {
  const a = h.filter(x => x.t.startsWith(d)), std = x => +x.t.slice(11); if (a.length < 12) return null;
  const ab = d === datum(0, jetzt) ? Math.min(20, Math.max(8, jetzt.getHours())) : 8, w = a.filter(x => std(x) >= ab && std(x) <= Math.max(20, ab + 2)), T = a.map(x => x.temp), n = {};
  if (!w.length) return null; for (const x of w) { const k = art(x.code).text; (n[k] ||= []).push(x.code); }
  const regen = summe(w.map(x => x.mm)), schnee = summe(w.map(x => x.schnee)), regenP = Math.max(0, ...w.map(x => x.p || 0)), nass = regen >= .5 && w.filter(x => x.code >= 51).map(x => x.code);
  const code = nass?.length ? Math.max(...nass) : Object.values(n).filter(c => c[0] < 51 || !(regen < .5)).sort((x, y) => y.length - x.length)[0]?.[0] ?? 3, abend = mittel(a.filter(x => std(x) >= 19).map(x => x.gef ?? x.temp));
  return { datum: d, min: Math.round(Math.min(...T)), max: Math.round(Math.max(...T)), gefuehlt: Math.round(mittel(w.map(x => x.gef ?? x.temp))), abends: abend == null ? null : Math.round(abend), regen: +regen.toFixed(1), regenP: Math.round(regenP), wind: Math.round(Math.max(...w.map(x => x.wind || 0))), schnee: +schnee.toFixed(1), code, ...art(code), ms: w.every(x => x.ms) };
}
/** Vorhersage für ein Datum 'JJJJ-MM-TT' aus dem gespeicherten Stand, sonst null */
export const tag = d => Z.ort ? tagAus(Z.h, d) : null;
export const tage = (n = 7) => Array.from({ length: n }, (_, i) => tag(datum(i))).filter(Boolean);
/** Die nächsten Stunden ab jetzt */
export const naechste = (n = 24) => { const d = new Date(), t = `${datum(0, d)}T${zwei(d.getHours())}`; return Z.h.filter(x => x.t >= t).slice(0, n); };

const hol = async u => { const r = await fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error('Der Wetterdienst antwortet nicht.'); return r.json(); };
const sichern = () => Promise.resolve(setInfo('wetter', Z)).catch(() => {});
/** Gespeicherten Stand lesen, einmal beim Start */
export async function auf() { const w = await Promise.resolve(info('wetter')).catch(() => null); if (w?.ort && Array.isArray(w.h)) Z = w; }
let lauf = null;
/** Vorhersage holen, wenn sie älter als anderthalb Stunden ist. true = es gibt neue Daten */
export function laden(immer = false) {
  if (!Z.ort || !immer && Date.now() - Z.am < FRISCH) return Promise.resolve(false); if (lauf) return lauf; const o = Z.ort;
  const q = new URLSearchParams({ latitude: o.lat, longitude: o.lon, hourly: Object.values(FELDER).join(), models: MODELLE.join(), timezone: 'auto', forecast_days: 7 });
  return lauf = hol(`${API}?${q}`).then(j => { const h = stunden(j); if (Z.ort !== o) return false; Z = { ort: o, am: Date.now(), h }; sichern(); return true; }).finally(() => { lauf = null; });
}
/** Zwei Nachkommastellen sind rund ein Kilometer */
const rund = v => Math.round(v * 100) / 100;
export async function setzOrt(o) { lauf = null; Z = { ort: o && { name: String(o.name).slice(0, 80), lat: rund(o.lat), lon: rund(o.lon) }, am: 0, h: [] }; await sichern(); }
/** Orte zu einem Namen oder einer Postleitzahl, Schweizer Orte zuerst */
export async function suche(name) {
  const j = await hol(`${SUCHE}?${new URLSearchParams({ name, count: 10, language: 'de', format: 'json', ...(/^\d{4}$/.test(name) && { countryCode: 'CH' }) })}`);
  // Vier Ziffern sind eine Schweizer Postleitzahl
  return (Array.isArray(j.results) ? j.results : []).filter(r => Number.isFinite(r.latitude) && Number.isFinite(r.longitude)).map(r => ({ name: String(r.name), wo: [r.admin1, r.country].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude, ch: r.country_code === 'CH' })).sort((a, b) => b.ch - a.ch);
}
export const standort = () => new Promise((ok, no) => { if (!navigator.geolocation) return no(new Error('Dieses Gerät gibt keinen Standort frei.')); navigator.geolocation.getCurrentPosition(p => ok({ name: 'Mein Standort', lat: p.coords.latitude, lon: p.coords.longitude }), e => no(new Error(e.code === 1 ? 'Der Standort ist nicht freigegeben. Gib den Ort von Hand ein.' : 'Der Standort liess sich nicht bestimmen. Gib den Ort von Hand ein.')), { timeout: 15000, maximumAge: 6e5 }); });
