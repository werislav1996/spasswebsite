# Treppen, Sicht und Sprungkollision · #05 und #06

Grundlage ist `a550161c706fd8f183865c44d24324eeb6b47d14`. Die Nachmessung umfasst die gemeinsam überarbeitete Spielkopie auf `fehldruck/leveldesign-2312` vor dem Abschlusscommit. Kapitelnummern folgen dem Menü. Ab Adlerauge weichen die internen Nummern davon ab.

## Vier gezielt untersuchte Stellen

| Kapitel | Ausgangsstand in Metern | Nach der Korrektur | Spielerprobe |
| --- | --- | --- | --- |
| 05 Luzern | 3,48 und 4,00 bei zwei Abfragehöhen am selben Ort | beide 3,48 | Der Standpunkt bleibt auf der Treppenrampe. Der Auslauf zur oberen Querung bleibt offen. |
| 07 Schöllenen | 14,61 und 15,00 bei 87 % der Lauflänge | beide 14,61 | Der ebene Steg beginnt am Podest. Beidseitige Sprünge am Knick, in der Mitte und kurz vor den versetzten Endpfosten landen auf dem Steg oder dem Podest. |
| 09 Réduit | 2,883 und 0,00 beidseits der Aussenkante | unverändert | Beide Körperproben mit Radius 0,32 treffen den Holm. Die letzte Stufe lässt die Abzweigung nach Süden zu. |
| 13 Bern | 14,91 und 12,00 an der Westkante | unverändert | Der Höhenwechsel liegt ausserhalb des geschützten Laufs. Beide Körperproben treffen den Holm. |

Die [acht genauen Koordinaten](tests/level-sprung.mjs) prüfen zunächst nur die Standfläche. Danach folgen 69 Eingabefolgen mit `step`, jeweils bei 30 und 60 Hz sowie mit einem 105-ms-Schritt. Die Starts sind gesetzt, Türen offen und Gegner inaktiv. Die Landung entsteht im Spiel. Die [Referenz](tests/level-sprung-vorher.json) enthält 31 Abweichungen von den neuen Prüfkriterien, darunter 21 seitliche Durchtritte. Im [neuen Lauf](tests/level-sprung.json) blieben alle 69 Proben innerhalb der Vorgaben. Die Zahl der Abweichungen zählt Wiederholungen je Taktung und keine unterschiedlichen Fehlerursachen.

`treffer` hält den ersten tatsächlich positiven Profiltest während der Eingabe mit Körperradius, Höhe, versuchter Position und Zustand vor und nach dem Takt fest. In Réduit und Bern trafen alle 24 seitlichen und diagonalen Proben den Treppenholm. Dreimal stoppte die Treppenplatte den Aufstieg unter dem Lauf. `kontakt` bezeichnet die zusätzliche Umgebungssuche mit Radius 0,48. Das Protokoll trennt Boden, Aufstieg, Fall und Überstieg. Die niedrige Ablage in Réduit lässt sich gewollt übersteigen. Die intakte Kaibrüstung in Luzern bleibt geschlossen.

## Bestand und Prüftiefe

Die [Messmatrix](tests/level-treppen.csv) nennt die Endpunkte, Breiten, Stufenzahlen und Einzelresultate. Bei 151 Läufen wurden 67 Standardtreppen, 75 ortsspezifische Läufe und 9 Läufe aus `stairwork` unterschieden. Zwei der Läufe sind Werkstattgalerien ohne eigene Wegkante.

