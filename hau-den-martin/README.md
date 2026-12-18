# Hau den Martin

[Spiel öffnen](index.html) oder im Katalog unter **Arcade & Geschick** wählen. Das Spiel läuft mit lokalen Dateien, ohne Build, Anmeldung oder Zahlungsdienst. In der Hauptansicht startet auch der Münzeinwurf eine Runde.

Klicke oder tippe auf sichtbare Figuren. Auf der Tastatur entspricht die oberste Lochreihe **7 8 9**, die mittlere **4 5 6** und die untere **1 2 3**. **P** und **Esc** pausieren. Beim Wechsel in ein anderes Fenster pausiert eine laufende Runde ebenfalls.

## Spielregeln

| Figur | Grundwert | Besonderheit |
| --- | ---: | --- |
| Martin | +100 | Taucht oft auf und duckt sich manchmal. |
| Diana | +200 | Bleibt kürzer und täuscht Bewegungen an. |
| Lara | +150 | Startet zeitversetzt. Der offene Schirm blockiert den Schlag. |
| Ted | −400 | Setzt die Combo auch mit Schutz zurück. Im Überleben kostet er ein Leben. |
| Goldener Martin | +1000 | Fester Bonus. Zählt in der Statistik zu Martin. |

Klassisch, Nur Martin, Nicht den Ted und Chaos haben 60 Sekunden Grundzeit, die Blitzrunde 20. Bei **Nur Martin** kosten Diana und Lara je 150 Punkte. Im **Überleben** läuft die Uhr aufwärts. Jede entkommene Zielfigur kostet eines von drei Leben. Das Tempo steigt. Die drei Herzlampen dienen in den Zeitmodi als Beleuchtung.

**Büro und Autobahn** · Im Büro kündigt Gelb die nächste Kaffeepause an. Zwei Schreibtische schliessen für 2,5 Sekunden. Dort entgeht dir keine Figur. Auf der Autobahn zählt der Schlag auf die Figur zwischen den wandernden gelben Linien. Die Zahlentasten treffen die Mitte.

**Zwei Spieler** spielen nacheinander je 45 Sekunden. Beide erhalten denselben Startwert für den Zufallsgenerator. Jedes Loch bleibt unabhängig vom Treffer bis zum geplanten Ende mit Rücklauf reserviert. Zeitlupe und Zeitgewinn werden im Duell durch den goldenen Hammer ersetzt. Die Ergebnisse lassen sich zwischen den Runden mit drei Initialen eintragen.

Sechs gültige Treffer laden einen Bonus, im Chaos drei. Die Bonusfolge hängt vom Startwert ab. Der Doppelhammer trifft ein weiteres sichtbares Ziel, der Riesenhammer erfasst Ziele in der Nähe. Beide überspringen Ted, geschützte Figuren und falsche Ziele. Weitere Boni geben Zeitlupe, doppelte Punkte, Combo-Schutz, drei zusätzliche Sekunden oder einen goldenen Hammer mit dreifachen Punkten. Zeitgewinn entfällt auch im Überleben. Die Trefferquote zählt erfolgreiche Schläge pro Versuch. Ein Mehrfachtreffer zählt dabei als ein erfolgreicher Schlag.

## Dateien und Suchanker

| Datei | Suchanker und Aufgabe |
| --- | --- |
| [Katalog](../index.html) | `data-game="hau-den-martin"` verlinkt das Spiel und die beiden Covergrössen. |
| [index.html](index.html) und [cabinet.css](cabinet.css) | `#machine`, `#hud`, `#meters`, `#deck`, `#slot` und `#panel` für Leuchtschild, Anzeigen, Spielfläche, Tasten und Dialoge. Im schmalen Querformat sitzen die Tasten rechts. |
| [game.js](game.js) | `phase`, `frame`, `paint`, `cues`, `hud` und `summary` steuern Menü, Einwurf, Countdown, Runde, Pause, Abbau und Ergebnis. `pointerdown` wertet den Schlag sofort aus. |
| [rules.js](rules.js) | `modes`, `arenas`, `events`, `powers`, `Round.advance`, `spawn`, `specialEvent`, `grant` und `strike`. Die Simulation arbeitet mit Schritten von 1/120 Sekunde. Die Spieluhr läuft unabhängig von der Zeitlupe der Figuren. |
| [stage.js](stage.js) | `surface`, `furniture`, `port` und `cache` zeichnen Gehäuse und Fassungen. `location` bewegt die Autos. `drawActor` und `pick` benutzen dieselbe elliptische Maske und Pose. `hammer` und `effects` übernehmen Rückfederung und Partikel. |
| [masks.js](masks.js) | Bei direktem Dateistart sperrt Chrome den Pixelzugriff auf lokale Fotos. `CastMasks` enthält deren verlustfreie Alphakanäle für die Trefferprüfung. Bei Änderungen an den sechs Originalen mit `node tools/hau-den-martin-masks.cjs` neu erzeugen. Nur dieser [Generator](../tools/hau-den-martin-masks.cjs) benötigt das Node-Paket `sharp`. |
| [figures.js](figures.js) | `puppet`, `expression`, `hat`, `burger` und `umbrella` verbinden die Originalgesichter mit Körpern, Mimik und Requisiten. `pose` in den Regeln steuert Aufstieg, Ausweichen, Schutz und Rückzug. |
| [sound.js](sound.js) | `Lines` enthält 83 verschiedene deutsche Kommentare als Text. `Sound` mischt synthetische Töne und lokale Geräusche mit [TedScene](../assets/audio/scene.js). Für die Clips gelten die [vorhandenen Quellenangaben](../assets/audio/CREDITS.txt). |
| [GRAFIKEN.md](GRAFIKEN.md) | Bilddateien, Referenzzuordnung und verwendete Prompts. |

