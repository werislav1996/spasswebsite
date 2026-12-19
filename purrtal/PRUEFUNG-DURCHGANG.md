# Purrtal – Die Dose ist eine Lüge

Prüfstand vom 19. Dezember 2026 · `purrtal` · [Spiel starten](index.html)

Die Ausgangsdateien im lokalen Checkout stimmen mit den vorgegebenen Git-Blobs überein. Für [model.js](model.js) ist es `30a59f6511f3`, für [world.js](world.js) `ae8a429f61dc`. Die vier Diagnoseblöcke liefen in der angegebenen Reihenfolge in einer temporären CommonJS-Datei im Repo-Stamm. Node 24.15.0, Windows, Physikschritt 1/120 s. Die 36 Kampagnenkammern und ihre Lösungswege blieben unverändert.

## Vergleich der vier Diagnosen

### 1 · Sprünge im freien Labor

Nach 60 Schritten Anlauf landete Ted bei allen 101 Stickstellungen nach 95 Schritten. Das Maximum wanderte von 73 % auf 100 %. Vorher übertrafen 43 Stellungen den Vollgaswert um mehr als 1 mm, danach keine. Die Weite steigt über die gesamte Messreihe. Im Schleichgang sank das Spitzentempo von 5,647 auf 2,200 m/s.

| Stick | Strecke vorher in m | Strecke nachher in m | Spitze nachher in m/s |
| --- | ---: | ---: | ---: |
| 25 % | 1,5882 | 0,8906 | 1,125 |
| 50 % | 3,1764 | 1,7812 | 2,250 |
| 73 % | 4,2367 | 2,6006 | 3,285 |
| 80 % | 4,1596 | 2,8500 | 3,600 |
| 100 % | 3,5625 | 3,5625 | 4,500 |
| 100 % schleichend | 3,1059 | 1,7417 | 2,200 |

### 2 · Wäschefall

Beide Klappen aus Teds Sicht gesetzt, Stick beim ersten Durchgang losgelassen. Alle Landungen lagen auf der Plattform bei x = −2,8 und y = 2,755 m. Alle vier neuen Läufe erreichten anschliessend über Wagen und Sprung die Tür ohne Rücksetzung.

| Stick | Durchgangsschritt | Austritt vertikal vorher → nachher in m/s | Höhengewinn vorher → nachher in m | Landeschritt vorher → nachher | z nachher in m |
| --- | ---: | ---: | ---: | ---: | ---: |
| 50 % | 158 | 3,375 → 2,250 | 0,461 → 0,202 | 241 → 218 | −6,429 |
| 73 % | 119 | 4,927 → 3,285 | 0,991 → 0,436 | 235 → 203 | −5,809 |
| 80 % | 112 | 5,400 → 3,600 | 1,192 → 0,525 | 238 → 203 | −5,628 |
| 100 % | 97 | 4,500 → 4,500 | 0,825 → 0,825 | 207 → 207 | −5,137 |

### 3 · Zwei Portionen

Abstand des Modellrands zur Trennwand in Millimetern. Beim Ablegen ohne Stoss blieb der Abstand bis eine Sekunde nach der Freigabe jeweils gleich. Negative Werte zeigen das Eindringen in die Wand.

| Winkel | 0° | 30° | 45° | 60° | 70° | 75° | 80° | 90° |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Vorher | −20,0 | −12,0 | −20,3 | −70,0 | −107,9 | −127,9 | −104,1 | +40,0 |
| Nachher | +0,8 | +0,7 | +0,6 | +0,4 | +0,3 | +0,2 | +0,1 | +40,0 |

Die Modelltests prüfen alle 32 Kombinationen aus Winkel, Spiegelung und Ablegen oder Stossen auch bei jedem der folgenden 120 Schritte. Zusätzlich wurde in Chrome die sichtbare Geometrie mit `THREE.Box3.setFromObject(mesh, true)` in Weltkoordinaten gemessen. Der kleinste Abstand betrug beim Halten rund 0,215 mm, nach 20 und 120 Schritten je rund 0,260 mm. Die Mitte des sichtbaren Objekts entsprach dem Modellpunkt. An der Innenkante blieben beide Seiten frei. Die erste Waage meldete beim Absetzen, Abheben und erneuten Absetzen jeweils genau einen Zustandswechsel.

