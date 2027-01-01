// Versionsverlauf, Neuigkeiten, Tutorials und Anleitung.
// Bei jeder neuen Funktion hier VERSION, NEWS, VERLAUF, TUTORIALS und ANLEITUNG nachführen.
export const VERSION = '1.16';

/** Patch Notes, neuste Version zuoberst: höchstens vier Stichworte pro Version, nur was neu ist */
export const VERLAUF = [
  { v: '1.16', d: '1. Januar 2027', t: ['Wettervorhersage für deinen Ort', 'Looks nach Wetter, Jahreszeit und Stil, mit Begründung', 'Vorschläge für Damen oder Herren', 'Wetter im Look-Kalender und Tipps, was im Schrank fehlt'] },
  { v: '1.15', d: '1. Januar 2027', t: ['Anprobezimmer mit Spiegel und sechs Räumen', 'Neun Posen, und Ärmel sitzen sauber unter Westen', 'Masse auch als Zahl eingeben, Figur bleibt sichtbar', 'Haare, Haut und Augen übersichtlicher'] },
  { v: '1.14', d: '1. Januar 2027', t: ['Wissensdatenbank mit 252 Artikeln', 'Zu jedem Artikel ein 3D-Modell', 'Passende Artikel bei jedem Stück'] },
  { v: '1.13', d: '1. Januar 2027', t: ['Kleiderständer oder Stuhl für Getragenes', 'Wäschekorb oder Kleiderberg für die Wäsche', 'Zähler seit der letzten Wäsche'] },
  { v: '1.12', d: '1. Januar 2027', t: ['Kalender für geplante und getragene Looks', 'Reisen mit Packliste aus deinen Looks'] },
  { v: '1.11', d: '1. Januar 2027', t: ['Sammlung mit 755 Stücken und 104 Stoffen', 'Stile neu zugeordnet, auch bei den Anzügen', 'Farben pro Modell', 'Filter für Damen und Herren'] },
  { v: '1.10', d: '1. Januar 2027', t: ['Erinnerung an die Sicherung'] },
  { v: '1.9', d: '1. Januar 2027', t: ['Schrank neu planen: Vorlagen, Masse, Fächer, Türen und Raum', 'Über 40 Materialien und Farben, 12 Stile', 'Platz für neue Kleider automatisch oder von Hand', 'Testschrank mit dem ganzen Verzeichnis'] },
  { v: '1.8', d: '1. Januar 2027', t: ['Kurze Tutorials zu jeder Funktion', 'Anleitung mit Suche', 'Patch Notes und Neuigkeiten'] },
  { v: '1.7', d: '31. Dezember 2026', t: ['Körperscan für die eigene Figur', 'Zwei neue Standardfiguren'] },
  { v: '1.6', d: '31. Dezember 2026', t: ['Figur nach deinen Massen', 'Kleider fallen am Körper wie echter Stoff', 'Krawatten und Fliegen in allen Farben und Mustern'] },
  { v: '1.5', d: '31. Dezember 2026', t: ['Kleider für Business, Business Casual und Smart Casual', '17 ganze Anzüge', 'Sammlung nach Stil filtern'] },
  { v: '1.4', d: '31. Dezember 2026', t: ['App installieren, auch ohne Internet nutzbar', 'App-Icon, auch selbst gestaltet', 'Einführung beim ersten Start'] },
  { v: '1.3', d: '31. Dezember 2026', t: ['Anzeigebild wie im Onlineshop', 'Kapuzen beim Scan'] },
  { v: '1.2', d: '31. Dezember 2026', t: ['Realistische Kleider in 3D', 'Sammlung mit Schnitten, Stoffen und Mustern'] },
  { v: '1.1', d: '31. Dezember 2026', t: ['Kleider mit der Kamera scannen'] },
  { v: '1.0', d: '31. Dezember 2026', t: ['Erste Version mit 3D-Schrank, Looks und Anprobe', 'Private Datei, Produktseiten und Strichcodes einlesen', 'Sicherung'] },
];

