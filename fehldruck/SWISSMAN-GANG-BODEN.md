# SWISSMAN · Fussauflagen

[Vergleichsfilme](previews/gang/index.html#treppe) · [Verfolgung in Zürich](SWISSMAN-VERFOLGUNG.md)

`gang-boden.js` bestimmt mit `tritt` die Landestelle in Weltkoordinaten. `floorAt` und `untergrund` wählen die erreichbare Etage. `auflage` ordnet die Höhe einer Treppe im selben Kartenausschnitt zu. Die Funktion `stufe` verwendet für die Zürcher Treppen die Anzahl aus `m.stiegen` und die Oberfläche aus `swiss-zuerich-bild.js` (`haustreppe`). Die übrigen Treppen folgen `swiss-welt.js` (`weg`) und ausserhalb der Kampagne `world.js` (`stairwork`). Die Bewegung der KI verwendet weiterhin die durchgehenden Kollisionsrampen.

Ein Zürcher Auftritt ist 29 cm tief, die Sohle 31,5 cm lang. Die Fussmitte liegt deshalb 1,4 cm talwärts versetzt. Seitlich bleibt die geplante Spur erhalten. Vor Zargen, Deckungen und offenen Kanten verkürzt `tritt` das Ziel. Auch der Weg zu langen Zielen muss frei sein. Bei fehlender Auflage oder einem unzugänglichen Stockwerk prüft die Funktion einmal ein kürzeres Ziel und verwendet sonst die Standfläche der Wache. Die Probe im Stockflur ergab drei Zugriffe auf den Bodenindex für ein freies Ziel und sieben unmittelbar an der Zarge. Diese Werte gelten pro Aufruf von `tritt`, einschliesslich der Prüfungen in `stand`.

## Vergleich an den Modellgelenken

`node tests/swiss-gang-boden.mjs` nutzt vier Eingabefahrten aus `zuerich` mit 120 Hz auf Normal. Für die Referenz dieselbe Testdatei im Verzeichnis `fehldruck/tests/` von `7df27531db8c9d82750d2200b7fd6476bebbcb37` mit `--referenz` ausführen. Gemessen unter Windows mit Node 24.15.0. Beide Türen öffneten sich in jeder Fahrt. Die Wache verlor den Sichtkontakt und fand den Spieler auf der Zieletage wieder.

`sohlenprobe` misst nach `cast.update` und dem Aktualisieren der Weltmatrizen die untere Mitte beider Sohlen. Der lokale Punkt am Knie war (0, −0,443, 0,054) m und liegt nun am Fussgelenk bei (0, −0,093, 0,054) m. Als Vergleich dienen die beim Aufbau von `wohnbild` erfassten Trittplatten und die angrenzenden Podeste. Die Messung umfasst alle Takte mit mindestens 31 cm Höhenunterschied zwischen der Wache und der nächsten Podestebene. Für das 95. Perzentil zählt je Takt der kleinere absolute Abstand der beiden Sohlenmitten von der jeweiligen Oberfläche. Das erfasst auch Takte ohne belasteten Fuss.

| Weg | Sohlenproben | Mehr als 2 cm unter der Oberfläche, vorher → nachher | Näherer Fuss, p95 in mm, vorher → nachher | Flach belastete Proben / Kontakte nachher |
|---|---:|---:|---:|---:|
| Haus abwärts | 728 | 356 → 0 | 176,26 → 23,34 | 211 / 24 |
| Haus aufwärts | 918 | 323 → 0 | 193,31 → 22,04 | 341 / 29 |
| Hof abwärts | 728 | 341 → 0 | 181,49 → 23,28 | 216 / 25 |
| Hof aufwärts | 806 | 314 → 0 | 178,56 → 21,41 | 272 / 28 |

Der grösste Abstand des näheren Fusses sank über alle 1 590 Takte von 220,71 auf 39,05 mm. Bei den 1 040 flach belasteten Proben in 106 Kontakten lag der maximale absolute Höhenfehler unter 0,01 mm. Der Referenzstand markiert keine Lastphasen. Die Messung erfasst die Sohlenmitte. Der gesamte Schuhrand, die dünnen Zierleisten auf den Tritten und die Kollision der Zehen während des Schwungs sind damit nicht vollständig geprüft.

## Boden und Mitfahrt

- Die separate Bodenprobe erfasste auf denselben vier Fahrten je 48 Stufen mit insgesamt 4 526 Zielpunkten neben der tatsächlichen Laufspur. Die Kollisionsrampe lag bis zu 84,39 mm neben der sichtbaren Oberkante. Die ermittelten Fussziele lagen in allen vier Läufen weniger als 0,01 mm daneben. 288 zusätzliche Punkte auf den 144 Stufen im Haus und im Hof ergaben beim selben Vergleich 57,97 mm vorher und weniger als 0,01 mm nachher.
- Auf allen zwölf Karten prüft der Test je einen Punkt pro höhenänderndem Treppenlauf, zusammen 74. Weitere Fälle sind die vier Klotener Podeste samt der unteren Halle und der Absturzkante, Tür 7 offen und geschlossen, Zarge, Sitzmauer, die Loggia mit ungültigem Bodenwert −50, Trottoir, abgesenkter Randstein und eine Druckereitreppe.
- `versatz` beschreibt die Z-Bewegung der Auflage. In je 84 Takten verschoben `boee`, `fahrbetrieb` und `shunt` eine Wache ohne eigenen Gehauftrag um +782,25 mm auf dem Schwimmsteg, −99,40 mm auf dem Frachter und −546 mm im Tram. Beide gespeicherten Kontaktpunkte blieben relativ zur Auflage innerhalb 0,001 mm stabil. Die Wache löste keinen Schritt aus. Die Probe prüft die Simulation der Mitfahrt. Am Zürcher Hauptbahnhof laufen die Rolltreppen nur im Bild um. Die Wachen folgen dort weiter der zusammenhängenden Rampe.
