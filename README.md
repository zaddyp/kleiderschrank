# Kleiderschrank

App für den eigenen Kleiderschrank: 3D-Schrank, Kleider, Looks und Anprobe an einer 3D-Figur. Reines HTML, CSS und JavaScript ohne Build-Schritt. Alle Daten bleiben in der IndexedDB des Geräts.

## Starten

`npx http-server -p 8123`, dann http://localhost:8123. Rechentests: `node --test test/logik.test.mjs`. Durchspielen im Browser: `node test/app.test.cjs <ordner mit testdaten>` (braucht Playwright).

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/app.js` | Oberfläche und Aktionen |
| `js/daten.js`, `js/logik.js`, `js/speicher.js` | Typen und Beispiele, Regeln (Nummern, Strichcode, Farben, Einräumen), Speicher |
| `js/formen.js`, `js/foto.js` | Gezeichnete Kleider, Fotos freistellen und Farbe messen |
| `js/schrank3d.js`, `js/avatar3d.js`, `js/szene.js` | Schrank, Figur mit Kleidern, gemeinsame 3D-Teile |
| `js/einlesen.js` | Private Datei, gesicherte Produktseiten, Strichcode im Foto |

## Private Datei

ZIP mit `kleider.json` und `b/<bild>.jpg|png|webp`. Sie gehört nie in dieses Repo.

    {"app":"kleiderschrank","art":"kleider","v":1,"name":"…","kleider":[{"nr":"1234/567/800","ean":"","marke":"","name":"","typ":"hemd","farbe":"#336699","groesse":"M","preis":"39.90","material":"","pflege":"","link":"https://…","bild":"b/x.jpg"}]}

## Regeln für dieses Repo

- Keine Bilder, Texte oder Daten von Händlern und Marken, keine persönlichen Daten.
- Neue Bibliotheken nur mit MIT-, BSD- oder Apache-Lizenz, Lizenztext in `lib/`.

## Rechte

© 2026 @zaddyp, alle Rechte vorbehalten. Enthalten ist three.js r170 mit OrbitControls (MIT), Lizenztext in `lib/three.LICENSE`.
