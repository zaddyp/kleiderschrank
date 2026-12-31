# Herkunft und Lizenz

Körpernetz, Körperformen, Augen, Brauen, Wimpern, Hauttexturen und Frisuren in diesem Ordner stammen aus MakeHuman. Alle Vorlagen stehen unter **CC0 1.0** (Verzicht auf alle Rechte, https://creativecommons.org/publicdomain/zero/1.0/deed.de). Sie dürfen frei genutzt, verändert und weitergegeben werden, auch ohne Namensnennung.

| Was | Quelle | Urheber |
| --- | --- | --- |
| Körpernetz, Formen, Gelenke und Gewichte | MPFB2, Ordner `src/mpfb/data`, https://github.com/makehumancommunity/mpfb2 | MakeHuman, freigegeben im September 2020 durch Data Collection AB, Joel Palmius und Jonas Hauquier |
| Haut, Augen, Brauen, Wimpern, Frisuren `short*`, `bob*`, `long01`, `ponytail01`, `braid01`, `afro01` | npm-Paket `ara3d-data` 1.4.0 (CC0-1.0) mit den MakeHuman-Dateien | wie oben |
| Frisuren `toigo_*` | Sammlung der MakeHuman-Community | Margaret Toigo |
| Frisur `rehmanpolanski_*` | Sammlung der MakeHuman-Community | RehmanPolanski |

Programmcode von MakeHuman oder MPFB ist nicht enthalten.

## Was geändert wurde

`tools/koerper-bauen.py` nimmt nur die benötigten Formen, stellt die Figur in eine ruhige Haltung, glättet Brust und Schritt neutral und packt alles in `*.bin`. `tools/koerper-bilder.py` verkleinert die Texturen, hellt sie auf und speichert sie als WebP. Für die Haare liest es aus den Bildern die Richtung der Strähnen und rechnet daran entlang eigene feine Haare; Rötungen und Randmarken der Hauttexturen sind geglättet. `tools/koerper-zuege.json` mischt aus den Einzelzielen von MPFB2 ruhige Standardzüge für Frau und Mann, die niemandem nachempfunden sind. Die Masken für Lippen, Nägel und Ohren stammen ebenfalls aus MPFB2 (`textures/mpfb_*.jpg`, CC0). Unterwäsche, Hautlicht und Anpassung an die Körpermasse rechnet die App selbst.
