// Überspringt den Einstieg, damit die anderen Tests direkt in der App beginnen
module.exports = async p => { await p.goto('http://localhost:8123/js/daten.js'); await p.evaluate(async () => { const DB = await import('/js/speicher.js'), { FASSUNG } = await import('/js/einstieg.js'); await DB.auf(); await DB.setInfo('app', { setup: 1, tour: 1, terms: FASSUNG }); }); };
