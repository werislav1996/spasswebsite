# SWISSMAN · Gangvergleich in Zürich

[Galerie öffnen](previews/gang/index.html) · [Direkt zum Türgriff](previews/gang/index.html#tuer)

Alle Aufnahmen zeigen `swiss01/A/2` auf Normal. Links läuft die Referenz `7df27531db8c9d82750d2200b7fd6476bebbcb37`. Beide Bildhälften liegen im selben Videobild. Zuerst läuft der Ausschnitt in Echtzeit, dann nochmals mit einem Viertel der Geschwindigkeit. Mit **Zu Takt 405** und **+1 Takt** lässt sich der Türgriff über genau 8,33 ms vergleichen.

| Film | Takte einschliesslich | Bildpaare | Szene |
| --- | ---: | ---: | --- |
| [Patrouille](previews/gang/patrouille.webm) | 240–575 | 336 | Regulärer Missionsstart ohne Eingabe, Antritt, Drehung und Stopp im Stockflur |
| [Kehrtwende](previews/gang/wende.webm) | 108–299 | 192 | Richtungswechsel in der Küche ab Takt 185 |
| [Türstopp](previews/gang/tuer.webm) | 340–503 | 164 | Anlauf, Türgriff 405/406 und weitere 0,81 s mit erneutem Anlaufen |
| [Treppe](previews/gang/treppe.webm) | 1672–1863 | 192 | Erster Lauf vom dritten Stock zum Zwischenpodest |
| [Deckungswechsel](previews/gang/deckung.webm) | 4–203 | 200 | Seitlicher Weg in der Diele bei weiter auf den Spieler gerichteter Waffe |
| [Desktop](previews/gang/desktop.webm) | 2440–2619 | 180 | Spieleransicht auf dem letzten Treppenlauf, 1366 × 768 |
| [Touch](previews/gang/touch.webm) | 2440–2619 | 180 | Gleiche Eingaben und gleiche Spieleransicht mit Touch-Oberfläche, 844 × 390 |

## Was die Aufnahmen zeigen

- `tests/swiss-gang-bild.mjs` ruft in `aufbau`, `beginnen` und `bis` die echte Simulation mit `newGame(false,'swiss01')` und `step` bei 120 Hz auf. Küche, Tür, Treppe und Spieleransicht verwenden `zuerich(s)` aus [swiss-verfolgung-lauf.mjs](tests/swiss-verfolgung-lauf.mjs). Dieses Skript stellt einmalig die Verfolgung mit einer Wache und offenen Türen her. Die KI läuft anschliessend selbst.
- Die Deckung ist eine separate Begegnung. Aus demselben Aufbau startet die Wache bei X/Z 7,46 / 5,48, der Spieler bei 8,91 / 8,99 auf Höhe 12 m. Beide Standorte prüft `stand`. Danach erfolgen keine Eingaben. Die KI entscheidet über die Deckung. Der Test summiert die seitliche Komponente der tatsächlichen Verschiebung bei gewählter Deckung.
- `messplatz` und `bild` zeigen das Originalmodell aus `actors.update` in ortsfesten Prüfkameras. Das ebene Raster hat 25 cm Abstand. Tür 7 stammt aus der Spielszene, die zwölf Stufen aus `swiss-zuerich-bild.js` über `haustreppe`. Im Schnitt fehlen störende Wände und das Geländer. Die Spieleransichten zeigen `main.js` über `render` mit Spielkamera, Waffe und Anzeigen. Zum Schluss kommt die Wache so nahe, dass der untere Bildrand ihre Füsse abschneidet.
- `tests/swiss-gang-film.py` hält über `Lokal` die automatische Browser-Schleife an und schaltet die Testkamera nur im Prüfserver frei. `drehen` zeichnet Einzelbilder auf. `montage` vergleicht vor dem Schnitt die Takte, Positionen und Blickwinkel der Wache und des Spielers bis auf 0,000001. Die WebM-Dateien enthalten je 30 Bilder/s ohne Audio. In Echtzeit wird jeder vierte Takt verwendet, in der Zeitlupe jeder einzelne. Die Dauer der Bilderzeugung sagt nichts über die Bildrate im Spiel aus.

## Sichtprüfung

Bei 1’444 Bildpaaren stimmen die protokollierten Positionen und Winkel mit der unveränderten Referenz bis auf 0,000001 überein. Der Türstopp zeigt bei 405/406 den Unterschied besonders deutlich. In der Referenz verschwinden der weite Schritt und die Flugpose von einem Takt zum nächsten. In der neuen Aufnahme setzt die Wache den hinteren Fuss nach und stützt sich beim Vorbeugen ab. Bei 432 und 436 liegt die Hand am Griff des bewegten Türblatts. In der Küche setzt die Wache beim Zurückweichen sichtbar um. Die Deckungsprobe ergibt in beiden Ständen 1,483 m seitlichen Weg.

**Verbleibende Auffälligkeit.** Bei der Patrouillenwende kommen die Schuhe in Takt 368 sehr dicht zusammen. In der Seitenansicht überlappen sie kurz. Danach folgt ein weiter Schritt. Die horizontale Distanz zwischen den unteren Sohlenmitten beträgt bei 368 vorher 58,9 cm und nachher 17,0 cm, bei 388 vorher 80,9 cm und nachher 93,4 cm. Das sind zwei gezielt ausgewählte Einzelbilder je Stand. Gemessen wurde nach Aktualisierung der Weltmatrizen über `localToWorld`, am alten Knie mit (0, −0,443, 0,054) und am neuen Fuss mit (0, −0,093, 0,054). Diese gleichzeitige Distanz zweier Füsse ist unabhängig vom Sprung einer einzelnen Sohle zwischen zwei Takten.

Alle sieben Filme liefen in Chrome lokal bis zum Ende. `pruefen` kontrolliert Dauer, Echtzeit, Zeitlupe, die jeweilige Sprungmarke, einen Takt vor und zurück sowie den Sprung zum Anfang. Der Galerieaufbau passt auch bei 390 × 844 Pixeln ohne horizontales Scrollen. Eine getrennte Dekodierung mit FFmpeg ergab die erwarteten 1’805 Filmbilder über insgesamt 60,17 s. Nach der zusätzlichen Sichtkegelprüfung stimmten alle 110 neu erstellten Stichproben aus den sieben Szenen bytegenau mit den für den Schnitt verwendeten Nachher-Bildern überein. Auch die 27 erneut aufgenommenen Referenzbilder der Patrouille waren identisch.

## Reproduktion

Aus `fehldruck/` mit Python, Pillow, Playwright, Chrome und FFmpeg mit VP8. Die Referenz braucht neben ihrem Spielverzeichnis auch die dazugehörigen `assets/` im übergeordneten Verzeichnis. `--roh` bezeichnet einen separaten Arbeitsordner für die Einzelbilder, Trajektorien und Browserprotokolle. `--probe` schreibt nur Stichproben in den Unterordner `probe/`. Mit `--messen --szenen` ohne weitere Namen läuft nur die Leistungsmessung.

```powershell
python -B tests/swiss-gang-film.py vorher --basis ../../referenz/fehldruck --roh vergleich/gang
python -B tests/swiss-gang-film.py vorher --basis ../../referenz/fehldruck --roh vergleich/gang --messen --szenen
python -B tests/swiss-gang-film.py nachher --roh vergleich/gang
python -B tests/swiss-gang-film.py nachher --roh vergleich/gang --messen --szenen
python -B tests/swiss-gang-film.py vorher --basis ../../referenz/fehldruck --roh vergleich/gang/wiederholung --messen --szenen
python -B tests/swiss-gang-film.py nachher --roh vergleich/gang/wiederholung --messen --szenen
python -B tests/swiss-gang-film.py nachher --roh vergleich/gang/sichtkegel --messen --szenen
python -B tests/swiss-gang-film.py montage --roh vergleich/gang
python -B tests/swiss-gang-film.py pruefen --roh vergleich/gang
```

## Browserprobe mit mehreren Gegnern

`last` positioniert den Spieler in Takt 600 im Hausflur. Pro Durchgang folgen ab Takt 900 je 45 Aufwärmbilder und 90 Messbilder mit zwei normalen 120-Hz-Schritten pro Bild, Spielkamera, HUD und `render`. Gezählt werden aktive Wachen zu Fuss mit über 1 mm Versatz im Messintervall, unter 25 m Abstand, maximal 0,88 rad seitlicher Blickabweichung und freier Sichtlinie zwischen den Augenpunkten. Dies ist eine geometrische Sichtprobe. Sie zählt keine Bildschirmpixel.

`messen` erfasst drei Durchgänge je Geräteprofil. Das Bildintervall liegt zwischen zwei `requestAnimationFrame`-Zeitstempeln. Zusätzlich misst `performance.now` die Zeit für Simulation und Renderaufruf bis zur Rückkehr in JavaScript. GPU-Arbeit kann danach weiterlaufen. Ein Vergleich dieser Browserzeiten erfasst auch KI, Umgebung, Anzeigen und Einflüsse der Systemlast.

Gemessen wird in Chrome 159.0.8154.108 unter Windows mit AMD Radeon 740M und ANGLE/D3D11. Das Touch-Profil emuliert Mobilansicht und Touch-Eingabe auf derselben Hardware. Die Messung umfasst weder ein physisches Mobilgerät noch eine thermische Dauerlast oder die adaptive Auflösung der normalen Browser-Schleife.

## Auswertung der Browserzeiten

[Messprotokoll mit den Einzelwerten](previews/gang/bildzeiten.json). Alle Zeitpaare geben Median / 95. Perzentil in Millisekunden an. Die Referenz steht unter `wiederholung`. Für die abschliessende Messung unter `sichtkegel` blendet `actors.js / cast / update` bestimmte Figuren ausserhalb des Bildfelds aus. Während dieser beiden Messungen liefen keine parallelen Node-Prüfungen. Pro Stand und Profil zeigen 144 der 270 Messbilder zwei bis fünf bewegte Wachen im freien Sichtkegel.

| Mit Sichtkegelprüfung | Bildintervall vorher | Bildintervall nachher | Simulation und Renderaufruf vorher | Simulation und Renderaufruf nachher |
| --- | ---: | ---: | ---: | ---: |
| Desktop, 270 Bilder | 16,7 / 16,9 | 16,7 / 33,4 | 16,00 / 19,0 | 17,50 / 20,0 |
| Touch, 270 Bilder | 16,7 / 17,0 | 16,7 / 33,4 | 15,55 / 20,2 | 18,40 / 24,1 |

**Bei mehreren Wachen** steigt das 95. Perzentil der Bildabstände in beiden Profilen von 16,9 auf 33,4 ms. Der Median bleibt bei 16,7 ms. Auf Desktop dauerten vor der Änderung 2 von 144 Bildintervallen mindestens 25 ms, danach 15. Bei Touch stieg die Zahl von 5 auf 21. Die längeren Abstände sind eine offene Leistungseinbusse in dieser kurzen Probe. Welcher Anteil auf die Gangberechnung entfällt, bleibt offen.

### Frühere Durchgänge

In der ersten Wiederholung ohne parallele Prüfungen liefen die Referenz und der Zwischenstand vor der Sichtkegelprüfung direkt nacheinander. Die erneute Messung darüber zeigt keine erkennbare Verbesserung beim 95. Perzentil der Bildabstände. Die Befehle im Abschnitt «Reproduktion» verwenden jeweils den aktuell vorliegenden Arbeitsstand. Für einen erneuten Test der Zwischenfassung wäre derselbe Entwicklungsstand nötig.

| Wiederholung | Bildintervall vorher | Bildintervall nachher | Simulation und Renderaufruf vorher | Simulation und Renderaufruf nachher |
| --- | ---: | ---: | ---: | ---: |
| Desktop, 270 Bilder | 16,7 / 16,9 | 16,7 / 33,4 | 16,00 / 19,0 | 17,30 / 22,5 |
| Touch, 270 Bilder | 16,7 / 17,0 | 16,7 / 33,2 | 15,55 / 20,2 | 16,55 / 19,7 |

Im ersten Lauf waren die Systemlasten unterschiedlich. Während der Nachher-Probe liefen weitere rechenintensive Prüfungen. Dieser Lauf steht im Protokoll separat unter `erstlauf`. Auch hier wurden je Stand und Profil 270 Bilder gemessen, davon 144 mit mehreren Wachen.

| Erstlauf | Bildintervall vorher | Bildintervall nachher | Simulation und Renderaufruf vorher | Simulation und Renderaufruf nachher |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 16,7 / 33,3 | 33,3 / 33,5 | 17,0 / 19,7 | 25,8 / 30,5 |
| Touch | 16,7 / 33,3 | 33,2 / 33,5 | 17,2 / 21,5 | 24,9 / 30,0 |
