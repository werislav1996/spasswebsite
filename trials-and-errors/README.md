# TRIALS & ERRORS

Ein seitliches Motorrad-Trial für den Spielekatalog von Nassfutter Studios. Öffne im Katalog **Rennen & Sport → TRIALS & ERRORS**. Für eine lokale Vorschau im Hauptverzeichnis von `spasswebsite` genügt ein statischer Server.

```powershell
python -m http.server 8826 --bind 127.0.0.1
```

[Spiel lokal starten](http://127.0.0.1:8826/trials-and-errors/index.html) · [Testergebnisse](#prüfung-vom-18-dezember-2026) · [Bildnachweis und Prompts](BILDER.md)

Der Browser braucht WebGL 2. Three.js, Schriften, Porträts, Grafiken und die Web-Audio-Synthese liegen im Repository. Es gibt keinen Installationsschritt für das Spiel. HTTP vermeidet die lokalen Dateibeschränkungen für WebGL-Texturen.

## Erste Fahrt

Starte in der Karriere mit **Ölwechsel**. Die Uhr beginnt mit der ersten Steuereingabe. Die Starter 125 kommt dort mit durchgehendem Gas ans Ziel. Bei den stärkeren Maschinen hilft es, sich beim Anfahren nach vorne zu lehnen und das Gas in kurzen Stössen zu dosieren. Für einen Rückwärtssalto ziehst du kurz vor der Kante nach hinten. Lass die Taste vor der Landung los und bremse die Drehung durch Gegenlehnen.

| Aktion | Tastatur | Gamepad | Touch |
| --- | --- | --- | --- |
| Gas | W oder ↑ | RT | Gas |
| Bremsen | S oder ↓ | LT | Bremse |
| Gewicht nach hinten / vorne | A / D oder ← / → | Linker Stick | Körper nach hinten / vorne |
| Checkpoint | R oder Rücktaste | A | ↺ |
| Neu starten | Leertaste 0,8 s halten | Über Pause | Über Pause |
| Pause | Esc | Start | Ⅱ |

Die Karriere schaltet mit jeder Zielankunft die nächste Strecke frei. Unter **Schnelles Spiel** stehen alle 48 Strecken sofort offen. Beim Zeitrennen beginnt jeder Versuch wieder am Start. Der lokale Wettbewerb ist für zwei bis vier Spieler am gleichen Gerät. Die Wertung vergleicht zuerst die Fehler, dann die Zeit. Die sechs Geschicklichkeitsprüfungen dauern maximal 30 Sekunden. Die Rekordfahrt und die beste Medaille werden getrennt geführt.

## Die neue Tour

**Gold und Platin** verlangen ab Strecke 02 eine kontrollierte Landung sowie die angezeigte Zeit und Fehlerzahl. Verlagere das Gewicht in einer Flugphase von mehr als 0,12 s deutlich nach vorne oder hinten. Lande auf den Rädern mit weniger als 13 m/s Aufprallgeschwindigkeit und ausreichend aufrechter Maschine. Die Anzeige bestätigt die Landung. Nach einem Rücksetzen zählt eine neue Landung. Für den nächsten Karriereabschnitt genügt weiterhin die Zielankunft.

**Sterne** sind freiwillig. In der Vorschau, auf der Strecke und während der Fahrt siehst du die gelbe Markierung. Eine Berührung mit dem richtigen Rad, eine kurze Pause oder der geforderte Sprung färbt die Markierung grün. Bei mehreren Markierungen zeigt die Anzeige den Zähler. Nach einem Sturz bleibt der Stand am letzten Checkpoint erhalten. Eine Aufgabe ohne Sturz verlangt einen neuen Lauf ab Start. Der Stern zählt ab der Zielankunft und bleibt auch dann erhalten, wenn eine spätere Bestzeit ohne Stern gelingt.

**Drei Sterne pro Welt** öffnen in der Garage ein Zubehörteil, **sechs** eine Lackierung. Alle sechs Motorräder und die ursprünglichen Farben sind von Anfang an zugänglich. Das Zubehör beeinflusst weder Masse noch Kontakte. Beim nächsten Versuch zeigt die Auswertung einen Abschnitt mit Zeitverlust oder den grössten Gewinn gegenüber der bisherigen Bestfahrt. «Gegen Geist» startet direkt den Vergleich.

| Welt | Fahrtechnik | Extra |
| --- | --- | --- |
| Werkstatt | Palettenkanten, nachgebende Bretter, Hebebühnen | Werkstattschlüssel |
| Schrotthof | Einsinkende Autodächer und pendelnde Lasten | Flammenblech |
| Baustelle | Rohrmulden, Gerüste und versetzte Aufstiege | Warnleuchte |
| Alpen | Auf Fels anfahren, vor Eis bremsen und über Hängebrücken rollen | Gipfelfahne |
| Hafen | Von Pontons auf bewegliche Decks wechseln | Rettungsring |
| Burgerfabrik | Mit dem Band springen oder unten gegen die Laufrichtung fahren | Lieferbox |
| Zürich | Ein Tram treffen und über abschüssige Dächer fahren | Neonflügel |
| Extrempark | Rotoren, weiche Matten und fünf Loopings | Siegerkrone |

Für einen schnellen Vergleich eignen sich **02 Kistenweise**, **20 Schneeketten** und **35 Doppelstöckig**. Die erste fordert Balance an Paletten, die zweite fünf Meter Rollen ohne Gas auf Eis und die dritte eine Landung auf der oberen Linie. Insgesamt 16 Stellen bieten zwei Wege. Das Vorderrad und die Höhe der Maschine an der Kante entscheiden über die Einfahrt. Beide Linien treffen vor dem nächsten Checkpoint oder dem Ziel zusammen.

## Eigene Strecken

1. Im Streckeneditor ein Bauteil wählen und ins Raster tippen. Den Körper zum Verschieben oder einen Endpunkt zum Neigen ziehen. Unten lassen sich Position, Breite und Winkel exakt einstellen. Bei beweglichen Bauteilen gibt es Regler für Tempo und je nach Bauart Hub.
2. Eine freie Stelle im Raster ziehen, um den Ausschnitt zu verschieben. Start, Checkpoints und Ziel auf feste, waagrechte Flächen setzen. Beide Räder brauchen beim Start und Wiedereinstieg ausreichend Platz.
3. **Testen** fährt die Strecke mit dem gewählten Motorrad. Über Pause geht es zum Entwurf zurück. **Speichern** aktualisiert den Eintrag mit demselben Namen. Ein anderer Name erzeugt eine Kopie.
4. **Schnelles Spiel → Eigene Strecken** öffnet die lokale Liste. Über **JSON ↓** und **JSON ↑** lassen sich Dateien zwischen Browsern austauschen. Der Import prüft Format, Typen, Koordinaten und Grössenlimits. Die Fahrbarkeit eigener Entwürfe muss man ausprobieren.

Neue Entwürfe verwenden Version 2. Dazu gehören etwa Autodach, Lastwippe, Magnetlast, Hängebrücke, Gegenband, Tram und Schiff. Alte JSON-Dateien behalten Version 1 und fahren weiter mit ihrer ursprünglichen Physik.

## Spielstände

Das Spiel liest die fünf bisherigen Schlüssel unter `te.1.` und belässt sie unverändert. Es übernimmt Einstellungen, Freischaltungen und eigene Strecken einmalig nach `te.2.settings`, `te.2.career` und `te.2.custom`. Die Werte werden nach dem Schreiben erneut gelesen. Neue Zeiten und Aufgaben liegen unter `te.2.times`, Prüfungsrekorde unter `te.2.skills`. Bei gesperrtem oder vollem Speicher bleibt die aktuelle Sitzung spielbar. Die Speicherung ist an Browser, Protokoll, Host und Port gebunden.

**Bestzeiten → Frühere Tour** zeigt alte Rekorde, Medaillen und Geschicklichkeitswerte. Gespeicherte Eingaben laufen mit den Strecken und der Simulation in [classic/](classic/). In der neuen Tour werden nur Geister mit passender Strecken-ID, Streckenversion und Physikversion geladen.

## Aufbau

- [courses.js](courses.js) enthält die 48 manuell festgelegten Segmentfolgen mit Auf- und Abstiegen, Lücken, Checkpoints, Material, beweglichen Bauteilen und fünf Loopings. `tracks.js` erzeugt daraus Kollisionsabschnitte, Verzweigungen, Höhenprofile und eine lokale Absturzgrenze. Jedes Profilbild zeichnet die tatsächlichen Segmente über den jeweiligen Welthintergrund.
- `physics.js` integriert Translation und Drehung mit festen Schritten von 1/240 s. Beide Räder haben getrennte Winkelgeschwindigkeiten und Kontaktkräfte. Der Antrieb wirkt am Hinterrad. Schlupf, Reibgrenze, Federweg, Dämpfung und Anschlag bestimmen die Kräfte. Die Vorderachse folgt der Gabel, die Hinterachse dem Schwingenradius. Das Fahrermodell verschiebt den gemeinsamen Schwerpunkt und verändert das Trägheitsmoment. Die Luftsteuerung liefert Drehmoment ohne Zielwinkel. `platform` liefert Position und Geschwindigkeit für Physik und Bild. Beim Rücksetzen beginnen die Bewegungen neu und die Rennzeit läuft weiter. Die trigonometrischen Funktionen der neuen Simulation verwenden in Browser und Node dieselbe Rechenfolge, damit lange Fahrten an Kontaktkanten reproduzierbar bleiben. Ein Looping wechselt an der Kreuzung die aktive Schiene erst nach Durchfahren der oberen und absteigenden Abschnitte.
- Die Federung ist ein reduziertes Modell mit geometrisch geführten Achsen. Es simuliert keine frei beweglichen Radmassen oder Reifenverformung. Das Fahrergewicht ist für alle vier Figuren gleich. Beim Sturz übernimmt eine Gelenkkette mit elf Punkten. R unterbricht sie sofort. Ein bereits gezählter Sturz wird beim Zurücksetzen nicht doppelt gewertet.
- `render.js` baut Motorrad, Fahrer, Fahrbahnen, Garage und bewegliche Requisiten mit der lokalen Three.js-Version aus `assets/cast/`. Die 3D-Modelle stehen vor zweidimensionalen Hintergrundbildern. Die Gesichter verwenden die Fotos aus `assets/cast/`. `sound.js` erzeugt Motor, Fahrtwind, Reifen, Kontakte und Jubel. Die 52 Sturzkommentare erscheinen als Text.
- `game.js` verwaltet Eingaben, Ansichten, Stoppuhr, Wertung und lokale Speicherung. Geist und Wiederholung simulieren die aufgezeichneten Eingaben erneut. `editor.js` übersetzt eigene Entwürfe in dieselbe Streckenstruktur.

## Prüfung vom 18. Dezember 2026

Aus dem Stammverzeichnis von `spasswebsite` mit Node.js, Python, Playwright und lokalem Chrome ausführbar.

```powershell
node tests/trials-classic.cjs
node tests/trials-physics.cjs
python tests/trials-browser.py
python tests/catalog-browser.py
```

- **Version 2** · 288 fehlerfreie Fahrten ab Start, je eine pro Maschine und Strecke. Die 48 Starter-Fahrten erreichen Platin. Hinzu kommen 48 nachgewiesene Zusatzaufgaben, 126 Neustarts ab Kontrollpunkt und alle 16 unteren Wege bis zur nächsten gemeinsamen Markierung mit der Starter 125. Die Tests fahren die gespeicherten Eingaben erneut. Nur die gesonderten Wiedereinstiegstests starten an einem Kontrollpunkt.
- **Reaktionszeit in der Simulation** · Gasaufbau von 167 auf 92 ms, vollständiger Gewichtswechsel von 438 auf 279 ms. Die Starter 125 erreicht auf ebener Fläche mit neutraler Haltung 10 m/s nach 1,758 s und die 10-m-Marke nach 1,813 s. Die Garagenwerte vergleichen alle Maschinen bei Vollgas mit Gewicht vorne. Die Zeiten messen die Simulation bei 240 Hz.
- **Strecken** · 45 Höhenprofile überspannen über vier Meter, ohne Loopings und beweglichen Hub. Die mittlere der sortierten Starter-Zeiten liegt bei 17,83 s. 25 Strecken sind mit durchgehendem Vollgas und neutraler Haltung fahrbar. Nur «Ölwechsel» erreicht so Platin. Der Test vergleicht auch halbes und dreiviertel Gas mit allen sechs Maschinen.
- **Browser** · Abgleich der Zielschritte in Chrome, Karriere und Bestzeiten, alte Wiederholung, Geist, Zwei-Spieler-Duell, Start der sechs Prüfungen und aller Welten, Editor mit JSON-Rundlauf, Migration, Prämien, gesperrter Speicher, Touch und Gamepad über simulierte Eingaben. Der separate Katalogtest deckt Suche, Navigation und zwölf Layouts ab.
- **Grenzen** · Die automatisierten Fahrten belegen die Fahrbarkeit. Die Erkennung der Personen durch Bekannte, die persönliche Einschätzung der Schwierigkeit sowie Bildrate und Bedienung auf realen Mobilgeräten und mit einem physischen Controller sind offen.

Der Suchlauf `node tests/trials-solve.cjs AUSGABEVERZEICHNIS bonus 2,20,35 0 deep` schreibt in ein bestehendes Ausgabeverzeichnis. Die Modi heissen `race`, `bonus`, `platin` und `lower`. Strecken sind ab 1, Motorräder ab 0 nummeriert. Das Programm probiert Folgen aus Schritten, Gas, Bremse und Neigung aus. Neue Lösungen werden separat gespeichert.

## Archiv der Tour vom 17. Dezember 2026

Die folgende Tabelle gehört zur ursprünglichen Tour. Die 53 alten Aufzeichnungen und ihre Zielschritte sind mit `tests/trials-classic.cjs` prüfbar. Das Spiel zeigt ganze Millisekunden an. Die Tabelle rundet auf drei Dezimalstellen.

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

