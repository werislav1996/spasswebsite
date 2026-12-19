# Hau den Martin

[Spiel öffnen](index.html) oder im Katalog unter **Arcade & Geschick** wählen. Das Spiel läuft mit lokalen Dateien, ohne Build, Anmeldung oder Zahlungsdienst. In der Hauptansicht startet auch der Münzeinwurf eine Runde.

Klicke oder tippe auf sichtbare Figuren. Auf der Tastatur entspricht die oberste Lochreihe **7 8 9**, die mittlere **4 5 6** und die untere **1 2 3**. **P** und **Esc** pausieren. Beim Wechsel in ein anderes Fenster pausiert eine laufende Runde ebenfalls.

Du kannst gleich nach dem Schlag weiterzielen. Die rote Gummifläche drückt im ersten Bild auf den gewerteten Punkt und federt von dort zurück. Ein kurzer Ring bleibt auch bei schnellen Folgetreffern sichtbar. «RAND» gilt dem Metallrand, «ZU TIEF» einer noch nicht erreichbaren Figur und «BLOCK!» Laras Schirm. Bei einem Leerschlag erscheint «DANEBEN». Mit «Weniger Bewegung» bleiben Ring und Ergebnis ohne Sternenschauer erkennbar.

## Spielregeln

| Figur | Grundwert | Besonderheit |
| --- | ---: | --- |
| Martin | +100 | Taucht oft auf und duckt sich manchmal. |
| Diana | +200 | Bleibt kürzer und täuscht Bewegungen an. |
| Lara | +150 | Startet zeitversetzt. Der offene Schirm blockiert den Schlag. |
| Ted | −400 | Setzt die Combo auch mit Schutz zurück. Im Überleben kostet er ein Leben. |
| Goldener Martin | +1000 | Fester Bonus. Zählt in der Statistik zu Martin. |

Klassisch, Nur Martin, Nicht den Ted und Chaos haben 60 Sekunden Grundzeit, die Blitzrunde 20. Bei **Nur Martin** kosten Diana und Lara je 150 Punkte. Im **Überleben** läuft die Uhr aufwärts. Jede entkommene Zielfigur kostet eines von drei Leben. Das Tempo steigt. Die drei Herzlampen dienen in den Zeitmodi als Beleuchtung.

**Büro und Autobahn** · Im Büro kündigt Gelb die nächste Kaffeepause an. Zwei Schreibtische schliessen für 2,5 Sekunden. Dort entgeht dir keine Figur. Auf der Autobahn zählt der Schlag auf die Figur zwischen den wandernden gelben Linien. Eine Zahlentaste trifft erst ab halber Höhe einen sichtbaren Teil der Figur innerhalb der gültigen Fläche.

**Zwei Spieler** spielen nacheinander je 45 Sekunden. Beide erhalten denselben Startwert für den Zufallsgenerator. Jedes Loch bleibt unabhängig vom Treffer bis zum geplanten Ende mit Rücklauf reserviert. Zeitlupe und Zeitgewinn werden im Duell durch den goldenen Hammer ersetzt. Die Ergebnisse lassen sich zwischen den Runden mit drei Initialen eintragen.

Sechs gültige Treffer laden einen Bonus, im Chaos drei. Die Bonusfolge hängt vom Startwert ab. Der Doppelhammer trifft ein weiteres sichtbares Ziel, der Riesenhammer erfasst Ziele in der Nähe. Beide überspringen Ted, geschützte Figuren und falsche Ziele. Weitere Boni geben Zeitlupe, doppelte Punkte, Combo-Schutz, drei zusätzliche Sekunden oder einen goldenen Hammer mit dreifachen Punkten. Zeitgewinn entfällt auch im Überleben. Die Trefferquote zählt erfolgreiche Schläge pro Versuch. Ein Mehrfachtreffer zählt dabei als ein erfolgreicher Schlag.

Ein neuer Hammer gilt ab dem nächsten Schlag. Beim Doppelhammer siehst du die zweite Schlagfläche am zweiten Ziel. Beim Riesenhammer erhält jedes mitgewertete Loch einen Ring. Die Perspektive zählt mit, deshalb kann ein Schlag oben links auch die Figur unten links erreichen.

## Den Rhythmus lesen

Jede Arena wechselt zwischen drei kurzen Folgen. Dazwischen können einzelne Figuren erscheinen. Ist ein Loch noch belegt oder bald gesperrt, weicht die Folge auf eine freie Position aus. Die Zahlen bezeichnen die Lochpositionen auf dem Ziffernblock.

