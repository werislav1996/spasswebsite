# TEDGER · Prüfprotokoll vom 19. Dezember 2026

**Ergebnis** · Alle 480 Müllwagenfahrten endeten auf Reihe 10 ohne Verlust. In 45 Fällen entfiel der unberechtigte Bonus. Alle 30 sauberen knappen Querungen behielten ihre 50 Punkte. Die grösste gemessene Abweichung einer aufgesetzten Pfote vom Tauchstamm betrug 0,01626 Welteinheiten bei einem Zielwert von höchstens 0,03.

Geprüft wurde das lokale Spiel `tedger/index.html` in `werislav1996/spasswebsite`. Die Vergleichsmessung «vorher» lief in einem separaten Export von `2b3720f3a243` mit dem angefragten Engine-Blob `0456492d3a5991c5d520b612739f35348ba216ac`. Die neun ursprünglichen Tests bestanden dort. Im lokalen Arbeitsverzeichnis war die erste Umsetzung aus `af7b065` bereits vorhanden. Ihre 21 Tests bestanden vor der Nachprüfung. Die Werte «nachher» beziehen sich auf die ergänzte Fassung.

Der separat gelieferte Gesamtpatch `TEDGER.patch` enthält alle Änderungen seit `2b3720f3a243`. Für einen Stand mit `af7b065` genügt `TEDGER-ab-af7b065.patch`. Die beiden Dateien sind Alternativen. Das lokale Arbeitsverzeichnis enthält die Korrekturen bereits. Andere Spiele, der Katalog und gemeinsame Assets blieben unverändert.

## Level 3 · Der gelbe Riese

Für jede Wartezeit von 0 bis 479 Ticks startete eine neue Simulation. Der Weg zu Ufer 8 war ↑ ↑ ← ← ← ↑ ↑ ↑ → ↑ ↑ ↑. Nach der Pause folgten zwei Sprünge nach oben. Die Tabelle zählt nur die Ereignisse `shield` und `near`. Sprung- und Landetöne bleiben unberücksichtigt. Die Häufigkeiten gelten ausschliesslich für diese Eingabefolge.

| Ergebnis von Ufer 8 bis 10 | Vorher | Nachher | Punkte vorher | Punkte nachher |
| --- | ---: | ---: | ---: | ---: |
| Karton verbraucht | 211 | 256 | 20 | 20 |
| Karton verbraucht und Bonus | 45 | 0 | 70 | entfällt |
| Sauber knapp vorbei | 30 | 30 | 70 | 70 |
| Freie Lücke | 194 | 194 | 20 | 20 |
| Summe der Fahrten | 480 | 480 | | |

Ted hatte vor dieser Querung jeweils schon einen Bonus und 355 Punkte. Zwei neue Reihen bringen 20 Punkte. Nur das bestätigte `near` erhöht `nearCount` und bringt weitere 50 Punkte.

| Pause in Ticks | Ereignisse vorher → nachher | Punktezuwachs vorher → nachher | Zähler ab Ufer 8, vorher / nachher | «Eine Schnurrhaarbreite» am Napf |
| ---: | --- | ---: | --- | --- |
| 0 | Karton → Karton | 20 → 20 | 1→1 / 1→1 | Verpasst |
| 95 | Karton und Bonus → Karton | 70 → 20 | 1→2 / 1→1 | Verpasst |
| 110 | Bonus → Bonus | 70 → 70 | 1→2 / 1→2 | Erfüllt |
| 120 | Frei → frei | 20 → 20 | 1→1 / 1→1 | Verpasst |

Ab Reihe 10 erreichten alle vier Läufe mit ↑ → → → → den Napf. Im Browser ergaben 95 und 110 Warteticks 835 beziehungsweise 885 Punkte und zwei Fischli. Das Ergebnis zeigte einen beziehungsweise zwei Beinaheunfälle. Beim Treffer knickte der Karton an der Kontaktposition ein und war nach 16 Ticks verschwunden. Kein zweiter Bonus, Klang oder Erleichterungseffekt.

**Nachprüfung des Rückwegs** · Nach der freien Fahrt mit 120 Warteticks wartete Ted auf Ufer 10 weitere 155 Ticks und sprang ↓ ↑. Beim ersten Patch stieg der Stand dadurch von 375 auf 425 Punkte und der Zähler von 1 auf 2. Im Nachtest blieb es bei 375 Punkten und einem Bonus. `nearBank` schliesst jetzt jedes erreichte neue Ufer am tatsächlichen Ruheplatz ab. In einer zweiten Probe fiel der Kartontreffer mit einer knappen zweiten Spur zusammen. Die Hupe ertönte und Ted erschrak, der Bonus blieb gesperrt.

## Tauchstamm und Landung

