# TED SNAKE

[Spiel öffnen](index.html) · [20 Sekunden Vorschau](previews/ted-snake.mp4) · [Hauptmenü](previews/menu-1366.jpg) · [Bilder und Prompts](BILDER.md)

Das Spiel läuft ohne Build-Schritt. Aus dem Repository lässt es sich direkt über `ted-snake/index.html` oder per `python -m http.server 8080 --bind 127.0.0.1` unter `http://127.0.0.1:8080/ted-snake/` starten. Die Karte in [der Spielhalle](../index.html) liegt unter **Arcade & Geschick**. Ihr Suchanker ist `data-game="ted-snake"`.

## Spielen

- Im LCD-Menü wechseln ↑ und ↓ den Modus, ← und → das Tempo. Alternativ funktionieren W/S und A/D. Enter oder Leertaste starten die Runde. Der Rekord unter dem Schriftzug gehört zum gewählten Modus.
- WASD, Pfeiltasten, Wischen oder das Steuerkreuz lenken Ted. Bis zu drei gültige Kurven werden in Eingabereihenfolge vorgemerkt. Dieselbe Richtung und die direkte Gegenrichtung werden verworfen.
- P, Escape und Leertaste pausieren. R startet sofort neu. Beim Fokusverlust pausiert das Spiel automatisch.
- Im Duell führt WASD den grauen Ted, die Pfeiltasten den orangefarbenen Milo. Auf Touch-Geräten gibt es zwei Steuerkreuze. Die Startseite einer Wischgeste legt fest, welche Katze sie steuert.
- Das Fragezeichen erklärt Ziele, Futter und Hindernisse. Der Pokal zeigt Rekorde, Statistik und acht Erfolge.

| Modus | Regeln |
| --- | --- |
| Klassisch | Wände, normale Fischlis, keine Sondereffekte. 17, 25 oder 33 Felder pro Seite. |
| Snake II | Offene Ränder. Freie Bahn ohne Hindernisse oder eines von drei Labyrinthen. |
| Chaos | Ein Fischli und drei verschiedene Specials, solange Platz bleibt. Portale, zwei Staubsaugerroboter und ein Wollknäuel. |
| Kampagne | 30 frei anwählbare Missionen in sechs Welten. Bestandene Level bekommen ein Häkchen. Nach einem Sieg kann man direkt weiterspielen. |
| Zwei Spieler | Gemeinsames Feld. Bei Zusammenstoss der Köpfe oder Platztausch gibt es ein Unentschieden. |

Die ersten drei Rasterfelder zählen als ein Meter. Jedes weitere zählt einen Meter mehr. So ist der 1000-Meter-Spruch auf dem 33×33-Brett erreichbar. Das gewählte Tempo multipliziert die Futterpunkte mit 1 bis 5. Bei grossen Portionen zählt der erste Wachstumsschritt sofort, die restlichen Schritte halten das Körperende jeweils einen Zug lang fest. Ein Milchschild verbraucht sich bei einem Unfall oder läuft nach neun Spielsekunden ab.

## Die Tore in Level 20, 25 und 30

Ted kann die runden Schalter **A** und **B** mehrmals betreten. A öffnet alle Durchgänge mit dem Buchstaben A und schliesst die mit B. Der andere Schalter kehrt das um. Die Reihenfolge ist frei. Für den Ausgang und die 50 Punkte zählt jeweils der erste Besuch. Die übrigen Schalter funktionieren wie bisher.

In der Badewanne verläuft der Durchgang über zwei Felder. Im Fischlager kürzen die Tore den Umweg um die Regale ab. Im Labor schaltet jeder Buchstabe zwei gegenüberliegende Durchgänge gemeinsam. Offene Tore sind grün markiert. Gelbe Streifen zeigen, dass das Tor noch auf Ted wartet. Der bisherige Weg um die Möbel bleibt immer frei.