| Arena | Auftakt und Spielidee |
| --- | --- |
| Spielhalle | 7, 5, 3, Pause, dann 9, 5, 1. Wechsle die Diagonale. |
| Restaurant | 4 und 6 fast zusammen, dann 2 und 8. |
| WG | 1, 7, 3, 9. Prüfe danach, wer in der Mitte erscheint. |
| Autobahn | 7, 8, 9 und zurück über 6, 5, 4. Behalte die gelben Linien im Blick. |
| Büro | Wechsle die Spalte und achte auf die gelbe Vorwarnung. |
| Alpen | Von 1 über 4 nach 7, nach einer Pause von 9 über 6 nach 3. Die längeren Auftritte überlappen. |
| Bergkino Rex | Erst 5, nach einer Pause ein schnelles Paar aussen. Beim nächsten Auftakt bleibt die Mitte frei. |
| Geschäftsleitung | Nach zwei Zielen kommt die Finte. Gold bekommt bei regulärer Auswahl mehr Platz bis zum nächsten Auftritt. |

## Dateien und Suchanker

| Datei | Suchanker und Aufgabe |
| --- | --- |
| [Katalog](../index.html) | `data-game="hau-den-martin"` verlinkt das Spiel und die beiden Covergrössen. |
| [index.html](index.html) und [cabinet.css](cabinet.css) | `#machine`, `#hud`, `#meters`, `#deck`, `#slot` und `#panel` für Leuchtschild, Anzeigen, Spielfläche, Tasten und Dialoge. Im schmalen Querformat sitzen die Tasten rechts. |
| [game.js](game.js) | `phase`, `frame`, `paint`, `cues`, `hud` und `summary` steuern Menü, Einwurf, Countdown, Runde, Pause, Abbau und Ergebnis. `pointerdown` wertet den Schlag sofort aus. |
| [rules.js](rules.js) | `patterns`, `nextBeat`, `chooseSlot` und `spawn` koordinieren freie Löcher und Takt. `Round.advance` arbeitet in Schritten von 1/120 Sekunde. `specialEvent`, `grant` und `strike` steuern Ereignisse, Boni und Wertung. Im Überleben liegen die Fristen regulärer Ziele mindestens 200 ms Spielzeit auseinander. |
| [stage.js](stage.js) | `surface`, `furniture`, `port` und `cache` zeichnen Gehäuse und Fassungen. `location` bewegt die Autos. `drawActor`, `pick` und `visiblePoint` benutzen dieselbe elliptische Maske und Pose. `mallet` dreht um Pixel (42, 122) in `hammer.webp`. `hammer` nutzt für 42 ms Druck, 85 ms Rückprall und 95 ms Ausfedern die Bildzeit `game.now`. Die Figuren folgen `round.time`, auch bei Zeitlupe. |
| [masks.js](masks.js) | Bei direktem Dateistart sperrt Chrome den Pixelzugriff auf lokale Fotos. `CastMasks` enthält deren verlustfreie Alphakanäle für die Trefferprüfung. Bei Änderungen an den sechs Originalen mit `node tools/hau-den-martin-masks.cjs` neu erzeugen. Nur dieser [Generator](../tools/hau-den-martin-masks.cjs) benötigt das Node-Paket `sharp`. |
| [figures.js](figures.js) | `puppet`, `expression`, `hat`, `burger` und `umbrella` verbinden die Originalgesichter mit Körpern, Mimik und Requisiten. `pose` in den Regeln steuert Aufstieg, Ausweichen, Schutz und Rückzug. |
| [sound.js](sound.js) | `Lines` enthält 83 verschiedene deutsche Kommentare als Text. `Sound` mischt synthetische Töne und lokale Geräusche mit [TedScene](../assets/audio/scene.js). Für die Clips gelten die [vorhandenen Quellenangaben](../assets/audio/CREDITS.txt). |
| [GRAFIKEN.md](GRAFIKEN.md) | Bilddateien, Referenzzuordnung und verwendete Prompts. |

Die zwölf gemeinsamen Varianten 0–11 umfassen vorsichtiges und schnelles Auftauchen, Grinsen, Ausweichen, Zurückweichen, Sternchen, rutschende Brille, fliegende Mütze, fallenden Burger, beleidigten Blick, Kopfschütteln und Winken. Für Ted kommen Putzen, Gähnen, Schlafen und das Spiel mit der Dose hinzu.

Die besten fünf positiven Ergebnisse je Modus und Arena stehen in `hau-den-martin.scores.<Modus>.<Arena>`. Einstellungen liegen in `hau-den-martin.settings`. Bei gesperrtem Local Storage bleibt der Speicher bis zum Verlassen der Seite erhalten. Es gibt keinen Serverabgleich.

## Prüfung am 19. Dezember 2026

Ausgangspunkt war der lokale Arbeitsstand mit den Blobs `1910830ccf3c` (Regeln), `79080d982115` (Bühne), `d30992e8386c` (Spiel) und `ae2c7c183cd2` (Figuren). Die Tests starten im Repository-Stamm.

```powershell
node --test tests/hau-den-martin.test.cjs
python tests/hau-den-martin.browser.py
```

