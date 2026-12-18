# THE LAST CAN · Werkplan
18. Dezember 2026 · Neuer Eintrag in Strategie & Simulation. Entscheid pro Welle – Schrott in Reichweite, Abschirmung oder Versorgung investieren und draussen die richtige Flanke halten. Keine fremde Spielvorlage. Die vier freigestellten Porträts, Barlow Condensed und DM Sans kommen aus dem lokalen Bestand. Die Website ermittelt Suche, Favoriten und Verlauf direkt über data-game. Bestehende Änderungen und Spielstände bleiben erhalten.

## Nacharbeit vom 18. Dezember 2026

Die jüngste Prüfung bezieht sich auf den überarbeiteten Spielordner. Die Abschnitte ab Phase 1 dokumentieren die erste Umsetzung einschliesslich der damaligen Messwerte.

### Spielfehler und Bedienung

- [Teds Staffel](tests/ted.test.js) funktioniert mit allen drei zulässigen Startwaffen, nach dem Laden und bei bereits sechs Waffen. Der Drohnenerwerb während der acht Sekunden erzeugt keine Doppelstaffel. Bauvorschau, Auswahl und Versorgung teilen sich die Berechnung von Reichweite und Strom.
- [Gebietsprüfungen](tests/terrain.test.js) kontrollieren die sichtbaren Ausgänge in den ersten vier Wellen, fünf begehbare Brücken, vier Rampen und den Rückweg von alten Standorten in Felstaschen. Acht laufende Einsätze der vorherigen Version über alle sechs Karten wurden importiert, weitergespielt, gespeichert und nochmals geladen.
- Der erste Finger öffnet die Bauansicht beim Klick. Ein zweiter Finger kann sie während der Bewegung direkt öffnen. So landet ein Tipp beim Menüwechsel nicht versehentlich auf einem Bauplan. Der [zusätzliche Touch-Test](tests/field.py) prüft die Zielrichtung in Weltkoordinaten, den 346-m-Radius, die Tesla-Staffel und den Schutzwert im Hoch- und Querformat.
- Die aktualisierte Testreihe im lokalen Website-Ordner bestand mit **115 von 115 Node-Tests** ohne übersprungene Fälle. [Weitere Prüfungen](tests/balance.test.js) decken Bewegung am Kartenrand, Bergung, Beschuss, Schilde, die Angebotsgarantie, Funk und Wetter ab.

Die letzte Korrektur betrifft den Ausweichweg der Gegner am Fluss. Beim Nachspielen des Startwerts 83 740 257 im Website-Ordner endete Welle 19 nach 39,37 s. Der Einsatz gewann nach 1’801,80 s in Welle 50. Der [Waldvergleich](reports/wald.json) wiederholte alle 192 betroffenen Kartenläufe aus beiden letzten Serien. 127 endeten mit einem Sieg, keiner erreichte das Zeitlimit. Die 115 Node-Tests und die zusätzliche Chrome-Touch-Prüfung wurden nach dieser Änderung wiederholt.

Die Katalogprüfung im Website-Ordner bestand bei 1366 und 390 Pixeln Breite mit Suche, Kategorie, Favorit, Verlauf und Rückkehr. Chrome, Firefox und WebKit prüften je sieben Fenstergrössen einschliesslich Hochformat, Speichern, Bauen, Ausrüstung, Sieg, Endlosmodus und Niederlage. Chrome prüfte auch die Mehrfingerbedienung sowie den Export, das Zurücksetzen und den Wiederimport eines erspielten Siegs. Der Sieg wurde nur einmal gutgeschrieben.

### Grafik und Ton

In [59 Bildern](BILDER.md) sind unter anderem die 32 Posen, vier Lichtstimmungen, Brücken, Schnee, der Bauplan, Teds Einsatz und eine durchgespielte Kampagne zu sehen. Martin gewann den neu aufgezeichneten Normal-Lauf nach 2’220 Gegnern und fünf Bossen. [Die Bildprüfung](tools/illustrations.py) deckt die Höhenprojektion an sieben Punkten und die verschobene Touch-Bauansicht ab. [Die Klangprüfung](tests/audio.py) umfasst auch Dauerfeuer, Motoren, Schrittbeläge, Nacht- und Wetterwechsel. Firefox bestätigte zwölf Musikzustände, 37 Ereignisarten, alle 24 Waffen und neun aktive Dauerquellen in der Testsituation. WebKit unter Windows bestätigte den lautlosen Betrieb ohne Web Audio. Der Funk hat 156 situationsabhängige Zeilen.