Der Browser-Test `contact_geometry` liest die transformierten Geometrien aller vier Pfotenballen und die Oberseite der gezeichneten Holzinstanz aus Three.js aus. Gemessen wurde mit neutraler Körperhaltung in 1280 × 720 und 390 × 844, jeweils in der Mitte und an beiden nutzbaren Rändern (±1,315). Für diese Messreihe lag der Mittelpunkt bei x = 0 und die Simulationszeit bei 0. Die Phasen der Stämme wurden gezielt gesetzt. Die Fehler sind die jeweiligen Maxima beider Formate und aller Messpositionen.

| Tiefe | Holzoberseite in Welteinheiten | Fehler beim Abtauchen | Fehler beim Auftauchen | Halt |
| ---: | ---: | ---: | ---: | --- |
| 0,00 | 0,3900 | 0,01355 | 0,01286 | ja |
| 0,25 | 0,2000 | 0,00887 | 0,01577 | ja |
| 0,50 | 0,0100 | 0,00653 | 0,01618 | ja |
| 0,54 | −0,0204 | 0,00750 | 0,01626 | ja |
| 0,56 | −0,0356 | entfällt | entfällt | nein |

Im Fahrversuch mit Phase 2 war Ted bei Tick 70 mit Tiefe 0,50 genau in der Stammmitte. Die Auflage lag mit Wellenbewegung bei 0,00530. Bei Tick 71 trat der Wasserverlust ein. Die Verlustanimation begann auf der letzten Auflagehöhe. Separate Simulationen prüften 0,5499 und 0,5501 in beiden Richtungen sowie beide Ränder und Punkte knapp ausserhalb.

Alle 15 Prognosen eines Seitensprungs stimmten bei Strömung in beiden Richtungen, Tauchstamm, Rollbändern und Rolltreppe mit Position und Zeit beim Aufsetzen überein. Die Zeitlupe lief vor, während oder nach dem Sprung aus. Auch die Begrenzung am Bandende wurde geprüft. Im Browser erschienen acht Leuchtsegmente für vier Ecken über tragenden Flächen. Über der Lücke gab es auch mit Ring keine Markierung. Die Ecken sagen keinen freien Verkehr voraus.

Bei geöffneter Klappbrücke und beim Lift verglich der Browser die tatsächlich gezeichnete Oberfläche in beiden Bewegungsrichtungen mit `support`. Bei einem Öffnungsgrad von 0,80 stimmten die Höhen bis auf weniger als 0,000001 überein. Die Freigabegrenze von 0,75 und die Öffnungszeiten blieben erhalten.

## Level 17 · Unter Wasser

`E.route(L.campaign(16),0,true)` lieferte einen Weg, den `replay` in einem neuen Zustand nachspielte. Der Lauf endete nach 449 Ticks mit drei Fischli, 900 Punkten und erfüllter Aufgabe «Trockene Pfoten».

| Reihe | Landetick | Abstand zur Stammmitte | Erlaubt | Auflagehöhe |
| ---: | ---: | ---: | ---: | ---: |
| 3 | 51 | 1,239 | 1,315 | 0,39800 |
| 8 | 207 | 0,622 | 1,315 | 0,40413 |

Ohne die erste Pause verfehlte Ted den ersten Tauchstamm. Bei einem weiteren Lauf holte Ted auf Reihe 4 den Karton und verfehlte ein Boot. Trotz drei Fischli, beiden Stammlandungen und Zieleinlauf blieb die Aufgabe verpasst. Die Aufgaben vergeben keine eigenen Punkte. Die Zeitrennen und die Fischli-Jagd enthalten keine Aufgaben.

Die separat mitgelieferte Aufnahme `TEDGER-Tauchphase.webm` zeigt einen weiteren Versuch. Nach der Landung auf Reihe 8 bleibt Ted stehen. Bei Tick 339 trägt ihn der Stamm noch (Tiefe 0,537), bei Tick 340 verliert er den Halt (0,587). Bei der Mitfahrt ab Tick 215 betrug der grösste gemessene Pfotenfehler in den aufgenommenen Posen 0,01504. Die stumme Chrome-Aufnahme dauert 7,47 Sekunden. Alle 224 Bilder liessen sich mit 1000 × 672 Pixeln bei 30 Bildern/s dekodieren. Zoom, Messanzeige, Achteltempo ab Tick 320 und Vierteltempo für die Verlustanimation gehören nur zur Aufnahme.

## Ausgeführte Prüfungen

Windows, Node.js 24.15.0, Python 3.10.11, Playwright 1.63.0, Chrome 159.0.8154.108, AMD Radeon 740M über ANGLE und Direct3D 11. Für alle Befehle ist der Repository-Stamm das Arbeitsverzeichnis.

