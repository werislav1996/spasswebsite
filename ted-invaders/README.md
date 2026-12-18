# TED INVADERS – Die letzte Dose

[Spiel starten](index.html) · [Zum Katalog](../index.html#spiele) · [Spielprofil](../GAME_REFERENCES.md#spiel-ted-invaders)

Ted hat noch eine Dose und drei Leben. Besiege alle 34 Angreifer, bevor sie seine Flugbahn erreichen. Das ist die klassische Einzelwelle. Die Formation wird mit jedem Treffer schneller. Am Rand dreht sie um und kommt eine Stufe näher.

**Arcade** wählst du vor dem Start oder nach einer Runde. Beim Keil drängt die Spitze auf den mittleren Bunker. Gegen die Flanken bleibt die Mitte anfangs frei. Bei der Raute schützen dich nur noch zwei Bunker, und die Gegner rücken am Rand zehn Pixel vor. Jede überstandene Welle bringt frische Deckung und ein Leben bis zum Maximum von drei. Die Punkte zählen über alle drei Wellen und landen im eigenen Rekord unter `ted-invaders.arcade.v1`.

**Achte auf Teds Augen.** Solange er sie zusammenkneift, fliegt dein letzter Schuss. Sobald er wieder die Augen öffnet, kannst du erneut feuern. Die vier Katzenbunker schützen dich, aber auch deine eigenen Schüsse reissen Löcher hinein.

| Aktion | Tastatur | Maus oder Touch |
| --- | --- | --- |
| Starten, fortsetzen, erneut spielen | Eingabe oder Leertaste | Gelbe Taste |
| Napf steuern | Pfeile oder A und D halten | Richtungstaste halten |
| Schiessen | Leertaste einzeln drücken | Feuer antippen |
| Pause | P oder Escape | Pausensymbol |
| Farbe oder Grünmonitor | G | Bildschirmsymbol |
| Ton | M | Lautsprecher |
| Zurück zum Katalog | Mit Tab den Rückpfeil wählen und Eingabe drücken | Pfeil oben links |

Saugroboter bringen 10, Mäuse 20, Goldfische 30 und Fledermäuse 40 Punkte. Die ganze Formation ist 820 Punkte wert. Triffst du eine vorbeifliegende Dose, gibt es zusätzlich 125 Punkte.

## Lokaler Betrieb

Öffne [index.html](index.html) im Spielordner oder starte im Repository `python -m http.server 8000 --bind 127.0.0.1`. Die Skripte, Bilder und Klänge bleiben lokal. Der Katalog führt das Spiel als `ted-invaders` in «Arcade & Geschick». [TED ’EM UP](../ted-shooter.html) behält seine eigene Karte, URL und Rangliste.

- [rules.js](rules.js) enthält Formation, Deckung, Schüsse, Wertung und Rundenende. Die Simulation läuft in Schritten von 1/120 Sekunde.
- [art.js](art.js) zeichnet die Figuren, die beiden Ted-Posen und das Spielfeld. [style.css](style.css) ordnet die Tasten je nach Bildschirm an.
- [game.js](game.js) verarbeitet Eingaben, Pause, Ton und Rekord. `ted-invaders.one-wave.v1` enthält `best`, `sound` und `mono`. Fehlt der Eintrag, übernimmt das Spiel vorhandene Werte der Spielprobe (lokal unter `../planung/ted-invaders/index.html`) aus `ted-invaders.preview.v1` im selben Browser und unter demselben Ursprung. Die Probe behält ihre eigenen Daten. Bei gesperrtem Speicher funktioniert die Runde ohne dauerhafte Speicherung.

## Prüfen

Im Repository führt `node --test tests/ted-invaders.test.cjs` sieben Regeltests einschliesslich 50 Durchläufen je Formation und einer kompletten Arcade-Partie aus. `python tests/catalog-browser.py` prüft mit Playwright und Chrome unter anderem die beiden Suchtreffer, getrennte Favoriten und Verlaufseinträge, die Übernahme des Rekords, den ersten Treffer und die Rückkehr in den Katalog.

`python tests/ted-invaders.browser.py` prüft die Moduswahl, alle drei Wellen, Touch und die Trennung der Rekorde nach dem Neuladen.
