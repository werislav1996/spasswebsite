# Donkey Ted

Das Spiel startet über [index.html](index.html) oder im Hauptkatalog unter **Arcade & Geschick**. Zum lokalen Testen im Stammordner von `spasswebsite` funktioniert `python -m http.server 8000 --bind 127.0.0.1`. Danach lässt sich [Donkey Ted](http://127.0.0.1:8000/donkey-ted/) im Browser öffnen. Für das Spiel selbst sind weder Pakete noch ein Build nötig.

Lara hat Teds letzte Futterdose versteckt. Martin muss die Baustelle hinauf und neben Lara landen. Jede fünfte Etappe hat eine zusätzliche Aufgabe. Der Hinweis am oberen Spielfeldrand zeigt, was noch fehlt.

## Steuerung

| Aktion | Tastatur | Touch |
| --- | --- | --- |
| Menü und Level wählen | ↑ und ↓, Enter, Welten mit ← und → | Eintrag und Weltpfeile antippen |
| Laufen | A/D oder ←/→ | Richtung halten |
| Leiter, Kante, Ducken | W/S oder ↑/↓ | Hoch oder runter halten |
| Sprunghöhe | Leertaste kurz oder lang halten | Sprung halten, Bewegung gleichzeitig möglich |
| Ring oder Haken | Zum Ring springen und E halten | Richtung, Sprung und E gleichzeitig halten |
| Schwingen | Mit ← und → in Bewegungsrichtung anschieben, Sprung loslassen und erneut drücken | Richtung wechseln, Sprung erneut antippen |
| Schalter und Ventil | E drücken, am Ventil 1,2 s halten | E antippen oder halten |
| Neustart in Kampagne und Zeitrennen | R | Pause und Level neu starten |
| Pause | Esc | Pausentaste oben |

## Vom Absprung bis zur Landung

- **Ring** · Die Hände müssen bis auf 28 Spielpixel an den Ring kommen. E lässt sich 180 ms vorher drücken oder halten. Schwinge zuerst mit dem Ring mit. Für einen weiten Sprung drücke die Sprungtaste kurz nach dem Tiefpunkt erneut und halte sie während des Aufstiegs. Für den nächsten Ring E halten. E erneut drücken lässt Martin ohne Zusatzsprung los.
- **Leiter** · Auf dem Träger muss Martin am unteren oder oberen Ende stehen. Bei offenen Enden ↑ schon im Sprung halten. Ein gelber Fuss markiert den Einstieg. Von einer Sprosse kann Martin seitlich abspringen. Im Fallen mit der Laufrichtung zur Kante greifen und mit ↑ hochziehen.
- **Griffwechsel** · Die haltende Hand und der gegenüberliegende Fuss bleiben auf ihren Sprossen. Am oberen Ende greift der freie Arm auf den Träger. Der Klick folgt jeder zweiten Sprosse, mit Energydrink entsprechend schneller. Beim Warten bleibt die Leiter auch auf dem fahrenden Auto still unter Martins Händen.
- **Sprung** · Martin zieht am höchsten Punkt die Knie an und streckt beim Fallen die Füsse aus. Die Landung federt für 75 ms ab, auf einem entgegenkommenden Lift tiefer. Ein weiterer Sprung oder Leitergriff ist sofort möglich. Am Ring greifen zuerst die Hände, dann folgen Hüfte und Beine.
- **Maschinen** · Nimm den Anlauf auf dem Band mit. Auf Sauce und Eis früher bremsen. Die Pfeile und Risse warnen vor fallenden und brüchigen Platten. Für die Kiste gegen die Seitenwand laufen, bis sie auf der gelben Platte einrastet. Dann über die Kiste springen. Das Gegengewicht hebt den Korb, solange Martin darauf steht.
- **Warnzeichen** · Am Windsack lässt sich die Richtung ablesen. Das gelbe Ausrufezeichen kündigt einen Maschinenhub oder einen Wurf an. Bei einem gezielten Wurf markiert eine rote Linie Teds geplante Landestelle. Dosen, schwere Dosen, Werkzeuge und Reifen können an Leitern absteigen.
- **Absturz** · Ein Leben geht verloren. Mit einem verbleibenden Leben geht es auf der letzten grünen Flagge oder am Start weiter. Die Uhr läuft weiter, gesammelte Dosen und ausgelöste Schalter bleiben erhalten. Die Acht-Sekunden-Schranke kann wieder zufallen. Fehlende Pflichtaufgaben unterhalb einer Flagge verhindern das Speichern an dieser Stelle. Ein Neustart setzt die Etappe zurück.

## Spielregeln und Speicher

- **Kampagne** gibt Martin pro Level drei Leben. Eine Pfote gibt es fürs Ziel, eine für alle drei Dosen und eine für einen Lauf ohne Treffer innerhalb der Zielzeit. Beste Pfotenzahl und schnellste Zeit bleiben unabhängig erhalten.
- **Arcade** hat drei Leben für den gesamten Lauf durch die 30 Etappen. **Endlos** durchläuft die Welten erneut und steigert das Tempo mit jeder Runde.
- **Zeitrennen** erlaubt freie Levelwahl mit einem Leben und einer eigenen Bestzeit pro Level.
- **Boss-Rush** wird nach allen 30 Kampagnenabschlüssen freigeschaltet. Die sechs Bosslevel teilen sich drei Leben.
- Goldene Dosen geben 500 Punkte, knapp übersprungene Hindernisse 125, zerstörte Gegenstände 200 und Schalter 250. Dazu kommen Restzeit und Pfoten beim Abschluss.
- **Knapper Sprung** · Beim Kreuzen der Hindernismitte zählt die Höhe der Füsse über der Oberkante. Der Abstand muss grösser als −4 und kleiner als 79 Spielpixel sein. Auch das Überholen in gleicher Richtung, ein Sprung von der Leiter oder vom Ring und der Federabsprung zählen. Ein Hindernis gibt höchstens einmal +125. Kontakt, blosses Fallen, Hängen, Klettern und Mitfahren geben keinen Sprungbonus. Die Zahl steigt an der Kreuzungsstelle auf.
- `donkey-ted.v1` in `localStorage` enthält Pfoten, Bestzeiten, Punkte und Einstellungen. Ohne Schreibzugriff bleibt der Stand während der Sitzung im Speicher. Es gibt keine Serverübertragung und keinen Spielstand mitten in einem Level.

## Dateien und Suchanker

| Datei | Wichtige Stellen |
| --- | --- |
| [index.html](index.html), [style.css](style.css), [logo.js](logo.js) | `#home`, `.marquee`, `#stage`, `#touch`, `#panel`, `glyphs` und `title` für den selbst gezeichneten Schriftzug |
| [levels.js](levels.js) | `worlds`, `row`, `span`, `add` und die 30 Namen. Die Zeilen zählen vom Boden aufwärts, die Höhe steht in `row(y,rails,...spans)`. `gap` verkürzt den Leiterfuss, `key` verbindet Hebel und Maschinen. `track` definiert Fahrweg, Periode und halbe Breite. Geräte und Dosen referenzieren den Zeilenindex. |
| [engine.js](engine.js) | `create`, `tick`, `move`, `height`, `adjoining`, `landing`, `tickFloors` und `deviceTick`. Fester Schritt von 1/120 s, 95 ms Sprungkulanz, 140 ms Sprungpuffer. `swing`, `locateBob`, `grab` und `ladderInReach` steuern die Übergänge. `resetFall` behandelt Abstürze. Martin und Wurfobjekte benutzen dieselbe Höhenfunktion. |
| [engine.js](engine.js) | `startFlight`, `stopFlight`, `shots` und `nearMiss` werten den relativen Weg von Martin und Hindernis bis zum Aufsetzen aus. `ammo`, `tedTick`, `throwItem`, `hit`, `lines` und `say` steuern Würfe, Treffer und Kommentare. |
| [engine.js](engine.js), [art.js](art.js) | `rungs` und `climbPhase` verbinden `climb`, `ladder` und `ladderPose`. `martinPose` berechnet die Körperhaltung unabhängig von Kollision und Kamera. `tedBody` kann die Mimik beim Ausholen ändern, ohne das Wurfziel zu verschieben. |
| [art.js](art.js) | `background`, `platform`, `thing`, `device`, `person`, `cat`, `actors`, `render`. Die Kamera zeigt den ganzen Aufstieg und rückt auf hohen Baustellen beim Klettern näher. |
| [game.js](game.js) | `menuKey`, `pick`, `start`, `after`, `finish`, `highScore`, `touches`, `hud`, `frame` und `save`. Bei Fokusverlust pausiert das Spiel. |
| [sound.js](sound.js) | `tracks`, `effects`, `music`, `play` und `unlock` für sechs Motive, Umgebung und Effekte mit Web Audio. |
| [BILDER.md](BILDER.md) | Referenzfotos, finale Bildprompts, `title.webp`, `worlds.webp` und beide Grössen des Katalogbilds |
| [Hauptkatalog](../index.html) | `data-game="donkey-ted"` ist die statische Quelle für Suche, Favoriten, Verlauf und Spielstart. |

## Etappen und geprüfte Wege vom 17. Dezember 2026

Alle Zeiten in Sekunden. Die drei Zahlen sind die Messzeit des automatischen Zeitrennens mit allen Dosen, die Zielzeit für die zusätzliche Pfote und das Zeitlimit. Der Schwierigkeitsgrad ist eine Schätzung für menschliche Spieler. Die Reihenfolge der 30 Namen und die Speicher-IDs 0 bis 29 bleiben erhalten. Frühere Rekorde bleiben gültig, obwohl die Wege jetzt anders sind.

Für **jede Zeile** bestanden in Node der Kampagnenlauf und das Zeitrennen mit drei Dosen, sämtlichen Schaltern und null Treffern. In Chrome bestand zusätzlich der Kampagnenlauf mit denselben Tastenfolgen vom ersten Start bis zum Finale. Alle Wege enden bei Lara. Dazu kamen pro Etappe der Leitergraph, ein isolierter Absturz mit Wiederherstellung und die unten beschriebenen Gegenproben. Nur in der Einführung gibt es einen vollständigen Leiterweg.

| Nr. und Name | Anspruch | Messung / Ziel / Limit | Hauptaufgabe und erfolgreicher Weg | Prüfung auf Abkürzungen und Varianten |
| --- | --- | --- | --- | --- |
| 1 Feierabend in Gefahr | Einstieg | 7,48 / 14 / 62 | Vier Leitern im Zickzack, Burger und Dosen einsammeln | Leiterweg beabsichtigt. Kurze rechte Bonusleiter zum Helm separat geprüft |
| 2 Kran auf Abwegen | Leicht | 10,48 / 19 / 77 | Links auf den Lift, oben abspringen, Leiter, mit Drink über die Lücke | 262 Pixel Höhe sperren den Direktsprung |
| 3 Bitte nicht betreten | Mittel | 8,58 / 17 / 71 | Auf den Rissbalken springen, Ring greifen, rechts landen | Über die 364 Pixel ab dem Rissbalken reicht kein Bodensprung |
| 4 Am seidenen Seil | Mittel | 7,88 / 16 / 68 | Nach links an den langen Ring, aufschwingen, auf dem linken Deck landen | 378 Pixel Lücke. Stiefel erst nach dem Übergang |
| 5 Katzen am Kran | Mittel | 8,17 / 18 / 74 | Erste Bremse, Lift, Leiter, zweite Bremse, über Risse links hinaus | Ohne beide Bremsen bleibt der Ausgang gesperrt |
| 6 Doppelt belegt | Mittel | 7,74 / 15 / 65 | Band umkehren, an der Kante nach rechts springen, Dampf passieren | Lücke nach der Reichweitenprüfung auf 222 Pixel vergrössert |
| 7 Extra Sauce | Mittel | 7,22 / 15 / 65 | Auf Sauce anlaufen, am Ring nach links, auf dem zweiten Eisdeck abspringen | Pressen flankieren den Übergang. Stiefel liegen dahinter |
| 8 Dianas Nachtschicht | Mittel | 7,76 / 17 / 71 | Leiter ausfahren, Band und Presse passieren, von der Feder nach links | Einfahrbare Leiter allein überwindet den 226-Pixel-Hub nicht |
| 9 Brötchen mit Auftrieb | Mittel | 7,04 / 15 / 65 | Feder nach links, halbe Leiter, versetzter Sprung zur nächsten Leiter, Risse | Vom unteren Träger lässt sich die obere Leiter nicht greifen |
| 10 Die Patty-Presse | Fordernd | 9,70 / 21 / 83 | Zulauf öffnen, Feder, unteres Ventil halten, über Sauce zum zweiten | Beide Ventile brauchen den Zulauf. Flagge im Landebereich geprüft |
| 11 Ticket verloren | Mittel | 8,00 / 16 / 68 | Autodach nach links, über die Schranke und den schrägen Träger | Die beiden festen Parkdecks liegen ausser Sprungweite |
| 12 Rückwärts einparken | Fordernd | 10,66 / 21 / 83 | Unter das Auto springen, Leiter greifen, rechts abspringen, Schranke passieren | Die bewegte Leiter folgt dem Auto. Flagge am Ausstieg versetzt |
| 13 Waschtag | Fordernd | 9,12 / 18 / 74 | Von der Waschrampe aufs Auto, über die nasse Lücke und an den Düsen vorbei | Ohne Fahrzeug kein direkter Übergang |
| 14 Etage minus sechs | Fordernd | 14,22 / 25 / 95 | Ersten Lift nach rechts verlassen, zweiten nach links, Schranke und Decksprung | Beide Hebebühnen einzeln entfernt und beide Höhen geprüft |
| 15 Schicht an der Schranke | Fordernd | 7,32 / 18 / 74 | Autodach, Ticket, Leser, mit Anlauf zur oberen Kante, binnen acht Sekunden hinaus | Mit Drink lässt sich die letzte Leiter überspringen. Ticket und Leser bleiben nötig |
| 16 Föhn im Nacken | Fordernd | 8,26 / 19 / 77 | Mit Wind schwingen, rechts auf Eis landen, von den Rissen nach links | Stiefel erleichtern den letzten Aufstieg. Keine direkte Überquerung der Schlucht |
| 17 Letzte Talfahrt | Schwer | 9,40 / 20 / 80 | Zwei gegenläufige Gondeln, Eis, Decksprung, Leiter | Beide Gondeln einzeln entfernt. Kein Sprung direkt von Ufer zu Ufer |
| 18 Dünnes Eis | Schwer | 10,38 / 22 / 86 | Rissinsel, Feder, fallende Platte, zurück aufs Eis | Der obere Träger liegt über der Stiefelhöhe |
| 19 Schneeballprinzip | Schwer | 8,48 / 19 / 77 | Feder nach links, Seil, Gondel, Eis und letzter Sprung | Eis auf 459 Pixel angehoben, damit das Seil die Gondel nicht ersetzt |
| 20 Sturm am Säntis | Schwer | 6,88 / 17 / 71 | Erster Mast, Gondel zum Ring, Eissprung zum zweiten Mast bei schwachem Wind | Ausstieg für Gondelimpuls und Rückenwind weiter nach rechts gelegt |
| 21 Dienst nach Dose | Fordernd | 7,69 / 18 / 74 | Kiste auf Platte schieben, über die Kiste, Brücke, Lift, Dampf | Ohne Brücke fehlen 221 Pixel Boden. Der Lift bleibt nötig |
| 22 Alles im Griff | Schwer | 6,88 / 17 / 71 | Mit E an den fahrenden Haken, vom Band an der Last vorbei nach links | Haken separat abgeschaltet. Der Arm lässt keinen sicheren Dauerstand am Ausstieg |
| 23 Flug der Konserven | Schwer | 8,43 / 19 / 77 | Zwischen den Pressen zum Seil, auf den Lift, links aussteigen, am Magneten vorbei | Ohne Ring kein Lift, ohne Lift reicht auch der maximale Schwung nicht |
| 24 Bandarbeit | Schwer | 11,28 / 23 / 89 | Band umkehren, nach links springen, Brücke ausfahren, Pressen und Risse | Lücke auf 222 Pixel vergrössert. Diana dreht das Startband erst nach dem Schalter |
| 25 Poltergeist im Blech | Schwer | 8,81 / 21 / 83 | Strom, Lift, Presse, Band, Spule umpolen, zwei Metallteile fangen | Den Ausgang nur mit zwei Fängen erreicht |
| 26 Über den Dächern | Sehr schwer | 9,27 / 20 / 80 | Aussenlift, Glas, Gegengewicht, rechte Leiter und Dachsprung | Linke Sprungleiter in 9,03 s separat bestanden. Kein direkter Aufstieg vom Glas |
| 27 Glasbruch | Sehr schwer | 9,35 / 17 / 71 | Auf das Glas, links ans Seil, zweite Glasstrecke, Sprungleiter und Dachlücke | 391 Pixel ab der Glasinsel. Drink erst auf der Gegenseite |
| 28 Tanz am Haken | Sehr schwer | 9,52 / 22 / 86 | Ringwechsel nach rechts, am Blitz vorbei auf den Drehträger, oben links landen | Erster Ring erreicht das rechte Deck nicht. Hoher Absprung vom Drehträger spart die letzte Leiter |
| 29 Wolkenbruch | Sehr schwer | 12,72 / 26 / 98 | Auf die Wippe, Seil zum Lift, Glas, Sprungleiter und Pendellast | Maximaler Schwung reicht nicht bis zum Träger auf 430 Pixeln |
| 30 Der letzte Dosenöffner | Finale | 21,48 / 39 / 137 | Erste Dose einsetzen, Ringwechsel, zweiter Ableiter, Glas, Dachlift einschalten, Blitzspur queren | Beide Ringe und Lift einzeln entfernt. Schalter erst nach beiden Ableitern verfügbar |

## Nachweise und Grenzen vom 19. Dezember 2026

- **Bestanden** · `node --test tests/donkey-ted.test.cjs` im Repository-Stamm mit Node 24.15.0. Alle 141 Tests bestanden. Die [Routen](../tests/donkey-ted-routes.cjs) erzeugen Eingaben pro 1/120 s. Kampagne und Zeitrennen erreichten auf allen 30 Etappen mit unveränderten Eingaben dieselben Zielzeiten wie vor der Änderung. Die [Mechaniktests](../tests/donkey-ted.test.cjs) prüfen zusätzlich Arcade, eine Runde Endlos und alle sechs Etappen von Boss-Rush mit gemeinsamen Leben und Punkten. Für den eigenen Wurftakt in Endlos gelten auf neun Etappen separate Wartezeiten.
- **Wertung** · Beim Sprung auf dem ersten Träger über genau eine Dose aus 90,0 bis 99,9 Spielpixeln Startabstand ergaben sich vorher je Richtung 35 von 100 Wertungen. Jetzt ergeben sich je 100 mit genau einmal 125 Punkten und einem `near`. Beim Warten auf der ersten Leiter wechselte das Ergebnis von 125 Punkten und einem `near` auf null Punkte ohne `near`. Die gezielten Versuche messen keine Erfolgsquote menschlicher Spieler.
- **Geometrie** · `walkOnly` verbindet direkt angrenzende feste Träger und begehbare Leitern. Der Test gewährt sogar ausgefahrene Brücken und Leitern. `checkCuts` vergleicht die jeweils entscheidenden Höhen oder Abstände mit Flugzeit, 95 ms Kantenkulanz, 27 Pixel Griffhöhe und Bewegungsreserven. Ein normaler Sprung startet mit 468 Pixel/s bei 1240 Pixel/s², ein Stiefelsprung mit 627 Pixel/s. Die theoretischen Scheitelhöhen betragen rund 88 und 159 Pixel. Die Obergrenze in `ropeCeiling` berücksichtigt Seillänge, Winkel und verbleibende Bewegungsenergie.
- **Gegenproben** · Alle elf Seiletappen und die Hakenetappe wurden mit entfernten Greifpunkten durchgespielt, Doppelringe zusätzlich einzeln entfernt. Dasselbe gilt einzeln für jedes bewegte Deck der Route. Die ursprünglichen Eingaben führten dann nicht zum Sieg. Direktsprünge ohne Ring wurden zusätzlich mit und ohne Energydrink oder Stiefel und mit spätem Absprung simuliert. Für Griffe, Wechsel und Absprünge wurden ausserdem die Wartezeiten um bis zu zwölf Schritte in beide Richtungen variiert. Die Gegenproben zusammen mit den geometrischen Prüfungen decken die beschriebenen Übergänge ab. Sie sind keine vollständige Suche über jede denkbare Eingabefolge.
- **Bestanden** · `python tests/donkey-ted.browser.py` mit lokalem HTTP-Server, Playwright und Chrome 159. Die 30 Etappen liefen mit synthetischen Tastaturereignissen über `game.js` und kontrolliertem Bildtakt bis zum Finale. Neuladen bestätigte 90 Pfoten, Zeiten und Boss-Rush. Gezielte Zielankünfte mit einem vorhandenen `donkey-ted.v1`-Stand prüften höchste Pfotenzahl, Kampagnenzeit, Rennzeit und Highscore unabhängig voneinander. Separat liefen die Einführung mit normaler Browseruhr, Einstellungen, Moduswahl und das Zeichnen aller Welten.
- **Darstellung und Eingaben** · Bei 30, 60 und 120 Hz ergaben Tastatur (1366 × 768) und emulierter Touch (390 × 844) dieselben Simulationswerte für Leitereinstieg, Umkehr, Pause, kurzen Sprung und gepufferten Folgesprung. Die auf dem Canvas gezeichneten Handschuhmitten stimmten bei gleicher Höhe mit und ohne Energydrink überein. Weitere Prüfungen betrafen das fahrende Auto, den letzten Griff, die Liftlandung und den Ring. Beim Ring in Etappe 4 liefen Greifen und Absprung auch mit emuliertem Dreifingertouch. Gleichzeitiges Laufen und Springen wurde zusätzlich in 844 × 390 geprüft. `DONKEY_SHOTS` setzt optional einen externen Screenshotordner.
- **Nicht geprüft** · Physische Handys, weitere Browser, subjektive Schwierigkeit über einen vollständigen menschlichen Durchlauf, akustische Abnahme sowie Langzeitverhalten unter Last. Die Levelzeiten sind reproduzierbare Testläufe und keine gemessenen Durchschnittszeiten. Die Spielstände bleiben an den lokalen Browserursprung gebunden.
