# Kleiderschrank

App für den eigenen Kleiderschrank: 3D-Schrank, Kleider, Looks und Anprobe an einer 3D-Figur. Reines HTML, CSS und JavaScript ohne Build-Schritt. Alle Daten bleiben in der IndexedDB des Geräts. Nur für das Wetter gehen der gewählte Ort und die IP-Adresse an Open-Meteo.

## Starten

`npx http-server -p 8123`, dann http://localhost:8123. Rechentests: `node --test test/logik.test.mjs`. Durchspielen im Browser: `node test/app.test.cjs <ordner mit testdaten>` (braucht Playwright). Scan mit simulierter Kamera: `node test/scan.test.cjs`. Einstieg, Installation und Start ohne Internet: `node test/einstieg.test.cjs`. Tutorials, Anleitung und Patch Notes: `node test/hilfe.test.cjs`. Wissensdatenbank: `node --test test/wissen.test.mjs` und `node test/wissen.test.cjs`. Getragenes und Wäsche: `node test/ablage.test.cjs`. Schrank planen, Platz und Testschrank: `node test/schrank.test.cjs`. Erinnerung an die Sicherung: `node --test test/sicherung.test.mjs` und `node test/sicherung.test.cjs`. Kalender und Reisen: `node --test test/planer.test.mjs` und `node test/planer.test.cjs`. Look-Regeln und Wetter: `node --test test/stil.test.mjs` und `node test/wetter.test.cjs` (ohne Internet, mit erfundener Vorhersage). Schnitte und Stoffe: `node --test test/vorlagen.test.mjs` und `node test/sammlung.test.cjs`.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/app.js` | Oberfläche und Aktionen |
| `js/einstieg.js`, `css/einstieg.css` | Begrüssung, Bestimmungen, Icon, Installation, Einführung |
| `js/texte.js` | Version, Patch Notes, Neuigkeiten, Tutorials, Anleitung |
| `js/tutorial.js` | Zeigt die Tutorials in der laufenden App |
| `js/geraet.js` | Gerät erkennen, Anleitungen, Name und Icon für die Installation bereitstellen |
| `js/symbol.js`, `tools/icon.mjs` | App-Icon als SVG, schreibt die Dateien in `icons/` |
| `sw.js`, `manifest.webmanifest` | Installierte App, Start ohne Internet |
| `js/daten.js`, `js/logik.js`, `js/speicher.js` | Typen und Beispiele, Regeln (Nummern, Strichcode, Farben, Einräumen), Speicher |
| `js/stil.js` | Stilregeln: Wärme, Regen, Stil, Farben, Jahreszeit, Geschlecht, Look-Vorschlag und fehlende Stücke |
| `js/wetter.js`, `js/looks-ui.js` | Vorhersage für einen Ort, `tag('2027-01-03')` gibt einen Tag oder null. Oberfläche dazu im Reiter «Looks» |
| `js/formen.js` | Gezeichnete Kleider, Platzhalter bis die 3D-Vorschau fertig ist |
| `js/sammlung.js`, `js/sammlung-business.js`, `js/sammlung-zubehoer.js`, `js/sammlung-mehr.js`, `js/sammlung-mehr-zubehoer.js` | Die Sammlung: 714 Modelle, davon 493 Kleider und 221 Schuhe, Taschen und Accessoires. Sieben davon sind reine Farbvarianten und stehen nicht einzeln in der Liste |
| `js/sammlung-stil.js` | Sechs Stile (Business, Business Casual, Smart Casual, Freizeit, Festlich, Sport), Damen/Herren/beide (`fuerVon`) und 48 ganze Anzüge |
| `js/sammlung-farben.js` | In welchen Farben es ein Modell gibt (`farbenVon`), für den Vermerk auf der Karte |
| `js/schnitt.js`, `js/vorlagen.js` | Schnittmuster in Metern, dazu Taschen, Kragen, Knöpfe und Nähte |
| `js/stoffsim.js`, `js/rechnen.js` | Stoffsimulation: Schnitt vernetzen, zusammennähen, auf den Bügel fallen lassen |
| `js/stoffe.js`, `js/material.js` | 104 Stoffe und 47 Muster, alle berechnet, dazu Stoffmaterial und Studiolicht |
| `js/modell.js`, `js/netz.js`, `js/zubehoer.js` | Baut aus Schnitt, Stoff, Farbe und Muster das 3D-Modell |
| `js/eigenschnitt.js`, `js/schnitt-arbeiter.js` | Schnittmuster aus dem Umriss eines gescannten Stücks |
| `js/bilder.js`, `js/ansicht3d.js` | Vorschaubilder der Modelle, drehbare Einzelansicht |
| `vorlagen/*.bin` | Fertig gerechneter Faltenwurf je Schnitt |
| `js/koerper.js`, `js/figur.js`, `koerper/` | Körper nach den eigenen Massen, Haut, Augen, Haare, zwei Standardfiguren (Masse in `js/daten.js`) und freiwillige Zusatzmasse für den Körperscan. Bau mit `tools/koerper-bauen.py`, Gesichtszüge in `tools/koerper-zuege.json`, Bilder mit `tools/koerper-bilder.py`. Herkunft und Lizenz (CC0) in `koerper/LIZENZ.md` |
| `js/getragen.js`, `getragen/*.bin` | Sitz jedes Schnitts am Körper, auf die eigene Figur übertragen, mehrere Lagen übereinander |
| `js/anprobe.js` | Ansicht «Anprobe»: Kleider, Pose, Raum und Figur unter der stehenden 3D-Ansicht |
| `js/pose.js` | Haltungen. Hände und Füsse haben Zielpunkte, daraus folgen die Gelenke. `gelenkig()` merkt je Punkt von Körper, Stoff und Zubehör, woran er hängt, `einnehmen()` bewegt alles gemeinsam aus der ruhigen Haltung. Neue Pose: Eintrag in `POSEN`, Zeichen in `js/anprobe.js` |
| `js/anprobezimmer.js` | Räume mit Spiegel, Hocker und Licht, alle Oberflächen gerechnet. Neuer Raum: Eintrag in `RAEUME` |
| `tools/anziehen.mjs` | Zieht einer Musterfigur jeden Schnitt an und schreibt `getragen/` |
| `tools/koerper-bauen.py`, `tools/koerper-bilder.py` | Bauen `koerper/` aus den MakeHuman-Dateien |
| `js/scan.js`, `css/scan.css` | Scan: Kamera, Rückseite, Nachbessern, Farbabgleich, Vorschau |
| `js/scan-arbeiter.js`, `js/freistellen.js`, `js/auffrischen.js`, `js/bildkern.js` | Rechnet im Hintergrund: Maske, Kleidungsart, Falten und Schatten, Umriss |
| `js/anzeige.js` | 2D-Anzeigebild: symmetrisch in Form ziehen, glätten, weich beleuchten |
| `js/relief.js` | Räumliche Vorschau direkt aus dem Scan |
| `js/sicherung.js` | Erinnerung an die Sicherung. Neue Daten in der Sicherung gehören auch dort in `DRIN` |
| `js/foto.js` | Einfaches Freistellen als Ersatz, wenn das Modell nicht startet |
| `js/koerperscan.js`, `js/koerper-arbeiter.js` | Körperscan: Anleitung, Kamera, Ergebnis. Bilder nur im Arbeitsspeicher |
| `js/koerperblick.js`, `js/koerpermass.js` | Person finden, Haltung prüfen, Umriss, Masse |
| `js/ablage3d.js` | Platz neben dem Schrank für Getragenes und Wäsche. Hingeworfene Kleider fallen als Tuch und verformen das fertige Modell |
| `js/schrankdesign.js` | Materialien, Türen, Griffe, Raum, Aufteilungen und Stile als Listen, Prüfung und kleine Zeichnung |
| `js/schrankbau.js`, `css/schrank.css` | «Schrank einrichten» mit Vorschau in 3D |
| `js/oberflaeche.js` | Gezeichnete Oberflächen für Möbel, Wände und Böden |
| `js/regler.js` | Schieber mit Zahlenfeld |
| `js/kalender.js`, `js/reise.js` | Regeln für Kalender (geplant, getragen) und Packliste, ohne Oberfläche |
| `js/planer.js`, `css/planer.css` | Oberfläche für Kalender und Reisen im Reiter «Looks» |
| `js/wissen.js`, `js/wissen-stoffe.js`, `js/wissen-stuecke.js`, `js/wissen-stil.js` | Wissensdatenbank: 252 eigene Artikel, Suche, Zuordnung zu Kleidungsstücken |
| `js/wissen-werte.js` | Auswertbare Werte daraus: Wärme, Nässe und Eleganz der Stoffe, Styles, Regeln |
| `js/wissen-seite.js`, `css/wissen.css`, `js/wissen3d.js` | Seite und Artikel, gerechnete 3D-Modelle dazu |
| `js/schrank3d.js`, `js/avatar3d.js`, `js/szene.js` | Schrank, Figur mit Kleidern, gemeinsame 3D-Teile |
| `js/einlesen.js` | Private Datei, gesicherte Produktseiten, Strichcode im Foto |