### Spielbalance und Leistung

Der [direkte Vergleich](BALANCING.md) verwendet für beide Regelstände dieselben 384 Startwerte. Angriff stieg von 10 auf 22 Siege und Verteidigung sank von 46 auf 41 bei jeweils 48 Versuchen. Die mittlere Dauer einer gewonnenen Partie beträgt 28 min 37 s. Im Website-Ordner erneut gespielte Läufe mit den Indizes 0, 2, 18, 37, 96, 234 und 383 ergaben dieselben vollständigen Simulationsdaten wie Serie 7. Davon waren sechs Siege und eine Niederlage in Welle 50. Die [Endlosprobe](reports/endlos-7.json) erreichte Welle 100 mit 20 besiegten Bossen.

Die [zwölf Einzelmessungen nach der Grafikänderung](reports/langmessung-7.json) entstanden in einem separaten Chrome-Lauf bei 1366 × 768 und Gerätefaktor 1. Je Last wurden dreimal 120 Bildintervalle nach 24 Anlaufintervallen gemessen. Die höchsten Lasten sind künstlich nachbesetzte Gefechte mit sechs Evolutionen.

| Gegner | Median FPS | Bereich FPS |
| ---: | ---: | ---: |
| 100 | 55,38 | 48,65–58,08 |
| 250 | 60,00 | 60,00–60,00 |
| 500 | 57,60 | 55,38–60,01 |
| 1’000 | 40,00 | 39,35–48,32 |

Die automatische Darstellung wechselt ab 141 Gegnern zu vereinfachten Bildstreifen. In dieser Stichprobe lag die Bildrate bei 1’000 Gegnern unter der früheren Messung. Die Systemlast war zwischen den Durchgängen nicht konstant. Bei der [kurzen Messung im Website-Ordner unter paralleler Last](reports/darstellung-parallel-7.json) ergaben sich 46,75 / 54,55 / 45,00 / 29,03 FPS. Gleichzeitig liefen die Simulation und andere Browserprüfungen. In einer [zweiten langen Messung im Website-Ordner](reports/langmessung-integriert-7.json) nach Ende der Paralleltests erreichten die vier Stufen im Median **47,06 / 60,00 / 52,56 / 35,65 FPS**. Die 1’000er-Reihen lagen zwischen 33,49 und 37,89 FPS. Beide langen Reihen verwenden die Grafik der Überarbeitung und entstanden vor der anschliessenden Korrektur des Ausweichwegs im Wald. Diese Desktop-Werte belegen keine Framerate auf echten Telefonen.

## Phase 1 · Analyse und Architektur
Ausgangsstand eae0a05 mit lokalen Änderungen, bisher kein the-last-can. Geprüft wurden Katalog und Spielprofile, lokales Three.js, Trials (Fahrer aus classic, Texturen im Renderer), Martin Kart, Ted Defense, Skater, Hau den Martin und Crimson Ted. Die Kameras, Lebenszyklen und Speicherformate dieser Spiele sind jeweils eigenständig. Für die grosse Horde verwenden wir eine schräge Parallelprojektion mit Canvas-2D, vorberechneten Zeichenflächen, Tiefensortierung und räumlichem Index. Keine externe Laufzeit. ES-Module teilen sich eine serialisierbare Simulation mit festem Zeitschritt zwischen Browser und Node. Der Renderer und die Audioausgabe lesen nur die Simulation. Ein lokales Profil führt die Einmalbuchungen der Wellen und den Fortsetzungspunkt gemeinsam.

## Arbeitspakete
2–4 · Zuerst Figuren, Landschaft und spielbarer Mittelland-Abschnitt mit Bewegung, Feuer, Beute, Bau, Wellen und erstem Boss. Bild und Ablauf prüfen.
5–8 · Arsenal, Stufen, passive Ausrüstung und Entwicklung, Festung und Versorgung, Gegner, Bosse und weitere Level.
9–11 · Forschungswege, Erfolge, Statistik, Sicherung, Menüs, Touch, Situationskommentare und dynamische Musik.
12–15 · Vergleichsläufe, Korrekturen, Lastmessungen, Bildkontrolle, Katalog, Prüfbericht und Spielanleitung.
## Zwischenstand nach dem dritten Vergleich

