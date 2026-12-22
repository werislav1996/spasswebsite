# SWISSMAN · Gangmessung

[Vergleichsfilme und Browserprobe](SWISSMAN-GANG-BILD.md) · [Regressionstest](tests/swiss-gegnerbewegung.mjs)

Stand 22. Dezember 2026 · Windows, Node.js 24.15.0, Normal, 120 Hz. Die Referenz für `fehldruck/` stimmt mit `7df27531db8c9d82750d2200b7fd6476bebbcb37` überein. Die erste Messung erfolgte vor dem Umbau. Die zusätzlichen Proben liefen auch mit einer unveränderten Kopie des Spiels.

## Ergebnis

Gemessen ist jeweils der grössere horizontale Weg der beiden sichtbaren Sohlenmitten pro Takt von 8,33 ms. Die Ortsänderung der Wache bleibt enthalten.

| Messung | Stichprobe | Vorher | Nachher |
| --- | ---: | ---: | ---: |
| Aufrechte Patrouillenstopps über 20 cm | 43 | 31 | 0 |
| Alle Patrouillenstopps über 20 cm | 44 | 31 | 0 |
| 95. Perzentil der Stopps | 44 | 38,06 cm | 1,91 cm |
| Grösster Stopp | 44 | 38,71 cm | 1,99 cm |
| Zürich A/2, Antritt in Takt 301 | 1 | 30,31 cm | 0,29 cm |
| Zürich A/2, Halt in Takt 508 | 1 | 22,32 cm | 0,89 cm |
| Maximum vor dem Griff, Takte 395–405 | 11 | 9,12 cm | 6,08 cm |
| Griff an Tür 7, Takt 405 → 406 | 1 | 42,47 cm | 2,54 cm |
| Maximum der folgenden 0,4 s | 48 | 0,00 cm | 1,76 cm |
| Gegenverkehr an Tür 8, seitliches Ausweichen | 207 | 51,47 cm | 7,40 cm |

Die Figur legt beim Griff selbst 0 mm zurück. Im bisherigen Modell blieben beide Sohlen danach horizontal stehen. Die Wache fängt den Schritt jetzt über mehrere Takte ab. Beim Gegenverkehr bewegen sich drei Wachen in der Reihenfolge 11, 2, 5 durch die offene Tür. In 207 Takten mit `walk = 0` legen sie zusammen 2,7945 m seitlich zurück. In 192 dieser Takte ist ein flacher Schuh gegenüber dem Vortakt um weniger als 2 mm versetzt.

Die Körperausrichtung darf beim Ausweichen vom Weg abweichen. In der Küche bleiben die 1,141 m mit mehr als 90° Differenz erhalten. In 26 von 42 Takten stützt jetzt eine nahezu ortsfeste, flache Sohle, während die zweite in Wegrichtung schneller als die Figur vorzieht. Vorher waren es 0. Beim Antritt der Patrouille sind es 34 statt 0 von 47 Takten auf unverändert 0,482 m. Zu den übrigen Takten gehören Abrollen und Lastwechsel.

## Zwölf Starts ohne Eingabe

Pro Mission laufen 1 440 Takte ab `newGame(false, op)`. `starts` erfasst aktive, im Figurenpool sichtbare, unverletzte Patrouillen zu Fuss auf gleicher Höhe. Ausgeschlossen sind unter anderem Fahrzeuge, Schlaf, Schub, Türgriff und Durchlassvorrang. Sichtbar bedeutet `root.visible`. Die Probe enthält damit auch Wachen ausserhalb des Bildausschnitts.

| Mission | Stopps | Davon vorher über 20 cm | Maximum vorher | Maximum nachher | Bewegte Lastphasen nachher | Median Dauer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 01 | 4 | 3 | 33,69 cm | 1,26 cm | 297 | 0,408 s |
| 02 | 3 | 3 | 38,10 cm | 0,76 cm | 339 | 0,417 s |
| 03 | 3 | 3 | 35,20 cm | 1,49 cm | 111 | 0,433 s |
| 04 | 3 | 1 | 25,94 cm | 1,69 cm | 71 | 0,392 s |
| 05 | 1 | 1 | 33,37 cm | 0,38 cm | 204 | 0,425 s |
| 06 | 0 | 0 | – | – | 218 | 0,417 s |
| 07 | 9 | 7 | 34,67 cm | 1,99 cm | 206 | 0,417 s |
| 08 | 7 | 3 | 38,71 cm | 1,62 cm | 292 | 0,392 s |
| 09 | 2 | 1 | 26,29 cm | 1,38 cm | 175 | 0,392 s |
| 10 | 2 | 2 | 38,06 cm | 0,90 cm | 158 | 0,375 s |
| 11 | 4 | 4 | 27,64 cm | 1,85 cm | 245 | 0,417 s |
| 12 | 6 | 3 | 34,38 cm | 1,91 cm | 251 | 0,375 s |

