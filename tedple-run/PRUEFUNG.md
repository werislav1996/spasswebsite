# Tedple Run – Flucht vor dem Staubsauger

Prüfung vom 19. Dezember 2026 · [Lokaler Start](index.html) · [Rolltor](../tests/tedple-run-bilder/rolltor.jpg) · [Fenstersprung](../tests/tedple-run-bilder/fenster.jpg)

## Steuerung und Durchfahrt

Wische oder nutze die Pfeiltasten, WASD oder die zuschaltbaren Bildschirmtasten. Gelb markiert das sichere Eingabefenster. In den letzten elf Physikschritten einer vertikalen Aktion nimmt Ted genau einen gegensätzlichen Befehl an. Ein kurzes Wischen nach unten vor der Landung führt direkt ins Rutschen. Beim Spurwechsel bleibt der Sprung erhalten. Pause, Fokusverlust, Treffer, Ende und Neustart löschen den vorgemerkten Befehl.

[Seitenansicht öffnen](index.html?clearance=1) und im Lauf mit **O** ein- und ausblenden. Das Zusatzbild zeigt das echte Three.js-Modell mit den höchsten Punkten von Kopf und Rücken. Die orange Linie am Boden zeigt den geprüften Weg. Die Kamera hebt die Kulisse erst nach dessen Ende an.

| Probe | Vorher | Nachher |
| --- | --- | --- |
| Wechsel nach 81 Sprung- oder 77 Rutschticks | verworfen | einmal vorgemerkt, ab Tick 71 bzw. 67 |
| Seed 42, Eingabe nach 1729 Ticks | voll geduckt | voll geduckt, sauber durch |
| Seed 42, Eingabe nach 1773 Ticks | 1,18 % Duckpose und Beinahe-Signal | 2,8 % Duckpose und Treffer mit 6 s Verfolgung |
| Seed 42, ohne Rutschen | Treffer | Treffer |
| Simulation während des Fenstersprungs | Kamera an mit halbem Tempo | beide Einstellungen mit vollem Tempo |
| 50 Grundstrecken à 4800 m | je Ort 150-mal eine Folge | je Ort 50-mal A, B und C |

Der Eintritt am ersten Rolltor bleibt auf Tick 1774. Die Prozentwerte beschreiben die Animation. Bei normaler Durchfahrt berechnet das Modell 0,590 m für den Kopf und 0,525 m für den Rücken. Das reale Modell lag in der Bildfolge bei rund 0,59 bzw. 0,53 m. Bei Seed 42 ist die Hilfe nach den Ticks 1722 bis 1762 gelb. Auch eine knappere Durchfahrt nach Tick 1766 gelingt. Der Luftzug folgt der bestandenen Reihe.

[model.js](model.js) führt die Haltung mit 120 Hz. Von den 78 Rutschticks entfallen 10 auf das Absenken und 11 auf das Aufrichten. Liegt der Rücken bei einer erfolgreichen Einfahrt noch unter der Kante, wartet Ted mit dem Aufrichten. Die Prüfung lässt 15 mm Spielraum. Alle Längen sind in lokalen Streckenkoordinaten gemessen.

| Hindernis | Unterkante | Eintritt vor Reihenmitte | Rücken frei nach Reihenmitte |
| --- | ---: | ---: | ---: |
| Regal | 0,643 m | 0,46 m | 0,970 m |
| Rolltor | 0,630 m | 0,46 m | 1,035 m |
| Rohr | 0,630 m | 0,46 m | 1,230 m |
| Wäscheständer und Leine | 0,635 m | 0,46 m | 0,935 m |

## Varianten und Streckenwahl

| Szene | A | B | C |
| --- | --- | --- | --- |
| Martin mit dem Sauger | SWJ | JCS | WSJ |
| Wasser in der Küche | JBJ | SJW | WJS |
| Paketchaos | LCW | CWR | WBL |
| Fenster und Balkon | JSJ | JWL | JCS |

J bedeutet springen, S ducken, W ausweichen und B die bisherige Spur verlassen. L, C und R geben die freie Spur an. Die Spiegelung vertauscht links und rechts. Jede Szene hat zwei eigene Abstände pro Variante und eine vom Startwert bestimmte Reihenfolge. Ein rechts gewählter Balkon zählt den ausgelassenen Besuch zurück, auch bei langem Vorlauf. Ausfahrt, Anschlusshindernisse und die Reservierung der Zoomies-Landung bleiben erhalten.

## Prüfungen im Repository-Stamm

Windows · AMD Radeon 740M, ANGLE D3D11 · Node 24.15.0 · Python 3.10.11 · Playwright mit Chrome 159.0.8154.108 ohne sichtbares Fenster. Die Browserprüfungen verwenden isolierte Profile. Das Spiel benötigt diese Testwerkzeuge nicht.

```powershell
node --test --test-isolation=none "tests/tedple-run*.test.cjs"
python tests/tedple-run.browser.py
python tests/tedple-run-input.browser.py --shots tests/tedple-run-bilder
python tests/tedple-run-performance.browser.py
python tests/tedple-run-audio.browser.py
git diff --check origin/main -- tedple-run tests/tedple-run.test.cjs
```