Phasen 2–11 sind eingebunden. Das Mittelland erreichte im automatisierten Kampf die Bosswellen und das Ende. Im Browser wurden die vier Profile, alle sechs Karten, Ausrüstungswahl, Bau und Ergebnis erstmals geprüft. Die Bild- und Funktionstests des ersten Abschnitts liefen teilweise parallel zur Erweiterung der Inhalte. Der erste Vergleich mit 48 Läufen ergab zehn Abbrüche durch das Zeitlimit, der zweite mit 96 noch einen. Nach dem letzten Korrekturlauf blieben in 1’008 Simulationen keine Zeitüberschreitungen. Die Langzeitbilanz und Messgrenzen werden in BALANCING.md ergänzt.

## Erste Abnahme vom 18. Dezember 2026

| Phase | Erreicht | Beleg |
| --- | --- | --- |
| 1 | Architektur, bestehende Spielkarten, Figuren und Schriften geprüft | [Anleitung](README.md) |
| 2–4 | Schrägkamera, Licht, Figuren, Mittelland, Wellenkampf und erster Boss spielbar | [Bildserie](BILDER.md) |
| 5–6 | 24/24 Waffen auf acht Stufen, 24/24 Evolutionen, 84 passive Gegenstände, 18/18 Anlagen mit drei Ausbauten, fünf Kernstufen | [Arsenal](ARSENAL.md), [Mechaniktests](tests/combat.test.js) |
| 7–8 | 24/24 Gegnertypen, 10/10 Bosse, 6/6 Karten mit 50 regulären Wellen und Endlosmodus, 15 Ereignisse | [Feldbuch](FELDBUCH.md), [Wellentests](tests/director.test.js) |
| 9 | 4/4 Figuren, 60 Forschungsknoten, 57 Erfolge, 5 Schwierigkeitsgrade, 5 Seltenheiten, Spielstand v2 | [Profiltests](tests/progression.test.js), [Wiederherstellung](tests/storage.test.js) |
| 10–11 | Menüs und Einsatz, Pause und Fortsetzen, Mehrfingerbedienung, Statistik, Musik, Funk und Effekte | [Ton](TON.md), [Browserprüfung](tests/browser.py) |
| 12 | Vier Serien mit 48, 96, 1’008 und 384 Läufen. Zusatzläufe bis Welle 100 | [Messprotokoll](BALANCING.md) |
| 13 | Räumlicher Index, wiederverwendete Geschosse und Bildstreifen, adaptive Auflösung, vier Laststufen | [Logik](reports/simulation.json), [Darstellung](reports/darstellung.json) |
| 14 | Bilder aller Figuren und Karten, Vergleich eines regulären Laufs, Hoch- und Querformat | [Galerie](BILDER.md), [Bildnachweise](GRAFIK.md) |
| 15 | Katalogkarte, zwei Vorschaubilder und Dokumentation integriert. Beide Katalogtests bestanden. | [Katalogtest](tests/catalog.py) |

## Prüfungen und Korrekturen

Im Spielordner mit Node 24 und Python 3.10 samt Playwright ausführen. Für Chrome wird der installierte Browser verwendet. Firefox und WebKit benötigen die Playwright-Browser. Die Bildausgabe kann über die Umgebungsvariable TLC_SHOTS auf ein temporäres Verzeichnis zeigen.

```sh
node --test --test-isolation=none --test-reporter=spec tests/*.test.js
python tests/browser.py chrome
python tests/browser.py firefox
python tests/browser.py webkit
python tests/field.py
python tests/replay.py
python tests/audio.py firefox
python tests/audio.py webkit
python tests/profile.py
python tests/performance.py
python tests/catalog.py
python ../tests/catalog-browser.py
```

