# TED INVADERS – Die letzte Dose

[Spiel starten](index.html) · [Zum Katalog](../index.html#spiele) · [Spielprofil](../GAME_REFERENCES.md#spiel-ted-invaders) · [Prüfbericht mit Bildfolgen](PRUEFBERICHT.md)

Ted hat noch eine Dose und drei Leben. Besiege alle 34 Angreifer, bevor sie seine Flugbahn erreichen. Das ist die klassische Einzelwelle. Die Formation wird mit jedem Treffer schneller. Am Rand dreht sie um und kommt eine Stufe näher.

**Arcade** wählst du vor dem Start oder nach einer Runde. Beim Keil drängt die Spitze auf den mittleren Bunker. Gegen die Flanken bleibt die Mitte anfangs frei. Bei der Raute schützen dich nur noch zwei Bunker, und die Gegner rücken am Rand zehn Pixel vor. Jede überstandene Welle bringt frische Deckung und ein Leben bis zum Maximum von drei. Die Punkte zählen über alle drei Wellen und landen im eigenen Rekord unter `ted-invaders.arcade.v1`.

**Dosenlager** startet den Einsatz «Alarm im Dosenlager». Hilf Martin am Rolltor, hol Dianas Kisten vom Band, schalte mit Lara den Strom ab und sichere die Lieferung vor dem Chefsauger. Du brauchst dafür nur die beiden Richtungen und Feuer.

**Achte auf Teds Augen.** Solange er sie zusammenkneift, fliegt dein letzter Schuss. Sobald er wieder die Augen öffnet, kannst du erneut feuern. Die Katzenbunker schützen dich, aber auch deine eigenen Schüsse reissen Löcher hinein. Deine Schusslinie ist drei Pixel breit. Passt sie genau durch eine Lücke, bleibt der Bunker heil. Streift sie einen einzigen intakten Pixel, endet der Schuss dort.

**Achte auf den Pfeil unter dem Gegner.** Kurz vor dem Schuss klappt der Sauger auf, die Fledermaus zieht die Flügel an, der Fisch holt mit dem Schwanz aus oder die Maus spitzt die Ohren. Bleib in Deckung oder triff den Schützen rechtzeitig. In Klassik und Arcade bleiben vom Warnzeichen bis zum Schuss rund 160 ms. Die helle Spitze trifft auf zwei Pixeln Breite. Der gezackte Schweif zeigt die Flugrichtung. Nach einem Treffer schützen dich die Klammern am Napf für 1,6 Sekunden. Der Balken darunter zeigt die Restzeit.

| Aktion | Tastatur | Maus oder Touch |
| --- | --- | --- |
| Spielart vor dem Start oder nach dem Ende wählen | Mit Tab wählen, mit Eingabe bestätigen | Klassik, Arcade oder Dosenlager antippen |
| Starten, fortsetzen, erneut spielen | Eingabe oder Leertaste | Gelbe Taste |
| Napf steuern | Pfeile oder A und D halten | Richtungstaste halten |
| Schiessen | Leertaste einzeln drücken | Feuer antippen |
| Pause oder weiter | P oder Escape | Pausensymbol oder gelbe Taste |
| Verlorenen Einsatzraum einzeln üben | Mit Tab «Raum üben» wählen und Eingabe drücken | «Raum üben» unter der gelben Taste |
| Farbe oder Grünmonitor | G | Bildschirmsymbol |
| Ton | M | Lautsprecher |
| Zurück zum Katalog | Mit Tab den Rückpfeil wählen und Eingabe drücken | Pfeil oben links |

Saugroboter bringen 10, Mäuse 20, Goldfische 30 und Fledermäuse 40 Punkte. Die ganze Formation ist 820 Punkte wert. Triffst du eine vorbeifliegende Dose, gibt es zusätzlich 125 Punkte.

## Alarm im Dosenlager

Du startest mit drei Leben bei x = 160. Nach jedem Raum warten frische Deckung und ein zusätzliches Leben bis zum Maximum von drei. Die gelbe Taste führt in den nächsten Raum. Die Anzeige «Ziel» zählt einmalige Treffer. Alle Ziele funktionieren auch dann, wenn du vorher sämtliche Bewacher abräumst.

Nach dem letzten Leben startet «Einsatz neu» wieder am Wareneingang. Mit «Raum üben» wiederholst du den verlorenen Raum mit drei Leben und null Punkten. Die Übung endet nach diesem Raum und lässt alle Rekorde unverändert.

Die Tabellen geben Mittelpunkte im 320 × 338 grossen Spielraster an. Links oben ist der Ursprung. Ted fährt zwischen x = 16 und 304. Sein Schuss startet auf y = 296. Die Bunker beginnen auf y = 249. Vor dem ersten Angriff hast du in jedem Raum Zeit für einen sicheren Versuch. Die Vorwarnung dauert in den Räumen 1 bis 3 rund 380 ms und beim Chef 550 ms. Es sind höchstens drei gegnerische Geschosse gleichzeitig unterwegs.

### 1 · Martins Wareneingang

| Abschnitt | Ablauf |
| --- | --- |
| Eintritt | Drei Riegel bei x = 88, 160 und 232 auf y = 148. Fünf Sauger starten bei x = 32, 56, 220, 244 und 280 auf y = 181. |
| Bewegung | Alle 0,46 s rücken die Sauger und der mittlere Riegel vier Pixel weiter. Sie pendeln bis 16 Pixel nach links und rechts. |
| Angriff | Der erste Schuss kommt nach etwa 4,6 s, weitere alle 1,85 s. |
| Ziel und Ausgang | Jeder Riegel bringt einmal 75 Punkte. Ein Haken markiert das offene Schloss. Weitere Schüsse fliegen hindurch. Nach dem dritten Haken zieht Martin das Rolltor hoch. |

**Ein Weg durch das Tor.** Fahre zunächst nach links zum freien Schloss. Kehre in die Mitte zurück und schiesse, wenn der wandernde Riegel auf die Lücke zwischen den Bunkern zuläuft. Rechts wechseln sich zwei Sauger vor dem Schloss ab. Schiesse durch ihren Zwischenraum oder räume zuerst die Wache aus dem Weg.

### 2 · Dianas Förderband

| Abschnitt | Ablauf |
| --- | --- |
| Eintritt | Die erste Kiste beginnt bei (46, 208). Zwei Klammern sitzen je 14 Pixel neben der Mitte auf y = 211. Fledermäuse und Fische bewachen die Spalten 56, 126, 194 und 264 auf y = 137 und 159. |
| Bewegung | Das Band fährt mit 32 Pixeln pro Sekunde nach rechts. Bei x = 344 kommt dieselbe Kiste von links bei x = −24 wieder. Gelöste Klammern bleiben offen. Die Wachen pendeln alle 0,55 s um vier Pixel, höchstens 16 Pixel zur Seite. |
| Angriff | Nach etwa 4,8 s beginnt ein Takt von 1,6 s. Zwei schräge Lichtpunkte zeigen jeden zweiten Schuss ab dem ersten an. Er wandert zusätzlich 26 Pixel pro Sekunde zur angezeigten Seite. |
| Ziel und Ausgang | Jede Klammer bringt einmal 40 Punkte. Nach zwei Treffern fährt die nächste Kiste ein. Nach sechs Treffern bremst Diana das Band. Der letzte Karton liefert den vierten Bunker für Laras Raum. |

**Ein Weg über das Band.** Warte im breiten Gang rechts vom linken Bunker. Ziele etwa elf Pixel vor die erste Klammer und fahre für die zweite nach rechts. Wenn du eine verpasst, warte im selben Gang auf die nächste Durchfahrt. Du musst nur die verbleibende Klammer treffen.

### 3 · Laras Sicherungskasten

| Abschnitt | Ablauf |
| --- | --- |
| Eintritt | Schalter bei (88, 191) und (232, 191), Sicherung bei (160, 146). Links starten Mäuse bei x = 40, 72 und 104 auf y = 139, rechts Fische bei x = 216, 248 und 280 auf y = 161. |
| Bewegung | Die Reihen pendeln in Viererschritten bis 16 Pixel seitwärts. Ein Marschtakt dauert 1,35 s. Nach jedem zweiten Takt wechselt die offene Seite. Der Balken zeigt, wie lange der Schalter offen bleibt. |
| Angriff | Ab etwa 4,2 s alle 1,48 s. Ein getroffener Schalter legt die zugehörige Reihe samt einer laufenden Vorwarnung still. Bereits fliegenden Schüssen musst du noch ausweichen. |
| Ziel und Ausgang | Pro offenem Schalter gibt es 90 Punkte. Er bleibt offen und eine Schutzplatte klappt weg. Beide Platten müssen weg sein, bevor ein Treffer auf die Sicherung 120 Punkte bringt. Lara legt den Hauptschalter um. |

**Ein Weg zum Hauptschalter.** Beginne links am hellen Quadrat. Fahre gleich nach rechts und warte, bis das Gitter dort verschwindet. Nach dem zweiten Haken liegt die Sicherung genau über dem mittleren Durchgang. Geschlossene Gitter fangen Schüsse ohne Punkte ab.

### 4 · Ted gegen den Chefsauger

| Abschnitt | Ablauf |
| --- | --- |
| Eintritt | Die Maschine startet bei (160, 159). Die Bürsten liegen je 41 Pixel neben der Mitte auf y = 186, der Motor in der Mitte auf y = 163. |
| Bewegung | Die Maschine fährt alle 0,26 s zwei Pixel weiter zwischen x = 132 und 188. Während der Ansage hält sie die markierten Bahnen. |
| Angriff | Erster Schuss nach etwa 3,8 s, danach alle 1,72 s. Zuerst kommt eine Spur. Nach beiden Bürsten folgt ein Paar mit 42 Pixeln Abstand. |
| Ziel und Ausgang | Jede Bürste braucht zwei Treffer zu je 50 Punkten. Dann öffnet der Motor nach 1,35 s für höchstens 2,5 s. Ein Treffer bringt 150 Punkte und schliesst die Klappe. Auch ein verpasstes Fenster kommt wieder. Nach drei Motortreffern fällt die Dose in Teds Napf. |

**Ein Weg zur letzten Dose.** Folge der linken Bürste bis zum zweiten Treffer, dann wechsle nach rechts. Fahre unter den Motor, warte auf den hellen Kern und feuere einmal. Verlasse die gepunkteten Bahnen vor dem Einschlag. Kehr für jedes weitere Fenster zur Mitte der Maschine zurück.

## Lokaler Betrieb

Öffne [index.html](index.html) im Spielordner oder starte im Repository `python -m http.server 8000 --bind 127.0.0.1`. Die Skripte, Bilder und Klänge bleiben lokal. Der Katalog führt das Spiel als `ted-invaders` in «Arcade & Geschick». [TED ’EM UP](../ted-shooter.html) behält seine eigene Karte, URL und Rangliste.

- [rules.js](rules.js) enthält die gemeinsamen Körpermasken, Geschosskerne, Formation und Deckung. Die Simulation läuft in Schritten von 1/120 Sekunde. `gameState(arcade, wave, rng)` und `missionState(room, practice, rng)` akzeptieren einen eigenen Zufallsgenerator. Grafik und Klänge verändern seine Folge nicht.
- [mission.js](mission.js) steuert die vier Räume, Ziele und Angriffe. [warehouse-art.js](warehouse-art.js) zeichnet Porträts, Mechanismen und Schlussbild. Die markierten Ziele, Wachkörper und Bunker fangen Schüsse ab. Die Kulisse bleibt durchlässig.
- [art.js](art.js) zeichnet die Figuren, die beiden Ted-Posen und das Spielfeld. [style.css](style.css) ordnet die Tasten je nach Bildschirm an.
- [game.js](game.js) verarbeitet Eingaben, Pause, Ton und Rekord. `ted-invaders.one-wave.v1` enthält `best`, `sound` und `mono`. Fehlt der Eintrag, übernimmt das Spiel vorhandene Werte der Spielprobe (lokal unter `../planung/ted-invaders/index.html`) aus `ted-invaders.preview.v1` im selben Browser und unter demselben Ursprung. Die Probe behält ihre eigenen Daten. Bei gesperrtem Speicher funktioniert die Runde ohne dauerhafte Speicherung. Arcade und Dosenlager führen unter `ted-invaders.arcade.v1` und `ted-invaders.dosenlager.v1` jeweils einen eigenen `best`-Wert. Im Einsatz zählt der höchste Punktestand eines durchgehenden Laufs ab Raum 1, auch bei einer späteren Niederlage.

## Prüfen

Im Repository führt `node --test tests/ted-invaders.test.cjs` die Regeltests einschliesslich der fünf Schussproben, 50 Durchläufen je Formation, einer kompletten Arcade-Partie und beider Einsatzrouten aus. `python tests/catalog-browser.py` prüft mit Playwright und Chrome unter anderem die beiden Suchtreffer, getrennte Favoriten und Verlaufseinträge, die Übernahme des Rekords, den ersten Treffer und die Rückkehr in den Katalog.

`python tests/ted-invaders.browser.py` prüft die Moduswahl, alle drei Wellen, den Einsatz mit denselben Tastatureingaben in Farbe und Grün, Zweifingersteuerung, Pause, Übung und Rekorde nach dem Neuladen. `python tests/ted-invaders.frames.py` erzeugt die drei Bildfolgen aus dem Spiel erneut. Ein optionaler Zielordner als Argument erhält die bisherigen Aufnahmen.