## Körperscan

Zwei Aufnahmen, von vorne und von der Seite. Das Pose-Modell liefert Haltung und grobe Maske, daraus wird ein feiner Umriss. Umfang = Ellipse aus Breite und Tiefe mal Formfaktor (`FAKTOR` in `js/koerpermass.js`).

Regeln, die `test/koerper.test.cjs` prüft: Bilder werden nie gespeichert, nie zur Datei und nie übertragen. Der Speicher geht an den Arbeiter über, wird dort nach dem Auslesen überschrieben, und der Arbeiter wird nach dem Ergebnis, bei Abbruch und bei Fehlern beendet. Gespeichert werden nur Masse, und erst nach «Übernehmen». `index.html` erlaubt der Seite per Content-Security-Policy ausser dem Wetterdienst (Open-Meteo) keine fremden Adressen.

Genauigkeit der Rechnung an Umrissen von 249 Personen mit 3D-vermessenen Massen (Datensatz BodyM, CC BY-NC 4.0, nur zum Prüfen verwendet, nicht enthalten): Abweichung im Median 2 bis 4 cm bei Brust, Taille und Hüfte, bei 9 von 10 Personen unter 6 bis 9 cm.

Tests: `node --test test/koerpermass.test.mjs`, `node test/koerper.test.cjs`. Beide nutzen die gerechnete Figur. Aufnahmen von Personen gehören nie in dieses Repo.