- 92 bestandene Node-Tests ohne Auslassungen. Darunter echte Schussfolgen jeder Waffe und Evolution, alle Gebäudetypen und Stufen, Gegner, Angriffszustände, Navigation, Karten und Wellen, Seltenheitsverteilung, Forschung, Angebote, Erfolge, Ressourcen, Wiederherstellung, ungültige Importe und Einmalbuchungen. Die Forschungstests überprüfen die Werte aller 60 Knoten und ausgewählte Folgen im Kampf. Der Test der 57 Erfolge verwendet passende Profile. Er spielt nicht jedes Ziel einzeln frei.
- Chrome, Firefox und WebKit auf Windows. 667 × 375, 844 × 390, 915 × 412, 1024 × 768, 1366 × 768, 1920 × 1080, 390 × 844 und Wechsel ins Querformat. Separat auch kleine Menüansichten bei 320 Pixeln Breite. Der lokale Server simuliert den Unterpfad /spasswebsite/. Kontrolliert wurden Bewegung, Pause, Fokusverlust, Speichern und Neuladen, Bauen, Upgrade, Evolution, Sieg, Niederlage und Endlosübergang. Testläufe schrieben keine regulären Belohnungen.
- Die Integration in der echten Startseite bestand die vorhandenen zwölf Layoutprüfungen in beiden Farbschemata und die Regressionen für Navigation, Speicher und bestehende Spiele. Der neue Test suchte den Titel in der Kategorie Strategie & Simulation bei 1366 × 768 und 390 × 844, lud das Cover, setzte den Favoriten, öffnete das Spiel und überprüfte nach der Rückkehr Favorit und Verlauf.
- Der zusätzliche Profiltest lud den simulierten Siegerstand über den normalen Dateidialog, öffnete ihn mehrfach ohne erneute Auszahlung, exportierte und verglich das JSON, brach das Zurücksetzen ab und bestätigte es anschliessend. Ein unvollständiger Import wurde abgewiesen. Der gültige Import, der Kauf von «Leichtes Gepäck» und der Übergang in Welle 51 erhielten Guthaben und Sieg korrekt.
- Der erste Mehrfingertest zeigte einen ausgebliebenen Klick des zweiten Fingers. Touchaktionen reagieren jetzt beim Aufsetzen. Der wiederholte Chrome-Test prüft Bewegung, aktive Spezialfähigkeit und Stillstand nach Loslassen. Bauleiste und kleine Menüs wurden nach der Bildkontrolle angepasst. Die gerundete Anzeige von maximalen Lebenspunkten bleibt auch bei Gleitkomma-Rundungsfehlern innerhalb des Maximums.
- Die Klangprüfung in Firefox misst alle zwölf Musikzustände, 37 Ereignisarten und 24 Waffen, die Stereorichtung, Stummschaltung und die Begrenzung bei 1’000 Aufrufen. Das installierte Windows-WebKit hatte keine Web Audio API. Der lautlose Betrieb wurde dort geprüft.
- Die [reguläre Bildserie](BILDER.md) zeigt Martin auf Normal nach 2’242 Gegnern und fünf Bossen. Die Simulation erzeugte den Verlauf. Chrome zeigte die echten Zwischenstände aus demselben Lauf an. Die künstlichen Last- und Modellbilder sind gekennzeichnet.

## Leistung

AMD Ryzen 7 7445HS mit Radeon 740M, Windows, Node 24.15.0 und Chrome 159 im Hintergrundbetrieb. Das Node-Skript hält die Gegnerzahl in Welle 49 mit sechs aktiven Türmen und sechs Evolutionen aufrecht. Pro Gruppe gehen 300 Schritte nach 60 Anlaufschritten ein. Die höchste Heap-Stichprobe stammt aus dem Node-Prozess, jeweils alle 30 Schritte erhoben. Sie erfasst keinen Grafikspeicher.

| Gegner | Mittlerer Simulationsschritt | 95. Perzentil | Höchste Heap-Stichprobe | Chrome FPS | 95. Perzentil Bildzeit |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 100 | 0,324 ms | 0,736 ms | 12,8 MiB | 60,01 | 16,8 ms |
| 250 | 0,445 ms | 0,915 ms | 15,7 MiB | 60,01 | 16,8 ms |
| 500 | 0,811 ms | 1,623 ms | 22,5 MiB | 60,01 | 16,8 ms |
| 1’000 | 1,508 ms | 2,712 ms | 32,8 MiB | 60,00 | 16,8 ms |

Kein gemessener Node-Schritt überschritt das Zeitbudget von 33,33 ms. Die Chrome-Reihe lief bei 1366 × 768 CSS-Pixeln, automatischer Grafikqualität und Gerätefaktor 1 mit Nachbesetzung der Gegner, sechs Evolutionen und ausgebauter Basis. Gemessen wurden nach dem Anlauf 60 Bildabstände über requestAnimationFrame und jeweils 30 tatsächliche Simulationsschritte. Das sind kurze Desktop-Stichproben. In einem früheren Durchgang vor der Lastoptimierung wurden bei 1’000 Gegnern 13,9 FPS gemessen. Eine [Wiederholung im integrierten Verzeichnis](reports/darstellung-katalog.json) ergab 59,01 / 59,99 / 59,99 / 45,00 FPS und unter maximaler Last 33,6 ms Bildzeit am 95. Perzentil. Bei [gleichzeitigen weiteren Browserprüfungen](reports/darstellung-parallel.json) lagen die Werte bei 42,85 / 40,01 / 35,64 / 31,58 FPS. Die Systemlast war zwischen den Messungen unterschiedlich. Eine weitere Messung während der Optimierung kam auf 52,94 FPS bei 1’000 Gegnern.