| Kapitel | Karte | Läufe | zusätzliche Bodenachsen | Besonderheit |
| --- | --- | ---: | ---: | --- |
| 01 Zürich | swiss01 | 13 | 3 | Hausstiegen und schmale Hofanschlüsse |
| 02 Kloten | swiss02 | 14 | 1 | Nordaufgang mit Glaswange |
| 03 Mittelland | swiss03 | 2 | 294 | Werkstattgalerie und geneigte Strassensehnen |
| 04 Meggen | swiss04 | 20 | 5 | Villa und Zwischenpodest zur Liegewiese |
| 05 Luzern | swiss05 | 6 | 4 | Kai und obere Querungen |
| 06 See und Werft | swiss06 | 4 | 2 | West- und Ostlauf des Flugstands |
| 07 Schöllenen | swiss07 | 15 | 17 | Bergungssteg, Galerieeinfahrt und zwei Austritte |
| 08 Adlerauge | swiss13 | 26 | 2 | ausgeschnittene Platte am Viadukt |
| 09 Réduit | swiss08 | 13 | 0 | Wasserwerk, Schaltgang und Kantineneingang |
| 10 Oberalp | swiss09 | 8 | 14 | Glasgang sowie innere und äussere Hoteltreppe |
| 11 Schattenried | swiss10 | 5 | 0 | Wehrsteg und Hangarzugänge |
| 12 Thun | swiss11 | 2 | 1 | Industrieaufgang |
| 13 Bern | swiss12 | 23 | 0 | Seitensteg und Hof |

- `tests/level-treppen.mjs` prüft mit `move` drei Spuren in beiden Richtungen, geduckt, gehend und im Sprint. 2718 Durchgänge erreichten das Ziel. Weitere 2718 Sprünge mit `locomotion` prüften Vorwärtsbewegung, Podestkante, seitlichen und diagonalen Absprung. Alle starteten und landeten. 906 Holmproben und die langen Bewegungsschritte blieben innerhalb der Schutzgrenzen.
- Die 343 weiteren Bodenachsen einschliesslich Brücken und Austritten ergaben 67 914 Höhenproben auf drei Spuren in beiden Richtungen. 48 Flug- und 3 Seilachsen sind nur inventarisiert. Die Höhenproben bilden keine Fahrzeugfahrt ab.
- Die unabhängigen Bestandsprüfungen meldeten 320 Übergänge mit 5760 Durchgängen sowie 724 in beiden Richtungen begehbare Wandöffnungen und 17 geschützte Fenster oder Brüstungen. Die 6831 Querproben im Tal und 53 984 Schritte über 252 gerichtete Verbindungen im Réduit bestanden nach der Korrektur. Die Alternativroute `swiss08` wurde zusätzlich mit dem vollständigen Routenspieler durchlaufen.
- Der isolierte Standardzeichner lieferte 50 724 Dreiecke. Beim Vergleich innerhalb jedes Laufs waren die Flächennormalen nach aussen gerichtet und die drei Eckpunkte bei Rundung auf 0,1 mm eindeutig. Diese Prüfung erfasst keine partiellen Überdeckungen beliebiger lokaler Kulissen.

## Auffindbare Änderungen

- `swiss-treppen.js` baut in `treppenPlan` die Achse, Querrichtung, Breite, Trittzahl, Anschlüsse und seitlichen Abschnitte auf. `laufpunkt` und `imLauf` arbeiten auch bei schrägen Treppen in lokalen Koordinaten. `swiss-karte.js` verwendet diese Grenzen in `ausbau` und `untergrund`. Die erste und letzte Standhöhe bleiben Teil einer glatten Rampe.
- `swiss-welt.js` zeichnet in `weg` die Stirnabschlüsse, Wangen, Tritte und die tatsächlich gesicherten Holmabschnitte. `swiss-kulisse.js` berücksichtigt `treppenkanten`, `world.js` die Untersicht in `stairwork`. Die ortsspezifischen Zeichner behalten ihre eigenen Materialien. An der Villa, im Werkstatthof und am Viadukt richten sich die realen Platten nach den Laufkanten.
- `swiss-schoellenen-profil.js` prüft in `holmKoerper` die geneigte Fläche innerhalb der groben Hülle. In `space.js` trennt `collisionMap` Körper und Strahlen. Der Test schiesst durch ein freies Feld und gegen den darüberliegenden Gurt. `move` zerlegt lange Bewegungsschritte je Achse in höchstens 16 cm. `stand` berücksichtigt auch die Untersicht der Podeste.
- `mission.js` prüft in `locomotion` den ansteigenden Kopf und schliesst Sicherungen vom automatischen Überstieg aus. `lauf.js` prüft in `vaultFree` auch den Raum unter dem Übergang. Die normale Sprunggeschwindigkeit bleibt 4,4 m/s.
- `swiss-ortswege.js` legt die beiden `holmenden` an der schrägen Einmündung in die Gischt fest. `swiss-schoellenen-talbau.js` beendet die Steigung in `galerie` am ersten Kontakt mit dem Hallenboden. `swiss-reduit-wege.js` lässt in `festungsbau` die ebenerdigen Abbiegungen am Abgang und am Wasserwerk frei. In `swiss-reduit-halle.js` steht der Frühstückstisch einen halben Meter weiter östlich.
- In `swiss-oberalp.js` sichern die Glaswände des Hotelstegs die Seiten. Alle 36 Scheibenmitten sind erreichbar und die intakten Scheiben stoppen den Körper. In `swiss-oberalp-berg.js` beginnen die beiden schrägen Dachunterzüge in `treppen` erst ausserhalb des oberen Laufs.