## Neue Dateien und Updates

**Bei jeder Änderung an Funktionen** in `js/texte.js` Version, Patch Notes, Neuigkeiten, Tutorials und Anleitung nachführen. Patch Notes kurz halten: ein Stichwort pro Neuerung, nichts Internes. Blätter mit einem Tutorial brauchen in `blatt()` einen Namen als drittes Argument.

Neue Dateien in `js/` oder `css/` gehören in die Liste `FILES` in `sw.js`, der Einstieg-Test prüft `js/`. Ändert sich etwas in `lib/` oder `icons/`, dort `VERSION` erhöhen. Ändern sich die Bestimmungen, `FASSUNG` in `js/einstieg.js` erhöhen, dann fragt die App nochmals.

## Wetter

MeteoSchweiz rechnet die Vorhersage (ICON-CH1 und CH2, rund fünf Tage), Open-Meteo liefert sie ohne Schlüssel mit Freigabe für fremde Webseiten. Danach und ausserhalb von Mitteleuropa gilt das Modell `best_match`. Bedingungen: nur nicht kommerziell, weniger als 10'000 Abrufe am Tag, Daten unter CC BY 4.0 mit Quellenangabe in der App. Die Dateien von MeteoSchweiz selbst enthalten alle Orte zusammen und sind für das Handy zu gross (Stundenwerte bis 33 MB je Messgrösse). Landi Wetter hat keine öffentliche Schnittstelle.

## Neuer Schnitt

Eintrag in `js/sammlung.js` ergänzen, dann `node tools/vorlagen-bauen.mjs <id>`. Das rechnet den Faltenwurf und legt `vorlagen/<id>.bin` ab. Danach `node tools/anziehen.mjs <id>` für den Sitz an der Figur (`getragen/<id>.bin`), auch wenn sich ein Schnitt ändert. Hat ein Eintrag denselben Umriss wie ein anderer, reicht `netz: '<id>'`, dann entfällt dieser Schritt. Schuhe und Accessoires in `js/sammlung-zubehoer.js` brauchen ihn auch nicht. Stil und Damen/Herren trägt man in `js/sammlung-stil.js` ein; ein Modell in `js/sammlung-mehr.js` erbt beides von dem Modell, von dem es abgeleitet ist. Bei Anzügen, Sakkos, Westen und Anzughosen rechnet `strenge` den Stil aus Schnitt, Stoff, Muster und Farbe, das lockerste Merkmal entscheidet. Farben kommen aus der Palette in `js/sammlung-farben.js`; gibt es ein Modell nur in einer Farbe, gehört es dort in `EINE`. Fehlt eine Datei, rechnet die App sie selbst.

## Private Datei

ZIP mit `kleider.json` und `b/<bild>.jpg|png|webp`. Sie gehört nie in dieses Repo.

    {"app":"kleiderschrank","art":"kleider","v":1,"name":"…","kleider":[{"nr":"1234/567/800","ean":"","marke":"","name":"","typ":"hemd","farbe":"#336699","groesse":"M","preis":"39.90","material":"","pflege":"","link":"https://…","bild":"b/x.jpg"}]}

## Regeln für dieses Repo

- Keine Bilder, Texte oder Daten von Händlern und Marken, keine persönlichen Daten.
- Neue Bibliotheken und Modelle nur mit MIT-, BSD-, Apache- oder CC0-Lizenz, Lizenztext in `lib/` oder beim Modell.

## Rechte

© 2026 @zaddyp, alle Rechte vorbehalten. Schnitte, Stoffe, Muster und 3D-Modelle der Sammlung sind mit eigenem Code gerechnet, ohne fremde Modelle, Fotos oder Texturen. Körper, Haut und Frisuren der Figur beruhen auf MakeHuman (CC0, `koerper/LIZENZ.md`). Enthalten ist three.js r170 mit OrbitControls (MIT), Lizenztext in `lib/three.LICENSE`. Für den Scan: ONNX Runtime Web 1.20.1 (MIT, `lib/ort/`) und U²-Netp (Apache-2.0, `lib/modell/HERKUNFT.md`). Für den Körperscan: MediaPipe Pose Landmarker (Apache-2.0, `lib/pose/HERKUNFT.md`).
