# TEDGER

Ted hat einen gefüllten Futternapf entdeckt. Bis zum Mittagessen muss er unter anderem durch den Zürcher Feierabendverkehr, über die Aare und durch eine Lagerhalle voller Futterdosen.

[Spiel öffnen](index.html) · [Katalog](../index.html#spiele) · [Vorschaubild](../assets/thumbnails/tedger.webp)

[Hauptmenü mit sieben Spielmodi](preview/menue.jpg) · [Zurück am Checkpoint am Zürichsee](preview/zuerichsee.jpg)

Die beiden Aufnahmen aus dem ersten Kampagnenlevel zeigen Teds Gesicht und die Kontur im Spiel.

[Desktop mit Tastatur](preview/spiel.jpg) · [Hochformat mit Touch-Steuerung](preview/mobil.jpg)

## Start und Steuerung

Das Spiel läuft ohne Build und benötigt WebGL 2. Für eine lokale Website im Repository-Stamm `python -m http.server 8000 --bind 127.0.0.1` ausführen und `http://127.0.0.1:8000/tedger/` öffnen. Chrome kann auch die HTML-Datei direkt öffnen. Die Browser behandeln den Dateistart und die HTTP-Adresse als getrennte Speicherorte.

- Mit WASD, Pfeiltasten oder einer Wischbewegung springt Ted ein Feld. Während des Flugs merkt er sich die erste weitere Richtung und springt beim Aufsetzen sofort weiter. Unter Einstellungen lassen sich «Richtungstasten» und «Gedrückt halten» einschalten. Beim Halten gilt die zuletzt gedrückte, noch aktive Taste. Das Loslassen einer zweiten Taste oder der Abbruch einer Berührung beendet die erste Eingabe nicht. Wiederholungen des Betriebssystems lösen keine Sprünge aus.
- P oder Esc pausiert. R startet den gewählten Modus neu. Beim Verlassen des Fensters pausiert das Spiel automatisch.
- Stämme, Boote, Stege und Paletten tragen Ted. Blasen und blinkende Streifen warnen vor dem Abtauchen. Die vier Ecken im Sprung zeigen den erwarteten Halt bei der Landung. Über einer Lücke verschwinden sie, auch mit Schwimmring. Achte weiterhin auf den Verkehr. Der gelbe Pfeil markiert den Napf. Auf dem letzten Ufer zeigt der Hinweis die fehlenden Seitensprünge.
- **Knapp vorbei!** Weiche einem Fahrzeug knapp aus und erreiche das nächste neue Ufer ohne Treffer. Erst am Ruheplatz gibt es einmalig 50 Punkte, auch nach mehreren knappen Spuren. Jeder Treffer streicht den Bonus für diese Querung, selbst mit Karton oder während der Schonzeit. Ein unversehrter Karton ist erlaubt. Hast du ein Ufer ohne Bonus erreicht, kannst du ihn dort auch mit einem Rücksprung nicht mehr holen.
- In den Leveln 6, 7, 12, 16, 17, 26 und 31 tragen gelbe Pfeile Ted zu den grünen Rastplätzen. Auf der Mittelinsel wartet er in einer der drei mittleren Spalten. Auf den zwei Randinseln ruht er in den drei äusseren Spalten jeder Seite. Ted kann unterwegs abspringen. Die alten Ufer behalten ihre Fischlis und Dosen.
- In der Kampagne sind alle 40 Level frei wählbar. Der Napf bringt eine Pfote, mindestens ein Fischli eine zweite und alle drei die dritte. Nach 1, 8 und 40 verschiedenen abgeschlossenen Leveln sind Schleife, Mütze und Krone verfügbar.
- Zwei freiwillige Kampagnenaufgaben stehen am Start, in der Pause und im Ergebnis. In Level 3 «Eine Schnurrhaarbreite» brauchst du den Karton an Ufer 8, den Bonus beim Müllwagen und den unversehrten Karton an Ufer 10. In Level 17 «Trockene Pfoten» brauchst du alle drei Fischli und eine Landung mit Halt auf beiden Tauchstämmen in Reihe 3 und 8. Jede Wasserrettung lässt die Aufgabe scheitern. Beide Aufgaben zählen erst am Napf und nur im laufenden Versuch. Sie ändern weder Punkte noch Freischaltungen oder Spielstände.
- Die Abenteuerkarte bietet acht frei wählbare Strecken mit insgesamt 57 Abschnitten. Der kleine Napf markiert eine sichere Insel. Die gesamte Reihe aktiviert den Checkpoint. Ted startet mit fünf Leben und bekommt an jedem neuen Checkpoint bis zu diesem Maximum ein Leben zurück. Bei einem Unfall bleibt die Verkehrsuhr erhalten. Die erneute Überquerung bereits gewerteter Felder bringt keine weiteren Wegpunkte.
- Im Zeitrennen stehen alle 48 Strecken ohne Hilfsdosen und ohne Countdown bereit. Unfälle kosten auf langen Strecken jeweils drei Sekunden. Bei der Fischli-Jagd muss Ted das Fischli auf der jeweiligen Insel holen, bevor er vorwärts springen kann. Die Bestzeiten der Modi zählen getrennt.
- Klassisch beginnt mit neun Leben. Drei verschiedene Näpfe pro Runde, ein neues Zeitlimit pro Überquerung. Ein verlorenes Leben setzt bereits erreichte Näpfe der Runde nicht zurück.
- Endlos zählt neu erreichte Reihen. Nach einer Ziellinie beginnt die nächste geprüfte Etappe in derselben Spalte. Landschaft, Licht, Niederschlag und Tempo wechseln. Die Tagesroute nutzt das Datum in `Europe/Zurich` als Seed.
- Der bestehende lokale Schlüssel `tedger.v1` behält Pfoten, Punkte, Tageswerte und Einstellungen. Hinzu kommen `journeys`, `adventurePoints`, `times`, `catches` und `trails`. Ein gespeicherter Abenteuerabschnitt enthält beide Uhren, Sammelmaske, Punkte, freigeschaltete Tore, Bonusstand und die Laufzeiten der Hilfsdosen. Fortsetzen setzt Ted mit fünf Leben an den gespeicherten Napf. Ein Sieg entfernt nur den jeweiligen Zwischenstand. Bei gesperrtem Speicher bleibt die aktuelle Sitzung spielbar.

## Abenteuerkarte

| Ziel | Reihen bis zum Napf | Besonderheiten |
| --- | ---: | --- |
| Feierabendverkehr | 146 | Ampelphasen für Autos und Busse, Spurwechsel über zwei Reihen, Baustellen und Klappbrücke |
| Bahnhof Martin City | 136 | Perrons, Reisende, Rolltreppen, Gepäck, Blinklicht und Schranken vor Zügen |
| Zürichsee | 138 | Fähren, Boote, Stämme, wechselnde Strömung und abtauchende Plattformen |
| Supermarkt | 133 | Einkaufswagen, Türen, Bänder, Regale und kurzer Bremsweg auf Eis |
| Baustelle | 131 | Kräne, schwingende Plattformen, Aufzüge, Bagger und Betonmischer |
| Flughafen | 135 | Terminal, Gepäcksortierung, Vorfeld und Startbahnen |
| Nassfutterfabrik | 136 | Produktionslinien, Pressen und Tore, die über gelbe Druckplatten geöffnet werden |
| Der letzte Weg zum Futternapf | 183 | Wechsel zwischen allen sieben Schauplätzen, danach eine gemischte Schlussstrecke |

Die Markierung mit dem Blitz kennzeichnet die zeitweise offene Abkürzung. Der breite Durchgang auf der anderen Seite bleibt frei. An Türen, Brücken, Aufzügen und Pressen warnen gelbe Lichter vor dem Schliessen. Die Ampeln an den Strassen gelten für Fahrzeuge. Ein Auto kann bei Rot direkt auf Teds Landefeld stehen.

## Suchanker

| Bereich | Datei und Symbol |
| --- | --- |
| Kampagne und Verkehr | [levels.js](levels.js) – `courses`, `worlds`, `types`, `build`, `classic`, `procedural`. Die Karten laufen vom Start zum Ziel. Grossbuchstaben kehren die Fahrtrichtung um. |
| Abenteuer und Zusatzmodi | [levels.js](levels.js) – `adventures`, `adventure`, `challenge`, `scenery`. Ein Leerzeichen trennt Überquerungen mit einer sicheren Bank. `sections` ordnet den Reihen Schauplatz und Checkpoint zu. Die Prüfungen verwenden dieselben Streckendefinitionen wie das Spiel. |
| Hindernisse | [engine.js](engine.js) – `turn`, `signal`, `opening`, `passage`, `revive`. In [districts.js](districts.js) erreicht die Oberfläche von Brücke und Lift bei der Freigabe `CLEARANCE` die gemeinsame Standhöhe `deckHeight`. |
| Bewegungen und Treffer | [engine.js](engine.js) – `launch`, `tick`, `travel`, `center`, `collisions`, `footing`. Der 60-Hz-Schritt läuft unabhängig vom Zeichnen. Ein Sprung dauert 15 Schritte. Beide berührten Reihen werden auch im Sprung geprüft. |
| Auflage und Ankunft | [engine.js](engine.js) – `support`, `platformBase`, `deckHeight`, `landing`, `hopBase`. Die Abfrage trennt Boden, Träger, Ring und fehlenden Halt. `footing` entscheidet über Rettung und Verlust. `landing` rechnet bis zum letzten Sprungtick mit Mitfahrt und Ablauf der Zeitlupe. |
| Bonus und Aufgaben | [engine.js](engine.js) – `lose`, `bank`, `task`, `copy`. Die Sperre endet am Ruheplatz. `nearBank` merkt sich das höchste abgeschlossene Ufer, auch ohne Bonus. Beim Laden alter Zwischenstände gilt mindestens die Speicherinsel. [levels.js](levels.js) kennzeichnet die beiden Kurse in `campaign` und entfernt die Aufgabe in `challenge`. [game.js](game.js) – `assignment`, `input`, `simulate`, `result`. |
| Routenprüfung | [engine.js](engine.js) – `cross`, `route`, `generate`. Die Suche probiert Seitensprünge und Wartezeiten auf sicheren Ufern. Sie simuliert die Überquerung zusätzlich mit 6 und 12 Schritten Versatz. Für Endlos und Tagesroute ist ein vollständiger Weg mit drei Fischlis nötig. Auch die Ersatzstrecke wird geprüft. Die Suche kann brauchbare Kandidaten verwerfen. |
| Ereignisse und Extras | [engine.js](engine.js) – `cycle`, `warning`, `depth`, `events`, `collect`, `lose`. Der Doppelsprung löst bei einer verfehlten Plattform automatisch aus. Die Farbe der Hilfsdose bestimmt die Wirkung. |
| Ted | [cat.js](cat.js) – `sculptHead`, `earShell`, `pose`, `faceFill`. Die Vorderseite des modellierten Kopfes und die beweglichen Ohren verwenden [Teds Originalfoto](../assets/cast/ted.webp). Die Blickrichtung ist von der Bewegungsrichtung entkoppelt. Kontur, Nachtaufhellung und der grössere Massstab im Hochformat ändern keine Kollision. |
| Schauplätze | [scene.js](scene.js) – `titleScene`, `ground`, `sideDecor`, `playScene`, `resize`. Perspektivische Menükamera, orthografische Spielkamera, Licht, Wetter und Schweizer Kulissen. |
| Modelle | [art.js](art.js) – `batch`, `grow`, `vehicle`, `platform`. Instanzen teilen Geometrien. Bewegliche Farbstreifen bilden die Spiegelung der Wasserplattformen ab. Die menschlichen Fahrer verwenden die drei Porträts aus `assets/cast/`. [portraits.js](portraits.js) hält WebP-Kopien für den Dateistart bereit. |
| Bedienung, Modi und Rekorde | [game.js](game.js) – `frame`, `simulate`, `start`, `load`, `finish`, `result`, `checkpoint`, `bankReached`, `atlas`, `day`, `lines`. [map.svg](map.svg) bildet den Hintergrund der interaktiven Karte. |
| Audio | [sound.js](sound.js) – `unlock`, `play`, `environment`. Web Audio startet nach einer Interaktion. `footing` und `finish` trennen Landeton, Wassereintritt und Verlust. Läuft der Ring im Wasser ab, erklingt nur noch der Verlustton. Die Zugwarnung gilt je Annäherung und startet bei einem neuen Versuch erneut. |
| Katalog | [index.html](../index.html) – `data-game="tedger"` in `data-category="arcade"`. [catalog.js](../assets/catalog.js) übernimmt die Karte aus dem DOM. [catalog.css](../assets/catalog.css) regelt das 16:9-Format. |

Das Spiel verwendet die lokale [Three.js-Version r180](../assets/cast/three.min.js). Die Trennung von Kopfvolumen und Gesichtsseite folgt dem Ansatz `KOPF_ORIENTIERUNG` in [Martin Kart](../martin-kart.html). Der Gepäckwagen und die Instanzen greifen `boardingSetpieces.cart` aus [Last Boarding](../last-boarding/setpieces.js) auf. Die Fahrzeugdarstellung in [Martin City](../martin-city/architecture.js) zeichnet auf einem 2D-Canvas. TEDGER verwendet eigene räumliche Modelle und lädt keine Spielskripte der anderen Titel.

## Prüfung vom 19. Dezember 2026

Das [Prüfprotokoll](PRUEFPROTOKOLL-2026-12-19.md) enthält den Vergleich der 480 Müllwagenfahrten, die Pfotenmessung am gerenderten Stamm, beide Aufgaben und die Eingabeprüfungen. Die beiden folgenden Befehle im Repository-Stamm starten die Simulationstests und den lokalen Chrome-Test mit Playwright.

```sh
node --test tests/tedger.test.cjs tests/tedger-adventure.test.cjs
python tests/tedger-browser.py
```

## Prüfung der Rastinseln

In `levels.js` steht `|` für eine Mittelinsel und `@` für zwei Randinseln. Die Funktion `restTarget` in `engine.js` liefert der Simulation und dem Modell `restIsland` in `scene.js` dieselben Ruheplätze. `cross` simuliert die Fahrt bis zum Stillstand. Die Tests in `tests/tedger.test.cjs` vergleichen die sicheren Reihen einschliesslich Start und Napf mit den Kursen ohne Zusatzinseln. Das ergibt 27 statt 21 verschiedene Folgen. Level 6 hat jetzt sichere Reihen bei 0, 2, 4, 7, 10, 12 und 13, Level 7 bei 0, 3, 5, 7, 10, 12 und 13. Die Fischli-Prüfung startet jeweils am Anfang und läuft auch ohne Hilfsdosen. `tests/tedger-browser.py` spielt alle sieben veränderten Kurse in der Fischli-Jagd nach.

## Prüfung der Abenteuer-Erweiterung vom 17. Dezember 2026

Beide Testläufe starten im Repository-Stamm.

```sh
node --test tests/tedger.test.cjs tests/tedger-adventure.test.cjs
python tests/tedger-browser.py
```

Die 14 Node-Tests umfassen die ursprünglichen sieben Tests sowie unabhängige Eingabewiederholungen der Abenteuer ab zehn Startzeitpunkten mit und ohne Fischli-Umwege. Die Suche plant pro Startzeitpunkt neu. Bei jedem der 49 Checkpoints prüft ein Test die Wiederbelebung, mindestens 16 Sekunden Warten und den restlichen Weg bis zum Napf. Hinzu kommen die 48 Zeitrennen und 48 Sammelstrecken, Abbieger, Anfahren, Schranken, Plattformdrift, Druckplatten, Abkürzungen und die Bonuswertung.

Für eine zweite Messreihe wartet die Suche pro sicherer Bank 84 Simulationsschritte, pro Seitensprung weitere 11 und zwischen Vorwärtssprüngen innerhalb einer Überquerung 5. Bei 60 Hz ergaben sich mit allen Fischlis in Kartenreihenfolge rund **154, 155, 150, 145, 154, 155, 170 und 202 Sekunden**. Die Wartezeiten gehören zum Testmodell. Das Spiel erzwingt sie nicht. Erfahrene Spieler können wesentlich schneller sein. Eine Messung mit Testspielern steht aus.

Der Chrome-Test mit Playwright prüft die Karte, alle 57 Abschnitte, einen synthetischen Altspielstand, Nachladen und Fortsetzen, den Wiederanlauf nach einem simulierten Wasserunfall, den Zieleinlauf, beide Zusatzmodi und die bestehenden Bedienwege. Touch wird emuliert. Die Tests belegen keine Wiedergabe über physische Lautsprecher und keinen veröffentlichten Stand.

## Früheres Prüfprotokoll der ursprünglichen Kampagne vom 17. Dezember 2026

Geprüft im lokalen Arbeitsverzeichnis von `werislav1996/spasswebsite`, Basis `main` und `origin/main` bei `6a55414`. Die Angaben beziehen sich auf den lokalen Stand mit den vorhandenen Katalogänderungen.

| Ausgeführt | Ergebnis |
| --- | --- |
| `node --check` für alle JavaScript-Dateien unter `tedger/` | Syntaxprüfung bestanden. |
| `node --test tests/tedger.test.cjs` | 7 Tests bestanden. Für alle 40 Kurse wurde ein Weg mit drei Fischlis gefunden und als separate Eingabefolge nachgespielt. Längste dieser Lösungen 11,95 s. Bei 13 Startversätzen von 0 bis 12 Simulationsschritten gelangen je Level mindestens 10 Wiederholungen mit allen Fischlis. |
| Weitere Fälle im selben Node-Lauf | Alle drei Näpfe für 16 klassische Runden, 512 Endlosabschnitte mit wechselnden Startspalten und 100 reproduzierbare Tages-Seeds. Getestet wurden auch Plattformdrift, Seitensprünge, Untertauchen, Bremsen, unterschiedliche Geschwindigkeiten, knappe Vorbeifahrten, Treffer im Sprung, Zeitablauf, Spielfeldgrenzen und alle sechs Hilfsdosen. |
| `python tests/tedger-browser.py` mit Playwright und Chrome | Menü bei 1440×900, 1366×768, 1024×768, 768×1024, 390×844, 320×568 und 844×390. Alle 40 Kurse am Start, in der Mitte und am Ziel gerendert. Weitere 24 Endlosetappen je bei 390×844 und 1680×720 mit Tag, Nacht und Niederschlag. |
| Spielabläufe im selben Browserlauf | Tastatur und Eingabepuffer, Pause und Neustart, emulierte Touch-Taste und Wischgeste, drei Pfoten, Accessoire, alle drei klassischen Näpfe, Verlust eines Lebens, Etappenwechsel, Distanzrekord, Tagesergebnis, Speichern und Erhalt eines fremden Schlüssels. Für reproduzierbare Durchläufe steuert der Test die Animationsuhr. Direktstart über `file:` auch mit gesperrtem Speicher getestet. |
| Bildrate im ersten Level | 60 Bilder/s über 41 Bildabstände in Chrome bei 1280 × 720 auf der AMD Radeon 740M mit Direct3D 11. Der letzte abgefragte Frame mit dem überarbeiteten Ted hatte 69 Zeichenaufrufe und 98 320 Dreiecke. Diese kurze Messung gilt für diesen Rechner. |
| `python tests/catalog-browser.py` | Katalog, Verlinkung, Suche, Navigation, Speicher und zwölf Layoutvarianten bestanden. Beim wiederholten Navigieren meldete der lokale Testserver einzelne abgebrochene HTTP-Übertragungen. Die Prüfungen liefen mit Exitcode 0 durch. |

Die Sichtprüfung umfasste Menü, Strasse, Fluss, Bahnhof, Schnee, Logistik und die Erkennbarkeit von Ted bei Nacht. Die automatisch nachgespielten Wege belegen Lösbarkeit unter den geprüften Bedingungen. Sie ersetzen keine Schwierigkeitsbewertung durch Testspieler. Touch wurde in Chrome emuliert. Physische Mobilgeräte, andere Browser, die Lautsprecherwiedergabe und eine veröffentlichte Website wurden nicht getestet.

## Vorschaubild

Das integrierte Imagegen-Werkzeug hat das Titelbild mit den drei Referenzen `ted.webp`, `diana.webp` und `martin.webp` aus `assets/cast/` erzeugt. Die Katalogvarianten liegen unter [assets/thumbnails/tedger.webp](../assets/thumbnails/tedger.webp) mit 1600 × 900 Pixeln und [assets/thumbnails/720/tedger.webp](../assets/thumbnails/720/tedger.webp) mit 720 × 405 Pixeln.

<details><summary>Verwendeter Bildprompt</summary>

Create a polished original arcade video game cover illustration for a 16:9 wide landscape thumbnail, full bleed. Use the three supplied cutout headshots as likeness references in order for Ted, Diana and Martin. A comically startled plush stocky British shorthair blue-grey cat Ted, round cheeks, short slate fur, wide olive-gold eyes, a little red collar with a golden bell, springs straight toward the viewer, in midair between two speeding vehicles. Ted is the huge striking central star, paws outstretched. Left side: Diana (second reference, brown hair pulled back, little nose ring) leans on her horn in a vivid coral red open sports car with comic horn lines. Right: smiling Martin (third reference, side swept light brown hair, stubble) drives his turquoise burger delivery van with a cheeseburger on the roof, losing a couple of tumbling cheeseburgers. In the distance a yellow Swiss post bus on a bridge, a sparkling turquoise river with floating logs, Swiss red flag with white cross, firs, alpine peaks and sunny sky. Big readable original dimensional arcade logo "TEDGER" centred across the top in bold warm yellow rounded block capitals with ink navy extrusion and ivory keyline. No other text. Premium stylized 3D animated feature quality with painterly detailing, appealing facial likenesses, crisp silhouettes, dynamic foreshortening, sunlit warm highlights and cool teal shadows. Clear, fun bold shapes that read well at small size. Keep logo fully inside frame with generous safe margins.

</details>