## Bildvergleich

Die [Aufnahmen](previews/level-treppen/) entstanden mit Chrome und WebGL bei 960 × 540 Bildpunkten. `BLICK` in [level-treppen-bild.py](tests/level-treppen-bild.py) enthält die Augenpositionen, Zielpunkte und Sichtfelder. Dieselben Kameras zeigen unter anderem den [Kai vorher](previews/level-treppen/05-kai-vorher.jpg) und [nachher](previews/level-treppen/05-kai-nachher.jpg), den [Bergungssteg aus der Ferne](previews/level-treppen/07-fern-nachher.jpg), die [Untersicht](previews/level-treppen/08-unterseite-nachher.jpg), die [Villa durch Glas](previews/level-treppen/04-glas-nachher.jpg) und den [Seitensteg im Streifwinkel](previews/level-treppen/12-streifwinkel-nachher.jpg). Die fünf Bilder `02-ausbau-1` bis `02-ausbau-5` blenden am Nordaufgang Tritte, Wangen, Platten, Glas und Geländer nacheinander ein.

Auf der Oberalp zeigt die [alte Aussenaufnahme](previews/level-treppen/09-aussen-vorher.jpg) den Dachunterzug unmittelbar vor dem Auge. Auf der [gleichen Achse nach dem Zuschnitt](previews/level-treppen/09-aussen-nachher.jpg) sind die Stufen und der Ausgang sichtbar. Auch der [innere Aufgang](previews/level-treppen/09-innen-nachher.jpg) bleibt frei.

Die [Projektionsprobe](tests/level-sicht.json) vergleicht bei eingefrorener Szene das mittlere Bildviertel mit 129 600 Pixeln und 24 Bit Tiefenauflösung. In 17 Ansichten gab es bei identischer Projektion und nach Rückkehr zur Ausgangsprojektion keinen Kanalunterschied über 18 von 255. Eine Änderung der Nahgrenze von 0,048 auf 0,085 m betraf höchstens 290 Pixel, die Fernbegrenzung von 220 auf 330 m höchstens 279 Pixel. Die höchsten Werte traten am Kai auf. Die Probe trennt die Tiefenpräzision vom zeitlichen Bildwechsel. Sie erlaubt keine Garantie für alle Blickwinkel beim Gehen oder andere Grafikhardware.

## Wiederholen

Aus dem Spielverzeichnis mit Node 24.15, für die Bilder zusätzlich Python, Playwright und Chrome. Der relative Referenzpfad zeigt auf eine zweite, unveränderte Spielkopie.

```text
node tests/level-treppen.mjs --csv tests/level-treppen.csv
node tests/level-sprung.mjs --vorher ../../fehldruck-level-referenz/fehldruck --json tests/level-sprung-vorher.json
node tests/level-sprung.mjs --json tests/level-sprung.json
node tests/swiss-v6-uebergaenge.mjs
node tests/swiss-v6-schwellen.mjs
node tests/schoellenen-tal.mjs
node tests/reduit-wege.mjs
node tests/reduit-sprung.mjs
node tests/swiss-v6-routen.mjs 8 1
python tests/level-treppen-bild.py --vorher ../../fehldruck-level-referenz/fehldruck
python tests/level-treppen-bild.py --tiefe tests/level-sicht.json
```