### Wiederholte Messung im integrierten Spiel

Zum Abschluss lief [performance.py](tests/performance.py) in Chrome 159.0.8154.108 ohne weitere parallele Browserprüfungen. Je Laststufe gab es drei Reihen mit wechselnder Reihenfolge. Nach 24 Anlaufintervallen gingen je 120 Bildintervalle in die Auswertung ein. Jede Reihe überprüfte aktive Projektile, Gegnerzahl, Kampfstatus und tatsächlichen Simulationsfortschritt. Die [zwölf Einzelmessungen](reports/langmessung.json) enthalten auch die 95. Perzentile der Bildzeiten.

| Gegner | Median FPS | Bereich FPS |
| ---: | ---: | ---: |
| 100 | 55,82 | 51,07–60,00 |
| 250 | 60,00 | 60,00–60,01 |
| 500 | 60,01 | 60,00–60,01 |
| 1’000 | 56,69 | 48,00–58,06 |

Ab 141 Gegnern verwendet die Darstellung vorberechnete Bildstreifen und vereinfachte Statuszeichen. Die Auflösung des Spielfelds passt sich in weiteren Stufen an. Dadurch kann eine Gruppe von 250 Gegnern flüssiger laufen als eine kleinere Gruppe mit allen Details. Der Test misst die Taktung der Browserbilder auf diesem Rechner. Auf einem Smartphone hängen die Werte zusätzlich von Gerät, Temperatur und Energiesparmodus ab.

## Änderungen im Repository

- Neu unter [the-last-can](./) sind der HTML-Einstieg, das Stylesheet, die ES-Module, die lokalen Porträtbögen und Zeichnungen in [art](art/), die [Kartendateien](maps/), [Tests](tests/), [Labor- und Simulationswerkzeuge](tools/), [Messdaten](reports/), [Vergleichsbilder und Modellbögen](previews/) und acht Markdown-Dateien. Die [Anleitung](README.md) ordnet die zentralen Quelldateien ihren Aufgaben zu.
- Die neuen WebP-Motive liegen unter [assets/thumbnails](../assets/thumbnails/the-last-can.webp) und [assets/thumbnails/720](../assets/thumbnails/720/the-last-can.webp). Sie haben 1600 × 900 und 720 × 405 Pixel.
- Bestehende Dateien mit gezielten Ergänzungen sind [index.html](../index.html), [tests/catalog-browser.py](../tests/catalog-browser.py), [GAME_REFERENCES.md](../GAME_REFERENCES.md), [GAME_DESIGN.md](../GAME_DESIGN.md), [ASSET_GUIDE.md](../ASSET_GUIDE.md) und [CHARACTERS.md](../CHARACTERS.md). Die eingebaute Suche in [assets/catalog.js](../assets/catalog.js) erkennt die Karte über ihre Attribute. Sie benötigte keine Sonderregel.
- Sieben nachträglich ausgewählte Startindizes 0, 2, 18, 37, 96, 234 und 383 ergaben beim erneuten Durchspielen identische Datensätze wie in der vierten Serie. Das umfasst sechs Siege und eine Niederlage. Die Hashprüfung der gemeinsamen Dateien bestätigte ausschliesslich die vorbereiteten Ergänzungen gegenüber dem lokalen Stand mit seinen bereits vorhandenen Änderungen.

## Grenzen und nächste Prüfungen

Keine bekannte kritische Blockade in den ausgeführten Tests. Offen bleiben echte Telefone bei längerer thermischer Last, die Hörprobe über Lautsprecher und Kopfhörer sowie menschliche Spieltests zur Klassenbalance. Die mobile Bedienung wurde im Browser emuliert. Die Figuren sind bewegliche zweidimensionale Zeichnungen in Schrägansicht. Die Statistik ist pro Browserprofil lokal. Zwei gleichzeitig schreibende Tabs können sich gegenseitig überschreiben. Eine Veröffentlichung auf GitHub Pages ist ein separater Schritt. Der Testserver überprüft die Pfade lokal.
