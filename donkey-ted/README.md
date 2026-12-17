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
| Seil oder Schalter | E, am Ventil halten | E, am Ventil halten |
| Pause | Esc | Pausentaste oben |

## Spielregeln und Speicher

- **Kampagne** gibt Martin pro Level drei Leben. Eine Pfote gibt es fürs Ziel, eine für alle drei Dosen und eine für einen Lauf ohne Treffer innerhalb der Zielzeit. Beste Pfotenzahl und schnellste Zeit bleiben unabhängig erhalten.
- **Arcade** hat drei Leben für den gesamten Lauf durch die 30 Etappen. **Endlos** durchläuft die Welten erneut und steigert das Tempo mit jeder Runde.
- **Zeitrennen** erlaubt freie Levelwahl mit einem Leben und einer eigenen Bestzeit pro Level.
- **Boss-Rush** wird nach allen 30 Kampagnenabschlüssen freigeschaltet. Die sechs Bosslevel teilen sich drei Leben.
- Goldene Dosen geben 500 Punkte, knapp übersprungene Hindernisse 125, zerstörte Gegenstände 200 und Schalter 250. Dazu kommen Restzeit und Pfoten beim Abschluss.
- `donkey-ted.v1` in `localStorage` enthält Pfoten, Bestzeiten, Punkte und Einstellungen. Ohne Schreibzugriff bleibt der Stand während der Sitzung im Speicher. Es gibt keine Serverübertragung und keinen Spielstand mitten in einem Level.

## Dateien und Suchanker

| Datei | Wichtige Stellen |
| --- | --- |
| [index.html](index.html), [style.css](style.css), [logo.js](logo.js) | `#home`, `.marquee`, `#stage`, `#touch`, `#panel`, `glyphs` und `title` für den selbst gezeichneten Schriftzug |
| [levels.js](levels.js) | `worlds`, `row`, `span`, `add` und die 30 Namen. Die Zeilen zählen vom Boden aufwärts. `rails` legt die Anschlüsse zur Ebene darunter fest. Geräte und Sammelstellen gehören zu einer bestimmten Ebene. |
| [engine.js](engine.js) | `create`, `tick`, `move`, `height`, `adjoining`, `landing`, `tickFloors` und `deviceTick`. Fester Schritt von 1/120 s, 95 ms Sprungkulanz und 140 ms Eingabepuffer. Martin und Wurfobjekte benutzen dieselbe Höhenfunktion. |
| [engine.js](engine.js) | `ammo`, `tedTick`, `throwItem`, `shots`, `hit`, `lines` und `say` steuern Wurfphasen, Flugbahnen, Treffer und Kommentare. |
| [art.js](art.js) | `background`, `platform`, `ladder`, `thing`, `device`, `person`, `cat`, `actors`, `render`. Die Kamera zeigt den ganzen Aufstieg und rückt auf hohen Baustellen beim Klettern näher. |
| [game.js](game.js) | `menuKey`, `pick`, `start`, `after`, `finish`, `highScore`, `touches`, `hud`, `frame` und `save`. Bei Fokusverlust pausiert das Spiel. |
| [sound.js](sound.js) | `tracks`, `effects`, `music`, `play` und `unlock` für sechs Motive, Umgebung und Effekte mit Web Audio. |
| [BILDER.md](BILDER.md) | Referenzfotos, finale Bildprompts, `title.webp`, `worlds.webp` und beide Grössen des Katalogbilds |
| [Hauptkatalog](../index.html) | `data-game="donkey-ted"` ist die statische Quelle für Suche, Favoriten, Verlauf und Spielstart. |

## Bosse

| Level | Aufgabe | Suchanker in `deviceTick` |
| --- | --- | --- |
| 5 | Beide Kranbremsen lösen und Teds Kran zum Stillstand bringen | `brake` |
| 10 | Das Kühlventil 1,2 Sekunden halten und die Presse abschalten | `valve` |
| 15 | Nach dem Öffnen der Schranke binnen acht Sekunden zu Lara gelangen | `reader`, `door` |
| 20 | Die Funkmasten der Reihe nach einschalten, den zweiten bei schwachem Wind | `radio`, `wind` |
| 25 | Magnet umpolen und zwei Metallgegenstände einfangen | `coil`, `target`, `caught` |
| 30 | Zwei goldene Dosen für die Blitzableiter einsetzen und das Dach erreichen | `rod`, `used` |

## Durchgeführte Prüfungen am 17. Dezember 2026

Die Befehle gelten ab dem Stammordner. Für die Browserprüfungen waren Chrome und Playwright für Python installiert.

- `node --test tests/donkey-ted.test.cjs` prüfte 102 Fälle. Der Testspieler erreichte das Ziel aller 30 Level mit normalen Eingaben, zusätzlich in jedem Level mit drei Dosen sowie separat im Zeitrennen ohne Treffer innerhalb der Zielzeit. Die Simulation behielt Wurfobjekte, Gegner, Leben, Zeitlimit und alle sechs Bossbedingungen bei. Die isolierten Mechaniktests richten gezielt Startzustände ein, etwa für die Kante, die Naht an einer Rampe, Schutzgegenstände oder eine fahrende Plattform.
- `python tests/donkey-ted.browser.py` prüfte das Spiel in Chrome mit 1366 × 768 Pixeln und emuliertem Mehrfingertouch bei 390 × 844 und 844 × 390. Die Prüfung umfasst Menü, Kampagne, Zeitrennen, Arcade, Endlos, Pause, Audioeinstellung, Speichern und Laden, den tatsächlichen Abschluss des ersten Levels per Tastaturereignissen und die Darstellung aller 30 Level. Für den Zugang zum Boss-Rush wurde im separaten Testschritt ein abgeschlossener Spielstand gesetzt. Die einzelnen Bosse sind durch die Simulation abgedeckt. Mit der Umgebungsvariable `DONKEY_SHOTS` lässt sich ein Ausgabeordner für Screenshots setzen.
- `python tests/catalog-browser.py` prüfte den Katalog in zwölf Kombinationen aus Fenstergrösse und Farbschema einschliesslich Spielzielen, Bildformaten, Suche, Favoriten, Verlauf und blockiertem Speicher.
- Die Bildschirmkontrolle umfasste Menü, Levelwahl, laufende Level aus den sechs Welten, Ergebnis und Touch-Anordnung. Die Browserprüfungen erfassen JavaScript-Ausnahmen und HTTP-Fehler. Es gab keinen Test an einem physischen Handy und keinen vollständigen manuellen Durchlauf in anderen Browsern.

