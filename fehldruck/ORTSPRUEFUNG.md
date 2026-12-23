# Fehldruck · Nachprüfung der Spielwelt

Lokaler Stand vom 23. Dezember 2026 auf Basis von `7a29d0f1`. Geändert wurden fünf Kapitel. Die vollständige Startauswahl mit 31 Modellen nach dem ersten Missionsabschluss bleibt bestehen. Die 13 Spinde behalten ihre bisherigen Waffen. Eine zusätzliche Belohnungsstufe war kein bestätigter Fehler.

## Wege und Treppen

| Kapitel | Beobachtung und Korrektur | Kontrolle |
| --- | --- | --- |
| 02 Kloten | Das Geländer vor Prüfstand West schnitt in die gelbe Spur. Der Knick liegt jetzt hinter der letzten Fensterkante. Die Abgrenzung folgt der verbreiterten Betonplatte. Der Werkhof trägt beide Zuläufe ohne zweite Wegoberfläche. | Drei Spuren vorwärts und zurück, 18 Quergänge über die frühere Grenze und die bestehende Zufahrt über die Prüfpassage. |
| 05 Luzern | 25 Sockel der Kaitreppen überlappten an 24 Fugen um 18 mm. Die Stösse liegen jetzt bündig, die Stirnen 9 mm hinter den Setzstufen. Die Standhöhen blieben gleich. | Bei geänderter Fernweite in der Untersicht reagierten höchstens 3 statt 617 von 57’600 Pixeln. In der isolierten Gegenprobe mit umgekehrter Zeichenfolge blieb 1 statt 502. Dazu 68 Landungen mit Rückweg. |
| 07 Schöllenen | Zwischen Pförtnerweg und Vorhof fehlte an einem Querschnitt rund 58 cm Boden. Beide Hauszugänge liegen jetzt auf einer abgestützten Terrasse. Die Brüstung schliesst die offenen Talseiten. | 23’115 Bodenpunkte, beide Türen in beiden Richtungen, seitlicher Anlauf und Trefferstrahlen gegen die Brüstung. |
| 07 Schöllenen | Am Grat lagen auf einer Randspur 29 cm zwischen der schrägen Treppe und dem ebenen Weg. Die letzten drei Meter bilden nun ein Podest mit einer gerundeten Brüstung. Am Absatz von der Messkanzel zum Steig fehlte ausserdem die Missionsphase. Der Wechsel konnte dort mit einem Fehler in `abschnitt` abbrechen. Der Absatz führt Phase 5 und seine Kappe ragt nicht mehr über die Treppe. | Der ursprünglich fehlgeschlagene Bergtest besteht mit 4’467 Standproben, zwei Fahrzeugabläufen und beiden Umwegen bis zum Missionsende. |
| 13 Bern | Die vier Promenadenbuchen hatten die gleiche Silhouette. Sie erhalten vier feste Kronenformen mit unterschiedlichen Höhen, Farben und je vier bis sechs Leitästen. Die vorhandenen Stammkörper bestimmen die Position. | Zwei identische Wiederaufbauten, 12 Sichtstrahlen und 620 Schritte am Geländer. Die 1’411 Kollisionskörper und 139 Wege blieben gleich. |

Der Weg von der Parktreppe zur Ankunftshalle in Kloten ist bereits verglast und gedeckt. An neun Querschnitten trafen alle 18 Seitenstrahlen auf Glas und die neun Strahlen nach oben auf das Dach. Im Réduit halten die Tunnelwände den Materialgang geschlossen. Beide Passagen blieben unverändert. Die übrigen Diagonalen über Vorfeld und Verladehof, am Luzerner Mühlentor und auf dem Oberalper Dorfplatz haben seitlichen Boden. Am Skiverleih bleiben die Spuren im Schnee und die Ausstattung am Platzrand sichtbar. Der Test verlangt dort einen freien Weg in der Mitte und prüft die Querungen. Er setzt keine freie Fahrbahn über die gesamte Breite bis neben die Tür voraus.

## 11 Schattenried · Schwarzer Himmel

Bei einem neuen Schutzflug hält Halle P2 den zweiten Panzer in Deckung, bis die Bodencrew tatsächlich aufbricht. Das Tor öffnet sich und der Wagen fährt am Westende von H2 vorbei zum Südhof. Der erste Auftrag nennt nur den Panzer am Rollweg. Alte Schutzflüge behalten den bisherigen Südhofkurs, einschliesslich eines bereits beschädigten oder zerstörten Fahrzeugs.