Die sechs Eingabefolgen in [ted-snake-gate-routes.cjs](../tests/ted-snake-gate-routes.cjs) beginnen mit der normalen Startlänge. Ted wächst über reguläres Futter auf mindestens 20 Felder, bevor er A–B–A oder B–A–B wählt. Bei jedem Lauf liegt sein Körper beim Umschalten noch im Durchgang. Die Tests prüfen auch, dass die Tore nach dem Freigeben schliessen und erneut öffnen.

## Aufbau und Suchanker

Menü und Spiel nutzen ein hellgrünes LCD mit dunkler Pixelgrafik. [logo.svg](logo.svg) zeichnet den Schriftzug. Die Symbole in [index.html](index.html) liegen auf einem 16-Pixel-Raster. In [game.css](game.css) bestimmen `--lcd`, `--board`, `#hud` und `.dpad` das Display und die Bedienelemente. Die durchgezogene Grenze kennzeichnet feste Wände, die gestrichelte Grenze offene Ränder.

### Wie sich Ted bewegt

- Im Menü jagt Ted zuerst ein Fischli. Danach putzt er sich oder gähnt und schläft ein. Die drei Szenen dauern je 7,4 Sekunden. Die Reihenfolge der beiden Ruhephasen variiert. Ein Klick oder Fingertipp auf den Kopf löst ein Herz, geschlossene Augen und bei aktiviertem Ton ein kurzes, synthetisches Schnurren aus. Bei reduzierter Bewegung bleibt die Menüpose weitgehend statisch.
- Die fünf vorhandenen Tempostufen entsprechen Schleichen, Gehen, Trab, Rennen und Sprint. Beim Sprint legt Ted die Ohren an. Katzenminze und Eisfisch wechseln vorübergehend die Gangart. `advance` zählt den Weg der Schultern und der Hüfte separat. Beim Wachstum bleibt der Schritt am hinteren Ende stehen. `foot` gleicht während des Bodenkontakts auf einer Geraden den zurückgelegten Weg aus. Die Beine beugen sich zwischen Rumpf und Pfote. In engen Kurven orientieren sich die Füsse an der lokalen Körperachse.
- Teds Kopf wendet sich in Laufrichtung. Die Augen verfolgen nahe Nahrung auch über offene Ränder. Ab 40 Körperfeldern schaut Ted gelegentlich zurück, wenn kein Snack direkt vor der Nase liegt. Beim Fressen bewegen sich Kiefer und Wangen. Jede ankommende Schluckwölbung löst einen Impuls an der Schwanzspitze aus. Goldfisch, Eisfisch, ein neuer Rekord, Start und Kollisionen haben eigene Reaktionen.
- Die Animationsdaten liegen pro Katze ausserhalb der Rasterwelt. Der Renderer ändert keine Felder oder Kollisionsregeln. Pause hält die Zeit für Blick, Schritt, Fellbewegung und Schwanz an.