- **Bestanden · M1–M3, M8, T8.** 54 Node-Tests. Darunter 24 gespeicherte Eingabefolgen für zwölf Varianten in beiden Orientierungen, je bei Anlauf- und Höchsttempo ohne Schutz. Bei 30, 60 und 120 Hz waren Distanz, Spur, Kombo und Ereignisse identisch, auch in der gesonderten Fehlereingabe am Rolltor. Alle gelben Ticks wurden für fünf Geschwindigkeitsprofile einschliesslich Risikoweg geprüft. Zwei 30-Minuten-Modellläufe, je 1000 Seeds für Strecken und tatsächliche Läufe, Geisterende im Hindernis, Absturz, verpasste Kurve, beide Gabelrichtungen und ausgelassene Boosts sind abgedeckt.
- **Bestanden · A2, A4–A6, A8, T1, T2, T4–T7.** Lokaler Dateistart und HTTP unter `/tedple-run/`. Desktop 1280 × 720 mit Tastatur und Maus, emuliertes Touchprofil 390 × 844 und 844 × 390 mit Wischgesten sowie Buttons. Pause mitten im Rutschen, Fokusverlust, Neustart, Menü und Spielende ergaben genau eine Abrechnung pro gewertetem Lauf. Die Prüfung übernahm den v1-Rekord als Klassiker, kaufte Halsband und Verbesserungen und prüfte Guthaben, Auswahl und Einstellungen nach erneutem Laden aus v2. Fehlerhafte Daten und Schreibfehler wurden zusätzlich im Modelltest geprüft.
- **Bestanden · P1–P3, P5.** Die beiden verlinkten Bildfolgen zeigen je drei Aufnahmen bei 880 × 520, oben mit und unten ohne Kamerabewegung. Die Messpunkte waren 1729, 1784 und 1821 für das Tor, 16699, 16764 und 16811 für das Fenster. Die Eingaben und Modellwerte stimmten nach dem Intro überein. Für die manuelle Fensterprobe wurden spätere Power-ups ausgelassen. Die Vorwarnungen aller 36 Szenenreihen wurden zusätzlich bei 740 × 440 gesichtet.
- **Bestanden · T3, T6.** Bei 960 × 540 wurden Anfang und Ende im normalen Lauf sowie dazwischen 1197 Bilder im Abstand von je 0,75 simulierten Sekunden gemessen. Die Bildrate des beschleunigten Streckentests betrug vor dem Umbau 59,1 und danach 57,6 Bilder/s. Die 95. Perzentile der Bildzeiten betrugen 18,3 und 18,1 ms. Anfang und Ende lagen nach dem Umbau bei 60,1 Bildern/s. Über 10 704 m traten alle zwölf Varianten auf. Maximal 22 Hindernisse, 109 Fischli, sechs Räume und sechs Partikelgruppen blieben gleichzeitig aktiv. Nach 300, 600 und 900 simulierten Sekunden zählte Three.js jeweils 44 Geometrien und 32 Texturen. Die Messung trennt das erstmalige Laden der Materialien vom Dauerbetrieb.
- **Bestanden · P3, P4, T6.** Der Web-Audio-Test lief über 145 simulierte Sekunden und 1505,1 m durch alle vier Orte. Er zählte keine Pfotenschritte im Sprung, im Gleiten oder auf dem Geländer und genau acht Reibegeräusche bei acht Rutschaktionen. Gleichzeitig liefen maximal 12 von 18 möglichen Szenenklängen und insgesamt höchstens 42 Quellen inklusive Musik. 3,5 Sekunden nach dem Lauf waren alle Szenenklänge beendet. Die beiden dauerhaften Quellen des Saugers blieben erhalten. Pause mitten im Gleiten, Fortsetzen, Stummschalten sowie getrennte Schalter für Effekte und Musik wurden am Audiographen geprüft.
- **Bestanden · A9, D1, D3, D4.** Katalog und Spielprofil abgeglichen. Anleitung im Spiel aktualisiert. Tedoodle Jump, Getting Over Ted und Purrtal wurden mit dem geänderten gemeinsamen Modell lokal gestartet, bewegt und pausiert. Der ältere Aufruf mit `duck` bleibt erhalten. Die Originalstimmen und der Speicheradapter sind unverändert.
- **Nicht geprüft.** Physische Mobilgeräte, echtes Drehen des Geräts, weitere Browser, subjektiver Klang und räumliche Ortung über Lautsprecher oder Kopfhörer. Die Messung mit Chrome auf diesem PC sagt nichts über die Bildrate auf einem Telefon aus. Vollbild und der übrige Spielekatalog waren kein Teil der Funktionsprüfung.

## Geänderte Dateien

- [model.js](model.js) steuert Eingaben, Haltung, Durchfahrten, Wertung und Streckenwahl. [game.js](game.js) und [index.html](index.html) verbinden Eingabe, Kamera, Ton und Anleitung.
- [ted.js](ted.js) bewegt Ted und erkennt Pfotenkontakte. [world.js](world.js) und [action.js](action.js) zeigen die Hindernisse und ihre Vorwarnungen. [clearance.js](clearance.js) liefert die zuschaltbare Messansicht. [sound.js](sound.js) ordnet den Bewegungen und Szenen die Geräusche zu.
- Der bestehende [Streckentest](../tests/tedple-run.test.cjs) prüft den Wintergarten bei Höchsttempo in einem Abschnitt, den keine Zoomies-Landung reserviert. Zusätzliche Node-Tests prüfen [Durchfahrt und Steuerung](../tests/tedple-run-clearance.test.cjs), [Szenen](../tests/tedple-run-scenes.test.cjs), [Körperhaltung](../tests/tedple-run-pose.test.cjs) und [Ton](../tests/tedple-run-audio.test.cjs).
- Hinzu kommen die Browserprüfungen für [Eingaben, Speicherstände und Bildfolgen](../tests/tedple-run-input.browser.py), [Dauerlauf](../tests/tedple-run-performance.browser.py) und [Web Audio](../tests/tedple-run-audio.browser.py), dieses Protokoll und die beiden oben verlinkten Bildfolgen.
