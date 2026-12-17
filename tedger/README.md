# TEDGER

Ted hat einen gefüllten Futternapf entdeckt. Bis zum Mittagessen muss er unter anderem durch den Zürcher Feierabendverkehr, über die Aare und durch eine Lagerhalle voller Futterdosen.

[Spiel öffnen](index.html) · [Katalog](../index.html#spiele) · [Vorschaubild](../assets/thumbnails/tedger.webp)

Die beiden Aufnahmen aus dem ersten Level zeigen Teds überarbeitetes Gesicht und die Kontur im Spiel.

[Desktop mit Tastatur](preview/spiel.jpg) · [Hochformat mit Touch-Steuerung](preview/mobil.jpg)

## Start und Steuerung

Das Spiel läuft ohne Build und benötigt WebGL 2. Für eine lokale Website im Repository-Stamm `python -m http.server 8000 --bind 127.0.0.1` ausführen und `http://127.0.0.1:8000/tedger/` öffnen. Chrome kann auch die HTML-Datei direkt öffnen. Die Browser behandeln den Dateistart und die HTTP-Adresse als getrennte Speicherorte.

- Mit WASD, Pfeiltasten oder einer Wischbewegung springt Ted ein Feld. Unter Einstellungen lassen sich Touch-Tasten und Wiederholen bei gedrückter Taste zuschalten. Die Warteschlange nimmt drei weitere Eingaben an.
- P oder Esc pausiert. R startet den gewählten Modus neu. Beim Verlassen des Fensters pausiert das Spiel automatisch.
- Stämme, Boote, Stege und Paletten tragen Ted. Blasen und ein blinkender Streifen kündigen das Abtauchen an. Der gelbe Pfeil markiert den Napf. Auf dem letzten Ufer zeigt der Hinweis die fehlenden Seitensprünge.
- In der Kampagne sind alle 40 Level frei wählbar. Der Napf bringt eine Pfote, mindestens ein Fischli eine zweite und alle drei die dritte. Nach 1, 8 und 40 verschiedenen abgeschlossenen Leveln sind Schleife, Mütze und Krone verfügbar.
- Klassisch beginnt mit neun Leben. Drei verschiedene Näpfe pro Runde, ein neues Zeitlimit pro Überquerung. Ein verlorenes Leben setzt bereits erreichte Näpfe der Runde nicht zurück.
- Endlos zählt neu erreichte Reihen. Nach einer Ziellinie beginnt die nächste geprüfte Etappe in derselben Spalte. Landschaft, Licht, Niederschlag und Tempo wechseln. Die Tagesroute nutzt das Datum in `Europe/Zurich` als Seed.
- Nur der lokale Schlüssel `tedger.v1` enthält Pfoten, Bestleistungen, Tageswerte und Einstellungen. Bei gesperrtem Speicher bleibt die aktuelle Sitzung spielbar.

## Suchanker

| Bereich | Datei und Symbol |
| --- | --- |
| Kampagne und Verkehr | [levels.js](levels.js) – `courses`, `worlds`, `types`, `build`, `classic`, `procedural`. Die Karten laufen vom Start zum Ziel. Grossbuchstaben kehren die Fahrtrichtung um. |
| Bewegungen und Treffer | [engine.js](engine.js) – `launch`, `tick`, `travel`, `center`, `collisions`, `footing`. Der 60-Hz-Schritt läuft unabhängig vom Zeichnen. Ein Sprung dauert 15 Schritte. Beide berührten Reihen werden auch im Sprung geprüft. |
| Routenprüfung | [engine.js](engine.js) – `cross`, `route`, `generate`. Die Suche probiert Seitensprünge und Wartezeiten auf sicheren Ufern. Sie simuliert die Überquerung zusätzlich mit 6 und 12 Schritten Versatz. Für Endlos und Tagesroute ist ein vollständiger Weg mit drei Fischlis nötig. Auch die Ersatzstrecke wird geprüft. Die Suche kann brauchbare Kandidaten verwerfen. |
| Ereignisse und Extras | [engine.js](engine.js) – `cycle`, `warning`, `depth`, `events`, `collect`, `lose`. Der Doppelsprung löst bei einer verfehlten Plattform automatisch aus. Die Farbe der Hilfsdose bestimmt die Wirkung. |
| Ted | [cat.js](cat.js) – `sculptHead`, `earShell`, `pose`, `faceFill`. Die Vorderseite des modellierten Kopfes und die beweglichen Ohren verwenden [Teds Originalfoto](../assets/cast/ted.webp). Die Blickrichtung ist von der Bewegungsrichtung entkoppelt. Kontur, Nachtaufhellung und der grössere Massstab im Hochformat ändern keine Kollision. |
| Schauplätze | [scene.js](scene.js) – `titleScene`, `ground`, `sideDecor`, `playScene`, `resize`. Perspektivische Menükamera, orthografische Spielkamera, Licht, Wetter und Schweizer Kulissen. |
| Modelle | [art.js](art.js) – `batch`, `grow`, `vehicle`, `platform`. Instanzen teilen Geometrien. Bewegliche Farbstreifen bilden die Spiegelung der Wasserplattformen ab. Die menschlichen Fahrer verwenden die drei Porträts aus `assets/cast/`. [portraits.js](portraits.js) hält WebP-Kopien für den Dateistart bereit. |
| Bedienung, Modi und Rekorde | [game.js](game.js) – `frame`, `simulate`, `start`, `load`, `finish`, `result`, `checkpoint`, `day`, `lines`. 60 situationsabhängige Sprüche und ein eigener Kommentar zum ersten verlorenen klassischen Leben. |
| Audio | [sound.js](sound.js) – `unlock`, `play`, `environment`. Web Audio startet nach einer Interaktion. Die Spur bestimmt Motorton, Impulse, Glocken und Sirenen. |
| Katalog | [index.html](../index.html) – `data-game="tedger"` in `data-category="arcade"`. [catalog.js](../assets/catalog.js) übernimmt die Karte aus dem DOM. [catalog.css](../assets/catalog.css) regelt das 16:9-Format. |

Das Spiel verwendet die lokale [Three.js-Version r180](../assets/cast/three.min.js). Die Trennung von Kopfvolumen und Gesichtsseite folgt dem Ansatz `KOPF_ORIENTIERUNG` in [Martin Kart](../martin-kart.html). Der Gepäckwagen und die Instanzen greifen `boardingSetpieces.cart` aus [Last Boarding](../last-boarding/setpieces.js) auf. Die Fahrzeugdarstellung in [Martin City](../martin-city/architecture.js) zeichnet auf einem 2D-Canvas. TEDGER verwendet eigene räumliche Modelle und lädt keine Spielskripte der anderen Titel.

## Prüfprotokoll vom 17. Dezember 2026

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