`swiss08/A/2` hält in Takt 1 339 geduckt beim Schrauben. Dieser zusätzliche Fall geht mit 9,22 cm vorher und 1,62 cm nachher in die Gesamtwertung ein. Mission 06 hat in der Startzeit keine passenden Stopps. Sie liefert bewegte Standphasen sowie einen eigenen späteren Suchlauf.

Ein Stopp erfordert weniger als 0,1 mm Versatz und weniger als 0,05 rad Drehung. `walk` fällt von über 0,5 m/s auf unter 0,001 m/s oder der Vortakt war tatsächlich schneller als 0,5 m/s. Beide Erkennungen liefern dieselben 44 Fälle. Die Figur legt im Vortakt 8,75–11 mm, beim Halt 0 mm und im Folgetakt 0–11 mm zurück. Drei der 44 Unterbrechungen dauern nur einen Takt. Das 95. Perzentil ist der aufgerundete Rang aus 0,95 × Anzahl.

## Bodenkontakt

`sohle` in [gang-kontakt.mjs](tests/gang-kontakt.mjs) misst nach `cast.update` und `root.updateWorldMatrix(true,true)`. Der Punkt `(0, −0.443, 0.054)` am bisherigen Knie entspricht `(0, −0.093, 0.054)` am neuen Fussgelenk. Die Kamera folgt dem Spielerauge mit 67° vertikalem Bildwinkel bei 16:9 und 648 Pixeln Bildhöhe. Gemessen wird ohne WebGL in Weltkoordinaten.

`kontaktprobe` verfolgt jedes Bein getrennt und bestimmt den grössten Abstand zwischen beliebigen zwei Sohlenpositionen einer durchgehenden Phase. Ein Zurückrutschen zum Startpunkt kann den Fehler daher nicht verdecken. Mindestens zwei aufeinanderfolgende Messpunkte sind nötig. Die Fallzahlen und Maxima umfassen auch ruhendes Stehen. Für den Median zählen Phasen mit mindestens 0,1 mm tatsächlicher Bewegung der Figur, einschliesslich Abfangen und anschliessender Ruhe. Die drei Bodenproben unter Mitte, Ferse und Vorfuss müssen auf derselben Ebene wie die Wache liegen. Für Treppen gibt es die [gesonderte Prüfung der dargestellten Stufen](tests/swiss-gang-boden.mjs).

| Kontakt über alle 21 Szenen | Phasen vorher → nachher | Davon bewegt | Median vorher → nachher | Drift über 2 cm vorher → nachher | Grösste Drift nachher |
| --- | ---: | ---: | ---: | ---: | ---: |
| Als flach belastet gemeldet, am Modell gemessen | 0 → 4231 | 0 → 3380 | – → 0,375 s | – → 0 | unter 0,01 mm |
| Unabhängig, alle vier Sohlenecken höchstens 1 mm vom Boden | 0 → 4300 | 0 → 3380 | – → 0,375 s | – → 0 | 0,640 mm |
| Bodennähe einschliesslich Abrollen und Schwung | 2884 → 4402 | 2045 → 3601 | 0,033 → 0,392 s | 1596 → 86 | 5,73 cm |

Im Referenzmodell sind die Schuhe permanent um etwa 0,085 rad seitwärts geneigt. Es gibt weder eine Lastmarkierung noch eine vollständig plane Auflage. Der Strich steht deshalb für eine fehlende Messgrundlage. Zur Einordnung zeigt die dritte Zeile die grosszügigere, identisch gemessene Bodennähe mit maximal 15 mm Abstand der Sohlenmitte und maximal 0,1 quer bzw. 0,05 längs als Betrag der vertikalen Achsenanteile. In diesem Bereich bewegte sich die alte Sohle um bis zu 52,21 cm. Auch nach dem Umbau bleiben dort Bewegungen über 2 cm. Dazu zählen die letzten Takte des Schwungs und der Beginn des Abrollens. Für die Abnahme sind zusätzlich beide strengeren Auflageproben nötig.