| Lauf | Aufbruch der Crew | Erste freie Ziellinie auf Panzer 2 | Erster Schaden | Ausgang |
| --- | ---: | ---: | ---: | --- |
| Zugang 0 | 91,008 s | 97,4 s | 99,5 s | Drei gerettet, weiter nach Thun |
| Zugang 1 | 76,775 s | 82,6 s | 86,3 s | Drei gerettet, weiter nach Thun |
| Ohne Bordfeuer | 110 s | 116,567 s | Kein Beschuss | Südhof nach 146,867 s erreicht |

Zeiten ab Beginn des Flugs. Im langen ersten Abschnitt trafen 17’123 Strahlen die Halle und 493 das Tor. Die Probe tastet 16 Punkte an Wanne und Turm zu 1’101 Zeitpunkten ab. Zwei frühe schwere Treffer liessen dem Panzer alle 490 Punkte. Nach der Ausfahrt sank der Wert bei derselben Schussfolge auf 25 und dann auf 0.

Die erste Rundumzählung im Umkreis von 500 m ergab 25 bzw. 13 freie Sichtlinien. Im regulären ersten Wärmebild bei 53° und 1’536 × 864 Pixeln vor dem HUD waren es 20 bzw. 8 Fussgegner. Dafür wurde jede projizierte Figur einzeln ausgeblendet und der Bildausschnitt neu gerendert. Die Besetzung blieb gleich. Bei einzelnen steilen Nahblicken auf die geschlossene Halle unterschieden sich bis zu sieben verstreute Pixel mit und ohne Panzer. Es war keine Fahrzeugkontur zu sehen.

## Übernahme älterer Spielstände

Nur Schöllenen führt `ortsplan` 2. Beim Laden von Version 1 oder älter prüft `swiss-ortsstand.js` die bisherige Höhe am Steig und auf der alten Kappe. Befindet sich eine Figur im neuen Mauerwerk, sucht die Korrektur eine nahe freie Stelle. Fahrten, laufende Übergänge und gültige Standorte bleiben erhalten.

Der Vergleich mit der alten Physik umfasst 112’777 frühere Standorte in Kloten, 66’068 im Vorhof und 20’496 an Messkanzel, Steig und Grat. Im Werkhof musste keine Position versetzt werden. Alle 199’341 Rasterproben hatten nach der Übernahme einen freien Standort. 229 ausgewählte vollständige Spielstände wurden über `lesen` geprüft und ein zweites Mal geladen.

## Reproduktion und Grenzen

Im Verzeichnis `fehldruck` mit Node.js 24.15.0 ausführen. `ALT` bezeichnet das unveränderte Unterverzeichnis `fehldruck` aus `7a29d0f1`, `BILDER` einen freien Ausgabeordner. Die Browserproben verwenden Python, Playwright und einen lokalen Server.

```sh
node tests/ort-wege.mjs
node tests/ort-bestand.mjs ALT
node tests/bern-promenade.mjs
node tests/schoellenen-berg.mjs
node tests/luzern-spruenge.mjs
node tests/schattenried-panzerfenster.mjs --alt ALT
node tests/schattenried-panzerfenster.mjs --lauf 0 1
node tests/swiss-v6-routen.mjs 2,5,7,12 0,1
python -B tests/ort-blick.py BILDER --vor ALT --chrome
python -B tests/ort-treppenblick.py --spiel ALT --referenz --ausgabe BILDER/Treppen/Vorher
python -B tests/ort-treppenblick.py --ausgabe BILDER/Treppen
```

Alle 28 Programme aus dem Umsetzungscheck bestanden erneut. Dazu kamen die oben genannten Prüfungen. Zehn vollständige reguläre Eingabeläufe decken die fünf betroffenen Kapitel auf je zwei Wegen ab. Die vier Treppen mit dem ursprünglichen Verdacht wurden in acht Kamerafahrten mit je 33 Positionen seitlich und von unten geprüft. Zeit und Wetter waren dabei eingefroren. Die unmittelbaren Wiederholungen waren gleich. Bei drei der 264 Rückfahrtbilder änderte sich je ein Pixel über der Schwelle. An den anderen drei Treppen war kein zusammenhängender Flächenkonflikt nachweisbar.

Das ist eine lokale Prüfung. Andere Grafikkarten, sämtliche Blickwinkel der 13 Kapitel, eine Hörprobe und die öffentliche Spielseite waren nicht Teil der Abnahme.