| Datei | Verantwortlichkeit |
| --- | --- |
| [engine.js](engine.js) | `create`, `enqueue`, `interval` und `tick` verwalten die Rasterwelt. `plan` ermittelt Ziel, Wachstum und frei werdende Felder. `collisions` prüft beide Vorschläge vor dem Verschieben und berücksichtigt auch gestoppte Katzen. `free`, `refill` und `won` behandeln freie Felder und volle Bretter. |
| [levels.js](levels.js) | `worlds`, `mazes`, `level`, `collect`, `switches`, `escape` und `patrol` beschreiben Karten, Startpositionen der Hindernisse und Ziele. Eis sperrt das Abbiegen, Förderbänder schieben nach rechts, ohne eine direkte Umkehr zu erzwingen. |
| [fur.js](fur.js) | `runs` schneidet den interpolierten Mittelpunktpfad an Rand- und Portalsprüngen. `smooth` rundet die Ecken. `measure` berechnet Bogenlänge und Tangenten. `contour` formt Bauch, Hüfte und mehrere Schluckwölbungen. `renderer` erzeugt ein WebGL-2-Dreiecksband entlang der Normalen mit prozeduraler Felltextur. `fallback` zeichnet die Kontur mit Canvas 2D. |
| [motion.js](motion.js) | `advance`, `walk` und `foot` liefern die fünf Gangarten. `tailAngles` lässt neun Gelenke dem Hüftwinkel zeitversetzt folgen. `follow` glättet Blickwechsel. `menuPose` steuert Jagd, Pfotenwäsche, Gähnen und Schlaf. |
| [portrait.js](portrait.js) | `expression` zeichnet Augen, Lider, Maul und Zunge. `vertex`, `project` und `triangle` projizieren Teds fotografisches Porträt auf eine gewölbte Kopfform mit beweglichen Ohren, Schnauze, Wangen und Kiefer. |
| [cat.js](cat.js) | `gameCat`, `menuCat`, `paws`, `tail` und `shadow` zeichnen einen Kopf, zwei Pfotenpaare, einen Schwanz und Kontaktschatten. Der Kopf am offenen Rand wird an beiden Schnittkanten beschnitten. Pfoten, Haare, Schwanz und Schlucken haben keine Kollisionsfelder. |
| [board.js](board.js) | `floor` speichert den statischen Spielboden zwischen. `feature` und `field` zeichnen Möbel, Portale, Schalter, Nahrung und bewegliche Hindernisse. `stage` verbindet die drei Canvas-Ebenen. |
| [game.js](game.js) | `frame` führt feste Bewegungsschritte aus und interpoliert dazwischen. `update` speichert pro Mahlzeit einen Zeitstempel in `swallows`. Der Abstand jeder Wölbung wächst entlang des aktuell gemessenen Pfads. `distances`, `awards`, `record`, `save`, `makePads` und `swipes` steuern Meldungen, Statistik und Eingaben. |

Rekorde je Modus, Einstellungen, Levelabschlüsse und Rundenwerte liegen unter `ted-snake.v1` im lokalen Browser-Speicher. Die Gesamtlänge zählt jede gestartete Katze mit ihrer zuletzt erreichten Länge. Die Statistik zählt normale, goldene und gefrorene Fischlis. Bei gesperrtem Speicher funktioniert die laufende Sitzung ohne dauerhafte Speicherung.

Die Spielhalle liefert die beiden lokalen Schriften DM Sans und Jersey 10 aus `../assets/fonts/` sowie `../assets/studio/mew.mp3` für den Schrecklaut. Der Ton ist in [CREDITS.txt](../assets/audio/CREDITS.txt) dokumentiert. Die zwei Katalogbilder liegen in `../assets/thumbnails/ted-snake.webp` und `../assets/thumbnails/720/ted-snake.webp`.

## Prüfung vom 17.12.2026

Ausgeführt im Repository mit Node 24.15.0 und Chrome 159.0.8154.60 unter Windows. Die Browserprüfungen verwenden Python, Playwright und den installierten Chrome-Kanal.

```powershell
node --test tests/ted-snake.test.cjs
$env:TED_SNAKE_SHOTS = 'ted-snake/previews'
python tests/ted-snake.browser.py
python tests/catalog-browser.py
```