| Prüfpunkte | Status | Nachweis |
| --- | --- | --- |
| M1, M3, M4, M8, T8 | Bestanden | `node --test tests/tedger.test.cjs` ergab 9/9 am Ausgangsblob und 24/24 nach der Korrektur. Die drei zusätzlichen Prüfungen für die Rückkehr ans freie Ufer, die zweite Warnspur und den erneuten Wassereffekt schlugen auf der ersten Umsetzung fehl und bestanden nach der Korrektur. Abgedeckt sind auch Schonzeit, Förderband, Doppelsprung, Ring und Zugwarnschwelle. |
| M2, M7, M9, T8 | Bestanden | `node --test tests/tedger.test.cjs tests/tedger-adventure.test.cjs` mit 31/31 Tests. Alle 40 Kampagnenwege mit drei Fischli, mindestens 10 von 13 erfolgreichen Startversätzen pro Kurs, acht Abenteuer, alle 49 Speicherinseln, je 48 Zeitrennen und Fischli-Jagden, 16 klassische Runden, 512 Endlosabschnitte und 100 Tages-Seeds. |
| A2–A6, P1–P5, T1, T2 | Bestanden | `python tests/tedger-browser.py` mit Tastatur, emulierten Wischgesten und in den Einstellungen zugeschalteten Tasten bei 390 × 844 und 844 × 390. Halten und Loslassen in beiden Ausrichtungen, parallele Tasten, Touch-Abbruch bei weiterhin gedrückter Taste, Fokusverlust, Pause, Rückkehr, Neustart, beide Aufgaben, Ergebnis und Karton geprüft. Menü von 320 × 568 bis 1440 × 900. |
| M1, P2, P3, T3 | Bestanden | Bei kontrollierten 30, 60 und 120 Bildaufrufen in einer Sekunde jeweils 60 Simulationsticks, zwei Landungen in Tick 15 und 30. Nur die erste weitere Richtung wurde gepuffert. Kurze Live-Stichprobe über 41 Bildabstände bei 1280 × 720 mit 60 Bildern/s, 70 Zeichenaufrufen und 98 464 Dreiecken. |
| P3, P4 | Bestanden | Der Browser zählte Web-Audio-Starts und Ereignisse für Absprung, trockene Landung, Holz, Ring und Wasserverlust. Beim Ablaufen des Rings im Wasser folgte auf `splash` nur `loss`. Ein direkter Wasserverlust spielte nur `water` nach dem Absprung. Level 23 löste beim Start und nach R jeweils einmal die Zugwarnung aus. Stumm entstanden keine neuen Audioquellen. Bei Tiefe 0,25 bis 0,56 blieben in beiden Tauchrichtungen jeweils sechs Warnblasen am mittleren Stamm oberhalb des Wassers sichtbar. |
| A1, A8, T4, T5, T7 | Bestanden | Lokales HTTP, direkter Dateistart bei gesperrtem Speicher, synthetischer Altspielstand, Neuladen, Checkpoint, Bestzeiten, unveränderte Schlüssel von `tedger.v1` und Erhalt eines fremden Eintrags. Der abschliessende Browserlauf meldete keine Skript- oder HTTP-Fehler. |
| A9, D1–D4 | Bestanden | Projektregeln und Spieleintrag mit Katalog, Anleitung und Code verglichen. TEDGER-Diff und Suchanker geprüft. Alle JavaScript-Dateien unter `tedger/` mit `node --check` geprüft. |
| T1–T3, P4 | Nicht geprüft | Physische Mobilgeräte, echte 30-/120-Hz-Displays, weitere Browser, längere Leistungsmessungen und Klang über Lautsprecher. Emulierte Berührungen und kontrollierte Bildintervalle belegen keine Hardwarelatenz oder subjektive Klangqualität. |
| A7, T7 | Nicht geprüft | Kein erneuter vollständiger Katalogtest und keine Prüfung einer veröffentlichten Website. Der Einstieg und die gemeinsamen Dateien sind unverändert. |
| M5, M6, M10 | Nicht zutreffend | Keine neuen Rätsel, Bosskämpfe oder Mehrspielerfunktionen im Auftrag. |

## Geänderte Dateien und Suchanker

| Datei | Suchanker |
| --- | --- |
| `tedger/engine.js` | `support`, `landing`, `hopBase`, `launch`, `lose`, `collisions`, `footing`, `bank`, `task`, `revive`, `copy` |
| `tedger/levels.js` | `campaign`, `challenge` |
| `tedger/districts.js` | `fixtures`, `CLEARANCE`, `deckHeight` |
| `tedger/art.js` | `platform`, `logDeck` |
| `tedger/scene.js` | `ground`, `playScene`, `arrival` |
| `tedger/cat.js` | `pose`, `boxPose`, `paws.forEach`, `tail.forEach` |
| `tedger/game.js` | `assignment`, `input`, `held`, `simulate`, `frame`, `hud`, `finish`, `result`, `help` |
| `tedger/sound.js` | `play`, `environment` |
| `tedger/style.css` | `span.task`, `.line.missed`, `#card:has(.line.task)` |
| `tests/tedger.test.cjs` | `truck`, `lane`, `replay`, `Tauchstamm`, `Landepunkt`, `Trockene Pfoten` |
| `tests/tedger-browser.py` | `mobile`, `timing`, `tasks`, `contact_geometry` |
| `tedger/README.md` und dieses Prüfprotokoll | Start und Steuerung, Suchanker, Prüfung vom 19. Dezember 2026 |
