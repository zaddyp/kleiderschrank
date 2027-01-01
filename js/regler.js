// Schieber mit Zahlenfeld: beide laufen mit. Gemeldet wird immer am Schieber (input und change), das Zahlenfeld heisst <id>-n.
// Dieses Modul muss vor anderen Empfängern geladen sein, damit Ereignisse des Zahlenfelds nicht doppelt ankommen.
const klemme = (v, e) => Math.min(+e.max, Math.max(+e.min, v));
export const regler = (id, name, von, bis, wert, einheit = 'cm') => `<div class="mass"><label for="${id}">${name}</label><input id="${id}" type="range" min="${von}" max="${bis}" value="${wert}"><span class="mzahl"><input id="${id}-n" data-mass="${id}" type="number" inputmode="numeric" min="${von}" max="${bis}" step="1" value="${wert}" aria-label="${name} in ${einheit}"><span>${einheit}</span></span></div>`;
export function stelle(id, wert, bis) { for (const i of [id, id + '-n']) { const e = document.getElementById(i); if (!e) continue; if (bis) e.max = bis; if (e !== document.activeElement || e.type === 'range') e.value = wert; } }
const melde = (e, art) => e.dispatchEvent(new Event(art, { bubbles: true }));
document.addEventListener('input', e => {
  const t = e.target, s = t.dataset?.mass && document.getElementById(t.dataset.mass); if (s) { e.stopImmediatePropagation(); const v = parseFloat(t.value); if (v >= +s.min && v <= +s.max) { s.value = v; melde(s, 'input'); } return; }
  const n = t.type === 'range' && document.getElementById(t.id + '-n'); if (n && n !== document.activeElement) n.value = t.value;
});
// Beim Verlassen des Felds gilt die nächste erlaubte Zahl
document.addEventListener('change', e => { const t = e.target, s = t.dataset?.mass && document.getElementById(t.dataset.mass); if (!s) return; e.stopImmediatePropagation(); const v = parseFloat(t.value); s.value = Number.isFinite(v) ? klemme(Math.round(v), s) : s.value; t.value = s.value; melde(s, 'input'); melde(s, 'change'); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.mass) e.target.blur(); });
document.addEventListener('focusin', e => { if (e.target.dataset?.mass) setTimeout(() => e.target.select?.()); });