/** Erscheint nach einem Update einmal. go: Reiter oder Blatt zum Ausprobieren */
export const NEWS = [
  { v: '1.16', ic: 'M7.500 14.500h9.300a3.800 3.800 0 0 0 .4-7.600 5.500 5.500 0 0 0-10.700 1.200 3.300 3.300 0 0 0 1 6.400zM8.500 17.500l-1 3M12.500 17.500l-1 3M16.500 17.500l-1 3', t: 'Looks nach Wetter', x: 'Wähle deinen Ort, und die Vorschläge richten sich nach der Vorhersage. Dazu siehst du, warum ein Look passt.', go: 'looks', b: 'Zu den Looks' },
  { v: '1.15', ic: 'M7 21V8a5 5 0 0 1 10 0v13zM5 21h14M10 12l3-3M10 16l5-5', t: 'Anprobezimmer', x: 'Im Spiegel siehst du dich auch von hinten. Wähle dazu einen von sechs Räumen.', go: 'anprobe', b: 'Zur Anprobe' },
  { v: '1.15', ic: 'M12 8l-.5 7M11.500 15l4 3 1 4M11.500 15l-2 4-3.500 1.500M12 9l-3.500 3-.5 2.500M12 9l3 3 2.500-.5M14 4.500a2 2 0 1 1-4 0a2 2 0 0 1 4 0z', t: 'Posen', x: 'Deine Figur läuft, sitzt oder steht lässig da, und die Kleider bewegen sich mit.', go: 'anprobe', b: 'Zur Anprobe' },
  { v: '1.14', ic: 'M12 6.500C10 4.800 7 4.500 3.500 5v13.500c3.500-.5 6.500-.2 8.500 1.500 2-1.700 5-2 8.500-1.500V5c-3.500-.5-6.500-.2-8.500 1.500zM12 6.500V20', t: 'Wissensdatenbank', x: 'Stoffe, Kleidungsstücke, Styles, Do’s & Don’ts und Pflege, zu jedem Artikel mit drehbarem 3D-Modell. Du findest sie oben rechts.', go: 'wissen', b: 'Zum Wissen' },
  { v: '1.13', ic: 'M5 9h14l-1.500 11h-11zM3.500 9h17M8 9c0-3 1.500-5 4-5s4 2 4 5M9.500 12.500v4M14.500 12.500v4', t: 'Getragen und Wäsche', x: 'Neben dem Schrank stehen jetzt ein Kleiderständer für Getragenes und ein Wäschekorb. «Heute getragen» hängt deine Kleider von selbst dorthin.', go: 'schrank', b: 'Zum Schrank' },
  { v: '1.12', ic: 'M4 6h16v14H4zM4 10h16M8 3.500V7M16 3.500V7M8.500 15l2.500 2.500 4.500-4.500', t: 'Look-Kalender', x: 'Plane, was du wann anziehst, und sieh nach, was du wann getragen hast.', go: 'kalender', b: 'Zum Kalender' },
  { v: '1.12', ic: 'M5 8h14v12H5zM9 8V4h6v4M9 12v4M15 12v4', t: 'Reisen und Packliste', x: 'Verteile Looks auf die Reisetage. Die App schreibt die Packliste, und du hakst ab.', go: 'reisen', b: 'Zu den Reisen' },
  { v: '1.11', ic: 'M8.500 4l-5.500 3 2 4.500 2-.8V20h10v-9.300l2 .8 2-4.500L15.500 4a3.500 3.500 0 0 1-7 0z', t: 'Grössere Sammlung', x: '755 Stücke aus 104 Stoffen. Unter dem Bild siehst du, in wie vielen Farben es ein Modell gibt, und bei Anzügen, zu welchem Stil deine Auswahl passt.', go: 'fundus', b: 'Zur Sammlung' },
  { v: '1.10', ic: 'M12 4v11M7 10l5 5 5-5M5 20h14', t: 'Erinnerung an die Sicherung', x: 'Die App meldet sich, wenn neue Kleider nur auf diesem Gerät liegen. Wie oft, bestimmst du unter «Mehr».', go: 'mehr', b: 'Zur Sicherung' },
  { v: '1.9', ic: 'M4 3h16v17H4zM12 3v17M9.500 11v2M14.500 11v2M6 20v1.500M18 20v1.500', t: 'Dein Schrank, neu geplant', x: 'Wähle eine Aufteilung, gib Masse genau ein und gestalte Holz, Türen, Griffe, Wand und Boden. Du siehst jede Änderung sofort.', go: 'einrichten', b: 'Schrank einrichten' },
  { v: '1.9', ic: 'M12 9V7.500a2 2 0 1 0-2-2M12 9l9 7.500c.8.700.4 1.500-.6 1.500H3.600c-1 0-1.400-.8-.6-1.500z', t: 'Testschrank', x: 'Unter «Mehr» füllst du den Schrank mit allen Stücken aus dem Verzeichnis und probierst sie an. Deine eigenen Kleider bleiben unverändert.', go: 'mehr', b: 'Zu den Einstellungen' },
  { v: '1.8', ic: 'M8 5l11 7-11 7z', t: 'Tutorials', x: 'Beim ersten Benutzen zeigt dir ein kurzes Tutorial, wie eine Funktion geht. Alle findest du unter «Mehr».', go: 'tutorials', b: 'Zu den Tutorials' },
  { v: '1.8', ic: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', t: 'Anleitung', x: 'Alles zum Nachlesen, mit Suche. Die Patch Notes zeigen dir, was in welcher Version neu ist.', go: 'anleitung', b: 'Zur Anleitung' },
  { v: '1.7', ic: 'M14.300 5a2.300 2.300 0 1 1-4.600 0a2.300 2.300 0 0 1 4.600 0zM7 10.500c3-1.500 7-1.500 10 0M9 10v5l1 6M15 10v5l-1 6M9 15h6', t: 'Körperscan', x: 'Zwei Aufnahmen genügen, und die Figur übernimmt deine Masse. Die Bilder werden nie gespeichert.', go: 'anprobe', b: 'Zur Anprobe' },
  { v: '1.5', ic: 'M8.500 4l-5.500 3 2 4.500 2-.8V20h10v-9.300l2 .8 2-4.500L15.500 4a3.500 3.500 0 0 1-7 0z', t: 'Anzüge und Business', x: 'Ganze Anzüge kommen mit einem Tipp in den Schrank und stehen gleich als Look bereit.', go: 'fundus', b: 'Zur Sammlung' },
];

/** Kurze Tutorials, einmal beim ersten Benutzen: [Ort, Element, Titel, Text, darf hier enden] (siehe tutorial.js). Der erste Ort ist ein Reiter. braucht: erst mit Kleidern im Schrank */
export const TUTORIALS = [
  { id: 'erfassen', t: 'Stück erfassen', x: 'Vom Scan bis in den Schrank', s: [
    ['schrank', '#fab', 'Neues Stück', 'Tippe auf das Plus.'],
    ['neu', '[data-act=scan]', 'Mit der Kamera', 'Lege das Stück glatt auf einen ruhigen Hintergrund. Die App stellt es frei und zeigt es als 3D-Modell.'],
    ['neu', '#sbody .liste', 'Oder ohne Kamera', 'Nimm ein Foto aus der Mediathek oder einen Schnitt aus der Sammlung. Tippe auf deinen Weg, dann geht es weiter.'],
    ['form', '#e-name', 'Name genügt', 'Alles andere ist freiwillig. Mit dem Preis rechnet die App aus, was das Stück pro Tragen kostet.'],
    ['form', '[data-act=speichern]', 'Speichern', 'Danach hängt oder liegt das Stück in deinem Schrank.']] },
  { id: 'sammlung', t: 'Sammlung nutzen', x: 'Fertige Schnitte und ganze Anzüge', s: [
    ['schrank', '#fab', 'Neues Stück', 'Tippe auf das Plus.'],
    ['neu', '[data-act=fundus]', 'Sammlung öffnen', 'Tippe auf «Aus der Sammlung wählen».'],
    ['fundus', '[aria-label=Stil]', 'Stil wählen', 'Zeigt nur, was zu Business, Business Casual, Smart Casual, Freizeit, Festlich oder Sport passt. Darunter wählst du Damen oder Herren.'],
    ['fundus', '[aria-label=Kategorie]', 'Kategorie wählen', 'Wische seitwärts, um alle zu sehen.'],
    ['fundus', '#sbody .raster .karte', 'Stück antippen', 'Die Punkte unter dem Bild zeigen, in welchen Farben es das Modell gibt. Tippe auf das Stück, das deinem am nächsten kommt.'],
    ['anzug', '[data-act=anzugrein]', 'Ganzer Anzug', 'Passe oben Farbe, Stoff und Muster an. Die Teile kommen einzeln in den Schrank und zusammen als Look.', 1],
    ['form', '.duo:has(#e-stoff)', 'Stoff und Muster', 'Das Bild ändert sich sofort mit. Gib dem Stück noch einen Namen und speichere es.']] },
  { id: 'nummer', t: 'Nummer und Strichcode', x: 'Angaben übernehmen statt tippen', s: [
    ['schrank', '#fab', 'Neues Stück', 'Tippe auf das Plus.'],
    ['neu', '#nr', 'Artikelnummer', 'Sie steht auf der Etikette. Gesucht wird in deiner privaten Datei, die du unter «Mehr» einliest.'],
    ['neu', 'label:has(#fcode)', 'Strichcode', 'Ein Foto des Strichcodes genügt, wenn das Stück in deiner privaten Datei steht.'],
    ['neu', '#sbody label:has(#fseite)', 'Produktseite', 'Sichere die Seite eines Shops im Browser und lies sie hier ein. Bild, Preis und Nummer kommen mit.']] },
  { id: 'schrank', t: 'Schrank einrichten', x: 'Vorlagen, Masse, Fächer und Design', s: [
    ['schrank', '.blick', 'Fach ansehen', 'Tippe auf ein Fach, um näher heranzugehen. Ein Tipp auf ein Kleid zeigt, was es ist.'],
    ['schrank', '[data-act=einrichten]', 'Umbauen', 'Tippe auf «Einrichten».'],
    ['einrichten', '.reiter [data-id=vorlagen]', 'Vorlagen', 'Beginne mit einer fertigen Aufteilung oder einem Stil. Das Bild oben zeigt sofort, wie es aussieht.'],
    ['einrichten', '.reiter [data-id=masse]', 'Masse', 'Stell Breite, Höhe und Tiefe mit dem Schieber ein oder tippe die Zahl.'],
    ['einrichten', '.reiter [data-id=faecher]', 'Fächer', 'Wähle für jedes Fach Art und Breite, verschiebe es oder füge eines hinzu. Du kannst ein Fach auch im Bild antippen.'],
    ['einrichten', '.reiter [data-id=design]', 'Design', 'Material und Farbe für aussen, innen und Türen, dazu Griffe und Licht. Wand und Boden stehen unter «Raum».'],
    ['einrichten', '[data-act=ssichern]', 'Übernehmen', 'Die App räumt deine Kleider neu ein.']] },
  { id: 'finden', t: 'Kleider finden', x: 'Suchen, filtern und sortieren', braucht: 1, s: [
    ['kleider', '#suche', 'Suchen', 'Gib Name, Marke oder Nummer ein.'],
    ['kleider', 'main .chips', 'Filtern', 'Zeig nur eine Art oder was gerade in der Wäsche ist.'],
    ['kleider', '#sort', 'Sortieren', '«Selten getragen» zeigt dir vergessene Stücke, «Teuer pro Tragen» deine teuersten.']] },
  { id: 'tragen', t: 'Tragen und waschen', x: 'Was ein Stück pro Tragen kostet', braucht: 1, s: [
    ['kleider', '.karte', 'Stück öffnen', 'Tippe auf ein Kleidungsstück.'],
    ['stueck', '[data-act=getragen]', 'Heute getragen', 'Zählt einmal pro Tag und steht danach im Kalender. Das Stück hängt dann auf dem Kleiderständer neben dem Schrank.'],
    ['stueck', '#sbody .orte', 'Wo ist es?', 'Hier verschiebst du das Stück zwischen Schrank, Getragen und Wäsche. Aus der Wäsche wird nichts vorgeschlagen.'],
    ['stueck', '#sfach', 'Platz im Schrank', 'Die App räumt von selbst ein. Hier wählst du ein festes Fach oder nimmst das Stück aus dem Schrank.'],
    ['stueck', '[data-act=edit]', 'Bearbeiten', 'Hier änderst du Angaben oder scannst das Stück neu.']] },
  { id: 'looks', t: 'Look zusammenstellen', x: 'Vorschlag oder selbst gewählt', braucht: 1, s: [
    ['looks', '.wort, .wetter', 'Wetter', 'Wähle deinen Ort. Danach tippst du auf einen Tag, und der Vorschlag passt zur Vorhersage.'],
    ['looks', '.vor .duo', 'Vorschlag', 'Wähle Anlass und ob es Mode für Damen oder Herren sein soll. Die App stellt etwas Passendes aus deinem Schrank zusammen.'],
    ['looks', '[data-act=lookneu]', 'Selbst zusammenstellen', 'Tippe auf «Look erstellen».'],
    ['look', '#sbody .kurz', 'Teile wählen', 'Tippe an, was zusammengehört. Weiter unten stehen die anderen Arten.'],
    ['look', '#lgrund', 'Farben', 'Hier steht, ob die Farben zusammenpassen.'],
    ['look', '[data-act=lsichern]', 'Sichern', 'Dein Look steht danach unter «Meine Looks».']] },
  { id: 'kalender', t: 'Look-Kalender', x: 'Planen und festhalten, was du trägst', braucht: 1, s: [
    ['looks', '[data-act=unter][data-id=kalender]', 'Kalender öffnen', 'Tippe auf «Kalender».'],
    ['kalender', '.legende', 'Monat', 'Eine feste Linie bedeutet getragen, eine gestrichelte geplant.'],
    ['kalender', '.tagz.jetzt', 'Tag antippen', 'Tippe auf einen Tag.'],
    ['tag', '#sbody .fuss', 'Eintragen', 'Ab heute planst du Looks. Für heute und frühere Tage trägst du ein, was du getragen hast.']] },
  { id: 'reise', t: 'Reise packen', x: 'Packliste aus deinen Looks', braucht: 1, s: [
    ['looks', '[data-act=unter][data-id=reisen]', 'Reisen öffnen', 'Tippe auf «Reisen».'],
    ['reisen', '[data-act=reiseneu]', 'Reise erfassen', 'Tippe auf «Reise erfassen».'],
    ['reiseform', '#sbody .duo:has(#r-von)', 'Wann?', 'Gib Ziel und Daten ein. Danach bekommt jeder Tag einen Look, und daraus entsteht die Packliste.']] },
  { id: 'anprobe', t: 'Anprobieren', x: 'Kleider, Pose und Raum', braucht: 1, s: [
    ['anprobe', '.teile [data-id=kleider]', 'Anziehen', 'Tippe auf «Kleider» und dann auf ein Stück, um es anzuziehen. Ein zweiter Tipp zieht es wieder aus.'],
    ['anprobe', '.teile [data-id=pose]', 'Pose', 'Hier läuft, sitzt oder steht deine Figur, und die Kleider bewegen sich mit.'],
    ['anprobe', '.teile [data-id=raum]', 'Raum', 'Wähle die Umgebung. Im Spiegel siehst du dich von hinten.'],
    ['anprobe', '#b3d .eck', 'Ausziehen', 'Damit beginnst du von vorne. Gefällt dir etwas, sicherst du es unter «Kleider» als Look.']] },
  { id: 'figur', t: 'Figur anpassen', x: 'Scannen oder von Hand einstellen', s: [
    ['anprobe', '.teile [data-id=figur]', 'Figur', 'Tippe auf «Figur». Die Ansicht oben bleibt sichtbar, so siehst du jede Änderung.'],
    ['anprobe', '[data-act=koerperscan]', 'Körper scannen', 'Zwei Aufnahmen ergeben deine Masse. Die Bilder bleiben auf dem Gerät und werden danach gelöscht.', 0, 'figur'],
    ['anprobe', '.mass:has(#k-groesse)', 'Masse', 'Zieh am Schieber oder tippe auf die Zahl und gib sie ein.', 0, 'figur'],
    ['anprobe', '[data-act=standard]', 'Standardmasse', 'Setzt übliche Masse für Frau oder Mann. Haare, Haut und Augen wählst du weiter unten.', 0, 'figur']] },
  { id: 'wissen', t: 'Wissen nachschlagen', x: 'Stoffe, Styles, Do’s & Don’ts', s: [
    ['wissen', '#wsuche', 'Suchen', 'Gib einen Stoff, ein Kleidungsstück oder ein Stichwort wie «Motten» ein.'],
    ['wissen', '#wliste button', 'Stöbern', 'Oder wähle einen Bereich und tippe auf einen Artikel.'],
    ['artikel', '#w3d', '3D-Modell', 'Ziehe, um es zu drehen. Gibt es mehrere Ansichten, wechselst du darunter.']] },
  { id: 'sichern', t: 'Sicherung', x: 'Daten speichern und einlesen', s: [
    ['mehr', '[data-act=sichern]', 'Sicherung speichern', 'Alles liegt nur auf diesem Gerät. Leg die Datei ausserhalb davon ab, zum Beispiel in einer Cloud.'],
    ['mehr', 'label:has(#erinnern)', 'Erinnern', 'Die App meldet sich, wenn seit der letzten Sicherung etwas dazugekommen ist. Hier wählst du, wie oft.'],
    ['mehr', 'label:has(#fsich)', 'Sicherung einlesen', 'Damit holst du alles zurück, auch auf einem neuen Gerät.']] },
];

/** [Titel, Absätze, passende Tutorials] */
export const ANLEITUNG = [
  ['Erste Schritte', ['Der Schrank enthält am Anfang erfundene Beispiele. Unter «Kleider» entfernst du sie mit einem Tipp.', 'Erfasse dann dein erstes Stück mit dem Plus. Beim ersten Benutzen einer Funktion zeigt dir ein kurzes Tutorial, wie sie geht. Unter «Mehr» bei «Tutorials» schaltest du das aus.'], ['erfassen']],
  ['Kleider scannen', ['Lege das Stück glatt und ganz sichtbar auf einen ruhigen, andersfarbigen Hintergrund und halte die Kamera gerade darüber. Ein Foto aus der Mediathek geht ebenso.', 'Nach der Aufnahme wechselst du zwischen Foto, «Wie neu», Anzeigebild und 3D. Stimmt der Rand nicht, tippe auf «Nachbessern». Stimmt die Farbe nicht, tippe auf «Farbe abgleichen».', 'Für eine echte Rückseite brauchst du eine zweite Aufnahme. Die Wölbung in 3D ist geschätzt.', 'Beim ersten Mal lädt die App einige Megabyte. Danach läuft der Scan auch ohne Internet.'], ['erfassen']],
  ['Sammlung und Anzüge', ['In der Sammlung findest du fertige Schnitte für Kleider, Schuhe und Accessoires. Farbe, Stoff und Muster stellst du danach selbst ein.', 'Steht auf der Karte «4 Farben», gibt es das Modell in vier fertigen Farben. Beim Öffnen tippst du die gewünschte an, oder du mischst eine eigene.', 'Der Stil richtet sich nach Schnitt, Stoff, Muster und Farbe. Das lockerste Merkmal entscheidet: Ein Anzug aus dunkler Schurwolle ist Business, derselbe Anzug aus Leinen Smart Casual. Ein Smoking gehört zu Festlich.', 'Ein Anzug kommt in einzelnen Teilen in den Schrank und zusätzlich als Look.', 'Bei den Krawatten wählst du zuerst Form und Muster, dann die Farbe.'], ['sammlung']],
  ['Nummer, Strichcode und Produktseite', ['Nummer und Strichcode sucht die App nur in deiner privaten Datei. Ohne diese Datei kannst du die Nummer trotzdem beim Stück speichern.', 'Eine Produktseite sicherst du in Chrome als MHTML oder in Safari als Webarchiv und liest sie beim Erfassen ein. Prüfe die Angaben danach kurz.'], ['nummer']],
  ['Private Datei', ['Die private Datei ist eine ZIP mit Bildern und Angaben zu deinen Kleidern. Du liest sie unter «Mehr» ein.', 'Sie bleibt auf diesem Gerät und fehlt in der Sicherung. Löschst du sie, bleiben übernommene Kleider im Schrank.', 'Zum Ausprobieren gibt es unter «Mehr» erfundene Einträge.'], ['nummer']],
  ['Schrank', ['Ziehe, um den Schrank zu drehen, und tippe auf ein Kleid, um es zu öffnen. Die Knöpfe oben führen zu den einzelnen Fächern.', 'Unter «Einrichten» wählst du eine Vorlage oder planst selbst: Masse in cm, bis zu acht Fächer, Türen, Material, Griffe, Licht, Wand und Boden.', 'Hat der Schrank Türen, öffnest und schliesst du sie mit dem Türknopf oder mit einem Tipp auf die Tür.', 'Die App räumt von selbst ein. Willst du jedes neue Stück selbst zuweisen, schalte unter «Mehr» das automatische Einräumen aus. Im Stück änderst du den Platz jederzeit.', 'In der Anprobe und bei den Looks stehen nur eingeräumte Kleider. Der Testschrank unter «Mehr» stellt zum Ausprobieren alle Stücke aus dem Verzeichnis dazu.', 'Passt nicht alles sichtbar hinein, zeigt ein Knopf unten die nächsten Stücke. Unter «Mehr» schaltest du auch das Einräumen beim Start aus.'], ['schrank']],
  ['Kleider verwalten', ['Suche nach Name, Marke oder Nummer, filtere nach Art und sortiere zum Beispiel nach «Selten getragen».', 'Im Stück tippst du auf «Heute getragen» oder wählst, wo es ist: im Schrank, getragen oder in der Wäsche. Kosten pro Tragen siehst du, sobald ein Preis eingetragen ist.', 'Gelöscht? Gleich danach holt «Rückgängig» das Stück zurück.'], ['finden', 'tragen']],
  ['Getragen und Wäsche', ['Neben dem Schrank ist Platz für Getragenes und für die Wäsche. Die Knöpfe «Getragen» und «In der Wäsche» führen dorthin, ein Tipp auf Ständer oder Korb öffnet die Liste.', '«Heute getragen» hängt Kleider auf den Kleiderständer und legt Socken und Unterwäsche in die Wäsche. Schuhe und Accessoires bleiben im Schrank.', 'Die App zählt, wie oft du ein Stück seit der letzten Wäsche getragen hast. Mit «Alles ist sauber» kommt die ganze Wäsche zurück in den Schrank.', 'In der Liste wählst du auch, ob dort ein Kleiderständer oder ein Stuhl steht und ob die Wäsche im Korb oder auf einem Kleiderberg liegt.'], ['tragen']],
  ['Looks', ['Der Vorschlag richtet sich nach Anlass, Wetter, Jahreszeit und Stil. Unter dem Titel steht, warum die Teile zusammenpassen. Lange nicht Getragenes kommt eher dran.', '«Mode für» richtet sich zuerst nach dem Körperbau deiner Figur. Für wen ein einzelnes Stück ist, kannst du beim Bearbeiten ändern.', 'Zuunterst stehen Stücke, die zu vielem passen, was du schon hast. Was dich nicht interessiert, blendest du aus.', 'Eigene Looks stellst du mit «Look erstellen» zusammen oder sicherst sie aus der Anprobe.'], ['looks']],
  ['Kalender', ['Den Kalender findest du unter «Looks». Hast du einen Ort gewählt, steht bei den nächsten Tagen die Vorhersage. Tippe auf einen Tag, um einen Look zu planen oder einzutragen, was du getragen hast. Auch frühere Tage lassen sich nachtragen.', '«Heute getragen» beim Stück und in der Anprobe schreibt ebenfalls in den Kalender. Jedes Stück zählt pro Tag einmal. Entfernst du es an einem Tag, sinkt auch die Zahl beim Stück.', 'Liegt ein Teil eines geplanten Looks in der Wäsche, steht das beim Tag.'], ['kalender']],
  ['Reisen und Packliste', ['Erfasse unter «Looks» bei «Reisen» Ziel und Daten. Die Looks der Reise stehen auch im Kalender.', '«Alle Tage füllen» nimmt gespeicherte Looks, die zu Wetter und Anlass passen, und wählt so, dass du wenig mitnimmst.', 'Die Packliste nennt jedes Stück einmal, dazu Grundlagen wie Unterwäsche und Ladegerät. Du ergänzt Eigenes, entfernst Unnötiges und hakst ab.'], ['reise']],
  ['Wetter', ['Im Reiter «Looks» wählst du einen Ort von Hand oder gibst deinen Standort frei. Ein Tipp auf einen Tag ändert den Vorschlag, ein Tipp auf den Ort zeigt die Stunden und die ganze Woche.', 'Die Vorhersage rechnet MeteoSchweiz, geholt wird sie bei Open-Meteo. Nach rund fünf Tagen und im Ausland kommen andere Modelle dazu. Die Werte können leicht von der MeteoSchweiz-App abweichen.', 'Der Wetterdienst erhält nur den gesuchten Ort und deine IP-Adresse. Ohne Internet gilt die letzte Vorhersage.'], ['looks']],
  ['Anprobe', ['Tippe Kleider an, um sie der Figur anzuziehen. Ein neues Stück ersetzt das bisherige an derselben Stelle.', 'Unter «Pose» wählst du die Haltung, unter «Raum» das Anprobezimmer. Im Spiegel siehst du dich von hinten.', 'Die Anprobe zeigt Farbe, Länge und Kombination. Welche Grösse du brauchst, zeigt sie nicht.'], ['anprobe']],
  ['Eigene Figur und Körperscan', ['In der Anprobe unter «Figur» stellst du Masse und Aussehen ein, mit dem Schieber oder als Zahl. «Standardmasse» setzt übliche Masse.', 'Unter «Weitere Masse» passt du Hals, Arme und Beine an. Ohne eigene Zahl rechnet die App sie aus den anderen Massen.', 'Der Körperscan braucht zwei Aufnahmen, von vorne und von der Seite, am besten in enger Kleidung. Die Umfänge liegen meist zwei bis vier Zentimeter neben dem Massband, manchmal auch mehr.', 'Die Aufnahmen werden nie gespeichert. Es bleiben nur die Masse, die du übernimmst. Fotos aus deiner Mediathek musst du dort selbst löschen.'], ['figur']],
  ['Wissen', ['Oben rechts öffnet «Wissen» Artikel zu Stoffen, Kleidungsstücken, Mustern, Styles, Do’s & Don’ts und Pflege. Die Suche findet auch Wörter im Text.', 'Im Blatt eines Kleidungsstücks führt «Wissen dazu» direkt zu Art, Stoff und Muster. Umgekehrt zeigt ein Artikel, was davon in deinem Schrank liegt.', 'Bei den Do’s & Don’ts wechselst du zwischen «Besser so» und «Lieber nicht». Die Regeln sind Orientierung, kein Gesetz.'], ['wissen']],
  ['App installieren', ['Unter «Mehr» zeigt «App installieren» die Schritte für dein Gerät. Nach dem ersten Öffnen startet die App auch ohne Internet.', 'Wähle Icon und Name vorher, denn eine schon installierte App übernimmt ein neues Icon nicht.', 'Auf dem iPhone hat die installierte App einen eigenen Speicher. Speichere vorher eine Sicherung und lies sie dort ein.'], ['sichern']],
  ['Sicherung und Datenschutz', ['Alles liegt nur auf diesem Gerät. Speichere unter «Mehr» regelmässig eine Sicherung und leg die Datei ausserhalb des Geräts ab.', 'Die App erinnert dich daran, sobald zehn neue Stücke dazugekommen sind oder der gewählte Abstand um ist. «Später» schiebt den Hinweis drei Tage auf. Ob die Datei wirklich gespeichert ist, kann die App nicht prüfen.', 'Beim Einlesen werden gleiche Einträge ersetzt, andere bleiben. Schrank und Figur kommen aus der Sicherung.', 'Es gibt kein Konto, keine Werbung und keine Auswertung. Nur für das Wetter fragt die App einen fremden Dienst, und nur wenn du einen Ort gewählt hast. Der Ort ist nicht in der Sicherung.'], ['sichern']],
];
