# Crimson Ted · Prüfprotokoll vom 17. Dezember 2026

Geprüft wurde der lokale Stand der Karte `crimson-ted` unter **Action & Kampf**. Der Test verwendet eigene Browserprofile, einen lokalen HTTP-Server unter `/spasswebsite/` sowie einen separaten Dateistart. Die Prüfpunkte beziehen sich auf die [Qualitätscheckliste](../QUALITY_CHECKLIST.md).

## Wiederholen

Im Repository-Stamm mit Node.js 24.15.0, Python 3.10, Playwright für Python und installiertem Chrome ausführen. Die Tests installieren keine Abhängigkeiten. Das Spiel selbst benötigt nur einen Browser.

```powershell
node --test tests/crimson-ted.test.cjs
node tests/crimson-ted-run.cjs
python tests/crimson-ted.browser.py
python tests/catalog-browser.py
python tests/crimson-ted.browser.py --bench
```

Mit `--shots VERZEICHNIS` speichert der Spieltest zusätzlich Screenshots. Die optionale URL-Ergänzung `?test` gibt den laufenden Zustand für den automatisierten Browserzugriff frei. Tests von Eingaben und Grenzen benutzen getrennte Verfahren. Die Missionsläufe steuern Ted über den Eingabevektor der Simulation. Der Grenztest setzt gezielt Position, Treffer, verbleibende Zeit und Bossleben, um einzelne Übergänge auszulösen.

## Ergebnisse

| Bereich | Status | Beobachtung |
| --- | --- | --- |
| A1, A7, A8, T7 | Bestanden | Die Suche nach Crimson Ted ergab eine Karte mit exakter Beschreibung. Hin- und Rücklink, Unterpfad, Spielstart als Datei und die lokalen Medien funktionierten. Keine unbehandelten Seitenfehler oder HTTP-Fehler im Test. |
| A2–A6, T1, T2 | Bestanden | Chrome 159.0.8154.60 unter Windows, 1366 × 768. Alle Hauptmenübereiche, Spielmodi, erste Kampagnenmission bis zum Sieg, Sperren, Neustart, Niederlage, Fokusverlust, Esc, Tab, Nachladen, Waffentausch, Sprung, Impuls, Vollbild ein und aus. Die Zeit steht in Pause und Perk-Auswahl still. |
| M1–M4, M6–M9 | Bestanden | Der Testspieler gewann 48 von 48 Missionen mit Schwierigkeit Normal. Er darf pro Mission vier Startwerte ausprobieren. Bei den Missionen 21, 33, 41 und 48 brauchte er weitere Versuche. Die Eingaben entstehen aus dem bekannten Spielzustand, ohne Veränderungen an Schaden, Zielen, Gesundheit oder Zeit. Die Missionen werden einzeln gestartet. |
| M3, M4, M6–M9, T8 | Bestanden | Elf Node-Testgruppen. Alle 38 Waffen gegen ein Ziel samt Nachladen. Alle 52 Perks einzeln und ausgewählte Kombinationen. Alle 14 Power-ups, 27 Gegnerarten, Bossmuster mit drei Lebensbereichen, Komponenten, Rangwechsel, Wiederbelebungen, Hindernisse, Spawnabstand, Zielgrenzen, Begleiterverlust und Zeitüberschreitung. Alle 35 Erfolgsbedingungen sind mit Testdaten auslösbar. |
| M8, M9 | Bestanden | Ein Lauf je Zusatzmodus mit festem Startwert. Rush gewann nach 90 s, Boss Rush nach rund 49 s mit acht Bossen. Survival, Weapon Chaos und der Tageslauf erreichten je 224 s, Hardcore 220 s und der Katzenminzenmodus 211 s. Diese fünf Läufe endeten am Testlimit mit je zwei besiegten Bossen. Gleicher UTC-Tag und gleiche Eingaben erzeugten im Vergleichslauf gleiche Gegnerdaten. |
| T1, T2 Mobil und Gamepad | Bestanden | Emulierte Touchansichten 390 × 844 und 844 × 390. Zwei gleichzeitige Berührungen, Abbruch, Impuls, Pause, Drehung und Fortsetzen. Simuliertes Standard-Gamepad über die Browser-API für Bewegung, Zielen, Schiessen und Start. |
| P1, P2, P5 | Bestanden | Screenshots von Hauptmenü, Auswahl, Waffen, Spielfeld, HUD, Perks, Boss und Schlussbild kontrolliert. Die Kapitelübergänge wurden in Chrome über gezielte Bossniederlagen geöffnet. |
| P3, P4 | Bestanden | AudioContext startet nach Interaktion. Stummschaltung, Musikwert nach Neuladen und aktiver Audiokanal im Spiel geprüft. Hinweise, Ziele und Funk bleiben als Text verfügbar. |
| T3 | Bestanden | Siehe Bildmessung unten. Der getrennte Projektiltest begrenzt 1’200 Anforderungen auf 900 Geschosse und prüft danach die Wiederverwendung im Pool. |
| T4, T5, T6 | Bestanden | Erster Checkpoint, gespeicherte Abschüsse und Einstellungen nach Reload, Rekorde, Schutz vor Doppelzählung, ungültiges JSON, blockierter Speicher und simulierte Schreibfehler. Mehrfacher Wechsel zwischen Start, Spiel und Menü. |
| A7, A9, D1–D4 | Bestanden | Der vorhandene Katalogtest prüft 53 Karten in zwölf Kombinationen aus Fenstergrösse und Design sowie Suche, Filter, Verlauf, Favoriten und Links. Spielprofil, Figuren, Bildquellen, Gestaltung, Anleitung und Katalogtest angepasst. Fremde Änderungen in der gemeinsamen Arbeitskopie blieben erhalten. |
| M5, M10, T5 Altdaten | Nicht zutreffend | Einzelspielershooter ohne Rätselkampagne und ohne älteres Crimson-Ted-Speicherformat. |
| M1, M4, M6, P2–P5, T1–T3, T6 ergänzend | Nicht geprüft | Keine vollständige manuelle Kampagne, keine erschöpfende Kombination aller Perks, Waffen, Schwierigkeitsgrade oder Abbruchzeitpunkte. Keine subjektive Hörprüfung, keine Prüfung aller deutschen Systemstimmen, kein physisches Touchgerät oder Gamepad, kein Safari oder Firefox. Keine Messung der Eingabe-zu-Bildschirm-Latenz am Gerät und kein mehrstündiger Speicher-Dauertest. |