Der [Rhythmustest](../tests/hau-den-martin.rhythms.cjs) läuft im Node-Test mit. Für die Vergleichstabelle zusätzlich `node tests/hau-den-martin.rhythms.cjs <Pfad-zur-gesicherten-rules.js>` ausführen. Bei allen 50 Startwerten unterschieden sich nach 7,99 Sekunden zuerst zwei, danach acht Auftrittspläne. Nach 60 Sekunden stieg die Zahl von sechs auf acht.

**Mittelwerte vorher → nachher.** Klassisch, Seeds 1–50, 60 Sekunden ohne Eingaben. Ziele sind Martin, Diana und Lara. Das Zeitfenster erfasst ihre Zeit ab halber Höhe ohne Schirm oder Sperre in Schritten von 1/120 Sekunde. Goldanteil an allen begonnenen Auftritten. Die Punkte stammen aus einer separaten vollständigen Simulation mit höchstens einem gültigen Einzelschlag je 60-Hz-Bild inklusive Zeit- und Punkteboni. Zusatztreffer sind ausgenommen. Die Werte beschreiben diese Spielweise und geben keine theoretische Obergrenze an.

| Arena | Ziele | Sekunden pro Ziel | Gold in % | Modellpunkte |
| --- | ---: | ---: | ---: | ---: |
| Spielhalle | 118,68 → 118,24 | 1,107 → 1,146 | 2,21 → 2,17 | 28 708 → 28 511 |
| Restaurant | 101,02 → 101,04 | 1,052 → 1,092 | 2,06 → 2,08 | 27 659 → 27 722 |
| WG | 101,02 → 100,84 | 1,052 → 1,093 | 2,06 → 2,08 | 26 171 → 26 162 |
| Autobahn | 101,20 → 100,84 | 1,005 → 1,042 | 2,10 → 2,19 | 39 712 → 39 953 |
| Büro | 101,66 → 101,46 | 1,038 → 1,076 | 1,80 → 1,85 | 29 263 → 29 652 |
| Alpen | 101,02 → 98,68 | 1,180 → 1,236 | 2,06 → 2,11 | 26 171 → 25 445 |
| Bergkino Rex | 101,02 → 100,94 | 1,052 → 1,092 | 2,06 → 2,06 | 30 372 → 30 280 |
| Geschäftsleitung | 90,88 → 90,18 | 1,053 → 1,102 | 2,11 → 1,99 | 23 751 → 23 660 |

- **Bestanden · M1, P2–P3, T2, T8.** Beim schnellen Wegziehen von x = 255 nach 500 lag der Hammerbezugspunkt nach fünf 60-Hz-Bildern zuvor bei 481,50, danach bei 255. Der [Browsertest](../tests/hau-den-martin.browser.py) prüfte zusätzlich den roten Bildpunkt und die Canvas-Transformation der Gummifläche. In 22 Kontaktbildern bei kontrollierten 30, 60 und 120 Hz betrug die maximale Abweichung weniger als 0,001 Spielfeldeinheiten. Normaler und gespiegelter Riesenhammer, Höhenwechsel, Rückprall, zwei Schläge in 50 ms, zwei Kontakte vor demselben Bild, Bonuswechsel und letzter gültiger Schlag bestanden.
- **Fehlgeschlagen, dann bestanden · M1.** Bei der ersten Prüfung konnte die vordere Lochreihe einen Randtreffer dahinter als Leerschlag einstufen. Nach der Korrektur erhielten Rand, Schirm, zu tiefe Figur und leeres Loch im Nachtest je die zugehörige Anzeige und den zugehörigen Tonaufruf.
- **Bestanden · A1, A4–A6, A8, M8–M10, P4, T1–T2, T4, T7.** Windows, Chrome 159.0.8154.108 mit Playwright. Katalog, HTTP unter `/spasswebsite/`, Dateistart, Maus, Ziffernblock, Touch einschliesslich zweier Finger, Fokuswechsel, Pause, Stumm, reduzierte Bewegung und gespeicherte Einstellungen und Ranglisten. Alle acht Arenen mit regulären Auftritten bis zur Auswertung. Im Duell mit Seed 35 erschienen in beiden 45-Sekunden-Runden dieselben 93 Figuren in derselben Folge. «Nur Martin» enthielt einen absichtlichen Fehlgriff, im Überleben entkamen nach 15 Sekunden drei Ziele.
- **Geprüfte Ansichten.** Desktop und Tablet mit 1920 × 1080, 1366 × 768, 1024 × 768, 768 × 1024 und 600 × 800. Touch-Emulation mit 390 × 844, 844 × 390, 320 × 568 und 360 × 800.
- **Nicht geprüft.** Physische Mobilgeräte, andere Browser und die Wiedergabe über Lautsprecher. Die Messungen bei 30, 60 und 120 Hz verwenden eine kontrollierte Bildschleife.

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

