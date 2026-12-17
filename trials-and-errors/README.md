# TRIALS & ERRORS

Ein seitliches Motorrad-Trial für den Spielekatalog von Nassfutter Studios. Öffne im Katalog **Rennen & Sport → TRIALS & ERRORS**. Für eine lokale Vorschau im Hauptverzeichnis von `spasswebsite` genügt ein statischer Server.

```powershell
python -m http.server 8826 --bind 127.0.0.1
```

[Spiel lokal starten](http://127.0.0.1:8826/trials-and-errors/index.html) · [Testergebnisse](#prüfung-vom-17-dezember-2026) · [Bildnachweis und Prompts](BILDER.md)

Der Browser braucht WebGL 2. Three.js, Schriften, Porträts, Grafiken und die Web-Audio-Synthese liegen im Repository. Es gibt keinen Installationsschritt für das Spiel. HTTP vermeidet die lokalen Dateibeschränkungen für WebGL-Texturen.

## Erste Fahrt

Starte in der Karriere mit **Ölwechsel**. Die Uhr beginnt mit der ersten Steuereingabe. Die Starter 125 kommt dort mit durchgehendem Gas ans Ziel. Bei den stärkeren Maschinen hilft es, sich beim Anfahren nach vorne zu lehnen und das Gas in kurzen Stössen zu dosieren. Für einen Rückwärtssalto ziehst du kurz vor der Kante nach hinten. Lass die Taste vor der Landung los und bremse die Drehung durch Gegenlehnen.

| Aktion | Tastatur | Gamepad | Touch |
| --- | --- | --- | --- |
| Gas | W oder ↑ | RT | Gas |
| Bremsen | S oder ↓ | LT | Bremse |
| Gewicht nach hinten / vorne | A / D oder ← / → | Linker Stick | ↶ / ↷ |
| Checkpoint | R oder Rücktaste | A | ↺ |
| Neu starten | Leertaste 0,8 s halten | Über Pause | Über Pause |
| Pause | Esc | Start | Ⅱ |

Die Karriere schaltet mit jeder Zielankunft die nächste Strecke frei. Unter **Schnelles Spiel** stehen alle 48 Strecken sofort offen. Beim Zeitrennen beginnt jeder Versuch wieder am Start. Der lokale Wettbewerb ist für zwei bis vier Spieler am gleichen Gerät. Die Wertung vergleicht zuerst die Fehler, dann die Zeit. Die sechs Geschicklichkeitsprüfungen dauern maximal 30 Sekunden. Die Rekordfahrt und die beste Medaille werden getrennt geführt.

## Eigene Strecken

1. Im Streckeneditor ein Bauteil wählen und ins Raster tippen. Den Körper zum Verschieben oder einen Endpunkt zum Neigen ziehen. Unten lassen sich Position, Breite und Winkel exakt einstellen. Bei beweglichen Bauteilen gibt es Regler für Tempo und je nach Bauart Hub.
2. Eine freie Stelle im Raster ziehen, um den Ausschnitt zu verschieben. Start, Checkpoints und Ziel auf feste, waagrechte Flächen setzen. Beide Räder brauchen beim Start und Wiedereinstieg ausreichend Platz.
3. **Testen** fährt die Strecke mit dem gewählten Motorrad. Über Pause geht es zum Entwurf zurück. **Speichern** aktualisiert den Eintrag mit demselben Namen. Ein anderer Name erzeugt eine Kopie.
4. **Schnelles Spiel → Eigene Strecken** öffnet die lokale Liste. Über **JSON ↓** und **JSON ↑** lassen sich Dateien zwischen Browsern austauschen. Der Import prüft Format, Typen, Koordinaten und Grössenlimits. Die Fahrbarkeit eigener Entwürfe muss man ausprobieren.

Die Browserdaten liegen je Ursprung unter `te.1.settings`, `te.1.times`, `te.1.career`, `te.1.skills` und `te.1.custom`. Bei gesperrtem oder vollem Browserspeicher gilt der aktuelle Stand nur im offenen Tab.

## Aufbau

- `tracks.js` enthält die 48 manuell festgelegten Segmentfolgen mit Auf- und Abstiegen, Lücken, Checkpoints, Material, beweglichen Bauteilen und fünf Loopings. Jedes Profilbild zeichnet die tatsächlichen Segmente über den jeweiligen Welthintergrund.
- `physics.js` integriert Translation und Drehung mit festen Schritten von 1/240 s. Beide Räder haben getrennte Winkelgeschwindigkeiten und Kontaktkräfte. Der Antrieb wirkt am Hinterrad. Schlupf, Reibgrenze, Federweg, Dämpfung und Anschlag bestimmen die Kräfte. Die Vorderachse folgt der Gabel, die Hinterachse dem Schwingenradius. Das Fahrermodell verschiebt den gemeinsamen Schwerpunkt und verändert das Trägheitsmoment. Die Luftsteuerung liefert Drehmoment ohne Zielwinkel. Ein Looping wechselt an der Kreuzung die aktive Schiene erst nach Durchfahren der oberen und absteigenden Abschnitte.
- Die Federung ist ein reduziertes Modell mit geometrisch geführten Achsen. Es simuliert keine frei beweglichen Radmassen oder Reifenverformung. Das Fahrergewicht ist für alle vier Figuren gleich. Beim Sturz übernimmt eine Gelenkkette mit elf Punkten. R unterbricht sie sofort. Ein bereits gezählter Sturz wird beim Zurücksetzen nicht doppelt gewertet.
- `render.js` baut Motorrad, Fahrer, Fahrbahnen, Garage und bewegliche Requisiten mit der lokalen Three.js-Version aus `assets/cast/`. Die 3D-Modelle stehen vor zweidimensionalen Hintergrundbildern. Die Gesichter verwenden die Fotos aus `assets/cast/`. `sound.js` erzeugt Motor, Fahrtwind, Reifen, Kontakte und Jubel. Die 52 Sturzkommentare erscheinen als Text.
- `game.js` verwaltet Eingaben, Ansichten, Stoppuhr, Wertung und lokale Speicherung. Geist und Wiederholung simulieren die aufgezeichneten Eingaben erneut. `editor.js` übersetzt eigene Entwürfe in dieselbe Streckenstruktur.

## Prüfung vom 17. Dezember 2026

Ausgangspunkt war `origin/main` bei `7612d90`. Aus dem Stammverzeichnis lassen sich die Prüfungen wie folgt wiederholen.

```powershell
node tests/trials-physics.cjs
python tests/trials-browser.py
python tests/catalog-browser.py
```

Die Browserprüfungen verwenden Python, Playwright und den installierten Chrome. Für die erneute Suche nach Eingaben dient `node tests/trials-solve.cjs`. Das Programm ersetzt `tests/trials-routes.json` erst, wenn es alle 53 Läufe gefunden hat. Jeder Block enthält Schrittzahl, Gas, Bremse und Neigung. Der Suchlauf verzweigt an erreichten Simulationszuständen. Die unabhängige Prüfung beginnt für jede Fahrt am regulären Start mit Geschwindigkeit null und ruft ausschliesslich `step` mit den Eingaben auf. Sie kontrolliert auch, dass in jedem Schritt die Positionsänderung der integrierten Geschwindigkeit entspricht. Es gibt dabei keine Checkpoint-Rücksetzungen oder gesetzten Erfolgssignale.

| Prüfung | Beobachtung |
| --- | --- |
| Fahrbarkeit | 48 von 48 Strecken mit Starter 125, einschliesslich 116 Checkpoint-Durchfahrten und fünf Loopings. Alle 53 Testläufe erreichten das Ziel ohne Fehler innerhalb der Platinzeit. |
| Motorradvergleich | Alle sechs Motorräder durchfuhren Ölwechsel. Die längeren Strecken wurden mit der Starter 125 verifiziert. |
| Fahrdynamik | Lastwechsel beim Gasgeben und Bremsen, Schwerpunkt, Wheelie, Federung, kontrollierter Vorwärts- und Rückwärtssalto sowie Sturz und sofortiger Wiedereinstieg geprüft. 312 Landungen nach mehr als 0,1 s Flugzeit über alle 53 Läufe. |
| Hohe Geschwindigkeit | Ted Turbo erreichte im separaten 12-s-Flachtest 23,97 m/s oder rund 86 km/h. Die Position blieb über alle 2880 Schritte stabil. |
| Chrome | Alle 53 Sequenzen zusätzlich in der Browser-Engine geprüft. Menü, Fahrer, Garage, Pause, Neustart, Karrierefreischaltung, Medaille, Zieldurchfahrt, Wiederholung und Geist getestet. Lokales Duell bis zum Ergebnis gefahren. Alle Welten und sechs Prüfungen gestartet. |
| Editor | Platzierung, Rückgängig/Wiederholen, Hub, lokales Speichern, JSON-Rundlauf und Probefahrt bis zum Ziel geprüft. |
| Eingabegeräte | Gleichzeitiges Gasgeben und Zurücklehnen über zwei emulierte Touchkontakte in Chrome, anschliessend Rücksetzen. Gamepad-Eingaben über die simulierte Browser-Schnittstelle geprüft. Keine Messung an physischer Mobil- oder Controller-Hardware. |
| Katalog | Verlinkung, Suche, Navigation, Speicher und zwölf Kombinationen aus Fenstergrösse und Farbschema geprüft. |

Die Zeiten in der Tabelle sind auf drei Dezimalstellen gerundet. Das Spiel zeigt die verstrichenen ganzen Millisekunden an. Verbindlich ist die Schrittzahl. Die Tests belegen mögliche Fahrten. Sie enthalten keine Bewertung des Schwierigkeitsgrads durch menschliche Testfahrer.

| Nr. | Strecke | Motorrad | CP | Schritte | Zeit in s | Platin in s |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 01 | Ölwechsel | Starter 125 | 2 | 2127 | 8.863 | 9.13 |
| 02 | Kistenweise | Starter 125 | 2 | 2652 | 11.050 | 11.38 |
| 03 | Gummilager | Starter 125 | 2 | 2425 | 10.104 | 10.41 |
| 04 | Hebebühne | Starter 125 | 2 | 2627 | 10.946 | 11.27 |
| 05 | Holzklasse | Starter 125 | 2 | 2827 | 11.779 | 12.13 |
| 06 | Feierabend | Starter 125 | 3 | 3331 | 13.879 | 14.30 |
| 07 | Altmetall | Starter 125 | 2 | 2159 | 8.996 | 9.27 |
| 08 | Knautschzone | Starter 125 | 2 | 2528 | 10.533 | 10.85 |
| 09 | Rostlaube | Starter 125 | 2 | 2683 | 11.179 | 11.51 |
| 10 | Magnetkran | Starter 125 | 2 | 3029 | 12.621 | 13.00 |
| 11 | Blechlawine | Starter 125 | 3 | 3788 | 15.783 | 16.26 |
| 12 | Endstation Presse | Starter 125 | 3 | 4114 | 17.142 | 17.66 |
| 13 | Fundament | Starter 125 | 2 | 2268 | 9.450 | 9.73 |
| 14 | Rohrpost | Starter 125 | 2 | 2534 | 10.558 | 10.88 |
| 15 | Gerüstbauer | Starter 125 | 2 | 2743 | 11.429 | 11.77 |
| 16 | Am Haken | Starter 125 | 3 | 3242 | 13.508 | 13.91 |
| 17 | Richtfest | Starter 125 | 2 | 3409 | 14.204 | 14.63 |
| 18 | Kranballett | Starter 125 | 3 | 4144 | 17.267 | 17.78 |
| 19 | Alpaufzug | Starter 125 | 2 | 2319 | 9.662 | 9.95 |
| 20 | Schneeketten | Starter 125 | 2 | 2811 | 11.713 | 12.06 |
| 21 | Holzweg | Starter 125 | 2 | 3130 | 13.042 | 13.43 |
| 22 | Gischt und Geröll | Starter 125 | 2 | 3530 | 14.708 | 15.15 |
| 23 | Hängepartie | Starter 125 | 3 | 3719 | 15.496 | 15.96 |
| 24 | Passkontrolle | Starter 125 | 3 | 3939 | 16.413 | 16.90 |
| 25 | Landgang | Starter 125 | 2 | 2433 | 10.137 | 10.44 |
| 26 | Containerdienst | Starter 125 | 2 | 2825 | 11.771 | 12.12 |
| 27 | Seegang | Starter 125 | 2 | 3003 | 12.512 | 12.89 |
| 28 | Trockendock | Starter 125 | 3 | 3350 | 13.958 | 14.38 |
| 29 | Zollfrei | Starter 125 | 3 | 3825 | 15.938 | 16.42 |
| 30 | Letzte Ausfahrt | Starter 125 | 3 | 4261 | 17.754 | 18.29 |
| 31 | Frühschicht | Starter 125 | 2 | 2377 | 9.904 | 10.20 |
| 32 | Extraportion | Starter 125 | 2 | 2756 | 11.483 | 11.83 |
| 33 | Gurkenslalom | Starter 125 | 2 | 3242 | 13.508 | 13.91 |
| 34 | Fritteusenflug | Starter 125 | 3 | 3976 | 16.567 | 17.06 |
| 35 | Doppelstöckig | Starter 125 | 3 | 4937 | 20.571 | 21.19 |
| 36 | Drive-through | Starter 125 | 3 | 4613 | 19.221 | 19.80 |
| 37 | Abendverkehr | Starter 125 | 2 | 2755 | 11.479 | 11.82 |
| 38 | Lüftungsschacht | Starter 125 | 2 | 3194 | 13.308 | 13.71 |
| 39 | Limmatblick | Starter 125 | 2 | 3236 | 13.483 | 13.89 |
| 40 | Leuchtreklame | Starter 125 | 3 | 4398 | 18.325 | 18.87 |
| 41 | Über den Gleisen | Starter 125 | 3 | 4012 | 16.717 | 17.22 |
| 42 | Zürich bei Nacht | Starter 125 | 3 | 4826 | 20.108 | 20.71 |
| 43 | Sammetpfoten | Starter 125 | 2 | 3093 | 12.887 | 13.27 |
| 44 | Kratzbaum | Starter 125 | 2 | 3634 | 15.142 | 15.60 |
| 45 | Katzenwäsche | Starter 125 | 2 | 2995 | 12.479 | 12.85 |
| 46 | Laserpointer | Starter 125 | 3 | 4846 | 20.192 | 20.80 |
| 47 | Sieben Leben | Starter 125 | 3 | 4776 | 19.900 | 20.50 |
| 48 | Generalprobe | Starter 125 | 4 | 6531 | 27.212 | 28.03 |
| 01 | Ölwechsel | Berggeiss 250 | 2 | 1963 | 8.179 | 9.13 |
| 01 | Ölwechsel | Burger Express | 2 | 1830 | 7.625 | 9.13 |
| 01 | Ölwechsel | Diana Racing | 2 | 1740 | 7.250 | 9.13 |
| 01 | Ölwechsel | Alpine Pro | 2 | 1859 | 7.746 | 9.13 |
| 01 | Ölwechsel | Ted Turbo | 2 | 1590 | 6.625 | 9.13 |