## Bildmessung

AMD Ryzen 7 7445HS, Windows, Chrome 159.0.8154.60 im Headless-Modus, 1366 × 768. Pro Szene lief eine Minigun mit unbegrenztem Magazin. Der Test verteilte zehn Gegnertypen um Ted, setzte hohe Gegnerleben und machte Ted für das Messfenster unverwundbar. Der reguläre Nachschub war ausgesetzt. Gegner bewegten sich, griffen an und kollidierten. Die Kamera blendete ausserhalb liegende Figuren aus. Nach 0,6 s Aufwärmzeit wurden rund vier Sekunden zwischen den Aufrufen von `requestAnimationFrame` ausgewertet.

| Aktive Gegner | Bildintervalle | FPS im Mittel | 95. Perzentil der Bildzeit | Maximale gleichzeitige Projektile |
| ---: | ---: | ---: | ---: | ---: |
| 60 | 240 | 59,7 | 17,0 ms | 19 |
| 300 | 242 | 60,0 | 16,9 ms | 23 |
| 1’000 | 241 | 60,0 | 16,8 ms | 74 |

Der vorherige Messlauf mit 1’000 Gegnern erreichte 59,5 FPS. Beide Messreihen sind kurze synthetische Lastfälle. Die 1’000 Gegner werden im Test gezielt erzeugt. Der reguläre Director begrenzt seinen Nachschub auf rund 680 aktive Gegner. Der Test belegt weder 1’000 gleichzeitig sichtbare Figuren noch eine Mindestbildrate für andere Geräte.

## Befunde und Nachtests

- Im ersten Browserlauf fehlten die Winkelfunktionen im animierten Menü. Nach Korrektur starteten Dateiversion und HTTP-Version wiederholt.
- Im ersten Gegnerlauf fehlten die Spuren des Wischroboters und der Zombie-Maus. Der Folgetest prüft beide Flächen. Der Schleimspawn wurde so versetzt, dass die Aufteilung auch nahe bei Ted funktioniert.
- Im ersten vollständigen Missionslauf leerte ein Bossabschuss die Projektilsammlung während der Iteration. Das Aufräumen erfolgt jetzt im Folgeschritt. Alle acht Einzelbosse, die Folge in Boss Rush und die acht Abschlussbilder bestanden den Nachtest.
- Weitere Nachtests betrafen die Schutzroute um Lara, phasenweisen Sog beim Dysonator, Dianas gemeinsame Kontrollpunkte und genügend Platz für die Pausentaste neben den Funkmeldungen.