Bei den zwölf Starts allein erfasst die neue Messung 3338 Lastphasen. Davon fallen 2567 auf Phasen mit Ortsänderung. Der Median ihrer Dauer beträgt 0,392 s. Die längste gemessene Phase mit beiden Schuhen mehr als 15 mm über ebenem Boden dauert im gesamten neuen Lauf 16,7 ms.

## Verfolgung und spätere Begegnungen

Alle vier Eingabefolgen aus [swiss-verfolgung-lauf.mjs](tests/swiss-verfolgung-lauf.mjs) durchlaufen `step` bis `lauf.fertig`. Die Wache verliert jedes Mal Sichtkontakt, öffnet beide Türen und findet den Spieler wieder. Abwärts durchläuft sie alle ganzzahligen Höhen von 12 bis 4 m, aufwärts in Gegenrichtung.

| Lauf | Takte | Maximum vorher | Maximum nachher |
| --- | ---: | ---: | ---: |
| Haus ab | 2632 | 45,80 cm | 8,36 cm |
| Haus auf | 1984 | 53,63 cm | 8,36 cm |
| Hof ab | 2033 | 46,71 cm | 8,36 cm |
| Hof auf | 1907 | 42,88 cm | 8,36 cm |

`spaeter` isoliert je eine Wache an ihrem regulären Posten in Abschnitt D, E oder F. Der Spieler steht in einem entfernten Raum. Eine gestellte Schallmeldung löst die Suche aus. Die Wache wählt den Weg selbst und erreicht das Geräusch bis auf weniger als 68 cm. Die Tabelle zeigt den grössten Sprung der letzten 66 Takte einschliesslich einer halben Sekunde nach Suchbeginn.

| Posten und Ziel | Weg | Maximum vorher | Maximum nachher |
| --- | ---: | ---: | ---: |
| swiss06/E/21 · Hallensteg | 51,41 m | 51,49 cm | 4,36 cm |
| swiss08/E/29 · Regie | 92,87 m | 35,23 cm | 4,86 cm |
| swiss11/F/31 · Laderampe | 83,75 m | 43,58 cm | 3,09 cm |
| swiss12/D/19 · Rang | 34,70 m | 35,72 cm | 5,88 cm |

## Wiederholen

Ab `fehldruck/` läuft `node tests/swiss-gegnerbewegung.mjs` ohne weitere Parameter. Für einen Vergleich in zwei getrennten Arbeitskopien die beiden Dateien [swiss-gegnerbewegung.mjs](tests/swiss-gegnerbewegung.mjs) und [gang-kontakt.mjs](tests/gang-kontakt.mjs) zusätzlich nach `fehldruck/tests/` der Referenz kopieren. Die folgenden PowerShell-Befehle laufen jeweils im Spielordner der angegebenen Kopie.

```powershell
# Referenz 7df2753
$env:GANGDATEI = Join-Path $env:TEMP 'swiss-gang-vorher.json'
node tests/swiss-gegnerbewegung.mjs --referenz

# Geänderte Fassung
$env:GANGVERGLEICH = Join-Path $env:TEMP 'swiss-gang-vorher.json'
$env:GANGDATEI = Join-Path $env:TEMP 'swiss-gang-nachher.json'
node tests/swiss-gegnerbewegung.mjs
```

Die Gegenprobe mit `GANGVERGLEICH` hat bestanden. `spur` prüft die dokumentierten Orts- und Winkelreihen, Laufstrecken, Haltzeitpunkte, Verfolgungsereignisse und Suchziele gegen das Referenzprotokoll. Beide JSON-Dateien enthalten pro Auflage Posten, Rolle, Seite, Zeitraum, Ort, Höhe und Drift. Die Prüfung ist eine Stichprobe der Simulation. Sie umfasst keine vollständigen Missionen und keine Bildratenmessung auf realer Hardware.