- **15 von 15 Logik- und Animationstests bestanden.** Neben den Spielregeln prüfen vier Tests Gangarten und Bodenkontakt, Wachstum und Tempowechsel, Winkelübergänge am Schwanz sowie die Menüposen. Behandelt werden unter anderem Eingabepuffer, das frei werdende letzte Feld, Selbstkollision, Wände, Randwechsel in allen vier Richtungen, Portale, alle neun Futtersorten, Duellentscheidungen, Schluckwölbungen und der letzte freie Platz auf 17×17 und 33×33.
- **30 von 30 Missionen gewonnen.** `playLevel` und `route` in [ted-snake.test.cjs](../tests/ted-snake.test.cjs) steuern die Simulation mit regulären Eingaben bei normalem Tempo. Pro Level wurde mindestens ein erfolgreicher Ablauf mit reproduzierbarem Zufall gefunden. Andere Futterfolgen können zu anderen Spielverläufen führen.
- **Browserprüfung bestanden.** [ted-snake.browser.py](../tests/ted-snake.browser.py) prüft die fünf Modi, Maus, Tasten, Touch, Wischgesten, Pause, Neustart, aufeinanderfolgende Mahlzeiten, Selbstkollision, Levelwechsel, Speicherung nach Neuladen, gesperrten Speicher, Canvas-Ersatzdarstellung und Kataloglink. Die Menüprüfung verwendet neun Fenstergrössen von 320×568 bis 1920×1080, einschliesslich Querformat. Sie kontrolliert den Abstand zwischen Titel und Navigation, Modus- und Tempowahl per Tastatur, Menübewegung und sechsstellige Punktestände. Vier Touch-Layouts werden zusätzlich mit zwei Steuerkreuzen geprüft. Die Animationsprüfung kontrolliert alle Gangarten, Gold- und Eisfisch, Rekordreaktion, Schwanzimpuls, Pause und das Streicheln mit Maus und Touch. Sie zählt die gestarteten Klangerzeuger bei ein- und ausgeschaltetem Ton. Die Klangqualität wurde nicht überprüft. Der separate Katalogtest bestand mit zwölf Layouts. Beim Seitenwechsel protokollierte sein lokaler HTTP-Server vereinzelt abgebrochene Verbindungen.
- **Messung mit 825 Feldern.** In der vorbereiteten Serpentinenansicht betrug das mittlere Bildintervall über 60 animierte Bilder nach fünf Aufwärmbildern 16,67 ms. Median und 95. Perzentil lagen bei 17 ms. Die Messung umfasst das Warten auf den nächsten Browserframe. Sie gilt für diese lokale Szene und Hardware. Touch wurde in Chrome simuliert. Physische Handys, Safari und Firefox wurden nicht geprüft.

## Sichtprüfung

Die [stumme Vorschau](previews/ted-snake.mp4) zeigt das Hauptmenü, Nahaufnahmen der Pfotenwäsche, des Gähnens und Streichelns sowie eine Klassisch-Runde in Chrome. Die Aufnahme kürzt die Wartezeiten zwischen den Posen und verwendet vorgegebene Futterpositionen und Eingaben. Die Längenbilder verwenden vorbereitete Pfade im regulären Renderer. Beim kurzen Ted sitzen die Pfotenpaare dicht beieinander. In den Kurven bleiben beide Wölbungen am Bauch. Die langen parallelen Bahnen lassen sich bis zum einzelnen Hinterteil verfolgen. Am offenen Rand ist die Körperlinie geteilt. Bei einem sehr dichten Feld können Pfoten und Schwanz Teile benachbarter Bahnen überdecken.

| Ansicht | Aufnahme |
| --- | --- |
| Menü | [Putzen](previews/putzen.jpg) · [Gähnen](previews/gaehnen.jpg) · [Schlafen](previews/schlafen.jpg) · [Streicheln](previews/streicheln.jpg) |
| Futterreaktionen | [Goldfisch](previews/gold.jpg) · [Eisfisch](previews/eis.jpg) |
| Pause und Fressen | [Pause](previews/pause.jpg) · [Doppelschluck](previews/doppelschluck.jpg) |
| 1 m, drei Felder | [Kurzer Ted](previews/kurz.jpg) |
| 35 m, zwei Wölbungen | [Enge Kurven](previews/kurven.jpg) |
| 145 m, benachbarte Bahnen | [Parallel](previews/parallel.jpg) |
| 823 m, 825 Felder | [Sehr langer Ted](previews/lang.jpg) |
| Offene Ränder und zwei Katzen | [Randwechsel](previews/rand.jpg) · [Duell](previews/duell.jpg) |
| Weitere Modi | [Chaos](previews/chaos.jpg) · [Labor](previews/labor.jpg) |
| Touch und kleine Bildschirme | [Hochformat](previews/menu-390.jpg) · [Querformat](previews/menu-844.jpg) · [Tablet](previews/menu-768.jpg) · [Spiel](previews/mobil.jpg) |
| Darstellung ohne WebGL 2 | [Canvas](previews/canvas.jpg) |