### 4 · Dritter Durchgang

Vorher und nachher führten zwei Fallrunden mit 3,1 und 13,3 m/s abwärts zum waagrechten Austritt mit 18,6 m/s. Erster Bodenkontakt bei (0 / 0,395 / 5,1265) m, Schleifenindex 269, drei Platzierungen und drei Durchgänge in der Luft, kein Sturz. Neu zählt der erste Bodenkontakt im Ring um (0 / 5,1) mit 1,25 m Radius genau einmal. Der Ausgang bleibt frei. Die Bestätigung gilt für den laufenden Laborbesuch und wird bei Neustart oder Sturz gelöscht.

Beide Klappenfarben, unterschiedliche Wechselzeitpunkte und Blickwinkel, knapp innerhalb und ausserhalb des Rings, zu frühe und zu späte Umlenkung, Gehen ins Feld nach einer Fehllandung sowie Rücksetzung geprüft. Die Messung des Austrittstempos erfolgt nach der Drehung der Relativgeschwindigkeit und vor Addition der Geschwindigkeit des Ausgangsträgers.

## Dateien und Suchanker

| Stelle | Aufgabe |
| --- | --- |
| [model.js](model.js) · `Run.step`, `const wish` | Fehlenden Impuls nur in Eingaberichtung ergänzen. Querbewegung, Steuerpause und Vertikalbewegung bleiben erhalten. |
| [model.js](model.js) · `sweep`, `reach`, `carryAnchor`, `carryPoint`, `movePlatform`, `release`, `overPad` | Volumen auf dem Weg ab den Pfoten und ab der letzten Position prüfen. Erhöhte Ablagen erlauben zuerst einen waagrechten Zug. Ein blockierter Versuch lässt die Dose in der Hand. |
| [model.js](model.js) · `transport`, `landingPasses`, `landingSuccess` | Gegenstand beim Durchtritt auf der Ausgangsseite verankern. Fallfolge vor dem Löschen von `airChain` auswerten. |
| [levels.js](levels.js) · `PurrLab`, `landingZone` | Ring und freiwillige Aufgabe ausschliesslich im freien Labor. |
| [game.js](game.js) · `help`, `events`, `refreshHud` | Anleitung, Laborfortschritt, Ton und reduzierte Bewegung. Die Eingaben in `moveStick` und `run.tick(dt,` liefern bereits Zwischenwerte. |
| [art.js](art.js) · `can`, [machines.js](machines.js) · `reflector`, [ted.js](ted.js) · `heldPoint` | Deckel und Lasche in das Kollisionsvolumen einpassen. Spiegel und Pfoten folgen dem Griff. |
| [world.js](world.js) · `glazedFloor`, `eyeClearance`, `rollTin`, `viewOffset`, `drift` | Ring im Bodenbelag, freie Sicht am Deckel, begrenztes Rollen und weiche Blickkorrektur. |
| [sound.js](sound.js) · `crosswind`, `case 'warp'` | Räumliche Fall- und Flugklänge, Lautstärke, Tonhöhe und Abstand zwischen Impulsen. |
| [index.html](index.html) · `?v=3.4.0`, [Spielprofil](../GAME_REFERENCES.md#spiel-purrtal) | Geänderte lokale Skripte neu laden und Spielprofil aktualisieren. |
| [Physik](../tests/purrtal-passage-physics.test.cjs), [Labor](../tests/purrtal-passage-lab.test.cjs), [Darstellung](../tests/purrtal-passage-view.test.cjs), [Ton](../tests/purrtal-passage-audio.test.cjs) | Automatisierte Regressionstests zu allen vier Diagnosen. |

## Abnahme nach der Qualitätscheckliste

| Punkte | Status | Nachweis und Grenzen |
| --- | --- | --- |
| A1, A7–A9, T7–T8, D1–D4 | Bestanden | `python tests/catalog-browser.py` mit Chrome und 16 Layouts. Direkter Spielstart über lokalen HTTP-Unterpfad. Alle Purrtal-Tests mit `node --test "tests/purrtal-*.test.cjs"`. Git-Abgleich der betroffenen Dateien. Keine Änderung an gemeinsamem Code, fremden Spielen oder vorhandenen Speicherformaten. |
| A2–A6, M1–M2, M4–M5, M7–M9 | Bestanden | Betroffene Menüs und Hinweise, Pause, Fokusverlust, Rückkehr und Neustart. Alle 36 Kammern mit dem Eingabetreiber aus `tests/purrtal-input.cjs` normal und gespiegelt im Modell bis zur Tür. In Chrome zusätzlich die 36 normalen Routen im laufenden Spiel über die Menüfolge mit echten Speicher- und Ergebnisfunktionen. Die Eingaben wurden beschleunigt im Modell eingespielt, Start und Ergebnis gerendert. Keine Rücksetzungen. Nach Neuladen 36/36. |
| M4–M5, T4–T6 | Bestanden | Kammern 5, 6, 9 mit bewegter Klappe, 19 mit Luftstrahl und 30 mit Spiegel bis zur Tür. In 30 zusätzlich das Prisma abgehoben und wieder eingesetzt. `campaign.js` und `trials.js` über vorhandene Akten-, Rekord-, Schicht- und Tagesprüfungen abgedeckt, einschliesslich alter Daten, gesperrtem Speicher, Zeit und Klappenzahl. `purrtal.store.1` blieb erhalten. Der Laborversuch änderte das gespeicherte Fortschrittsobjekt nicht. |
| P1–P3, P5, T1–T2 | Bestanden | Windows, Headless-Chrome 159 mit WebGL. 1366 × 768 mit Maus, Pointer Lock und Tastatur. Bei 390 × 844 und 844 × 390 emulierte Touchpunkte für 73 % Stick, Blick und Sprung gleichzeitig. Abheben und Abbruch der Berührung, Schleichen, Fokusverlust und Pause geprüft. Firefox 155 und WebKit 26.6 unter Playwright sowie Chrome bei 844 × 390 mit vertauschten Farben und reduzierter Bewegung im Labor sowie acht Ablagewinkeln in Kammer 6 geprüft. |
| P3–P4 | Bestanden | In Chrome mit Web Audio bei 48 kHz getrennte Fall- und Flugkurven, Stereoseiten, Sprachabsenkung und Stummschaltung gemessen. Stumm ergab auf beiden Kanälen null. Keine überlappenden Durchgangsimpulse im Schleifentest. |
| T3 · Zeitverhalten | Bestanden | Bei 30, 60 und 120 Hz vorgegebenen Bildzeitstempeln in Chrome stimmen alle 15 Stichproben von Position, Geschwindigkeit und Simulationszeit überein. Eingaben für Laufen, Sprung, Seitwärtsbewegung, Schleichen und Loslassen über 1,5 s. |
| A2, P4, T1–T3, T6 · weitere Umgebung | Nicht geprüft | Keine vollständige manuelle Menürunde, kein subjektiver Hörtest, keine echten Mobilgeräte, Safari oder Android-WebView. Keine Messung der nativen Bildrate, Latenz oder Langzeit-Speicherlast auf Hardware. Tabwechsel löste in Chrome `blur` aus. Den vollständig verborgenen Tab deckt ein Controller-Test ab. |
| M3, M6, M10 | Nicht zutreffend | Keine Gegner-, Boss- oder Mehrspielermechanik in diesem Auftrag. |

Bei der ersten Umstellung scheiterte die Aufnahme in Kammer 18 an der erhöhten Ablage. Nach dem zweistufigen Griff bestand die Kampagne wieder. Ein separater Geometrietest zeigte beim schrägen Stoss noch einen ausschwenkenden Rand. Die Darstellung begrenzt den Rollwinkel jetzt anhand des freien Raums. Beide Fälle sind in der Wiederholungsprüfung enthalten.