Die zwölf gemeinsamen Varianten 0–11 umfassen vorsichtiges und schnelles Auftauchen, Grinsen, Ausweichen, Zurückweichen, Sternchen, rutschende Brille, fliegende Mütze, fallenden Burger, beleidigten Blick, Kopfschütteln und Winken. Für Ted kommen Putzen, Gähnen, Schlafen und das Spiel mit der Dose hinzu.

Die besten fünf positiven Ergebnisse je Modus und Arena stehen in `hau-den-martin.scores.<Modus>.<Arena>`. Einstellungen liegen in `hau-den-martin.settings`. Bei gesperrtem Local Storage bleibt der Speicher bis zum Verlassen der Seite erhalten. Es gibt keinen Serverabgleich.

## Prüfung am 17. Dezember 2026

Vom Repository-Stamm aus wurden folgende Prüfungen ausgeführt.

```powershell
node tests/hau-den-martin.test.cjs
python tests/hau-den-martin.browser.py
python tests/catalog-browser.py
```

- Die [Regeltests](../tests/hau-den-martin.test.cjs) prüfen Punkte, Treffer- und Schirmsperren, Ted, Leben, Boni, Zeitablauf, Arenaereignisse und acht Duellpaare mit unterschiedlichen Eingaben und Bildraten.
- Beim direkten Öffnen über `file://` wurden Treffer und Randklicks für alle vier Figuren geprüft. Ein separater Vergleich ergab für alle sechs eingebetteten Masken bytegleiche Alphakanäle. Eine automatisierte Echtzeitrunde auf Dianas Autobahn im Blitzmodus lief einschliesslich Zeitbonus 23,1 Sekunden. Sie endete mit 55 erfolgreichen Schlägen, keinem Ted-Treffer und 20 300 Punkten. Der Eintrag war danach in der Rangliste sichtbar.
- Der [Browsertest](../tests/hau-den-martin.browser.py) startet einen lokalen HTTP-Server und Google Chrome über Playwright für Python. Katalogaufruf, Countdown, erster Maustreffer und Laufzeitmessung nutzen die normale Browseruhr. Für reproduzierbare Grenzfälle steuert der Test die Bildzeit und setzt einzelne Figuren gezielt ein. Er prüft alle Modi und Arenen, alle 16 Varianten je Figur, Lochmasken, Doppeltreffer, Bonusaktivierung, Pause, Endanzeige, Spielerwechsel, Initialen und die Speicherung mit und ohne Local Storage. Mit `HAMMER_SHOTS` lassen sich Screenshots in einem bestehenden Verzeichnis ablegen.
- Desktop und Tablet wurden mit 1920 × 1080, 1366 × 768, 1024 × 768, 768 × 1024 und 600 × 800 geprüft. Die Touch-Emulation lief mit 390 × 844, 844 × 390, 320 × 568 und 360 × 800. Die Katalogprüfung deckt zusätzlich zwölf Kombinationen aus Fenstergrösse und Farbschema ab.
- Eine lokale Messung über 90 Bildintervalle bei 1366 × 768 ergab im Mittel 60,0 Bilder pro Sekunde und einen Median von 16,7 ms. Das Ergebnis gilt für diesen Chrome-Lauf. Physische Mobilgeräte, andere Browser und die Lautsprecherwiedergabe wurden nicht geprüft. Der Audiotest kontrolliert den Web-Audio-Kontext und die Stummschaltung.

