# Kleiderschrank

App für den eigenen Kleiderschrank: 3D-Schrank, Kleider, Looks und Anprobe an einer 3D-Figur. Reines HTML, CSS und JavaScript ohne Build-Schritt. Alle Daten bleiben in der IndexedDB des Geräts.

## Starten

`npx http-server -p 8123`, dann http://localhost:8123. Rechentests: `node --test test/logik.test.mjs`. Durchspielen im Browser: `node test/app.test.cjs <ordner mit testdaten>` (braucht Playwright). Scan mit simulierter Kamera: `node test/scan.test.cjs`. Einstieg, Installation und Start ohne Internet: `node test/einstieg.test.cjs`. Schnitte und Stoffe: `node --test test/vorlagen.test.mjs` und `node test/sammlung.test.cjs`.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/app.js` | Oberfläche und Aktionen |
| `js/einstieg.js`, `css/einstieg.css` | Begrüssung, Bestimmungen, Icon, Installation, Einführung |
| `js/geraet.js` | Gerät erkennen, Anleitungen, Name und Icon für die Installation bereitstellen |
| `js/symbol.js`, `tools/icon.mjs` | App-Icon als SVG, schreibt die Dateien in `icons/` |
| `sw.js`, `manifest.webmanifest` | Installierte App, Start ohne Internet |
| `js/daten.js`, `js/logik.js`, `js/speicher.js` | Typen und Beispiele, Regeln (Nummern, Strichcode, Farben, Einräumen), Speicher |
| `js/formen.js` | Gezeichnete Kleider, Platzhalter bis die 3D-Vorschau fertig ist |
| `js/sammlung.js`, `js/sammlung-business.js`, `js/sammlung-zubehoer.js` | Die Sammlung: 386 Stücke, davon 248 Kleider und 138 Schuhe, Taschen und Accessoires |
| `js/sammlung-stil.js` | Stile (Business, Business Casual, Smart Casual) und 17 ganze Anzüge |
| `js/schnitt.js`, `js/vorlagen.js` | Schnittmuster in Metern, dazu Taschen, Kragen, Knöpfe und Nähte |
| `js/stoffsim.js`, `js/rechnen.js` | Stoffsimulation: Schnitt vernetzen, zusammennähen, auf den Bügel fallen lassen |
| `js/stoffe.js`, `js/material.js` | 50 Stoffe und 34 Muster, alle berechnet, dazu Stoffmaterial und Studiolicht |
| `js/modell.js`, `js/netz.js`, `js/zubehoer.js` | Baut aus Schnitt, Stoff, Farbe und Muster das 3D-Modell |
| `js/eigenschnitt.js`, `js/schnitt-arbeiter.js` | Schnittmuster aus dem Umriss eines gescannten Stücks |
| `js/bilder.js`, `js/ansicht3d.js` | Vorschaubilder der Modelle, drehbare Einzelansicht |
| `vorlagen/*.bin` | Fertig gerechneter Faltenwurf je Schnitt |
| `js/scan.js`, `css/scan.css` | Scan: Kamera, Rückseite, Nachbessern, Farbabgleich, Vorschau |
| `js/scan-arbeiter.js`, `js/freistellen.js`, `js/auffrischen.js`, `js/bildkern.js` | Rechnet im Hintergrund: Maske, Kleidungsart, Falten und Schatten, Umriss |
| `js/anzeige.js` | 2D-Anzeigebild: symmetrisch in Form ziehen, glätten, weich beleuchten |
| `js/relief.js` | Räumliche Vorschau direkt aus dem Scan |
| `js/foto.js` | Einfaches Freistellen als Ersatz, wenn das Modell nicht startet |
| `js/schrank3d.js`, `js/avatar3d.js`, `js/szene.js` | Schrank, Figur mit Kleidern, gemeinsame 3D-Teile |
| `js/einlesen.js` | Private Datei, gesicherte Produktseiten, Strichcode im Foto |

## Neue Dateien und Updates

Neue Dateien in `js/` oder `css/` gehören in die Liste `FILES` in `sw.js`, der Einstieg-Test prüft `js/`. Ändert sich etwas in `lib/` oder `icons/`, dort `VERSION` erhöhen. Ändern sich die Bestimmungen, `FASSUNG` in `js/einstieg.js` erhöhen, dann fragt die App nochmals.

## Neuer Schnitt

Eintrag in `js/sammlung.js` ergänzen, dann `node tools/vorlagen-bauen.mjs <id>`. Das rechnet den Faltenwurf und legt `vorlagen/<id>.bin` ab. Hat ein Eintrag denselben Umriss wie ein anderer, reicht `netz: '<id>'`, dann entfällt dieser Schritt. Schuhe und Accessoires in `js/sammlung-zubehoer.js` brauchen ihn auch nicht. Stile trägt man in `js/sammlung-stil.js` ein. Fehlt eine Datei, rechnet die App sie selbst.

## Private Datei

ZIP mit `kleider.json` und `b/<bild>.jpg|png|webp`. Sie gehört nie in dieses Repo.

    {"app":"kleiderschrank","art":"kleider","v":1,"name":"…","kleider":[{"nr":"1234/567/800","ean":"","marke":"","name":"","typ":"hemd","farbe":"#336699","groesse":"M","preis":"39.90","material":"","pflege":"","link":"https://…","bild":"b/x.jpg"}]}

## Regeln für dieses Repo

- Keine Bilder, Texte oder Daten von Händlern und Marken, keine persönlichen Daten.
- Neue Bibliotheken und Modelle nur mit MIT-, BSD- oder Apache-Lizenz, Lizenztext in `lib/`.

## Rechte

© 2026 @zaddyp, alle Rechte vorbehalten. Schnitte, Stoffe, Muster und 3D-Modelle der Sammlung sind mit eigenem Code gerechnet, ohne fremde Modelle, Fotos oder Texturen. Enthalten ist three.js r170 mit OrbitControls (MIT), Lizenztext in `lib/three.LICENSE`. Für den Scan: ONNX Runtime Web 1.20.1 (MIT, `lib/ort/`) und U²-Netp (Apache-2.0, `lib/modell/HERKUNFT.md`).
