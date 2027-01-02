# Spielverzeichnis von Nassfutter Studios

[Neue Spielregeln und Optionen für 54 Spiele](docs/spielverbesserungen.md)

**Katalogstand vom 18. Dezember 2026** · [Katalog](index.html) · [Gestaltungsgrundsätze](GAME_DESIGN.md) · [Figuren](CHARACTERS.md) · [Assets und Technik](ASSET_GUIDE.md) · [Abnahme](QUALITY_CHECKLIST.md)

## Bestand und Geltung

Der Katalog enthält **63 lokale Spiele**, den externen Spieleintrag **CATGPT** und **ein Extra**. Das sind 64 katalogisierte Spiele in sechs Kategorien und insgesamt 65 Karten. Massgeblich für Titel, Schreibweise, `data-game`, Kategorie, Cover und URL ist die Karte in `index.html`. IDs wie `ladder`, `teddy` und `martin` sind absichtlich kürzer als der Titel. Alte Namen bleiben über `data-alias` auffindbar. Browser-Titel, Szenarien und Kurzformen im Auftrag können abweichen, etwa «Operation Katzenkalypse», «Die Jagd nach der goldenen Dose» und «Flucht vor dem Staubsauger» als Teile der Katalogtitel. MEOWSWEEPER steht im Katalog unter Rätsel & Physik. Alle Titel der Vorgabe sind zugeordnet.

| Status | Einordnung |
| --- | --- |
| Vorhanden und spielbar | Die in den sechs Katalogkategorien aufgeführten Spiele haben einen konkreten Einstieg und eine implementierte Spielschleife oder interaktive Handlung. Lokale Einstiege wurden über HTTP bis zur Startansicht geöffnet, CATGPT über die separate lokale Kopie. Keine vollständige Durchspiel- oder Live-Abnahme. |
| Neu seit `7677bb4` | Die sieben neuen Katalogeinträge tragen unten die Kennzeichnung **Neu im Katalog**. Sie beschreibt den Vergleich mit dem vorherigen Commit. |
| Geplant | Kein weiterer ausschliesslich geplanter eigenständiger Titel nachgewiesen. Entwürfe unter planung/ (lokal unter `planung/`) behandeln bestehende Spiele. Geplante Erweiterungen erst nach Implementierung unter «Bestand» führen. |
| Referenz noch zu bestätigen | Unabhängig von der Spielbarkeit. Bei Diana’s Road Rage, Corporate Ladder, CATGPT und Ted rettet Weihnachten ist die Richtung ableitbar, ein konkretes Vorbild bleibt offen. Ted Wars hat mit Worms einen dokumentierten Bezug. Das Extra hat bewusst keine fremde Vorlage. |

**Ergänzung vom 18. Dezember 2026.** Nassfutter Sports erweitert Rennen & Sport um eine Karte. Nassfutter Duels ergänzt Arcade & Geschick um eine weitere Karte. NINTENTEDS ergänzt Strategie & Simulation. TEDOLUTION ergänzt Action & Kampf. Die folgende Aufzählung der sieben Zugänge beschreibt weiterhin den früheren Stand.

**Änderungen gegenüber `7677bb4`.** Hinzugekommen sind TED INVADERS, GOLD MEINER!, Crimson Ted, LEFT 4 TED, Unreal Tedament, FELINE RIDER und TALKING TED. Alle 52 bisherigen Karten behalten ID und Ziel. «Ted Invaders» findet auch den bisherigen Namensträger TED ’EM UP. Die gespeicherten Favoriten und der Verlauf unterscheiden beide über ihre IDs.

**Aktualisierte Spiele.** Donkey Ted, ZOOMIES, Moorhuhn: Ted Redemption, SERIOUS TED, MAX PAIN, TED ’EM UP, TEDOOM, Ted’s Pro Skater, Tedagotchi, Ted Wars, MARTIN & TED, Grand Ted Auto: Martin City und Super Martin. Die früheren Katalogstände und die Entwürfe unter `planung/` bleiben lokale Arbeitsunterlagen.

**Abgrenzung.** Die Serie Call of Teddy umfasst genau **Zombies**, **Diana’s Revenge**, **Operation Overlord** und **Last Boarding**, alle mit `data-series="teddy"`. Terminal T.E.D. ist ein weiterer Einstieg innerhalb von Diana’s Revenge. Die [Modellvorschau](operation-overlord/ted-preview.html), Rex am Grat (lokal unter `planung/rex-am-grat.html`), Vergleichsansichten, Konzeptseiten und ZIP-Kopien zählen nicht als eigene Spiele. Die anderen Abenteuer der WG teilen Figuren und Orte. Aus ihnen entsteht keine zusätzliche technische Serienzuordnung.

## So liest und pflegt man die Profile

- Der Kopf jedes Katalogprofils enthält ID, exakten Einstieg, Katalogbild, Genre und Rendering. Der **Speicheranker** ist ein realer Schlüssel, ein Präfix oder der Name einer Datenbank zum Suchen. Er kann nur Einstellungen oder Rekorde betreffen. Einzelheiten und Migrationsregeln stehen im [Asset-Verzeichnis](ASSET_GUIDE.md).
- **Bestand** beschreibt Code oder Spielanleitung. **Referenz** nennt zuerst den spielerischen Massstab und danach Epoche oder weitere Anregungen. **Gestaltungsziel** und **Erhalten und prüfen** sind Vorgaben für künftige Arbeiten, einschliesslich gewünschter Musik, Kameraführung und Menüs. Es sind keine Zusagen bereits umgesetzter Funktionen oder abgeschlossener Tests.
- Das Dateiverzeichnis je Profil enthält lokale JS- und CSS-Dateien relativ zum angegebenen Spielordner. Weitere gemeinsame Skripte sind vom Repository-Stamm aus angegeben. Inline-Code in der HTML-Datei mitlesen. Die tatsächliche Ladereihenfolge ergibt sich aus HTML und Importen. Zusätzliche Projektdateien können Entwicklung, Direktstart oder Tests unterstützen.
- Bei einem neuen Spiel Kategorie, Profil, Status und Zählung gemeinsam aktualisieren. Bestehende IDs und URLs auch bei Umbenennungen unverändert lassen. Immer eigene konkrete Level, Figuren, Animationen, Grafiken, Musik, Logos und Oberflächen entwickeln. Keine geschützten Originalassets fremder Spiele übernehmen.

## Schnellzugriff

**Arcade & Geschick** · [TED INVADERS](#spiel-ted-invaders) · [GOLD MEINER!](#spiel-gold-meiner) · [Nassfutter Duels](#spiel-nassfutter-duels) · [HAU DEN MARTIN](#spiel-hau-den-martin) · [TEDGER](#spiel-tedger) · [FLAPPY TED](#spiel-flappy-ted) · [Donkey Ted](#spiel-donkey-ted) · [TED SNAKE](#spiel-ted-snake) · [Tedoodle Jump](#spiel-tedoodle-jump) · [ZOOMIES](#spiel-zoomies) · [Tedple Run – Flucht vor dem Staubsauger](#spiel-tedple-run) · [Ted Pinball](#spiel-ted-pinball) · [Mac Man vs Ted](#spiel-mac-man) · [Moorhuhn: Ted Redemption](#spiel-moorhuhn) · [Stinkefinger Ninja](#spiel-stinkefinger-ninja) · [Bomber Ted: Die letzte Dose](#spiel-bomber-ted)

**Action & Kampf** · [TEDOLUTION](#spiel-tedolution) · [BLACK, WHITE & TED](#spiel-black-white-ted) · [Crimson Ted](#spiel-crimson-ted) · [LEFT 4 TED](#spiel-left-4-ted) · [Unreal Tedament](#spiel-miaulennium) · [SERIOUS TED – Operation Katzenkalypse](#spiel-serious-ted) · [HELI TED](#spiel-heli-ted) · [HOUSE OF THE TED](#spiel-house-of-the-ted) · [Call of Teddy: Zombies](#spiel-ted-zombies) · [Call of Teddy: Diana’s Revenge](#spiel-teddy) · [Call of Teddy: Operation Overlord](#spiel-overlord) · [MAX PAIN – Martins Montag](#spiel-max-pain) · [Call of Teddy: Last Boarding](#spiel-boarding) · [Mortal Tedbat](#spiel-mortal-tedbat) · [TED ’EM UP](#spiel-ted-shooter) · [Metal Ted: Operation Nassfutter](#spiel-metal-ted) · [TEDOOM: Hölle am Futternapf](#spiel-tedoom)

**Rätsel & Physik** · [FELINE RIDER](#spiel-feline-rider) · [MEOWSWEEPER](#spiel-meowsweeper) · [Getting Over Ted](#spiel-getting-over-ted) · [Purrtal – Die Dose ist eine Lüge](#spiel-purrtal) · [Tedris](#spiel-tedris) · [Angry Ted](#spiel-angry-ted) · [Cut the Burger](#spiel-cut-the-burger) · [Teddlings](#spiel-teddlings) · [Where’s My Nassfutter?](#spiel-where-is-my-nassfutter)

**Rennen & Sport** · [Nassfutter Sports](#spiel-nassfutter-sports) · [TRIALS & ERRORS](#spiel-trials-and-errors) · [Diana’s Road Rage](#spiel-dianas-road-rage) · [Martin Kart](#spiel-martin-kart) · [Ted’s Pro Skater](#spiel-teds-pro-skater)

**Strategie & Simulation** · [Motherlode – Operation Thunfisch](#spiel-motherlode) · [Tedagotchi](#spiel-tedagotchi) · [NINTENTEDS](#spiel-nintenteds) · [TALKING TED](#spiel-talking-ted) · [Corporate Ladder](#spiel-ladder) · [Ted Wars](#spiel-ted-wars) · [THE LAST CAN](#spiel-the-last-can) · [Ted vs. Staubsauger](#spiel-ted-defense) · [Paws, Please](#spiel-paws-please) · [Age of Ted](#spiel-age-of-ted)

**Abenteuer & Story** · [MARTIN & TED – Die Jagd nach der goldenen Dose](#spiel-martin-und-ted) · [LARA – DIE VERLORENE DOSE](#spiel-lara-die-verlorene-dose) · [CATGPT](#spiel-catgpt) · [Grand Ted Auto: Martin City](#spiel-martin-city) · [Super Martin](#spiel-super-martin) · [Ted rettet Weihnachten](#spiel-ted-weihnachten) · [Untitled Ted Game](#spiel-untitled-ted-game)

**Extras & Unsinn** · [Ein Herz für Martin](#spiel-martin)

## Arcade & Geschick

<a id="spiel-ted-invaders"></a>

### TED INVADERS

`ted-invaders` · [ted-invaders/index.html](ted-invaders/index.html) · [Cover](assets/thumbnails/ted-invaders.webp) · **Neu im Katalog**

Formationsshooter · Canvas 2D · Speicheranker `ted-invaders.one-wave.v1`

- **Referenz** · Frühe Formationsshooter der Spielhallen wie Space Invaders. Eigene Figuren, Punkteverteilung und Formation. Entwurf und Vergleich (lokal unter `planung/ted-invaders/AUFGABEN.md`).
- **Bestand** · «Die letzte Dose» umfasst eine Welle mit 34 Gegnern, vier beschädigbaren Bunkern und drei Leben. Ted muss zum Schiessen Deckung aufgeben oder Löcher riskieren. Die Formation beschleunigt mit jedem Abschuss. Die geflügelte Dose bringt 125 Zusatzpunkte. Im zusätzlichen Arcade-Modus folgen Keil, Flanken und Raute aufeinander. In «Alarm im Dosenlager» löst Ted Riegel, befreit drei Kisten, schaltet zwei Feuerreihen aus und trifft den Chefsauger an Bürsten und Motor. Alle drei Spielarten haben eigene Rekorde. Ein verlorener Raum lässt sich ohne Wertung üben.
- **Gestaltungsziel** · Die Pfoten bleiben auf dem fliegenden Napf. Teds Blick zeigt auch auf dem Grünmonitor, ob sein Schuss noch unterwegs ist. Die Suche nach «Ted Invaders» führt zuerst hierher und danach zum horizontalen [TED ’EM UP](#spiel-ted-shooter).
- **Erhalten und prüfen** · Ein Schuss pro Tastendruck und höchstens einer in der Luft. Nach einem Treffer, einer Pause oder einem Eingabeabbruch die Steuerung prüfen. Die drei Schussspalten, die beiden Pixel der gegnerischen Spitze, den Vorlauf der Schützen und die getrennten Rekorde auch auf dem Grünmonitor prüfen.

**Code** · [ted-invaders/](ted-invaders/) · `rules.js`, `mission.js`, `art.js`, `warehouse-art.js`, `game.js`, `style.css` · [Anleitung](ted-invaders/README.md)

<a id="spiel-gold-meiner"></a>

### GOLD MEINER! – Ted im Dosenrausch

`gold-meiner` · [gold-meiner/index.html](gold-meiner/index.html) · [Cover](assets/thumbnails/gold-meiner.webp) · **Neu im Katalog**

Timing-Arcade · Canvas 2D und Web Audio · Speicheranker `nassfutter.gold-meiner.v1`

- **Referenz** · Pendelbewegung, Gewicht und Einkauf zwischen den Runden orientieren sich an der [Flash-Mechanik von Gold Miner](https://jayisgames.com/review/gold-miner.php). Eigene Schweizer Schauplätze, persönliche Figuren und Regeln für Karotten, Bergung und Werkstatt.
- **Bestand** · Fünf Welten mit je fünf Schichten, drei Schwierigkeitsgrade, freies Graben, zwei wiederholbare Übungen und freischaltbarer Endlosmodus. Die erste Berührung entlang des Seils bestimmt den Fang. Erst an der Winde gibt es CHF. Lara verkauft vier wechselnde Artikel aus zehn Angeboten.
- **Erhalten und prüfen** · Martin-Filter bei bewegten Hindernissen, Kurbelstillstand an der Zündschnur, letzter Schuss vor dem Gong, Wiedereinstieg am Seil und im Laden, Schutz bei Sprengungen und 115 [simulierte Gewinnwege](gold-meiner/BALANCE.md). [Bedienung, Offline-Fassung und Prüfungen](gold-meiner/README.md).

**Code** · [gold-meiner/](gold-meiner/) · `levels.js`, `engine.js`, `actors.js`, `art.js`, `sound.js`, `game.js` · **Mitbenutzt** `assets/cast`, Schriften aus `flappy-ted/art`, lokale [Sprach- und Effektbank](gold-meiner/TON.md).

<a id="spiel-nassfutter-duels"></a>

### Nassfutter Duels

`nassfutter-duels` · [Spiel](nassfutter-duels/index.html) · [Cover](assets/thumbnails/nassfutter-duels.webp) · [Anleitung](nassfutter-duels/README.md)

Lokales Partyspiel für zwei · Canvas 2D und SVG · Speicheranker `nassfutter.duels.v1`

- **Referenz** · Gemeinsames Tischspiel auf einem Smartphone, klassische Brettspiele und Geschicklichkeitsautomaten. Eigene Inszenierung mit den vier Studiofiguren.
- **Bestand** · 13 Duelle mit 20 Schauplätzen. Spieler 1 unten und Spieler 2 oben. Vier Spiele mit gleichzeitigen Eingaben, neun mit Zugwechsel. Jeder entschiedene Gesamtsieg eines Minispiels zählt einen Punkt. Die [Siegerehrung](nassfutter-duels/characters/ceremony.js) zeigt persönliche Reaktionen. Beide [Sprachkommentare](nassfutter-duels/TON.md) sind einzeln wiederholbar.
- **Gestaltungsziel** · Warme Spielhalle am Abend, illustrierte Kartengalerie und dramatische Reaktionen der Figuren auf dem Feld und am Ende.
- **Erhalten und prüfen** · Aktive Finger und Sitzplätze, alle zwölf Figurenpaarungen, feste Fallrichtung, geheime Flotten, einmalige Wertung, Abbruch, Revanche und Rückkehr zum Katalog. [Prüfstand](nassfutter-duels/PLAN.md).

**Code** · [main.js](nassfutter-duels/main.js), `style.css`, `core/`, `characters/`, `games/` und `tests/` · **Mitbenutzt** `assets/fonts/`, `flappy-ted/art/lilita.woff2` und `assets/studio/favicon.png`.

<a id="spiel-hau-den-martin"></a>

### HAU DEN MARTIN

`hau-den-martin` · [hau-den-martin/index.html](hau-den-martin/index.html) · [Cover](assets/thumbnails/hau-den-martin.webp)

Reaktionsspiel · Canvas 2D · Speicheranker `hau-den-martin.`

- **Referenz** · Whac-A-Mole · mechanische Spielhallen der 1970er, ergänzend Punkteautomaten.
- **Bestand** · Martin, Diana, Lara und Ted tauchen in neun Löchern auf. Modus und Zielperson bestimmen die Wertung. Es gibt Arenen, Blitzrunde, Überleben und lokales Duell.
- **Gestaltungsziel** · Frontale Schlagbude mit beleuchtetem Schriftzug und Arena-Wahl. Zeit, Rekord und Kombo über den Löchern. Federnder Hammerschlag, kurzer Takt und empörte Reaktion auf einen Chef-Treffer.
- **Erhalten und prüfen** · Sichtbare Köpfe und Trefferflächen synchronisieren. Im Modus «Nur Martin» Strafpunkte und bei zwei Spielern gleichzeitige Schläge prüfen.

**Code** · [hau-den-martin/](hau-den-martin/) · `cabinet.css`, `figures.js`, `game.js`, `masks.js`, `rules.js`, `sound.js`, `stage.js` · **Mitbenutzt** `assets/audio/clips.js`, `assets/audio/scene.js`

<a id="spiel-tedger"></a>

### TEDGER

`tedger` · [tedger/index.html](tedger/index.html) · [Cover](assets/thumbnails/tedger.webp)

Strassen- und Flussquerung · Three.js · Speicheranker `tedger.v1`

- **Referenz** · Frogger und Frogger 2 · Arcade der 1980er bis Konsolen um 2000, ergänzend Etappenrennen.
- **Bestand** · Ted springt feldweise zum Napf durch Verkehr und über bewegte Träger. 40 Kampagnenlevel, acht Abenteuerstrecken mit Speicherinseln, Zeitrennen und Fischli-Jagd geben verschiedene Ziele vor.
- **Gestaltungsziel** · Schweizer Streckenkarte im Menü, orthografischer Blick von oben beim Spielen. Leben und Pfoten am Rand. Kurze Sprungtöne gegen Verkehr und Wasser, leichte Reisemusik für den absurd langen Weg zum Mittagessen.
- **Erhalten und prüfen** · Gepufferte Sprünge, Mitfahrt, Landung am Rand und Warnzeit vor Zügen erhalten. Insel nach einem Fehler wieder erreichen.

**Code** · [tedger/](tedger/) · `style.css`, `art.js`, `cat.js`, `districts.js`, `engine.js`, `game.js`, `levels.js`, `portraits.js`, `scene.js`, `sound.js` · **Mitbenutzt** `assets/cast/three.min.js`

<a id="spiel-flappy-ted"></a>

### FLAPPY TED

`flappy-ted` · [flappy-ted/index.html](flappy-ted/index.html) · [Cover](assets/thumbnails/flappy-ted.webp)

Ein-Tasten-Flug · Canvas 2D · Speicheranker `nassfutter.flappy-ted.v1`

- **Referenz** · Flappy Bird · Mobilspiele ab 2013, ergänzend Flugtraining mit Torfolgen.
- **Bestand** · Ein Tipp, Klick oder Druck auf die Leertaste hebt Ted sofort an, danach zieht ihn die Schwerkraft durch die nächste Lücke. Klassisch, Kampagne mit 32 Kursen, Chaos, Training und Accessoires sind anwählbar.
- **Wertung** · Ein vollständig passiertes Tor zählt einen Punkt. Liegt der kleinste Abstand von Kopf oder Bauch während der Passage über 0 und unter 12 Weltpixeln, markieren Luftstrich und Punkteton den knappen Durchflug. Jede Berührung schliesst ihn aus, auch während der Schutzzeit. Nach einer Rettung bleibt der normale Torpunkt erhalten. Ein Trainingsfehler sperrt ihn.
- **Freiwillige Flugaufgaben** · Nach dem ersten Sieg im jeweiligen Kurs zählt bei «Oben durch» in Kurs 26 die obere Route an den Toren 7–9. Jeder obere Weg gibt drei Bonuspunkte, auch der untere Weg führt zum Sieg. «Haarscharf» in Kurs 32 verlangt einen Sieg mit mindestens zwei knappen Durchflügen. Das Ergebnis zeigt die beiden engsten sauberen Passagen. «Noch mal» startet direkt mit einem Flügelschlag und setzt die Aufgabe zurück. Beide Aufgaben lassen den Kursfortschritt unverändert.
- **Gestaltungsziel** · Seitlich mitlaufende, helle Himmelsszene. Im Menü den viel zu schweren Kater mit winzigen Flügeln zeigen. Tore zählen, Flugbahn frei lassen. Flattern und heller Punkteton tragen den Rhythmus, Musik bleibt dezent.
- **Erhalten und prüfen** · [Flugtests](tests/flappy-ted.test.cjs) vergleichen die Wertung bei 30, 60 und 120 Bildern pro Sekunde. Nur die beiden mit Ted gedrehten Körperkreise zählen. [Browsertests](tests/flappy-ted-browser.py) prüfen unter anderem schnelle Tipps, Landepose und Ton nach 0,69 Sekunden, Neustart und Aufgaben.

**Code** · [flappy-ted/](flappy-ted/) · `style.css`, `flight.js`, `game.js`, `scene.js`, `sound.js`, `ted.js`

<a id="spiel-donkey-ted"></a>

### Donkey Ted

`donkey-ted` · [donkey-ted/index.html](donkey-ted/index.html) · [Cover](assets/thumbnails/donkey-ted.webp)

Arcade-Plattformer · Canvas 2D · Speicheranker `donkey-ted.v1`

- **Referenz** · Donkey Kong (1981), Donkey Kong Jr. (1982) und Donkey Kong (Game Boy, 1994) für Timing, Klettern und Schalterwege.
- **Bestand** · Martin klettert und schwingt über Lücken zu Lara. Ted zielt auf Träger, Diana kehrt Bänder um. 30 Etappen mit sechs Bossen, Kampagne, Arcade, Endlos, Zeitrennen und Boss-Rush.
- **Gestaltungsziel** · Frontaler Bühnenaufbau mit Leitern und Pixelalphabet, Spielwahl unter dem Titel. Leben, Bestwert und Dosen über den Trägern. Leitersprossen und rollendes Blech im kurzen Automatenrhythmus. Lara hätte den Lift genommen.
- **Erhalten und prüfen** · Leitereinstieg, Seilimpuls, bewegte Plattformen, Rücksetzpunkte und Bossphasen prüfen. Bestzeit und höchste Pfotenzahl unabhängig speichern. [Steuerung, Wege und Prüfungen](donkey-ted/README.md).

**Code** · [donkey-ted/](donkey-ted/) · `style.css`, `art.js`, `engine.js`, `game.js`, `levels.js`, `logo.js`, `sound.js`

<a id="spiel-ted-snake"></a>

### TED SNAKE

`ted-snake` · [ted-snake/index.html](ted-snake/index.html) · [Cover](assets/thumbnails/ted-snake.webp)

Rasterspiel · Canvas 2D · Speicheranker `ted-snake.v1`

- **Referenz** · Klassisches Nokia Snake · Handy-LCD der späten 1990er, ergänzend Snake II.
- **Bestand** · Eine einzige Ted-Katze wächst mit den Fischli vom Kopf bis zum Schwanz. Klassisch, offene Ränder, Chaos und 30 Missionen. In fünf [Zeitmissionen](ted-snake/README.md#zeit-und-fischli) zählt neben der Zeit eine feste Folge von Fischli. Im Duell kommt Milo als eigenständige zweite Katze hinzu.
- **Gestaltungsziel** · Frontales grünes LCD, Modus, Tempo und Feldgrösse vor dem Start. Rekord, Länge und Punkte klein halten. Kurzer Pieps pro Happen, Musik sparsam. Vorder- und Hinterpfoten dürfen schliesslich in anderen Gemeinden stehen.
- **Erhalten und prüfen** · Zusammenhängende Anatomie auch in Kurven und am offenen Rand erhalten. Keine Kette einzelner Ted-Köpfe. Gegenrichtung abweisen, Kopftausch im Duell als Gleichstand prüfen.

**Code** · [ted-snake/](ted-snake/) · `game.css`, `board.js`, `cat.js`, `engine.js`, `fur.js`, `game.js`, `levels.js`, `motion.js`, `portrait.js`

<a id="spiel-tedoodle-jump"></a>

### Tedoodle Jump

`tedoodle-jump` · [tedoodle-jump/index.html](tedoodle-jump/index.html) · [Cover](assets/thumbnails/tedoodle-jump.webp)

Vertikales Sprungspiel · Three.js · Speicheranker `tedoodle-jump.save.v1`

- **Referenz** · Doodle Jump · Smartphone-Arcade um 2009, ergänzend tägliche Rekordläufe.
- **Bestand** · Ted springt selbsttätig nach oben. Seitliches Lenken, Randwechsel, gezieltes Miauen, Garnpropeller, Fischli und Aufträge helfen auf dem Weg zum Napf. Auf dem Herzweg helfen Netz und Heilung. Ein goldener Faden führt über die schmaleren Sternablagen bis zum gemeinsamen Herz.
- **Gestaltungsziel** · Orthografische Seitenansicht, verspielter Aufstieg vom Sofa Richtung Mond. Menü mit Tagesnapf und Garderobe. Höhe und Fischli seitlich, federnde Töne, Miau als hörbarer Eingriff und leichte Musik.
- **Erhalten und prüfen** · Immer eine erreichbare Plattformfolge vorsehen. Randwechsel, Landung nur von oben und getrennte Ziel- und Lenkeingaben prüfen.

**Code** · [tedoodle-jump/](tedoodle-jump/) · `style.css`, `art.js`, `game.js`, `model.js`, `progress.js`, `sound.js` · **Mitbenutzt** `assets/cast/three.min.js`, `tedple-run/ted.js`, `assets/ted-audio.js`

<a id="spiel-zoomies"></a>

### ZOOMIES

`zoomies` · [zoomies/index.html](zoomies/index.html) · [Cover](assets/thumbnails/zoomies.webp)

Tempo-Plattformer · Canvas 2D · Speicheranker `zoomies.save.v1`

- **Referenz** · Sonic the Hedgehog 2 und Sonic 3 · 16-Bit-Konsolen der frühen 1990er, ergänzend Zeitrennen.
- **Bestand** · Ted rollt, springt und beschleunigt über alternative Höhenwege. In jedem der 32 Level ergänzen zwei Wegweiser die Tempoweichen. Sprung und Rolle wählen die Abzweigung. In Zürich führen sieben Verbindungen über die Dächer, die Marktgasse und den Limmatsteg weiter zum Turm, zum Tram oder zur Wassermühle. Die Levelwahl zeigt entdeckte Wege. Türkise Laufbooster, goldene Rollspuren und Sternfolgen in der Luft belohnen unterschiedliche Wege. Rolltore lassen Ted in voller Grösse durch. Pfoten belohnen Ziel, Richtzeit und Aufgabe. Kampagne, Levelwahl und Boss-Rush gehören zum Spiel. Im Endlosmodus ergeben Anläufe, Rampen und Anschlusswege 105 Abschnitte. Der Schwung am Absprung entscheidet, welche Höhe Ted erreicht. Die Spielfigur verwendet Teds [Gesichter](zoomies/gesichter.webp) und [Fell](zoomies/fell.webp). Fünf Fellfarben lassen sich mit sechs Kostümen kombinieren.
- **Gestaltungsziel** · Farbiges Titelbild mit Fellwahl, animierte Leveltitel und dynamische Hintergründe. Seitenkamera mit Vorlauf, Fischli, Zeit, Punkte und Dash-Anzeige. Schnelle Melodie und ansteigende Sammelfolge für Teds nächtlichen Sprint um 03.17 Uhr.
- **Erhalten und prüfen** · Momentum an Gefällen, Loopings und beim Loslassen erhalten. Obere und untere Route sowie den Übergang nach Checkpoints mit hohem Tempo fahren.

**Code** · [zoomies/](zoomies/) · `style.css`, `art.js`, `audio.js`, `game.js`, `lab.js`, `levels.js`, `physics.js`, `progress.js`, `race.js`, `render.js`, `ted.js` · **Mitbenutzt** `assets/ted-audio.js`

<a id="spiel-tedple-run"></a>

### Tedple Run – Flucht vor dem Staubsauger

`tedple-run` · [tedple-run/index.html](tedple-run/index.html) · [Cover](assets/thumbnails/tedple-run.webp)

Endlosläufer · Three.js · Speicheranker `tedple-run.save.v2`

- **Referenz** · Temple Run · frühe 2010er, ergänzend dreispurige Hindernisläufe.
- **Bestand** · Ted flieht vor dem Staubsauger durch die WG. Drei Spuren, Kurven, Sprünge, Rutschen, Fischli, Power-ups und Halsbänder strukturieren den Lauf.
- **Gestaltungsziel** · Verfolgerkamera dicht hinter Ted. Im Menü sein Porträt und direkter Laufstart, unterwegs Distanz, Vorrat und kurze Richtungszeichen. Laufbeat, Pfoten und anschwellender Sauger signalisieren Druck, der Schulterblick liefert die Pointe.
- **Erhalten und prüfen** · Abzweigungen rechtzeitig zeigen, Spurwechsel mit Sprung kombinieren und faire Folge nach der Kurve prüfen. Ältere Spielstände übernehmen.

**Code** · [tedple-run/](tedple-run/) · `style.css`, `action.js`, `game.js`, `model.js`, `power-art.js`, `progress.js`, `scenery.js`, `sound.js`, `ted.js`, `voices.js`, `world.js` · **Mitbenutzt** `assets/cast/three.min.js`, `assets/ted-audio.js`, `assets/audio/clips.js`, `assets/audio/scene.js`

<a id="spiel-ted-pinball"></a>

### Ted Pinball

`ted-pinball` · [ted-pinball/index.html](ted-pinball/index.html) · [Cover](assets/thumbnails/ted-pinball.webp)

Flipper · Canvas und Three.js · Speicheranker `tedpinball.v1`

- **Referenz** · Klassische digitale Flipperautomaten und 3D Pinball · PC der 1990er, ergänzend mechanische Mehrkugel-Tische.
- **Bestand** · Acht Tische mit eigenen Aufgaben, Rampen, Multiball, Kampagnenfortschritt und Bossen. Ted verlangt den vollen Napf, die WG bevölkert den Automaten.
- **Gestaltungsziel** · Spielhalle mit Tischkarussell und Rekord je Tisch. Schräger Blick über die Spielfläche, Leuchtziele und gut sichtbarer Kugelvorrat. Knackende Flipper, Glocken und dichter werdende Musik bei Multiball.
- **Rampen** · Sobald am Eingang Platz für einen Kugeldurchmesser ist, kann die nächste Kugel auf derselben Schiene folgen. Oben beide Flipper loslassen und beim geschlossenen Ring den gegenüberliegenden Flipper antippen. Jeder neue Druck zählt für die bereite Kugel am nächsten zur Ringmitte. Sie erhält einmal pro Fahrt 3500 Grundpunkte.
- **Erhalten und prüfen** · Anschlag ohne spürbare Verzögerung, schnelle Bandenkontakte und mehrere Kugeln prüfen. Tischfreigaben und Kampagnenziele getrennt erhalten. [Rampen und Kontakte](tests/ted-pinball-ramps.browser.py), [Eingaben, Klang und Spielstände](tests/ted-pinball-play.browser.py), [Bossduelle und Kampagne](tests/ted-pinball.browser.py) und [Prüfbericht](ted-pinball/PRUEFBERICHT.md).

**Code** · [ted-pinball/](ted-pinball/) · `hall.css`, `style.css`, `cabinet.js`, `game.js`, `hall.js`, `lobby.js`, `showdown.js` · **Mitbenutzt** `assets/cast/cinema.js`, `assets/cast/three.min.js`, `assets/audio/clips.js`, `assets/audio/scene.js`, `assets/cast/cues.js`

<a id="spiel-mac-man"></a>

### Mac Man vs Ted

`mac-man` · [mac-man/index.html](mac-man/index.html) · Karten-URL `mac-man/` · [Cover](assets/thumbnails/mac-man-vs-ted.webp)

Labyrinthjagd · Canvas 2D · Speicheranker `macman.top3`, `macman.best.v1`, `macman.sound.v1` und `macman.shifts.v1`

- **Referenz** · Pac-Man · frühe 1980er, ergänzend kurze Highscore-Runden.
- **Bestand** · Klassik und Drive-in teilen sich die Top 3. Martin sammelt Burger, vier Mega-Burger kehren die Jagd für je sieben Sekunden um. Im Drive-in gibt es zwei Quertunnel und einen Längstunnel. Die Spätschicht führt von Laras Markthalle über Dianas Kühlhaus zu General Teds Nachtschalter. Jede Schicht hat 60 Sekunden, drei Leben, zwei Katzenrouten, eine freiwillige Zusatzaufgabe und eine eigene Bestzeit.
- **Gestaltungsziel** · Neonlabyrinth von oben, Porträtduell und Top 3 vor dem Start. Blick und Pfeile kündigen Kurven an. Der Laufzettel zeigt den nächsten Auftrag auch im Fressmodus. Auf dem Bon stehen Zeit, Leben und Bonus.
- **Erhalten und prüfen** · Frühe Eingaben puffern, sofort wenden und offene Tunnel an beiden Enden zeichnen. Torwechsel, Paketverlust und Stempel an echte Ankünfte binden. Beide Bestenlisten getrennt halten. Karte und Auftrag auch im schmalen Querformat zusammen zeigen.

**Code** · [mac-man/](mac-man/) · JavaScript und CSS in der HTML-Datei · [Anleitung, Eingabefolgen und Prüfergebnisse](mac-man/README.md) · [Tunnelvergleich](mac-man/tunnelvergleich.webp)

<a id="spiel-moorhuhn"></a>

### Moorhuhn: Ted Redemption

`moorhuhn` · [federjagd/index.html](federjagd/index.html) · Karten-URL `federjagd/` · [Cover](assets/thumbnails/moorhuhn-ted-redemption.webp)

Zielschiessen · Canvas 2D · Speicheranker `federjagd.v1.`

- **Referenz** · Moorhuhn und klassische Moorhuhnjagd · PC-Gelegenheitsspiele um 2000, ergänzend Schiessbuden.
- **Bestand** · Die Karte führt zu zwei Jagden. Eine Classic-Runde dauert 90 aktive Sekunden. Die Flinte fasst acht Schuss. Nahe, mittlere und ferne Ziele zählen 5, 10 und 25 Punkte, ein goldener Meister bringt 50. Ted Redemption beginnt mit dem Bogen. Die Minigun startet bei 21’530 Punkten den Endlosmodus mit Spezialereignissen. Die 35 regulären Stufen reichen bis zu Teds Vernichter bei 60’000 Punkten. Dazu kommen [zehn dauerhaft freischaltbare Geheimwaffen](federjagd/pruefung/arsenal-45.md), die ab 3’000 Punkten der laufenden Runde wählbar sind.
- **Bedienung** · In Classic schwenkt die Kamera am Bildrand oder beim Wischen. Klicken oder Tippen feuert einmal. Rechtsklick, R oder die Nachladetaste laden die Flinte. Die Zeit steht bei Pause und Fokusverlust still. Ted Redemption behält Arsenal, Serien, Spezialereignisse und Bosse.
- **Erhalten und prüfen** · Sichtdeckung und Treffer nach dem Schwenken abgleichen. Abbruch ohne Wertung, letzter Treffer vor Ablauf, Wischen ohne Schuss sowie Wechsel zwischen `federjagd.v1.classic.best` und `federjagd.v1.best` mit [Modelltests](tests/federjagd.test.cjs) prüfen.

**Code** · [federjagd/](federjagd/) · JavaScript und CSS in der HTML-Datei · **Mitbenutzt** `assets/audio/clips.js`, `assets/audio/scene.js`

<a id="spiel-stinkefinger-ninja"></a>

### Stinkefinger Ninja

`stinkefinger-ninja` · [stinkefinger-ninja.html](stinkefinger-ninja.html) · [Cover](assets/thumbnails/stinkefinger-ninja-v2.webp)

Wisch-Arcade · Canvas 2D · Lokale Rekorde unter `stinkefinger-ninja:records:v2`, Ton unter `stinkefinger-ninja:mute:v1` und Küchenprüfung unter `stinkefinger-ninja:exam:v1`.

- **Referenz** · Fruit Ninja · Touchspiele um 2010, ergänzend Kombo-Zeitjagd.
- **Bestand** · Der erste Wisch startet Classic (120 s), Zen (90 s) oder Teds Revanche (180 s). Teds Strafwürfe fehlen in Zen. Ein Mittelschnitt teilt das Obst gleichmässig, ein Streifer löst einen kleinen Schnitz. Schnellere Schnitte öffnen die Stücke weiter. Bei DUO zählen zwei gleiche, bei MIX drei verschiedene normale Ziele im selben Wisch. Ted kann die Kombo vor der Auszahlung unterbrechen.
- **Küchenprüfung** · Martin verlangt zwei mittige Melonenschnitte, Lara zwei Schnitze vom Apfel. Bei Diana erst MIX holen, dann Apfel, Banane und Burger in einem Zug schneiden. Bei Ted zwischen den beiden Paaren absetzen und die Socke meiden. Jeder Auftrag lässt sich wiederholen. Der Küchenbon zeigt alle vier Stempel. Die Prüfung hat eigene Ergebnisse, keine Herzverluste und keinen Doppelfinger.
- **Gestaltungsziel** · Frontaler Wurfraum, Moduswahl wie ein freches Duellplakat. Herzen, Zeit und Kombo ausserhalb der Schnittbahn. Schneidlaut je Kontakt, ansteigende Akkorde bei Mehrfachtreffern und kurzer Warnklang für Ted.
- **Erhalten und prüfen** · Maus und Touch liefern zeitlich aufgeteilte Bahnen für die 60 Simulationsschritte pro Sekunde. Bei Eis bleibt die Wischzeit unverändert. Auch schnelle Kurven, mehrere Finger und gebündelte Ereignisse dürfen ein Ziel nur einmal auslösen. Die Kombo dauert höchstens 0,45 s mit höchstens 0,22 s zwischen Treffern.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei · **Mitbenutzt** `assets/audio/clips.js`, `assets/audio/scene.js`

**Prüfung** · `node --test tests/stinkefinger-ninja*.test.cjs` für Runden, Eingaben, Teilung, Ton und Aufträge. [Browserprüfung](tests/stinkefinger-ninja.browser.py) mit Python und Playwright über `python tests/stinkefinger-ninja.browser.py --browser chrome`. Auch `firefox` und `webkit` sind wählbar. `--frames ORDNER` speichert Einzelbilder. Die kleinen Fenster simulieren Touch mit Pointer-Ereignissen. Echte Geräte und Klang separat prüfen.

<a id="spiel-bomber-ted"></a>

### Bomber Ted: Die letzte Dose

`bomber-ted` · [bomber-ted.html](bomber-ted.html) · [Cover](assets/thumbnails/bomber-ted.webp)

Bomben-Arena · Canvas 2D · Speicheranker `bomber-ted-v1`

- **Referenz** · Bomberman · Konsolen der 1980er und 1990er, ergänzend lokale Rasterduelle.
- **Bestand** · Ted, Martin, Diana und Lara kämpfen um die letzte Dose. Figur, Gegnerstärke, Gefecht oder Training wählen, Wege freisprengen und vor der eigenen Lunte fliehen. Die Trainingsvorschau zeigt fünf Arenen. Ihre festen Wände bestimmen die Wege auch nach der letzten Kiste.
- **Gestaltungsziel** · Pixelarena von oben mit vier Porträts vor dem Start. Bombenvorrat und Reichweite am Rand, Zündfolge im Feld. Kurzes Ticken gegen lebhafte Musik, verdutzte Eigenabschüsse.
- **Erhalten und prüfen** · Blockierende Wände und Kettenreaktionen mit der sichtbaren Flamme abgleichen. Sichere Startfelder und einen erreichbaren Fluchtweg prüfen.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei

## Action & Kampf

<a id="spiel-tedolution"></a>

### TEDOLUTION – THE LAST CRUSADE

`tedolution` · [tedolution/index.html](tedolution/index.html) · [Cover](assets/thumbnails/tedolution.webp) · [kleine Ausgabe](assets/thumbnails/720/tedolution.webp)

3D Third-Person-Shooter für Erwachsene · Three.js und WebGL 2 · Speicheranker `tedolution.v1`

- **Referenz** · Space Marine (2011) und Space Marine 2 (2024) für den Wechsel von Schulterkamera, Distanzfeuer und Nahkampf im Gedränge. Eigenständige Geschichte, Wappen, Geometrie, Spielregeln, Bild- und Tonquellen.
- **Bestand** · General Ted führt Martin, Diana und Lara durch sieben Abschnitte auf Aurelis IX. Vesperbrut, Aschenlegion und Eisenhorde kämpfen gegeneinander. Die [24 Gegnerklassen und drei Bosse](tedolution/characters/GEGNER.md) unterscheiden sich in Körperbau, Angriffsvorbereitung und Trefferreaktion. Ted wechselt zwischen zwölf Schusswaffen und sechs Nahkampfwaffen. Der Sieg schaltet den Hordenmodus mit eigenen Rekorden pro Arena frei. In 14 erhöhten Seitengebäuden ist Ausrüstung zu finden. Beschuss kann Durchgänge öffnen.
- **Erhalten und prüfen** · [Steuerung und Modulübersicht](tedolution/README.md), [Prüfungen und offene Punkte](tedolution/PLAN.md). Beide Kameraschultern an Türen und Deckung prüfen. [Trefferpunkt und Material](tedolution/combat/impact.js) mit der sichtbaren Reaktion vergleichen. Nach übersprungenem Bossauftritt und geladenem Kontrollpunkt die erste Angriffswarnung und das Schwächefenster prüfen. Weitere Prüfpunkte sind Abwehrfenster, Generatorfreigabe, Waffentausch, gespeicherte Mauerbrüche und verschiebbare Multitouch-Tasten im Querformat. Browserstart über HTTP unter einem Unterpfad.

<a id="spiel-black-white-ted"></a>

### BLACK, WHITE & TED

`black-white-ted` · [Einstieg](black-white-ted/index.html) · [Cover](assets/thumbnails/black-white-ted.webp) · [kleine Ausgabe](assets/thumbnails/720/black-white-ted.webp)

Action & Kampf · 3D-Comic-Brawler für Erwachsene · Three.js r180 und WebGL 2 · Speicheranker `nassfutter.black-white-ted.v2`

- **Referenz** · [MadWorld, Wii 2009](black-white-ted/ART_DIRECTION.md). Freier Nahkampf, Umgebungsaktionen und eine satirische Fernsehshow. Eigene Schweizer Bezirke, Maschinen, Figurengerüste, Musik und Texte.
- **Bestand** · Vier Kandidaten, acht Bezirke, sechs Modi, zwei Aufgaben je Bezirk, 24 Waffen und 50 Erfolge. Pro Bezirk stehen 16 Wurfgeräte in der Hauptarena, bei den Tribünen und im Bossbereich. Showpunkte und fünf Kampfaufträge führen zur freiwilligen Bosswahl. Das [Kampfhandbuch](black-white-ted/KAMPFPLAN.md) beschreibt zwölf weitere Angriffe, die zweite Technik aller 16 Klassen und acht situative Bossmanöver. [Wurfbogen und Gerätewerte](black-white-ted/combat/machines.js) und [Bodengefahren](black-white-ted/levels/danger.js) berücksichtigen Sichtlinien und Höhen.
- **Erhalten und prüfen** · [Anleitung](black-white-ted/README.md), [Kampftempo und Wertung](black-white-ted/BALANCING.md), [Abnahme](black-white-ted/PLAN.md). Die Sandbox bleibt ohne Wertung. Getrennte Pointer, Unterpfad, lokale Stimmen, Kamera, Kontrollpunkte und Sicherung prüfen.

<a id="projekt-crimson-ted"></a>
<a id="spiel-crimson-ted"></a>

### Crimson Ted

`crimson-ted` · [crimson-ted/index.html](crimson-ted/index.html) · [Cover](assets/thumbnails/crimson-ted.webp) · [kleine Ausgabe](assets/thumbnails/720/crimson-ted.webp) · **Neu im Katalog**

Top-Down-Horde-Shooter · Canvas 2D · Speicheranker `nassfutter.crimsonTed.v1`

- **Referenz** · Crimsonland (2003) und Crimsonland Remastered (2014) für direktes Zielen, freies Laufen, riskante Waffenwechsel und kurze Perk-Entscheidungen. Eigene Formel-9-Geschichte, Figuren, Bilder und Klänge. Der Urburger verbindet die Handlung mit HOUSE OF THE TED.
- **Bestand** · 48 Einsätze in acht Arenen, Survival, Rush, Weapon Chaos, Boss Rush, Hardcore, Katzenminzenmodus und Tageslauf. 200 Waffen, 300 Perks, 14 Power-ups, 300 reguläre Gegner, acht Bosse und 35 Erfolge. Die drei Archive bieten eine Suche und Training ohne Wertung für Waffen, Perks und reguläre Gegner.
- **Gestaltungsziel** · Ted mit rotem Schal vor der brennenden Fabrik. Im Kampf bleiben Fluchtwege sichtbar. Bosswarnungen, Trefferlicht und Ton passen zur Aktion. Die Wahl einer Verbesserung pausiert die gesamte Simulation.
- **Erhalten und prüfen** · [Anleitung und Codeübersicht](crimson-ted/README.md), [Prüfprotokoll](crimson-ted/TESTS.md) und [Bildnachweise](crimson-ted/BILDER.md). Briefings und Funkmeldungen bleiben als Text mit kurzem Funksignal verfügbar. Die Erzählerstimme ist deaktiviert. Missionen speichern nach dem Erfolg, Tagesläufe verwenden UTC. Waffen ohne Wiederholung ziehen und die getrennten Bossboni bei 23 statt 25 regulären EP-Angeboten prüfen. Der Ausbauplan (lokal unter `planung/crimson-ted/README.md`) dokumentiert die Entwurfsphase. Teste Unterpfad und Dateistart, getrennte Stick-Eingaben, Hindernisse, Begleitziel, Bossphasen, Statistik und Last.

<a id="spiel-left-4-ted"></a>

### LEFT 4 TED

`left-4-ted` · [left-4-ted/index.html](left-4-ted/index.html) · [Cover](assets/thumbnails/left-4-ted.webp) · [kleine Ausgabe](assets/thumbnails/720/left-4-ted.webp) · **Neu im Katalog**

Kooperativer Survival-Ego-Shooter · Three.js und WebGL 2 · Speicheranker `left-4-ted.v1`

- **Referenz** · Left 4 Dead (2008) für Teamdruck, zeitweise Kampfunfähigkeit, begrenzten Nachschub und Wechsel zwischen Erkundung und Horden. Eigenständige Schweizer Schauplätze, Figuren, Animationen und Web-Audio-Komposition.
- **Bestand** · Vier wählbare Figuren, drei Kampagnen zu je vier Kapiteln, zwölf Stellungen für Überleben, vier Schwierigkeitsgrade. Lokal übernehmen Bots die drei freien Figuren. Ein separater Node-Dienst verwaltet private Räume mit bis zu vier Menschen. Rückstoss und Treffer verwenden dieselbe Zielrichtung. Bots reagieren auf Sicht und Geräusche. Der [Kampagnenstart](left-4-ted/ZUFALLSEREIGNISSE.md) bestimmt mögliche Lager, Umleitungen, Hinterhalte, Alarmanlagen und Stromausfälle. Freie Wellen wechseln zwischen Vorstoss, Staffelung und Angriff über zwei Zugänge. Sicherung, Expresslift, zweite Brückenwinde und Notzug verändern vier Zwischenziele. Im Rangierfeld kann die Weiche Verstärkung abschneiden, auf dem Spitaldach wechseln die Angriffsseiten und die Eilfahrt der Gondel lockt eine zusätzliche Gruppe an. Alle Lebenden steigen gemeinsam ein. Bots teilen sich Befreiungen auf. [Schildträger, Rammbock und Ätzer](left-4-ted/README.md#infizierte-erkennen) ergänzen die Kampagnen. Im Feldhandbuch lassen sich neun Gegnertypen drehen und ihre Rufe und Angriffsfolgen anhören. Die Trauernde verfolgt nach der Provokation gezielt eine Person. Lok, Helikopter und Gondel fahren sichtbar vor. Die Abfahrt lässt sich im Koop pro Person überspringen.
- **Gestaltungsziel** · Filmplakate, Regen vor dem Titelbild und ein im Kampf freies Sichtfeld. Routen über Schilder, Licht und Architektur führen. Nasses Stadtpflaster, Notlicht im Spital und Schneeverwehungen am Berg unterscheiden die Kampagnen. Hilferufe und Spezialwarnungen erhalten Vorrang vor Beutehinweisen. Man kann andere befreien, ihnen aufhelfen und sie mit eigenen Vorräten behandeln. Griffe und Hilfe sind durch Deckung erkennbar. Maus und Touch können während einer Partie wechseln. Umgebung und Waffen, Teamstimmen, Infizierte und Musik sind einzeln regelbar. Drei eigene Kampagnenmotive reagieren auf das Gefecht. Bei Hilferufen wird die Musik leiser.
- **Erhalten und prüfen** · [Anleitung](left-4-ted/README.md), [Tests](left-4-ted/TESTS.md), [Bildnachweise](left-4-ted/BILDER.md), [Stimmen](left-4-ted/STIMMEN.md). Beide [Aussenwege und die Kehren](left-4-ted/previews/wege.svg) prüfen, Schutzraum mit allen Lebenden abschliessen, Kapitelübergang laden, Bot-Übernahme und Rückkehr prüfen. Der [Einzeldatei-Download](left-4-ted/Left-4-Ted-offline.html) enthält alle Ressourcen für den Solobetrieb.
- **[Kapitelereignisse](left-4-ted/LEBENDIGE-SPIELWELT.md)** · Zwölf ortsgebundene Abläufe in den Kampagnen. Drei davon lassen sich mit der bestehenden Aktion anhalten. Gewöhnliche Infizierte sind schon in Ruhe erkennbar und verwundbar.
- **Dateien** · In `left-4-ted/` liegen `style.css`, `main.js`, `presentation.js`, `input.js`, `play.js`, `field-guide.js`, `audio.js`, `audio-infected.js`, `audio-scenes.js`, `audio-score.js`, `audio-voices.js`, `voices.js`, `speech.js`, `portraits.js`, `world.js`, `world-art.js`, `world-details.js`, `world-crossings.js`, `world-surfaces.js`, `world-vehicles.js`, `world-scenes.js`, `world-render.js`, `nav.js`, `sim.js`, `models-geometry.js`, `models-actors.js`, `models-arms.js`, `models.js`, `net.js` und `server.cjs`. Gemeinsam genutzt wird `assets/cast/three.min.js`.

<a id="spiel-miaulennium"></a>

### Unreal Tedament

`miaulennium` · [miaulennium/index.html](miaulennium/index.html) · [Cover](assets/thumbnails/miaulennium.webp) · **Neu im Katalog**

Action & Kampf · 3D-Arena-Shooter · Three.js r180 und WebGL 2 · Speicheranker `nassfutter.miaulennium.v1` · [Anleitung](miaulennium/README.md) · [Prüfprotokoll](miaulennium/TESTS.md)

- **Bestand** · Neun Arenen, 13 Waffen und Geräte, 16 Figuren, sieben Modi und eine achtstufige Turnierleiter. Nach 08/08 ist die freiwillige Abschlussliga auf Orbital Dominion verfügbar. Ein Assault mit Seitenwechsel und sieben Bots wird getrennt gewertet. Einzelspieler mit insgesamt 4 bis 16 Teilnehmenden im Sofortspiel. Sechs Bot-Stufen mit Rekrut als Standard und eigener Turnierobergrenze. Die 16 taktischen Profile bestimmen unter anderem Waffenwahl und Rückzug. Jede Liga bringt einen Rivalen und beim ersten Sieg eine Figur und eine weitere Rüstungsstufe. Axiom wechselt im letzten Leben die Taktik. 14 zusätzliche Routen, zerstörbare Leuchten und Instrumente, bewegte Schatten in hoher Auflösung und animierte Unterarme in der Ego-Ansicht ergänzen die Arenen. Die Ansagen stammen von einer gemeinsamen englischen Stimme. [LAN ist deaktiviert](miaulennium/LAN.md).
- **Referenz** · Unreal Tournament GOTY und für Orbital Dominion die Generation 2003/2004. Eigene Karten, Modelle, Ansagen und Sequenzen. Die neunte Arena öffnet über den Direktstart ein 4-gegen-4 mit Schockgewehr. Unter **Arenen** bietet sie zusätzlich den Formationsflug. Die Waffenkammer und die Kämpferauswahl lassen sich per Maus und Touch drehen.
- **Gestaltungsziel** · Direkte Bewegung, gerichtete Ausweichsprünge, kurze Waffenwechsel und lesbare Höhenwege. Acht Richtungsbögen zeigen eingehenden Schaden. Getrennte Symbole zeigen den Verlust an Leben und Rüstung. Bei Capture the Can soll die Entscheidung zwischen Rückgabe, Begleitschutz und Gegenangriff jederzeit erkennbar bleiben.
- **Erhalten und prüfen** · Bei fremder Dose auf dem Rücken muss der Phasensender die Dose am Ausgangsort zurücklassen. Schockkombinationen benötigen einen echten Projektiltreffer. Bei der Kamerafahrt müssen Spielzeit und Gegner stillstehen. Die [Turnierprüfung](tests/miaulennium-league.py) umfasst alte Spielstände, die Wahl der Rüstung und die Rückkehr vom Siegerpodest. Änderungen an Karten und Physik mit [Wegtests](tests/miaulennium-passages.cjs) und den langen CTC-Partien prüfen. [Gefechtstest](tests/miaulennium-feedback.py) für Audio, Schaden und Wiedereinstieg ausführen. Nach Änderungen an Spieldateien die [Offline-Ausgabe](tools/miaulennium-offline.cjs) neu bauen.

**Code** · [miaulennium/](miaulennium/) · `main.js`, `arena.css`, `turnier.css`, `panels.css`, `hud.css`, `damage.js`, `damage.css`, `controls.js`, `game.js`, `physics.js`, `maps.js`, `environments.js`, `dominion.js`, `combat.js`, `bots.js`, `models.js`, `armory.js`, `view.js`, `gauntlets.js`, `passages.js`, `decor.js`, `feedback.js`, `feedback.css`, `ceremony.js`, `league.css`, `sound.js`, `local.js` · **Mitbenutzt** [Cast und Three.js](assets/cast/), [Barlow Condensed](assets/fonts/barlow-condensed-OFL.txt)

<a id="spiel-serious-ted"></a>

### SERIOUS TED – Operation Katzenkalypse

`serious-ted` · [serious-ted/index.html](serious-ted/index.html) · [Cover](assets/thumbnails/serious-ted.webp)

Arena-Ego-Shooter · Three.js · Speicheranker `serious-ted-v1`

- **Referenz** · Serious Sam: The First Encounter und The Second Encounter · frühe 2000er, ergänzend Wellenarenen.
- **Bestand** · General Ted jagt die gestohlenen Dosen in acht Missionen mit 24 Gebietseinstiegen, vier zusätzlichen Kontrollpunkten, 40 Geheimnissen, 26 Waffen, 22 regulären Gegnern und sieben Bossen. Martin braucht Deckung, Diana koordiniert Luftangriffe und Lara analysiert die Technik. Kampagne, Kapitelwahl, Überleben, Boss-Rush, Waffenlabor und T.E.D.-NET mit Modellansicht. [Steuerung und Prüfstand](serious-ted/README.md).
- **Gestaltungsziel** · Weite Ego-Arenen und wuchtiger Titel über der direkten Modusliste. Gesundheit, Munition und Wellen kompakt anzeigen. Treibende Kampfmusik mit hörbaren Richtungswarnungen und kurzen Funkpausen.
- **Erhalten und prüfen** · Seitliches Ausweichen und Gegnergruppen auch unter Last flüssig halten. Angriffsrichtungen lesbar machen und beim Missionswechsel das Ersetzen des Kontrollpunkts beachten.

<details>
<summary>JavaScript und CSS in serious-ted/ sowie gemeinsam genutzte Dateien</summary>

**Code** · [serious-ted/](serious-ted/) · `game.css`, `arsenal.js`, `audio.js`, `combustion.js`, `data.js`, `district.js`, `effects.js`, `encounters.js`, `enemies.js`, `hud.js`, `input.js`, `landmarks.js`, `levels.js`, `main.js`, `materials.js`, `models.js`, `passages.js`, `player.js`, `projectiles.js`, `radio.js`, `reactions.js`, `render.js`, `save.js`, `scenery.js`, `waves.js`, `weapon-animation.js`, `weapon-effects.js`, `weapon-parts.js`, `weapons.js` · **Mitbenutzt** `assets/cast/three.min.js`, `last-boarding/foley.js`

</details>

<a id="spiel-heli-ted"></a>

### HELI TED

`heli-ted` · [heli-ted/index.html](heli-ted/index.html) · [Cover](assets/thumbnails/heli-ted.webp)

Seitlicher Action-Shooter · Canvas 2D · Speicheranker `nassfutter.heli-ted.v1`

- **Referenz** · Heli Attack 2 und Heli Attack 3 · Flash der frühen bis mittleren 2000er, ergänzend Überlebensarenen.
- **Bestand** · General Ted weicht Helikoptern aus, zielt frei, wechselt zwischen 24 Waffen und nutzt Zeitlupe. Neben Kampagne, Survival, Boss-Rush und Herausforderungen bietet das Arsenal den Schiessstand und die freiwillige Cockpitübung «Überflug».
- **Gestaltungsziel** · Schneller Einstieg vom Flugfeld mit markanter Schrift. Seitenkamera, sichtbare Waffe, Kombo und Zeitlupenenergie. Rotoren und kurze Funkzeilen über antreibender Musik, verlangsamte Treffer deutlich absetzen.
- **Erhalten und prüfen** · Beim Rückwärtslaufen und Springen senkrecht zielen, beide Pistolenläufe und die sichtbare Kanzel prüfen. Bei Zeitlupe Projektiltempo, Energieverbrauch und Rückkehr zur Normalzeit abstimmen. Freischaltung des Dreifachsprungs erhalten.

**Code** · [heli-ted/](heli-ted/) · `style.css`, `app.js`, `art.js`, `audio.js`, `data.js`, `game.js`, `render.js` · **Mitbenutzt** `assets/audio/clips.js`, `assets/audio/scene.js`

<a id="spiel-house-of-the-ted"></a>

### HOUSE OF THE TED

`house-of-the-ted` · [house-of-the-ted/index.html](house-of-the-ted/index.html) · [Cover](assets/thumbnails/house-of-the-ted.webp)

Geführter Lichtpistolen-Shooter · Three.js · Speicheranker `house.ted.`

- **Referenz** · The House of the Dead, The House of the Dead 2 und III als Orientierung für Tempo und Lesbarkeit japanischer Lichtpistolenautomaten. Eigene Figuren, Räume, Inszenierung, Anzeigen und Klänge.
- **Bestand** · Martin und Lara kämpfen sich auf vorgegebenen Kamerafahrten durch eine Burgerfabrik. Belegschaft retten, Schwachstellen treffen, General Ted suchen. Verzweigungen, Bosse, Fallakten und mehrere Enden. Beim Raumwechsel öffnet sich ein mechanisches Tor zur bereits eingerichteten nächsten Halle. Die Kamera fährt an festen Hindernissen vorbei.
- **Gestaltungsziel** · Horrorautomat mit Attract-Mode und Startschuss. Kapitel und Bosse dramatisch vorstellen. Sieben 3D-Waffen mit je einer freischaltbaren Variante folgen dem Fadenkreuz auf beiden Achsen. Kopftreffer, persönliche Combos und ein separater Sprecher begleiten den Kampf. Der letzte Gegner fällt in Zeitlupe. Sechs eigene Bosssequenzen führen zur animierten Abrechnung oder zur Flucht. Getrennte Fadenkreuze, Leben, Magazine, Nachladehinweise und Continue-Countdown. Die Infektion verändert die Belegschaft, das Labor und die Anlagen. Warnrufe und Schritte weisen auf den nächsten Angriff hin.
- **Erhalten und prüfen** · [Spielanleitung](house-of-the-ted/README.md) und [Browsertest](tests/house-of-the-ted.browser.py). Kameraschwenk, Bodenkontakt, Schwachstellen, Zielbewegung, Hülsenauswurf, Rückstoss, Nachladen, Koop, Rettungen, Continue und beide Wasserstände bis zu allen drei Enden prüfen. Bei allen 58 Durchfahrten beide Türseiten, die Blickrichtung und die freie Passage prüfen. Die sechs Werksmarken müssen auf beiden Routen erreichbar sein. Kapitelrang und Gesamtrang getrennt beschriften. Abspann, Einsatzbericht und Highscore müssen denselben Gesamtrang führen.

**Code** · [house-of-the-ted/](house-of-the-ted/) · `cabinet.css`, `anatomy.js`, `announcer.js`, `arcade.js`, `armory.js`, `bosses.js`, `cabinet.js`, `casebook.js`, `creatures.js`, `director.js`, `display.js`, `factory.js`, `finales.js`, `intercom.js`, `local-face.js`, `locations.js`, `motion.js`, `scenery.js`, `sound.js`, `surfaces.js`, `voices.js`, `weapons.js` · **Mitbenutzt** `assets/cast/three.min.js`, `assets/audio/clips.js`, `assets/audio/scene.js`, `last-boarding/general.js`, `last-boarding/foley.js`, `last-boarding/effects96.js`

<a id="spiel-ted-zombies"></a>

### Call of Teddy: Zombies

`ted-zombies` · [ted-zombies/index.html](ted-zombies/index.html) · [Cover](assets/thumbnails/ted-zombies.webp)

Rundenbasiertes Zombie-Survival · Three.js · Speicheranker `rex-1957.v1`

- **Referenz** · Klassische Zombie-Survival-Modi aus Call of Duty · späte 2000er, ergänzend taktische Raumverteidigung.
- **Bestand** · Solo im Bergkino Rex. Martin, Lara oder Diana führen, Wellen und Höllenhund Ted überstehen, den Strom einschalten und die Gondel rufen. Zwei Plätze für 30 Klassiker und 18 Ted-Spezialwaffen. Das Waffenlexikon zeigt die Modelle in allen vier Stufen und merkt sich Entdeckungen lokal. Der separate [Waffentest](ted-zombies/WAFFENTEST.md) bietet alle 192 Varianten, Zielbahnen, Zeitlupe und einen Vergleich von Rückstoss und Treffern ohne Eintrag in die Spielstatistik.
- **Gestaltungsziel** · Ego-Perspektive, düsteres Kinoprogramm mit Figur, Karte und Bestenliste. Runde, Punkte und Munition knapp halten. Räumliche Schritte, Projektor und sparsame Klaviermusik steigern die Anspannung.
- **Erhalten und prüfen** · Kinoebenen, Treppen, Stromzustand und Fluchtweg zusammen testen. Keine Gegner direkt im Sichtfeld erzeugen. Rekorde nicht als speicherbare laufende Runde ausgeben.

**Code** · [ted-zombies/](ted-zombies/) · [Arsenal und Abnahme](ted-zombies/ARSENAL.md) · `cinema.css`, `audio.js`, `game.js`, `grundriss.js`, `main.js`, `theater.js`, `arsenal.js`, `workbench.js`, `armory.js`, `archive.js`, `handling.js`, `range.js`, `range-ui.js` · **Mitbenutzt** `assets/cast/three.min.js`

<a id="spiel-teddy"></a>

### Call of Teddy: Diana’s Revenge

`teddy` · [callofteddy.html](callofteddy.html) · [Cover](assets/thumbnails/call-of-teddy.webp)

Missions-Ego-Shooter · Canvas 2D und separate Three.js-Mission · Speicheranker `callofteddy.`

- **Referenz** · Klassische Call-of-Duty-Kampagnen · 2000er, ergänzend Rückzug unter Gegenangriff.
- **Bestand** · Martin sichert Depot 17, stellt sich Diana und bringt General Teds Futterkoffer zurück. Die grüne Südtrasse führt an der Wache vorbei. Im gelben Wartungsgang verraten Schritte den Flankierer am Ausgang. Der Kofferstand liegt unter `callofteddy.case.v1`. [Terminal T.E.D.](terminal-ted.html) ist Mission 02 mit Bordpass, Futterkoffer und Rücklink. Ihre Module liegen in [assets/callofteddy/](assets/callofteddy/). Dort übernimmt `terminal.js` die Steuerung, ergänzt durch `terminal-view.js`, `terminal-cast.js`, `terminal-general.js`, `terminal-lobby.js`, `terminal-concourse.js`, `terminal-apron.js`, `terminal-light.js` und `terminal-radar.js`. Die Darstellung nutzt CSS in der HTML-Datei. Grafikoptionen liegen unter `ted.terminal.quality`.
- **Gestaltungsziel** · Wüstenhof und Einsatzkarte vor Missionsstart, danach Ego-Sicht mit knappen Phasenzielen, Munition und Richtungszeichen. Funk vor filmischer Musik. Den Streit ums Futter militärisch ernst nehmen.
- **Erhalten und prüfen** · Depot, Gegenangriff, Aufnahme und Rückgabe in Reihenfolge prüfen. Wechsel ins Terminal und zurück erhalten. Diese Mission bleibt vom separaten Last Boarding unterscheidbar. TED-AR und MIAU-7 haben [im Depot](tests/teddy-depot.test.cjs) und [im Terminal](tests/teddy-terminal.test.cjs) eigene Schussabstände. Die Munition wechselt erst beim Abschluss des Nachladens. [Rückwege](tests/teddy-routes.test.cjs), [Mehrfingereingabe und Waffenansichten](tests/teddy-controls-browser.py) sowie [beide Missionen ab Katalog](tests/teddy-browser.py) prüfen.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei

<a id="spiel-overlord"></a>

### Call of Teddy: Operation Overlord

`overlord` · [operation-overlord/index.html](operation-overlord/index.html) · [Cover](assets/thumbnails/operation-overlord.webp)

Historische Ego-Kampagne · Three.js · Speicheranker `overlord.campaign.v1`

- **Referenz** · Medal of Honor: Allied Assault, Call of Duty und Call of Duty 2 · frühe bis mittlere 2000er, ergänzend historische Einsatzberichte.
- **Bestand** · Martin landet mit General Ted am Omaha Beach und sucht den Trupp Linde. Missionsakten, Martins Tagebuch, Übungsplatz und Waffenübersicht begleiten die Kampagne. [Historie und Fiktion](operation-overlord/HISTORIE.md) auseinanderhalten.
- **Gestaltungsziel** · Zurückhaltende Feldakte von 1944, Karten, Ego-Kamera im Trupp und sparsame Zielhinweise. Brandung, Entfernungen, Rufe und getragene Musik vermitteln Gefahr. Verpflegungswitz in ruhigen Momenten.
- **Erhalten und prüfen** · Deckung, Landung, Truppwege und Checkpoints prüfen. General Ted braucht Weltkoordinaten und Bodenkontakt. Modulstart und lokale Fassung gemeinsam berücksichtigen. Zur separaten Modellansicht gehören `ted-preview.css`, `ted-preview.js` und `ted-preview.local.js` im Spielordner.

<details>
<summary>JavaScript und CSS in operation-overlord/ sowie gemeinsam genutzte Dateien</summary>

**Code** · [operation-overlord/](operation-overlord/) · `style.css`, `audio.js`, `campaign.js`, `cast.js`, `controls.js`, `crossing.js`, `cues.js`, `defence.js`, `dialogue.js`, `dossier.js`, `effects.js`, `fieldbook.js`, `flyover.js`, `game.js`, `game.local.js`, `hud.js`, `local-entry.js`, `map.js`, `media.js`, `missions.js`, `mouse.js`, `navigation.js`, `operations.js`, `renderer.js`, `squad.js`, `staging.js`, `ted-model.js`, `terrain.js`, `vehicle-models.js`, `weapon-models.js`, `weapons.js`, `weather.js`, `world.js` · **Mitbenutzt** `assets/cast/three.min.js`, `assets/audio/clips.js`, `last-boarding/mobility.js`, `last-boarding/feedback.js`, `last-boarding/foley.js`

</details>

<a id="spiel-max-pain"></a>

### MAX PAIN – Martins Montag

`max-pain` · [max-pain/index.html](max-pain/index.html) · [Cover](assets/thumbnails/max-pain.webp)

Third-Person-Action · Three.js · Speicheranker `nassfutter.maxpain.v1`

- **Referenz** · Max Payne 1 und 2 · Noir-Shooter der frühen 2000er, ergänzend Kriminalcomic.
- **Bestand** · Martin untersucht in Zürich das Verschwinden seines Burgers. Drei Akte mit elf Schauplätzen und dem spielbaren Albtraum. 26 Waffen, Zeitlupensprünge mit Bodenfeuer, Ermittlungsboard, alternative Wege, Comic- und Belegarchiv sowie drei Sonderakten. [Anleitung und Prüfstand](max-pain/README.md).
- **Gestaltungsziel** · Regennasse Strassen, harte Panels und Spielstände als Akten. Über die Schulter zielen, Zeitreserve und Munition am Rand. Gedämpfte Stadtmusik, gedehnte Schüsse und trockener Ernst beim Frühstücksdrama.
- **Erhalten und prüfen** · Beim Sprung in Wandnähe Kamera und Zielrichtung prüfen. Zeitlupe muss sauber auslaufen. Hinweise, Kapitelstände und optionale Funde nach dem Laden abgleichen. Bestehende Waffen- und Objektkennungen erhalten. Einfahrt des Zugs, Beobachtung, Abbruch und Vergleich mit aktiven Gegnern testen. Bei Änderungen an den 35 benannten Bereichen mit `tests/max-pain.architecture.cjs` die Durchgänge, Laufwege, Verkehrsflächen und Positionen der Hinweise überprüfen.

**Code** · [max-pain/](max-pain/) · `noir.css`, `actors.js`, `game.js`, `main.js`, `maps.js`, `sound.js`, `story.js`, `view.js`, [art/offline.js](max-pain/art/offline.js), [art/messages.js](max-pain/art/messages.js) · **Mitbenutzt** `assets/cast/three.min.js`, `assets/audio/clips.js`, `assets/audio/scene.js`, `last-boarding/foley.js`, `last-boarding/mobility.js`

<a id="spiel-boarding"></a>

### Call of Teddy: Last Boarding

`boarding` · [last-boarding/index.html](last-boarding/index.html) · [Cover](assets/thumbnails/last-boarding.webp)

Filmischer Militär-Ego-Shooter · Three.js · Speicheranker `ted.boarding.profile.2`

- **Referenz** · Moderne Militär-Shooter und Call-of-Duty-Kampagnen, insbesondere das Spielgefühl von Modern Warfare 2 (2009) · späte 2000er bis 2010er, ergänzend Flughafen-Thriller.
- **Bestand** · Martin folgt Diana und dem gestohlenen Koffer durch den Flughafen. General Ted bewegt sich im Einsatz mit. Zehn Abschnitte sind acht Flugbuchplätzen zugeordnet. Training, Werkstatt und Zeitrennen ergänzen die Kampagne. Die [Waffenübersicht](last-boarding/WAFFEN.md) zeigt 29 eigene 3D-Modelle, ihre stabilen IDs, Aufsätze und Feuermodi. Der [Terminalbericht](last-boarding/TERMINAL.md) zeigt Mündungsblitz, Rolltreppen und Materialien und erklärt die Trefferprüfung. Der [Spieltest](last-boarding/SPIELTEST.md) ergänzt die neue Ballistik, das Verhalten der Wachen, bewegliche Deckung und die Bedienung. Im [Immersionsmodus](last-boarding/IMMERSION.md) steuert man Martin während Diebstahl und Alarm. Die Evakuierung zählt sechs Ankünfte am Ausgang. Die [Schussvorschau](last-boarding/SCHUSS.md) zeigt den Verschluss, die Mündungsflamme und den Dämpferrauch in Werkstatt und Ego-Sicht.
- **Gestaltungsziel** · Moderne Abflugtafel mit Missionswahl und Ausrüstung, filmische Anfahrt, Ego-Sicht mit kurzem Funkziel und Karte auf Abruf. Flughafenansagen, Einsatzmusik und Teds übertriebene Gepäckkontrolle dosieren.
- **Erhalten und prüfen** · Flugbuchzuordnung und alternative Ereigniswege erhalten. Begleiter an Türen und Treppen sowie nach Kontrollpunktwechseln prüfen. Überspringen von Filmen darf keine Aktion vorwegnehmen.

<details>
<summary>JavaScript und CSS in last-boarding/ sowie gemeinsam genutzte Dateien</summary>

**Code** · [last-boarding/](last-boarding/) · `boarding.css`, `boarding94.css`, `campaign.css`, `cinema.css`, `direction.css`, `dispatch.css`, `equipment93.css`, `field.css`, `flight.css`, `gear.css`, `immersion.css`, `operation.css`, `action.js`, `airport-ai.js`, `airport.js`, `airside.js`, `annex.js`, `apron.js`, `arcade.js`, `atmosphere.js`, `ballistics.js`, `cast.js`, `concourse.js`, `contacts.js`, `convoy.js`, `crew-radio.js`, `departure.js`, `details.js`, `director.js`, `dispatch.js`, `effects96.js`, `feedback.js`, `field-events.js`, `field-radio.js`, `fixtures.js`, `flightbook.js`, `foley.js`, `foundry.js`, `gear.js`, `general.js`, `immersion.js`, `itinerary.js`, `life.js`, `light.js`, `lobby.js`, `maneuvers.js`, `mission.js`, `mobility.js`, `navigation.js`, `operation-radio.js`, `operation.js`, `outlines.js`, `pickups.js`, `presence.js`, `production.js`, `radar.js`, `radio.js`, `rooms.js`, `scenery94.js`, `sequence.js`, `setpieces.js`, `soundscape.js`, `soundtrack.js`, `squad.js`, `surfaces.js`, `team-radio.js`, `ted-ai.js`, `ted-radio.js`, `terminal-effects.js`, `training.js`, `view.js` · **Mitbenutzt** `assets/cast/three.min.js`

</details>

<a id="spiel-mortal-tedbat"></a>

### Mortal Tedbat

`mortal-tedbat` · [mortaltedbat.html](mortaltedbat.html) · [Cover](assets/thumbnails/mortal-tedbat.webp)

Duell-Kampfspiel · Canvas 2D · Speicheranker `mortaltedbat.`

- **Referenz** · Mortal Kombat II und Ultimate Mortal Kombat 3 · Automaten der 1990er, ergänzend Turnierleitern.
- **Bestand** · Ted, Martin, Diana und Lara treten mit eigenen Manövern an. [Version 3.1](docs/mortaltedbat.md) verbindet die englischen Onyx-Rufe und die deutschen Ansagen mit dem Rundenergebnis. Martins bestätigter Gluttritt zieht Feuer am Fuss. Normale Tritte lassen den Boden frei. Bei niedrigem Leben ändern sich Haltung, Musik und Publikum. Arcade, Einzelkampf, zwei Spieler, Training, Kombo-Prüfung und Überleben. Persönliche Gesten gehören zum Duell. Über Pause und «Konterübung» lassen sich Kopftritt, Feger, Wurf und Seitenwechsel in Zeitlupe üben. Beim Seitenwechsel nach der automatischen Drehung die Landung mit der Faust abfangen. Bei dieser Übung wechselt die Anlaufseite nach jedem gewerteten Versuch mit R oder RESET.
- **Gestaltungsziel** · Dunkler Automat mit digitalisiert wirkenden Kämpfern, Porträts, dramatischem Versus-Bild und Turnierleiter. Seitliche Arena, zwei Lebensbalken und Rundensignale. Eigene Ansagen, Trefferakzente und druckvolle Kampfmusik.
- **Erhalten und prüfen** · Eingabefolgen bei Seitenwechsel, Blockfenster, Trefferzonen, Rundenende und gleichzeitige lokale Eingaben prüfen. Persönliche Porträts und Musikeinstellungen bewahren. Kombos und Steuerung mit der [Anleitung](docs/mortaltedbat.md) abgleichen. Das lokale Prüfprotokoll für Sprecher, Kontaktzeiten und Effekte beachten.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei

<a id="spiel-ted-shooter"></a>

### TED ’EM UP

`ted-shooter` · [ted-shooter.html](ted-shooter.html) · [Cover](assets/thumbnails/ted-shooter.webp)

Weltraum-Arcade · Canvas 2D · Speicheranker `ted-feierabend-arcade-v1`

- **Referenz** · Horizontale Shoot ’em ups der Spielhallen der 1980er und 1990er.
- **Bestand** · In «Feierabend gestrichen» steuert Ted frei durchs Bild und feuert automatisch nach rechts. Er wechselt zwischen acht Waffen, weicht mit Boost aus und setzt Miau-Nova und Wut gegen Martin im Raketenstuhl und Diana im UFO ein. Lara funkt. Mission und Endlosmodus führen eigene Ranglisten pro Schwierigkeit unter `ted.arcade.`. Die Suche nach «Ted Invaders» zeigt zuerst den [gleichnamigen Formationsshooter](#spiel-ted-invaders) und danach diesen früheren Namensträger. «Ted Shooter» führt direkt zu TED ’EM UP.
- **Gestaltungsziel** · Seitliches Neon-Sternenfeld, Pilotenkarte und sofortiger Missionsstart. Kombo, Waffe, Bossleiste und Nova erkennbar halten. Pulsierende Musik und unterscheidbare Warn- und Schusstöne.
- **Flug und Boost** · WASD oder die Pfeiltasten bewegen Ted. Strg verlangsamt ihn für präzise Manöver. Auf dem Touchscreen steuert ein Daumen per Stick oder Ziehen, der andere löst Aktionen aus. Umschalt oder die Boost-Taste übernimmt die aktuelle Richtung, im Stillstand die letzte Bewegung und beim ersten Start ohne Eingabe die Richtung nach rechts. Der Boost dauert 0,19 s, schützt 0,30 s und lädt 2,8 s nach. Beim Ziehen bleibt Ted nach dem Boost am erreichten Punkt, bis sich der Finger wieder bewegt. Der Stick bleibt relativ.
- **Treffer** · Massgeblich ist der helle Kern mit Radius 18, 52 Einheiten unter Teds Position. Bewegliche Gegnergeschosse und Kern werden im selben Simulationsschritt verglichen. Ein türkiser Bogen zeigt die Seite eines knapp passierten Geschosses, ein roter Pfeil die Richtung eines Treffers. Ein Treffer hat Vorrang vor dem Ausweichbonus. Körperhaltung und Waffenrückstoss lassen Kern und Flugbahn unverändert.
- **Endlosmodus** · In Welle 6 kreuzen zwei Sturzflieger nacheinander die Bahn. Ein Späher deckt die verlassene Höhe. In Welle 7 lockt Ted den Laser auf eine Seite und wechselt die Höhe, sobald die Linie steht. Das Kanonenboot folgt der markierten Spur. Beide Verbände ersetzen den üblichen Auftakt. Sie starten erst, wenn genug Plätze frei sind und der vorige Boss oder Sonderauftrag abgeschlossen ist. Bleiben bis zum Boss bei Sekunde 28 höchstens sieben Sekunden, entfällt der verspätete Verband.
- **Erhalten und prüfen** · Die [Modelltests](tests/ted-shooter.test.cjs) prüfen unter anderem die Relativbewegung von Kern und Geschoss, die Haltung bei 30, 60 und 120 Bildern pro Sekunde und Ausweichwege in beiden Formaten. Die [Browserprüfung](tests/ted-shooter.browser.py) nutzt Chrome mit Tastatur und emuliertem Mehrfingereinsatz. Nova, Lesbarkeit bei voller Feuerkraft und getrennte Rekorde nach der Rückkehr über den Katalog prüfen.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei

<a id="spiel-metal-ted"></a>

### Metal Ted: Operation Nassfutter

`metal-ted` · [metal-ted.html](metal-ted.html) · [Cover](assets/thumbnails/metal-ted.webp)

Run and Gun · Canvas 2D · Speicheranker `metal-ted-v1`

- **Referenz** · Metal Slug und klassische Run-and-Gun-Spiele · 1990er, ergänzend Fahrzeugabschnitte.
- **Bestand** · Ted zieht für eine Dose gegen Martin, Diana und Lara los. Sieben Einsätze mit Leitern, Fahrzeugen, Waffeneinsatz und Bosskämpfen. Die Kampagne erlaubt direkte Missionswahl.
- **Gestaltungsziel** · Animierter militärischer Arcade-Titel mit Credits und Einsatzkarten. Seitliche Kamera mit Vorlauf, kompakte Munitions- und Punkteanzeige. Marschrhythmus, metallische Einschläge und übertriebene Explosionen für winzige Beute.
- **Erhalten und prüfen** · Laufen, Klettern und Feuern parallel prüfen. Sichtweite vor Fahrzeugwechseln und eigene Bossphasen sichern, alte Einsatzfortschritte erhalten.

**Code** · [metal-ted/](metal-ted/) · `campaign.css`, `app.js`, `audio.js`, `game.js`, `renderer.js`, `world.js`

<a id="spiel-tedoom"></a>

### TEDOOM: Hölle am Futternapf

`tedoom` · [tedoom.html](tedoom.html) · [Cover](assets/thumbnails/tedoom.webp)

Retro-Ego-Shooter · Canvas-Software-Raycaster · Speicheranker `tedoom.checkpoint.v5` · [Kampagne und Steuerung](tedoom/README.md) · [Prüfprotokoll](tedoom/TESTS.md)

- **Referenz** · DOOM (1993), DOOM II (1994) und The Ultimate DOOM (1995). Klassische Episoden, schnelle Seitwärtsbewegung und verschachtelte Schlüsselwege.
- **Bestand** · Ted erobert den Napf in drei Episoden mit je sieben regulären Missionen, einem Finale und einem versteckten Abstecher zurück auf den Hauptweg. Neun Waffen, 21 reguläre Gegnerrollen, elf benannte Zwischenbosse, drei persönliche Episodenbosse, Automap, fünf Schwierigkeitsstufen und optionaler Pistol Start.
- **Gestaltungsziel** · Episodenbilder zwischen Stahl, Rost und Lavastein. Die Waffe bleibt unten in der Mitte. Die feste Statusleiste zeigt Teds Gesicht, Leben, Rüstung, Waffen, Munition und drei Schlüsselfarben. Angriffe kündigen sich in Bild und Ton an.
- **Erhalten und prüfen** · Schlüssel, Relais, Aufzüge, Sichtlinien, Geheimwege und Finisher mit den [Modelltests](tests/tedoom.test.cjs) und im Spiel prüfen. Alte Kontrollpunkte 0, 1 und 2 führen nach E1M1, E2M1 und E3M3. Die ursprünglichen v4-Daten bleiben lesbar.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei

## Rätsel & Physik

<a id="spiel-feline-rider"></a>

### FELINE RIDER

`feline-rider` · [feline-rider/index.html](feline-rider/index.html) · [Cover](assets/thumbnails/feline-rider.webp) · **Neu im Katalog**

Die Kartonphysik · Zeichen- und Physikspiel · Canvas 2D · Speicheranker `nassfutter.feline-rider`

- **Referenz** · Die kurzen Bau- und Testzyklen der Flash-Zeichenspiele, insbesondere [Line Rider Beta 2](https://nunzioweb.com/games/line_rider/user-manual.htm).
- **Bestand** · Freies Blatt, acht Vorführungen, 15 Rätsel und vier freiwillige Meisterschaften. Bei «Katzenlift» entscheidet der Bogen vor der Feder über die erste Landung auf dem Balkon. Der gelbe Mittelgriff bleibt nach der Probefahrt zum Nachbiegen stehen. Die Laufrichtung der blauen und roten Linien bestimmt die tragende Seite. Rot gibt Schub. Grüne Skizzen sind durchlässig.
- **Gestaltungsziel** · Dunkelblaues Zeichenbrett mit feinem Punktraster, kontrastreichem Fadenkreuz und kleinen Werkzeugen. Beim Abspielen verschwindet das Raster. Ted sitzt mit seinem echten Gesicht aus CATGPT und dem Fischgrätenschal im offenen Versandkarton. Über Tempo, Aufprall und Sturz entscheiden Geometrie und Simulation.
- **Erhalten und prüfen** · [Anleitung und Abnahme](feline-rider/README.md). Federkontakt, Absprung und Kissenauflage im Einzelbild, beim Zurückspulen und nach Änderungen am Anlauf vergleichen. Zeichnen mit zwei Fingern unterbrechen, Galeriedaten und Offline-Datei prüfen.

**Code** · [feline-rider/](feline-rider/) · `style.css`, `crosshair.svg`, `physics.js`, `levels.js`, `ted-photos.js`, `art.js`, `audio.js`, `model.js`, `icons.js`, `editor.js`, `view.js`, `video.js`, `library.js`, `game.js`

<a id="spiel-meowsweeper"></a>

### MEOWSWEEPER

`meowsweeper` · [meowsweeper/index.html](meowsweeper/index.html) · [Cover](assets/thumbnails/meowsweeper.webp)

Logikspiel · DOM und CSS · Speicheranker `nassfutter.meowsweeper.v1`

- **Referenz** · Klassisches Windows Minesweeper · Desktop der 1990er, ergänzend lösbare Tagesrätsel.
- **Bestand** · Verdeckte Katzen mit Pfoten markieren und alle sicheren Felder öffnen. Klassisch, Ohne Raten, Kampagne und Tagesrätsel. Eine geweckte Katze fordert sofort Frühstück.
- **Gestaltungsziel** · Frontaler PC-Desktop mit Menüleiste, plastischen Tasten, Zähler, Uhr und reagierendem Ted. Dezente Klicks, ein Miau beim Fehler und höchstens leise Musik für konzentriertes Denken.
- **Erhalten und prüfen** · Ersten Klick, Markieren, Öffnen benachbarter Felder und langes Drücken unterscheiden. «Ohne Raten» mit dem Solver prüfen und unlösbare Starts klar melden.

**Code** · [meowsweeper/](meowsweeper/) · `pc.css`, `style.css`, `ted.css`, `tiles.css`, `campaign.js`, `engine.js`, `game.js`, `generator.js`, `input.js`, `pc.js`, `solver.js`, `sound.js`, `ted.js`, `tiles.js` · **Mitbenutzt** `assets/audio/bowl.js`

<a id="spiel-getting-over-ted"></a>

### Getting Over Ted

`getting-over-ted` · [getting-over-ted/index.html](getting-over-ted/index.html) · [Cover](assets/thumbnails/getting-over-ted.webp)

Physik-Kletterspiel · Three.js · Speicheranker `getting-over-ted.v2`

- **Referenz** · Getting Over It · späte 2010er, ergänzend Geschicklichkeits-Zeitläufe.
- **Bestand** · Ted steckt im Karton. Eine frei geführte Pfote greift, stützt und katapultiert ihn zum Bett. Aufstiege, Kartons und Rekorde bleiben erhalten. In jedem der drei Modi zählen zwei freiwillige Bestzeiten ab dem Verlassen der Startfläche. «Über den Dächern» führt von der Antenne über sieben Masten zur Schüssel, «Über den Grat» vom Sattel über sieben Kanten zum Schnee. Die Zeit erscheint erst bei der Ankunft. Tram und Eisrinne bleiben eigenständige Wege.
- **Gestaltungsziel** · Orthografische Seitenkamera am Berg, ruhiger Start mit Modus und Rekorden. Griffkontakt und Höhe nahe am Geschehen. Schaben, kurze Kommentare nach Stürzen, viel musikalischer Freiraum für den langen Rückweg.
- **Erhalten und prüfen** · Die Zeitstempel einer Geste bestimmen die Bewegung im 120-Hz-Takt. Die Kamera ändert den Eingabemassstab nicht. Langsames Ziehen weckt Ted, Abheben erlaubt das Neuansetzen, eine Bewegung nach oben löst den Griff. Pfotenkontakt, Last, Rutschen, Eis und echte Fallhöhe prüfen. Position, Schwung, Griff, Restschritt und angefangene Streckenzeit beim Fortsetzen im richtigen Modus erhalten. [Prüfprotokoll](getting-over-ted/PRUEFUNG.md)

**Code** · [getting-over-ted/](getting-over-ted/) · `style.css`, `ascent.js`, `crux.js`, `decor.js`, `game.js`, `model.js`, `mountain.js`, `pose.js`, `scenery.js`, `sound.js`, `ted.js`, `terrain.js`, `voices.js`, `world.js` · **Mitbenutzt** `assets/cast/three.min.js`, `tedple-run/ted.js`, `assets/ted-audio.js`, `assets/audio/clips.js`, `assets/audio/scene.js`

<a id="spiel-purrtal"></a>

### Purrtal – Die Dose ist eine Lüge

`purrtal` · [purrtal/index.html](purrtal/index.html) · [Cover](assets/thumbnails/purrtal.webp)

Räumliches Physikrätsel · Three.js · Speicheranker `purrtal.store.1`

- **Referenz** · Portal und Portal 2 · späte 2000er bis frühe 2010er, ergänzend Labor- und Echo-Rätsel.
- **Bestand** · Ted setzt zwei Klappen auf geeignete Keramik, transportiert Dosen und lenkt Licht. Echo-Ted, 36 Kammern, Versuchsakte, Nachtschicht und Tagesnapf erweitern das Institut. Im freien Labor ist der «Dritte Durchgang» freiwillig. Nach zwei Fallrunden führt die Wandklappe zum Landering. Der Versuch bleibt ohne Einfluss auf die Akte.
- **Gestaltungsziel** · Niedrige Ego-Sicht, sterile Versuchstafel mit Kammerwahl. Klappenfarben, Zielpunkt und Gerätezustand statt Lösungspfeilen. Trockene Institutsstimme, dezente Elektronik und klare Aktivierungstöne für die versprochene Dose.
- **Erhalten und prüfen** · Der Stick dosiert Sprünge, höherer Schwung bleibt erhalten. Die ganze Dose muss beim Schwenken, Ablegen und Stossen Platz haben. Impuls, Blickrichtung, Portalbild und Klang durch beide Klappen prüfen. Jede geänderte Kammer ab Start lösen, Zeit und Klappenzahl getrennt werten. [Prüfprotokoll](purrtal/PRUEFUNG-DURCHGANG.md)

**Code** · [purrtal/](purrtal/) · `style.css`, `art.js`, `campaign.js`, `dressing.js`, `ending.js`, `game.js`, `levels.js`, `machines.js`, `model.js`, `sound.js`, `ted.js`, `title.js`, `trials.js`, `voices.js`, `voices2.js`, `voices3.js`, `world.js` · **Mitbenutzt** `assets/cast/three.min.js`, `tedple-run/ted.js`

<a id="spiel-tedris"></a>

### Tedris

`tedris` · [tedris.html](tedris.html) · [Cover](assets/thumbnails/tedris.webp)

Fallblockrätsel · Canvas 2D · Speicheranker `tedris.`

- **Referenz** · Klassisches Tetris · 1980er bis frühe 1990er, ergänzend kurze Punktejagd.
- **Bestand** · Auf dem 10 × 15 Zellen grossen Neonfeld die Lücke für den nächsten Fotostein planen. Sieben Formen, Landekontur, Vorschau und ein Tausch pro Stein. Jeder dritte Fisch kann zusätzlich die unterste verbleibende Reihe abräumen. Neben drei Minuten und Endlos gibt es acht Aufträge mit je vier Ablagen und 60 Sekunden. Gold markiert die Zielreihen. Auf Doppelnapf, Viererfang und Pfotenwechsel folgen Zickzack, Schlüsselloch, Randarbeit, Brücke und Tiefenschacht.
- **Steuerung** · Kurz tippen dreht, seitlich ziehen schiebt. Langsam nach unten ziehen bringt einen Punkt pro manueller Reihe. Ein schneller Abwärtswisch über mehr als 1,65 Zellen in weniger als 320 ms legt sofort ab. Jede so zurückgelegte Reihe zählt insgesamt zwei Punkte. Die Geste endet beim Tauschen oder Einrasten. Tastatur und Bildschirmtasten bleiben unabhängig bedienbar.
- **Gestaltungsziel** · Am Automaten bei Nacht zeigt ein Lichtsaum die Drehrichtung. Die tragenden Kanten zeigen die verbleibende Zeit zum Korrigieren. Beim Abbau rutschen ganze Fotos und goldene Lücken mit ihrer Reihe nach. Von angeschnittenen Fotos bleiben Pfotenfelder. Reihenakkorde, Fischbonus und Teds Reaktion am Rand lassen die nächste Lücke sichtbar.
- **Erhalten und prüfen** · Wanddrehungen, 485 ms bis zum Einrasten mit höchstens zehn Rücksetzungen, getrennte Reihen und Fischbonus bei Zeitablauf. Die Auswahl liegt in `tedris.job`, die bisherigen Rekorde bleiben unter `tedris.high0`, `tedris.high1` und `tedris.high2.<Index>` getrennt. [Gesten](tests/tedris-input.test.cjs), [Spielfeld](tests/tedris-field.test.cjs), [Aufträge](tests/tedris-jobs.test.cjs) und [Browserabläufe](tests/tedris-jobs.browser.py) prüfen.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei

<a id="spiel-angry-ted"></a>

### Angry Ted

`angry-ted` · [angry-ted.html](angry-ted.html) · [Cover](assets/thumbnails/angry-ted.webp)

Schleuderspiel · Canvas 2D mit eingebettetem Matter.js · Speicheranker `angryTed.progress.v4` und `angryTed.muted`

- **Referenz** · Angry Birds · Klassische Schleuderspiele ab 2009.
- **Bestand** · Drei Schüsse pro Burg. In sechs Zimmern schützen zwei bis neun Laras Teds Zmorge. Karton, Holz und Glas tragen 24 Festungen mit insgesamt 118 Laras. Pfoten-Ted gibt Schub, Boom-Ted sprengt Stützen, Dreifach-Ted teilt sich und Stampf-Ted stürzt aufs Dach. Acht Level erlauben einen Wechsel der Startfolge.
- **Treffer und nächster Versuch** · Ein frontaler Schlag oder eine kippende Balkenspitze kann eine Stütze brechen. Ein Riss bleibt an der belasteten Stelle. Beim erneuten Zielen zeigt die gestrichelte Spur den letzten Flug samt Fähigkeit und erstem Kontakt. In der Pause lässt sie sich abschalten. Von der Spur bleibt nach dem Neustart nur die Einstellung `angryTed.showTrace` erhalten. [Anleitung und Schussprotokoll](planung/angry-ted/README.md)
- **Wertung** · Alle Laras umwerfen gewinnt. Das Schussziel für fünf Sterne liegt bei einem oder zwei Schüssen. Griff und Wippe sind freiwillig. Nach der letzten Lara im Finale öffnet sich der Futterautomat. Futterbeutel geben Zusatzpunkte.
- **Erhalten und prüfen** · Schleuderzug, Freigabe und Einsatz im Flug trennen. Der zweite Schuss richtet sich nach den verbliebenen Zielen. Späte Einstürze, V3-Archiv, bisherige Bestwerte und die feste Übersicht im Hochformat sind in den [Modelltests](tests/angry-ted.test.cjs) und im [Chrome-Test](tests/angry-ted.browser.py) abgedeckt. Die [Offline-Fassung](angry-ted.zip) enthält den Ton direkt in der HTML-Datei.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei · **Mitbenutzt** `assets/audio/clips.js`, `assets/audio/scene.js`

<a id="spiel-cut-the-burger"></a>

### Cut the Burger

`cut-the-burger` · [cut-the-burger.html](cut-the-burger.html) · [Cover](assets/thumbnails/cut-the-burger.webp)

Seil- und Schwungrätsel · Canvas 2D · Speicheranker `cutBurger.progress.v3`

- **Referenz** · Cut the Rope · frühe 2010er, ergänzend Pendelrätsel.
- **Bestand** · 40 Rätsel in sieben Welten. Ein Wisch trennt die Schnüre in Zugrichtung. Wie lange die zweite Schnur trägt, bestimmt den Schwung. Drei Pommes einsammeln, Ted ausweichen und Martin füttern. Nach dem ersten Sieg in «Der Küchenumweg» und «Die Pommesgabel» zeigt die Speisekarte je zwei freiwillige Wegstempel. Für die Goldene Schürze genügen weiterhin 120 Pommes.
- **Gestaltungsziel** · Frontaler Diner-Schaukasten mit Speisekarte als Auswahl. Am Schnittpunkt schnellen die Fasern auseinander. Auf Eis gleitet der Burger, die Feder streckt ihn in Flugrichtung. Martin beisst im Takt der lokalen Aufnahmen zu.
- **Erhalten und prüfen** · Der Wisch folgt der 120-Hz-Physik. Reduzierte Bewegung ändert die Treffer nicht. Bestzeiten und Abschlüsse mit null Pommes aus v1 bis v3 erhalten. Nur tatsächlich gespielte Wege mit drei Pommes in `routes` eintragen. [Eingabe, Spielstände und Abnahme](planung/cut-the-burger/ABNAHME.md)

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei · **Mitbenutzt** `assets/audio/bites.js`

<a id="spiel-teddlings"></a>

### Teddlings

`teddlings` · [teddlings.html](teddlings.html) · [Cover](assets/thumbnails/teddlings.webp)

Gruppen- und Wegerätsel · Canvas 2D · Speicheranker `teddlings.campaign`

- **Referenz** · Lemmings · frühe 1990er, ergänzend Aufgaben mit begrenztem Werkzeug.
- **Bestand** · Drei Lektionen und 30 Level in sechs Welten. Die Teds marschieren selbstständig. Gedrückt halten zeigt bei Sprung, Schirm und Grabung die erste Landung und mögliche Folgegefahr. Stehen mehrere Teds beieinander, pausiert die Auswahl für einen einzelnen Auftrag. V oder 8× startet den sicheren Vorlauf. Eine Eingabe beendet ihn, bei drohendem Verlust pausiert die Runde.
- **Gestaltungsziel** · Seitliche Pixel-Wohnung, Pfötchenschule und Raumwahl. Werkzeugvorrat, Rettungsquote und Zeit neben dem Weg. Baustellentakt, kurze Katzenrufe und leichte Marschmusik für den kollektiven Übermut.
- **Erhalten und prüfen** · Richtige Katze auch in Gruppen treffen. Ressourcen nur bei gültiger Aufgabe verbrauchen. Rettungsquote, letzte Ankunft und alte Bestwerte prüfen. Die [Zusatzaufgaben und Prüfwege](teddlings/README.md) am Lastenlift und bei der Frühstücksstaffel gelten nur für die laufende Runde.

**Code** · [teddlings/](teddlings/) · `campaign.css`, `campaign.js`, `levels.js`, `scenery.js` · **Mitbenutzt** `assets/audio/clips.js`, `assets/audio/scene.js`

<a id="spiel-where-is-my-nassfutter"></a>

### Where’s My Nassfutter?

`where-is-my-nassfutter` · [where-is-my-nassfutter.html](where-is-my-nassfutter.html) · [Cover](assets/thumbnails/where-is-my-nassfutter.webp)

Grab- und Flüssigkeitsrätsel · Canvas 2D · Speicheranker `nassfutter.progress.v1`

- **Referenz** · Where’s My Water? · frühe 2010er, ergänzend Schwerkraftlabyrinthe.
- **Bestand** · Von der Dose oben einen Weg für die Sauce in Teds Napf graben. 50 Rätsel in zehn Kapiteln, Sammelwertung und Garderobe. Martin verantwortet die fragwürdige Fütterungstechnik.
- **Gestaltungsziel** · Seitlicher Querschnitt, Kapitelwahl am Futterapparat. Füllstand, Sammelziele und Wiederholen frei halten. Gluckern, Napfklang und erwartungsvolle Musik, jeder verlorene Tropfen wird persönlich genommen.
- **Rohr und Napf** · Auf einer senkrechten Rasterlinie teilen sich zwei Zellen die Mündung. An jeder Seite endet der Ausfluss an der ersten festen Zelle. Ein Querstrich zeigt Rückstau, ein heller Pfeil die Fliessrichtung. Der Durchbruch löst einen Gluckser aus. Nur tatsächlich eingetroffene Sauce füllt Teds Napf.
- **Freiwillige Extras** · Nach dem ersten Sieg im jeweiligen Level bietet der Speiseplan eine Zusatzaufgabe an. In Level 6 zuerst eine Seitenrinne zum Napf graben, mindestens 60 Einheiten stauen und die Mündung freilegen. In Level 38 in einem Zug vom Napf zur Dose graben und loslassen. Beide Aufgaben verlangen drei Fischmarken. Die Erfolge stehen unter `challenges` im bisherigen Spielstand. Fischwertung, Freischaltungen und Garderobe bleiben unabhängig davon.
- **Erhalten und prüfen** · Die [Modelltests](tests/where-is-my-nassfutter.test.cjs) prüfen unter anderem Massenbilanz, alle 50 Leitfäden und Spielfortschritt bei 30, 60 und 120 Hz Anzeige. Der [Browsertest](tests/where-is-my-nassfutter.browser.py) prüft Grabgesten, Abbrüche, Rohrdarstellung und das Laden gespeicherter Erfolge.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei · **Mitbenutzt** `assets/audio/bowl.js`, `assets/audio/scene.js`

## Rennen & Sport

<a id="spiel-nassfutter-sports"></a>
### Nassfutter Sports

`nassfutter-sports` · [Spiel](nassfutter-sports/index.html) · [Cover](assets/thumbnails/nassfutter-sports.webp) · [Anleitung und Prüfstand](nassfutter-sports/README.md)

- **Referenz** · Wii Sports (2006) für kurze Gesten, leichte Zugänglichkeit und gemeinsames Spielen an einem Gerät. Eigene Sportplätze am See, eigene Modelle, Grafik und Musik.
- **Bestand** · Bowling, Tennis, Golf, Baseball und Boxen für zwei bis vier Personen. Solotraining, Rundenturniere, Tennisdoppel und Meisterschaft mit Stechen. Der [Platzkommentar](nassfutter-sports/SOUND.md) kombiniert kurze Sportausrufe mit eigenen trockenen Nachsätzen und 16 persönlichen Nachsätzen für zwölf Duelle. Die [Sprachsteuerung](nassfutter-sports/core/commentary.js) berücksichtigt den nächsten Einsatz. Die [Aufstellung](nassfutter-sports/tests/lineup.py) bleibt beim Sportwechsel erhalten. Beim Baseball laufen Feldspieler zum Ball und decken die Bases. Beim Bowling greift der Drall auf den letzten Metern stärker. Die [Steuerungsprüfung](nassfutter-sports/tests/controls.py) misst Ballwechsel, Eingabefenster und die Übereinstimmung von Start und Abwurf. Einstellungen und Figurenstatistiken unter `nfs.1.options` und `nfs.1.stats`.
- **Gestaltungsziel** · Schwung, Richtung und Treffmoment sollen die sichtbare Bewegung erklären. Die Spielerfelder bleiben bei gleichzeitigen Eingaben getrennt.
- **Erhalten und prüfen** · Übergaben, Wiederanlauf nach Rotation, Bonuswürfe, Unentschieden, Podest und Revanche. [Regeltests](nassfutter-sports/tests/rules.mjs) und [Browserprüfung](nassfutter-sports/tests/browser.py).

**Code** · [Einstieg](nassfutter-sports/main.js), `core/`, `characters/`, `ui/` und `sports/` · **Mitbenutzt** `assets/cast/`, `assets/fonts/` und die Modell- und Kopfbausteine aus `martin-und-ted/`.

<a id="spiel-trials-and-errors"></a>

### TRIALS & ERRORS

`trials-and-errors` · [trials-and-errors/index.html](trials-and-errors/index.html) · [Cover](assets/thumbnails/trials-and-errors.webp)

Motorrad-Trial · Three.js · Speicheranker `te.2.` · Archiv `te.1.`

- **Referenz** · Trials 2, Trials HD und Trials Evolution · späte 2000er bis frühe 2010er, ergänzend lokaler Zeitvergleich.
- **Bestand** · Martin, Diana, Lara und Ted balancieren auf sechs Motorrädern mit Gas, Bremse und Körperneigung. 48 Strecken mit je einer Sternaufgabe, 16 Verzweigungen, fünf Loopings, Karriere, Garage mit acht Extras und acht Lacken, Zeitrennen, Geist, lokaler Wettbewerb und Streckeneditor. Gold und Platin verlangen ab Strecke 02 eine kontrollierte Landung. Unter «Schnelles Spiel» gibt es acht [Fahrprüfungen](trials-and-errors/README.md#fahrprüfungen). Bei der Punktlandung zählt der erste Bodenkontakt mit anschliessender Zielankunft, beim Bremsfenster der erste stabile Halt nach dem Eis.
- **Gestaltungsziel** · Orthografische Seitenansicht mit Werkstatt als Menü. Zeit, Fehler und Checkpoint über der Linie. Motorlast, Reifen und Aufprall vor knapper Garagenmusik, Sturzkommentare erst nach dem Aufschlag.
- **Erhalten und prüfen** · Radkontakt und Rotationsmoment an Rampenkanten prüfen. Spur, Geräusch und Körperhaltung müssen zum belasteten Rad passen. Zeit erst bei Eingabe starten, sichere Wiedereinstiege, Editor-Testfahrt und erneutes Laden eigener Strecken sichern. Prüfungsrekorde unter `te.2.skills` getrennt von der Karriere führen.

**Code** · [trials-and-errors/](trials-and-errors/) · `classic/`, `courses.js`, `style.css`, `editor.js`, `game.js`, `physics.js`, `render.js`, `sound.js`, `tracks.js` · **Mitbenutzt** `assets/cast/three.min.js`

<a id="spiel-dianas-road-rage"></a>

### Diana’s Road Rage

`dianas-road-rage` · [dianas-road-rage/index.html](dianas-road-rage/index.html) · [Cover](assets/thumbnails/dianas-road-rage.webp)

Motorrad-Arcaderennen · Canvas und Three.js · Speicheranker `diana.rage.v2`

- **Referenz** · **Referenz noch zu bestätigen.** Aus Schweizer Strassentour, Verkehr und Rivalen abgeleitetes Arcade-Motorradrennen der 1980er/1990er. Super Hang-On für Kurvenfluss und Road Rash für Rivalität sind mögliche Vergleiche. Spielcheck (lokal unter `planung/spielcheck-2026-12-16/index.html`) und Code belegen keinen bestimmten Originaltitel.
- **Bestand** · Diana jagt durch Schweizer Orte, weicht Verkehr aus und setzt Gesten, Wheelie und Turbo ein. Karriere, Garage, Wiederholung, Duell und Wechsel zwischen Retro- und 3D-Ansicht gehören dazu.
- **Gestaltungsziel** · Blick hinter das Motorrad, Schweizer Tourkarte und Garage vor dem Rennen. Tempo, Kombo und Turbo ausserhalb der Ideallinie. Motoranstieg, Hupe und Radiotakt begleiten Dianas begrenzte Geduld mit Martin.
- **Erhalten und prüfen** · Kurven und freie Lücken in beiden Darstellungen gleich lesbar halten. Zweihandgesten, Kollision, Replay, Zweispielersteuerung und Übernahme aus Version 1 prüfen.

**Code** · [dianas-road-rage/](dianas-road-rage/) · `style.css`, `tour.css`, `cast3d.js`, `duel.js`, `game.js`, `heads.js`, `roadshow.js`, `traffic.js`, `visual.js`, `workshop.js`, `world.js` · **Mitbenutzt** `assets/cast/cinema.js`, `assets/audio/clips.js`, `assets/audio/scene.js`, `assets/cast/cues.js`, `assets/cast/three.min.js`

<a id="spiel-martin-kart"></a>

### Martin Kart

`martin-kart` · [martin-kart.html](martin-kart.html) · [Cover](assets/thumbnails/martin-kart.webp)

3D-Fun-Racer · eingebettetes Three.js · Speicheranker `martin-kart-v1`

- **Referenz** · Mario Kart 64 und Mario Kart: Double Dash · späte 1990er bis frühe 2000er, ergänzend Zeitfahren gegen den eigenen Geist.
- **Bestand** · Martin, Ted, Diana und Lara fahren um Pokale und Burger. Grand Prix mit vier Cups und 16 Strecken, Einzelrennen, Zeitfahren mit Geist und Battle. Lokales Spiel zu zweit.
- **Gestaltungsziel** · Farbenfrohe Verfolgeransicht. Animierte Fahrerwahl, drehbare Karts, Pokale und Streckenvorschau. Itemroulette, Runde und Position pro Bildhälfte. Motoren, Streckenmelodien und persönliche Siegerehrung.
- **Fahrweise** · Vor engen Kurven Gas lösen oder kurz bremsen, mit Tempo einlenken und die Drifttaste halten. Am Kurvenausgang ausrichten und lösen. Ein sauberer Ausgang gibt 0,36 Sekunden zusätzlichen Schub. Bei einem weiteren geladenen Drift in die Gegenrichtung innerhalb von 3,2 Sekunden wächst die Kombo. 50 ccm verzeiht weite Linien, 100 und 150 ccm verlangen mehr Kurvenkontrolle.
- **Turbos** · Jeder Schub läuft ab dem Auslösen. Die stärkste aktive Quelle bestimmt Tempolimit, Flamme und Kamerawirkung. Bei gleicher Stärke gilt die feste Reihenfolge in `BOOSTS`. Ein schwächeres Feld leuchtet beim Überfahren auf. Bleibt nach dem stärkeren Schub noch Zeit, wirkt der schwächere für den Rest weiter. Der Wechsel löst keinen zweiten Startimpuls aus. Bremse, Treffer mit Dreher, Bergung und rote Ampel beenden alle Schübe. Eine Pause hält die Zeiten an.
- **Absprung und Landung** · Auf Chefetage, Katzenbaum und Planet Katzenminze darf das Kart die 72 km/h noch auf den orangefarbenen Pfeilen erreichen. Der Lichtimpuls läuft beim Absprung in Fahrtrichtung. Bei reduzierter Bewegung leuchtet die Fläche kurz als Ganzes. Auf Airlines gelten 90 km/h an der Temposchleuse und am Feld. Die Durchfahrt zählt erst nach Einfahrt, Mittelteil und Ausfahrt. Nach dem Absprung die Drifttaste erneut antippen. Auf Touch steht während des Zeitfensters «TRICK» auf der Taste. Das Fahrwerk federt beim Aufsetzen ein. Nur ein angenommener Trick-Turbo gibt den Akkord und die Meldung für den jeweiligen Fahrer. Wer beim Aufsetzen bremst, behält die Luftfigur ohne den Schub von 0,82 Sekunden.
- **Wiederholung und Geist** · `_record` und `replayAt` halten die Drehstrecke von Lufttrick und Treffer, den Abbruchzeitpunkt und den wirksamen Turbo für die Zielwiederholung fest. Die Wiedergabe wertet keine Manöver erneut. Der Zeitfahrgeist behält vier Zahlen pro Zehntelsekunde. Bestzeiten und Geister unter `bestKey` mit `:handling6` bleiben gültig. Ohne aktuelle Zeit benutzt das Spiel weiterhin `previousKey` für die frühere Zeit und den dazu passenden Geist.
- **Strecken** · Drei markierte Abschnitte pro Kurs. Die grüne Spur gibt Schub. Abseits wirken je nach Abschnitt Seitenwind, Rutschen oder Bremswirkung. Einer der drei Abschnitte wechselt je nach Runde der Spitze. Ein fahrendes Kart in der Zone oder unmittelbar davor verzögert den Wechsel für alle. Die gelben Abkürzungen bleiben eigenständige Wege.
- **Erhalten und prüfen** · Runden nur nach richtiger Durchfahrt zählen. Drift, Items, Geist und geteilte Ansicht getrennt testen. Beide Fahrer brauchen dieselbe Übersicht. Mit `node tests/martin-kart.test.cjs --classes --balance` die Fahrklassen sowie Linienwahl, Drift und Dauergas vergleichen. Der automatisierte Vergleich benutzt für beide Fahrweisen die eingebaute Lenklogik. Für Menüs, Cups, 3D, Touch und alte Spielstände `python tests/martin-kart.browser.py` mit Playwright und Chrome ausführen. Die Fahrprobe mit Martin und Seed 1731 prüft zusätzlich die Übergänge im Trick-Highlight, die Annahme des Landebonus und die Turbostärke bei Überlappungen.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei

<a id="spiel-teds-pro-skater"></a>

### Ted’s Pro Skater

`teds-pro-skater` · [teds-pro-skater.html](teds-pro-skater.html) · [Cover](assets/thumbnails/teds-pro-skater.webp)

Trick- und Kombo-Skaten · Canvas 2D · Speicheranker `teds-pro-skater-v3`

- **Referenz** · Tony Hawk’s Pro Skater 1 und 2 · um 2000, ergänzend Skatevideos und Punkhefte.
- **Bestand** · Ted, Martin, Diana und Lara haben eigene Tricks. Drei-Minuten-Session, freies Fahren und Trickschule führen durch Burgerhof, Chefetage, Ted Airlines, Zürich HB und Berner Freibad. Die Trickfolge läuft automatisch oder lässt sich mit Umschalt + Richtung + Tricktaste bzw. durch Wischen auf der Tricktaste direkt wählen.
- **Rail und Ausfahrt** · C oder LINE fängt die Rail im Sinkflug und wechselt auf ihr den Grindstil. Bleiben bei einem gültigen Wechsel weniger als 24 cm und höchstens 80 ms, merkt das Spiel stattdessen den Manual für die Landung vor. Ein Ollie hebt die Vormerkung auf. Auch während der kurzen Kulanzzeit nach der Kante behält der Absprung die Bewegung entlang der Rail bei.
- **Freiwillige Linien** · «Letzter Zug» in Zürich verlangt nach dem Dosenflip und 300 cm auf der HB-Rail einen aktiven Absprung, einen gefangenen Grab und sauberes Ausrollen. Für «Trockene Füsse» in Bern mit Sofakanten-Grab aufs Sprungbrett, mit Dosenflip übers Becken, 80 cm auf der Rand-Rail grinden und im Manual weiterfahren. Jede Folge zählt erst in einer gesicherten Kombo. Sie bringt keine Zusatzpunkte und bleibt von den 18 bisherigen Aufgaben getrennt.
- **Gestaltungsziel** · Seitlich folgende Kamera, ausgeschnittene Skaterporträts und raue Typografie. Zeit, Trickfolge und Multiplikator oberhalb der Landung. Rollen, Rail-Sound und Punkrhythmus für die gestrichene Feierabendpause.
- **Erhalten und prüfen** · Tempo, zurückgelegte Strecke und unterschiedliche Übergänge belohnen. Aufladen verlängert die Kombo nicht, wiederholte Tricks an derselben Stelle verlieren an Wert. Mit [Eingabefolgen](tests/teds-pro-skater.test.cjs) Standtricks, fahrende Goldroute, Sturz und Zeitende prüfen. Im [Browsertest](tests/teds-pro-skater.browser.py) die geladene Anfahrt mit Tastatur und Touch bei simulierten 30, 60 und 120 Hz vergleichen. Frühere Rekorde in `best` getrennt von `lineBest` anzeigen.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei

## Strategie & Simulation

<a id="spiel-motherlode"></a>

### Motherlode – Operation Thunfisch

`motherlode` · [motherlode/index.html](motherlode/index.html) · [Cover](assets/thumbnails/motherlode.webp)

Bergbau und Wirtschaft · Canvas 2D · Speicheranker `nassfutter.motherlode`

- **Referenz** · Motherload von XGen Studios (2004) · industrielles Flashgame, ergänzend Rohstoffhandel. Die Schreibweise des eigenen Titels bleibt Motherlode.
- **Bestand** · Martin bohrt mit drei Fahrzeugen in den Alpen, fliegt zurück, verkauft Rohstoffe bei Ted und rüstet auf. «Direkt hoch» schätzt den Dieselbedarf nach Ladung, Falltempo und Antrieb. Seitliche Adern erfordern den Rückweg zum Schacht. Drei Speicherplätze, Fahrzeughandbuch und Rohstofflexikon.
- **Gestaltungsziel** · Seitlicher Erdquerschnitt, Expeditionsmenü und mechanische Werkstatt. Tiefe, Tank und Laderaum als Instrumente. Bohrlast, Düsen und leiser Industriebeat unter dem Funk. Ted rechnet am liebsten in Fisch.
- **Erhalten und prüfen** · Den vollen Rückflug aus dem freien Fall und über den Quergang testen. Bohrkopf, Bruchspur und Ton müssen zum getroffenen Block passen. Verkauf, Tanken und Aufrüstung korrekt bilanzieren. Beim Laden Schacht, Weltzustand und Fahrzeug gemeinsam wiederherstellen.

**Code** · [motherlode/](motherlode/) · `style.css`, `app.js`, `art.js`, `content.js`, `engine.js`, `physics.js`, `radio.js`, `save.js`, `sound.js`, `ui.js`, `world.js`

<a id="spiel-tedagotchi"></a>

### Tedagotchi

`tedagotchi` · [tedagotchi/index.html](tedagotchi/index.html) · [Cover](assets/thumbnails/tedagotchi.webp)

Haustiersimulation · Pixelgrafik auf Canvas · Speicheranker `tedagotchi.save.v3`

- **Referenz** · Klassisches Tamagotchi · elektronische Haustiere der 1990er, ergänzend WG-Sammelalbum.
- **Bestand** · Die vier Bedürfnisse, Bindung und die fünf Minispiele bleiben erhalten. Über «Pflege» sind Fell, Katzenklo, Gesundheit und Erziehung erreichbar. Das WG-Buch hilft bei der Entscheidung, ob Ted schon gefressen hat. Wiederholtes Spielen, Füttern oder Kraulen prägen Chaos-Ted, Gourmet-Ted oder Schmuse-Ted.
- **Zeit und Erholung** · Ab 20 Uhr Ortszeit ist zusätzlich zum Nickerchen von 20 Sekunden Nachtschlaf bis 07 Uhr möglich. Zwei Bedürfnisse unter 20 lösen nach zwei aktiven Minuten Krankheit aus. Kostenloser Tierarztbesuch, Ruhe und Versorgung helfen. Offline sinken die Werte für höchstens acht wache Stunden und nur bis zur Schwelle 20. Abwesenheit allein löst keine Krankheit aus.
- **Gestaltungsziel** · Frontale Handkonsole mit Zimmeransicht, Pflegeknöpfen und kleinen Statusbalken. Ruhiges Blinzeln, Schnurren, kurze Bestätigungsmelodien und zurückhaltende Musik.
- **Erhalten und prüfen** · Mit [Modelltests](tests/tedagotchi.test.cjs) die Übernahme von v1 und v2, Schlaf über den Datumswechsel, wiederholtes Laden, Uhrsprünge und Sicherung prüfen. Alte Stände bleiben erhalten. Ein Tipp darf nur eine Pflegeaktion auslösen.

**Code** · [tedagotchi/](tedagotchi/) · `style.css`, `game.js`, `model.js`, `pixel.js` · **Mitbenutzt** `assets/ted-audio.js`

<a id="spiel-nintenteds"></a>

### NINTENTEDS

`nintenteds` · [nintenteds/index.html](nintenteds/index.html) · [Cover](assets/thumbnails/nintenteds.webp)

Virtuelles Haustier · 3D mit Three.js und WebGL 2 · Speicheranker `nintenteds.save.v2` und IndexedDB `nintenteds.album`

- **Referenz** · Virtuelle Haustiere der Handheld-Ära um 2005. Die direkte Berührung aus dem Spielprinzip von Nintendogs trifft auf den Kater der Nassfutter Studios. Aussehen und Körpersprache folgen den [CATGPT-Fotos](nintenteds/TED_REFERENCE.md).
- **Bestand** · Ted in seiner Wohnung und im Garten besuchen, am Kinn kraulen, füttern, mit Spielzeug locken und fotografieren. Vertrauen, Lieblingsplätze, gelernte Tricks und eingerichtete Möbel bleiben lokal erhalten. [Anleitung](nintenteds/README.md) und [Prüfstand](nintenteds/PLAN.md) unterscheiden den spielbaren Umfang von offenen Arbeiten.
- **Gestaltungsziel** · Der Blick folgt dem Finger vor dem Kopf. Die Reaktion auf Berührung zeigt sich an den Lidern, der Haltung und dem [Schnurren](nintenteds/AUDIO.md). Die Kamera lässt Platz für das Gesicht.
- **Erhalten und prüfen** · Die Geste auf Ted vom Drehen der Kamera abgrenzen. Die Wege von erhöhten Schlafplätzen bis zum Napf nach einer Umstellung prüfen. Album und Spielstand gemeinsam exportieren und in einem leeren Testprofil wieder laden.

**Code** · [nintenteds/](nintenteds/) · `main.js`, `style.css`, [Figur](nintenteds/ted/model.js), [Wohnung](nintenteds/rooms/world.js), [Spielzeug](nintenteds/toys/play.js), [Ton](nintenteds/core/audio.js), [Speicher](nintenteds/core/storage.js) · **Mitbenutzt** `assets/cast/three.min.js`

<a id="spiel-talking-ted"></a>

### TALKING TED

`talking-ted` · [talking-ted/index.html](talking-ted/index.html) · [Cover](assets/thumbnails/talking-ted.webp) · **Neu im Katalog**

Der Herr im Sessel · interaktives Haustier auf Canvas · Speicheranker `talking-ted.settings.v1`

- **Referenz** · Talking-Pet-Spiele der frühen Android-Jahre. Ted entscheidet selbst, wie viel Nähe er möchte. Ein Besuch braucht weder Zeitlimit noch Punktestand.
- **Bestand** · Ted kraulen, den Ball direkt werfen oder auf die blaue Trockenfutterbox, den orangen Nassfutterbeutel und die Näpfe tippen. Das Haus oben rechts öffnet die Raumwahl mit Wohnzimmer, Schlafzimmer, Balkon und Sofa. Auch die Lampe und das Menü führen ans Bett. Box, Beutel und Zungenschläge haben eigene Klänge. Ted knetet die Decke, dreht sich vor dem Schlafen zweimal und wacht auf Berührung auf. Bei längeren Anrufen wechselt der Hörer die Pfote. Über JA und NEIN lässt «Entscheiden» Ted kurz überlegen und eine von 50 Antworten geben. Die Sprechblase wählt einen der 282 Sprüche, auch im Gespräch. Die drei Punkte öffnen weitere Aktionen. Das Telefon funktioniert auch ohne Mikrofon. J und N oder die beiden Antworttasten geben kurze Antworten, ab 550 Millisekunden wählt Ted eine längere Variante. Im Sessel spielt ein zweiter Tipp während der Aufnahme oder eine Sprechpause den Satz lokal ab. Die gleiche Taste stoppt die Wiedergabe. Gesprochene feste Antworten verwenden die vorbereitete deutsche E2-Stimme.
- **Gestaltungsziel** · Warme Wohnzimmerbeleuchtung, dichtes graublaues Fell, prüfender Blick und ein roter Hörer am Ohr. Das Gesicht frei halten. Teds Geduld zeigt sich am Abstand, den er selbst wählt.
- **Erhalten und prüfen** · Telefon abheben, auflegen und sofort wieder anrufen. Kurze, gehaltene und abgebrochene Eingaben auch im Gespräch prüfen. Mikrofon nur nach bewusster Freigabe öffnen, beim Verlassen beenden und bei Ablehnung weiterspielen. Fokuswechsel beim Berechtigungsdialog, Pegelanzeige und den dreisekündigen Test in den Einstellungen prüfen. Einstellungen separat speichern. [Offline-ZIP](talking-ted.zip) über die Spieleinstellungen laden und entpackt mit dem lokalen Einstieg testen.

**Code** · [talking-ted/](talking-ted/) · `style.css`, `lines.js`, `audio.js`, `motion.js`, `cat.js`, `room.js`, `ball.js`, `life.js`, `ui.js`, `game.js` · **Mitbenutzt** `flappy-ted/art/lilita.woff2` und `flappy-ted/art/nunito.woff2`

<a id="spiel-ladder"></a>

### Corporate Ladder

`ladder` · [corporate-ladder/index.html](corporate-ladder/index.html) · Karten-URL `corporate-ladder/` · [Cover](assets/thumbnails/corporate-ladder.webp)

Büro-Inkrementalspiel · DOM und CSS · Speicheranker `corporate-ladder.save.v1`

- **Referenz** · **Referenz noch zu bestätigen.** Die Selbstbezeichnung «The Office Incremental», Produktion, Automatisierung und Prestige belegen die Idle-Tradition der 2010er. Cookie Clicker eignet sich als Vergleich für Wachstum, ein konkretes Vorbild ist offen.
- **Bestand** · Vom ersten Bürojob zu Personal, Aufträgen, Abteilungen und Fähigkeiten. Wiederholte Arbeitstage, Karriere und Prestige verändern die Produktion. Der Feierabend wird zum Unternehmensziel.
- **Gestaltungsziel** · Frontaler Büroarbeitsplatz mit Navigation zu Auftragsbrett und Karriere. Geld, Produktionsrate und nächstes Angebot priorisieren. Papier und Tastatur als Feedback, Musik dezent. Beförderungen mit trockener Bürosatire quittieren.
- **Erhalten und prüfen** · Manuelle und automatisierte Erträge getrennt nachrechnen. Neustart eines Arbeitstags, dauerhafte Punkte, Sicherung und konkurrierende Tabs prüfen. Keine unbestätigte persönliche Hauptfigur ergänzen.

**Code** · [corporate-ladder/](corporate-ladder/) · JavaScript und CSS in der HTML-Datei · **Mitbenutzt** `assets/audio/office.js`, `assets/audio/scene.js`

<a id="spiel-ted-wars"></a>

### Ted Wars

`ted-wars` · [ted-wars.html](ted-wars.html) · [Cover](assets/thumbnails/ted-wars.webp)

Rundenbasierte Artillerie · Canvas 2D · Speicheranker `ted-wars-settings-v1`

- **Referenz** · Worms 2 (1997), Worms Armageddon (1999) und Worms World Party (2001) für rundenbasierte Artillerie, Wind, freie Landschaftszerstörung und lokale Teams. Eigene Figuren, Spielpläne, Werkzeuge, Sounds und Gestaltung.
- **Bestand** · Ted und Lara gegen Martin und Diana bilden die Standardbesetzung. Die Teamverwaltung erlaubt Varianten, Rufnamen und Ausrüstung für zwei bis vier lokale Teams. Schnelles KI-Gefecht, Training mit 52 Waffen, lokale Serien und 30 Missionen in sechs Kapiteln. 15 Themenwelten mit Seed, die alte Insel und ein Editor für eigene Karten.
- **Steuerung** · Laufen mit A und D, springen mit Enter, Pfeile oder Maus zum Zielen, Leertaste zum Aufladen, E für den Koffer und M für die Übersicht. Auf Touchscreens die Stärke am Regler wählen, Zielpunkte antippen und bestätigen. Beim Burger den Stick oder die Pfeiltasten bis zum Einschlag oder Ablauf halten. Seil und Jetpack haben eigene Richtungstasten. Die [Anleitung](ted-wars/README.md) erklärt Sonderaktionen, Missionen, Karten und Speicherung.
- **Erhalten und prüfen** · Krater, Seilanker, Sichtlinien, Deckung und Figurenstand verwenden die aktuelle Maske. Erst nach Abschluss der Aktion werten. Modus, Ton und weitere Optionen bleiben unter `ted-wars-settings-v1`. Kampagne, Teams, Regeln und Karten haben eigene Schlüssel.

**Code** · [Einstieg und Simulation](ted-wars.html) · [Welten und Teams](ted-wars/world.js) · [Missionen](ted-wars/campaign.js) · [Einsatzheft](ted-wars/desk.js) · [Grafik](ted-wars/art.js) · [Wiederholung](ted-wars/replay.js) · [Menüstil](ted-wars/party.css)

<a id="spiel-the-last-can"></a>

### THE LAST CAN

`the-last-can` · [Spiel](the-last-can/index.html) · [Cover](assets/thumbnails/the-last-can.webp) · [Anleitung](the-last-can/README.md)

Survival Roguelite · Strategie & Simulation · Canvas 2D in Schrägprojektion · Speicheranker `nassfutter.the-last-can.v2`

- **Referenz** · Eigenständiger Survival-Defense-Entwurf mit automatischem Feuer, Ausrüstungswahl und aktivem Festungsbau.
- **Bestand** · Martin, Diana, Lara oder General Ted schützen den Kern auf sechs Karten. Nach 50 Wellen kann die Gruppe im Endlosmodus weiterspielen. Goldene Dosen finanzieren Forschung und Freischaltungen.
- **Erhalten und prüfen** · Bauplatz, Strombilanz, Rettungspunkt, Einmalbuchung und den Übergang zu Welle 51 mit den [Prüfungen](the-last-can/tests/) abgleichen. Messgrenzen unter [Balancing](the-last-can/BALANCING.md).

**Code** · [Einstieg](the-last-can/main.js) · [Simulation](the-last-can/engine.js) · [Darstellung](the-last-can/renderer.js)

<a id="spiel-ted-defense"></a>

### Ted vs. Staubsauger

`ted-defense` · [ted-defense.html](ted-defense.html) · [Cover](assets/thumbnails/ted-defense.webp)

Spurverteidigung · Canvas 2D · Speicheranker `tedDefense.`

- **Referenz** · Plants vs. Zombies (2009) · frühe Cartoon-Strategiespiele, ergänzend taktische Wellenplanung.
- **Bestand** · Martin oder Diana verteidigen Teds Napf vor Staubsaugern. Verteidiger auswählen und platzieren, Wellen planen und auslösen. Die Kampagne umfasst 40 Einsätze. Hinzu kommen unter anderem Minispiele und ein Überlebensmodus. Lara räumt auf.
- **Gestaltungsziel** · Leicht erhöhte, feste Sicht auf das interaktive Comic-Wohnzimmer. Revierkarte im Menü, lebendige Verteidiger, Kosten und Bereitschaft auf Auswahlkarten, Wellen sichtbar. Verspielte Musik weicht dem nahenden Sauger.
- **Erhalten und prüfen** · Vom Aufbau bis zur letzten Welle prüfen. Kosten nur bei gültigem Platz abziehen. Vorschau, tatsächlich angegriffene Reihe, Kampagnenfreigaben und ältere Spielstände abgleichen.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei

<a id="spiel-paws-please"></a>

### Paws, Please

`paws-please` · [paws-please.html](paws-please.html) · [Cover](assets/thumbnails/paws-please.webp)

Dokumentenprüfung · Canvas und DOM · Speicheranker `pawsPlease.best.v1` und `pawsPlease.muted`

- **Referenz** · Papers, Please · Indie-Spiele der frühen 2010er, ergänzend Schreibtischrätsel.
- **Bestand** · Am Nordposten Pässe, Deklarationen und Taschen vergleichen. Zwölf Kontrollen aus 54 Akten in drei Regelstufen, 180 Sekunden aktive Prüfzeit oder eine Schicht ohne Zeitdruck. Der markierte Passwert bleibt beim Wechsel zur Tasche sichtbar. Bei der Wiederkehr verweist die frühere Nummer auf die Aktenablage.
- **Gestaltungsziel** · Frontales Schalterfenster und Arbeitstisch, Schichtbeginn als Dienstanweisung. Regelblatt, Fund und Entscheid nebeneinander. Papier, Stimmen, Stempel und tiefer wiederkehrender Musiktakt tragen die Bürokratie.
- **Erhalten und prüfen** · Immer nach den aktuell angezeigten Regeln werten. Jede Entscheidung muss mit sichtbaren Belegen begründbar sein. Neutrale Nummern und Begrüssungen, verschlossene Taschen und die einmalige Buchung prüfen. Holz, Papier und Tinte folgen dem sichtbaren Kontakt. [Prüfprotokoll Nordposten](docs/paws-please.md).

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei · **Mitbenutzt** `assets/audio/clips.js`, `assets/audio/paws-lines.js`

<a id="spiel-age-of-ted"></a>

### Age of Ted

`age-of-ted` · [age-of-ted.html](age-of-ted.html) · [Cover](assets/thumbnails/age-of-ted.webp)

Echtzeitstrategie · Canvas 2D · Speicheranker `ageOfTed.progress.v1`

- **Referenz** · Age of War 1 für das kleine Befehlsmenü oben rechts und die Untermenüs. Age of War 2 für den Ausbau über sieben Epochen.
- **Bestand** · Martin, Diana und Lara kämpfen gegen Teds Katzenarmee. Einheiten produzieren, forschen, Spezialangriffe einsetzen und durch sieben Epochen aufsteigen. Kampagne, Einzelgefecht und Überleben für einen letzten Snack.
- **Bedienung** · «Trupps» rekrutiert. Direkt daneben öffnet «Forschung» alle sieben Trainings, die Futterküche und die Feldstudien. Ein weiterer Klick kauft eine Stufe. Langes Berühren zeigt die Wirkung an. «Zurück» oder Esc schliesst die Auswahl. Zum Bauen ein freies Plus am Lager und die Besatzung antippen oder über «Türme» das Geschütz und dann den Platz wählen. Verkauf, zusätzliche Plätze und Epochenwechsel bleiben auf der ersten Ebene.
- **Gestaltungsziel** · Das abgerundete Holzschild lässt das Schlachtfeld beim Kauf sichtbar. Gold und EP stehen links oben, die Ausbildung in der Mitte und der Spezialangriff in Griffweite. Ausrüstung, Angriff und Geschoss passen zur Epoche der einzelnen Figur oder Turmbesatzung. Frühere Trupps behalten ihre Waffen. Zeitalterbild, Lexikon und epochenspezifische Musik bleiben erhalten.
- **Erhalten und prüfen** · Neubau, Verstärkung und Rückgabe getrennt ausweisen. Beide Bauwege, Abbruch, Kamerarückkehr, Produktion, Epochenwechsel und Basiszerstörung bei laufendem Kampf prüfen. Freischaltungen, Musikauswahl und eigene Audiodaten getrennt erhalten.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei

## Abenteuer & Story

<a id="spiel-martin-und-ted"></a>

### MARTIN & TED – Die Jagd nach der goldenen Dose

`martin-und-ted` · [martin-und-ted/index.html](martin-und-ted/index.html) · [Cover](assets/thumbnails/martin-und-ted.webp)

3D-Sammelabenteuer · Three.js · Speicheranker `tedland.v1.`

- **Referenz** · Banjo-Kazooie (1998), Banjo-Tooie (2000) und klassische dreidimensionale Collectathons der N64-Ära.
- **Bestand** · Martin trägt Ted im Rucksack. Von TEDLAND aus führen acht Tore zu je 13 Dosen, einer Gebäudeprüfung, einem verborgenen Bewohner und einer eigenen Bossarena. Trennen und vereinen, Fischli werfen, Blöcke schieben und Post zwischen Welten zustellen. Das Album zählt 1032 Funde. [Anleitung und Prüfstand](martin-und-ted/README.md).
- **Gestaltungsziel** · Bewegliche Verfolgerkamera, bunte Parkkulisse, Abenteuerwahl mit drei Plätzen und Reisealbum. Sammelzähler und aktiven Trick kurz einblenden. Weltmotive, Fundmelodien und versetzte Jubelgesten für die ungleiche Arbeitsteilung.
- **Erhalten und prüfen** · Kamera hinter Hindernissen, getrennte Figuren auf Schaltern und sicheres Wiedervereinen prüfen. Beim Laden Weltzugänge, Tricks und bereits gezählte Funde erhalten.

Die 3D-Köpfe von Martin, Ted, Diana und Lara tragen die vier Originalporträts. Im Titelgarten lässt sich Ted per Klick auf seinen Kopf, Antippen oder K kraulen. Der Figurenvergleich (lokal unter `planung/martin-und-ted/index.html#ted`) zeigt seine Reaktionen und die vier Rollen mit und ohne Fototextur.

**Code** · [martin-und-ted/](martin-und-ted/) · `style.css`, `adventure.js`, `journeys.js`, `arenas.js`, `expedition-art.js`, `arcade.js`, `atlas.js`, `course.js`, `diorama.js`, `game.js`, `interface.js`, `models.js`, `ted.js`, `faces.js`, `portraits-offline.js`, `rooms.js`, `scenery.js`, `sound.js`, `stage.js` · **Mitbenutzt** `assets/cast/three.min.js`, `assets/audio/clips.js`, `assets/audio/scene.js`, `last-boarding/mobility.js`

<a id="spiel-lara-die-verlorene-dose"></a>

### LARA – DIE VERLORENE DOSE

`lara-die-verlorene-dose` · [lara-die-verlorene-dose/index.html](lara-die-verlorene-dose/index.html) · [Cover](assets/thumbnails/lara-die-verlorene-dose.webp)

3D-Action-Adventure · Three.js · Speicheranker `lara.dose.v1.`

- **Karten und Figuren** · [Elf Kapitel](lara-die-verlorene-dose/journey.js), [Kloster](lara-die-verlorene-dose/monastery.js) und [Kristallhöhlen](lara-die-verlorene-dose/caverns.js) verwenden eigene Grundrisse. Die Villa und das Wasserwerk behalten ihre Wege. Die lokalen Spielansichten zeigen die modellierten Figuren und die Ankünfte. [Tests und Speicherstände](lara-die-verlorene-dose/README.md) dokumentieren den Wechsel der Kartenversion beim Kapitelübergang.

- **Referenz** · Tomb Raider 1, 2 und 3 · zweite Hälfte der 1990er, ergänzend Expeditions- und Relikträtsel.
- **Bestand** · General Ted findet eine Karte im Karton. Lara erkundet Tempel, hält Kanten, kombiniert Mechanismen und sucht die Dose. Villa, Artefakte, Martin beim Proviant und Diana in der Garage geben der Reise einen eigenen Rahmen.
- **Gestaltungsziel** · Ruhige Third-Person-Kamera, geheimnisvolle Expeditionswahl, dreidimensionales Inventar, Tagebuch und Relikte. HUD beim Erkunden ausblenden. Schritte und Hall vor sparsamem Entdeckungsmotiv, Laras Blick kommentiert Teds Unsinn.
- **Erhalten und prüfen** · Griffweite, Absprung, Hochziehen und sichere Landung aus mehreren Blickwinkeln prüfen. Jeder Mechanismus muss nach Rückkehr und Laden lösbar bleiben. General Ted bewegt sich eigenständig.

**Code** · [lara-die-verlorene-dose/](lara-die-verlorene-dose/) · `style.css`, `actors.js`, `art.js`, `audio.js`, `companion.js`, `expedition.js`, `game.js`, `interface.js`, `landmarks.js`, `puzzles.js`, `sanctuaries.js`, `scenery.js`, `simulation.js`, `stage.js`, `story.js`, `temple.js`, `terrain.js`, `world.js` · **Mitbenutzt** `assets/cast/three.min.js`, `assets/audio/clips.js`, `assets/audio/scene.js`

<a id="spiel-catgpt"></a>

### CATGPT

`catgpt` · [Externer Kataloglink](https://werislav1996.github.io/CATGPT/) · separates Projekt `../CATGPT/` mit `index.html` → `catgpt.html` · [Cover](assets/thumbnails/catgpt.webp) · **Extern**

Interaktive Fotogeschichte · separates HTML-Projekt · Speicheranker `catgpt.game.v4`

- **Referenz** · **Referenz noch zu bestätigen.** Belegt ist ein eigenes Chat- und Fotoabenteuer mit Minispielen. Ergänzende Orientierung an mobilen Dialoggeschichten der 2010er und 2020er. Kein konkreter Fremdtitel belegt.
- **Bestand** · Laut separat vorliegender Fassung 0.6.1 führt Ted als Chef durch die Firma. 33 Katzenfotos, Antworten, Ball-, Futter- und Katzenklo-Spiel sowie vier Enden führen bis zum Börsengang.
- **Gestaltungsziel** · Frontaler Chat mit «Ted anschreiben», einem Foto im Fokus, kompakten Antworten und sichtbaren Tonoptionen. Reaktion am selben Bild abwarten. Synthetische Miau-Melodie und trockene Firmensatire erhalten.
- **Erhalten und prüfen** · In diesem Repository Link, Titel, Cover und Aufrufzählung sichern. Im Quellprojekt Bildfolge, bewussten Szenenwechsel und Fortsetzen prüfen. Keine lokale Kopie des externen Spiels voraussetzen.

**Code im separaten Projekt** · `../CATGPT/src/story.js`, `../CATGPT/src/scene-ui.js`, `../CATGPT/src/audio.js`, `../CATGPT/src/mobile.css`. Für die Spielseite auch die eingebetteten Inhalte von `catgpt.html` prüfen.

<a id="spiel-martin-city"></a>

### Grand Ted Auto: Martin City

`martin-city` · [martin-city.html](martin-city.html) · [Cover](assets/thumbnails/grand-ted-auto-martin-city.webp)

Offene Stadt und Action · Canvas 2D · Speicheranker `mc.harbour.v1`

- **Referenz** · Grand Theft Auto 1, besonders Grand Theft Auto 2 · späte 1990er. [Frühere UI-Planung](UI-AUFGABEN.md) nennt San Andreas als grafischen Einfluss auf Illustrationen und Menüs.
- **Bestand** · Martin erkundet die Stadt zu Fuss, im Fahrzeug und auf dem Bootskurs. 15 Storykapitel, sechs Folgen der [Nachtschicht](martin-city/NACHTSCHICHT.md) und 30 Telefonaufträge. In [Die lebende Stadt](martin-city/LEBENDE-STADT.md) trifft er fünf Gruppen, besucht 23 Innenräume und kann neun Immobilien ausbauen. Ted folgt zu Fuss und fährt auf dem Beifahrersitz mit.
- **Gestaltungsziel** · Belebte urbane Draufsicht, illustrierte Crew im Menü. Geld und Fahndungssterne kompakt, Radar und kurze Missionshinweise. Motor, Stimmen und eigene Sender wie Nassfutter FM und Alpenfunk getrennt mischen.
- **Erhalten und prüfen** · Einsteigen, Verfolgung, Sichtverlust, Innenräume und Missionsabbruch in beiden Modi testen. Getrennte Speicherstände und Sicherungen vor der Migration bewahren. Im Telefon über **T** Kontakte, Ruf und Karriere öffnen. Den Fortschritt für Story und freie Fahrt getrennt prüfen.

<details>
<summary>JavaScript und CSS in martin-city/ sowie gemeinsam genutzte Dateien</summary>

**Code** · [martin-city/](martin-city/) · `style.css`, `altstadt.js`, `architecture.js`, `audio.js`, `calls.js`, `campaign.js`, `career.js`, `city.js`, `citylife.js`, `combat.js`, `district.js`, `driving.js`, `encounters.js`, `errands.js`, `extra.js`, `flow.js`, `game.js`, `kit-art.js`, `kit.js`, `layout.js`, `metro.js`, `night.js`, `outings.js`, `play.js`, `pursuit.js`, `region.js`, `rooms.js`, `skyline.js`, `spectacle.js`, `streets.js`, `transit.js`, `urban.js`, `view.js`, `voices.js`, `wheel.js`, `work.js` · **Mitbenutzt** `assets/audio/clips.js`, `assets/audio/scene.js`

</details>

<a id="spiel-super-martin"></a>

### Super Martin

`super-martin` · [super-martin.html](super-martin.html) · [Cover](assets/thumbnails/super-martin.webp)

Hüpfspiel · Canvas 2D · Speicheranker `super-martin:campaign:v3`

- **Referenz** · Super Mario Bros. 3 und Super Mario World für Sprunggefühl, Kartenwege und Reitpassagen. Eigene Strecken, Figuren, Bewegungsabläufe und Musik.
- **Bestand** · Acht Welten mit 48 Hauptleveln, drei versteckte Strecken, vier Nachtschichten, 165 Golddosen und neun Geheimausgänge. Martin rettet Lara, liefert Futter aus und flieht aus King Teds Festung. Joshi hilft bei hohen Sprüngen und feuert die Fotohände ab.
- **Gestaltungsziel** · Begehbare Karte mit sichtbaren Abzweigen. Die Welt wechselt mit den Aufgaben von der Sofakante über das Schiffsdeck in die Baumkrone. Für die neunte Welt braucht es das reguläre Ziel von 8–6 und 72 Dosen.
- **Erhalten und prüfen** · Die neun bisherigen IDs, die Abkürzung in 1–1, das Geheimfach in 3–2 und der Miau-Loop bleiben erhalten. Martin startet klein und verliert bei einem Treffer als grosser Martin jede aktive Anzugkraft. Wiederholungen sind unbegrenzt. Die drei Plätze, Höhen der Checkpoints, manuelle Anzugreserve, Münzkeller und getrennte Zielarten mit den [Eingabeläufen](tests/super-martin.test.cjs) und der [Browserprüfung](tests/super-martin.browser.py) kontrollieren.

**Code** · [Einstieg und Spielkern](super-martin.html) · [Strecken und Spielmodule](super-martin/) · [Anleitung und Prüfstand](super-martin/README.md)

<a id="spiel-ted-weihnachten"></a>

### Ted rettet Weihnachten

`ted-weihnachten` · [ted-weihnachten.html](ted-weihnachten.html) · [Cover](assets/thumbnails/ted-weihnachten.webp)

Interaktive Fotoerzählung · DOM, CSS und eingebettete Bilder · Speicheranker `ted-christmas-adventure-v5`

- **Referenz** · **Referenz noch zu bestätigen.** Sieben Fotomomente mit direkten Objektaktionen legen ein interaktives Bilderbuch nahe. Ergänzend Point-and-Click und digitale Grusskarten der 2000er bis 2020er. Kein bestimmtes Original belegt.
- **Bestand** · Ted, Lara und Martin feiern Heiligabend ohne Zeitdruck. Gegenstände ziehen oder nacheinander auswählen, Szenen wiederholen, Originale und Weihnachtsbilder im Album ansehen. Ted hat schon vor der Bescherung angefangen. Bei vorhandenem Abenteuer steht «Weiterspielen» an erster Stelle. Einen Neustart muss man bestätigen.
- **Gestaltungsziel** · Frontaler Fotoausschnitt auf warmem Briefpapier. Weihnachtspost als Einstieg, kleine Kapitel- und Albumsteuerung, Kamin und leise Festmusik. Den Blick auf den echten Ted freihalten.
- **Erhalten und prüfen** · Zum markierten Bildpunkt ziehen oder Gegenstand und Ziel nacheinander wählen. Bei kurzen Wegen zeigt eine Linie von der versetzten Zieltaste zum Bildpunkt. Mit Tab, Enter oder Leertaste spielen, mit Escape den Zug abbrechen. [Browserprüfung](tests/ted-weihnachten.browser.py) für alle 15 Schritte, Fehlzüge, Kugelkontakte, reduzierte Bewegung, Album, Wiederholung und gespeicherte Position.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei · **Mitbenutzt** `assets/audio/clips.js`, `assets/audio/scene.js`

<a id="spiel-untitled-ted-game"></a>

### Untitled Ted Game

`untitled-ted-game` · [untitled-ted-game.html](untitled-ted-game.html) · [Cover](assets/thumbnails/untitled-ted-game.webp)

Schleich- und Streiche-Spiel · Canvas 2D · Speicheranker `untitled-ted:streiche:v1` und `untitled-ted:teepause:v1`

- **Referenz** · Untitled Goose Game · späte 2010er, ergänzend Beobachtungsrätsel mit Alltagsroutinen.
- **Bestand** · Frühstück und Feierabend mit Martin, Lara und Diana. In der Klassik bringt Ted Sandwich und Handy in den Karton, versteckt die Schlüssel und springt vor Ablauf der drei Minuten selbst hinein. Danach ist Üben möglich. Die Streichliste bietet sechs Einzelstreiche, freies Spiel und die eigene Episode [Die Teepause](docs/untitled-ted-game/README.md).
- **Wintergarten** · Den Löffel durch die Klappe schieben und oben nachlaufen oder ihn an den Dosen vorbeitragen. Nach dem Klirren in der Tasse führt die Spur vom Pflanztisch über den Farn zur Teematte. Die WG zum Gruppenbild locken, am Handy auslösen und auf dem Kissen stillhalten. Beim nächsten Besuch startet die Geschichte am offenen Abschnitt.
- **Gestaltungsziel** · Handgezeichnete Wohnung von oben, aufrechte Fotoköpfe und kurze Hinweise im Streichbuch. Schritte folgen der Wegstrecke. Blick, Geräusch und Suchziel machen die Reaktion der WG verständlich.
- **Erhalten und prüfen** · Erst beim Kontakt werten. Abbruch, Wiederaufnahme, Pausen und beide Wege testen. Drei getrennte Pfotenabdrücke und alle vier Figuren für das Foto verlangen. Episodenfortschritt, sechs Abzeichen und Klassikrekorde getrennt halten.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei · **Mitbenutzt** `assets/audio/clips.js`, `assets/audio/scene.js`

## Extras & Unsinn

<a id="spiel-martin"></a>

### Ein Herz für Martin

`martin` · [ein-herz-fuer-martin.html](ein-herz-fuer-martin.html) · [Cover](assets/thumbnails/ein-herz-fuer-martin.webp) · **Extra**

Interaktive Satire · DOM und CSS · Speicheranker `martinMenueNothilfe_v4`

- **Referenz** · Eigenständige Identität bewahren. Zeitgenössische Schweizer Hilfskampagnen als Formzitat, kein fremdes Spiel als Hauptreferenz.
- **Bestand** · Martins Menü-Nothilfe persifliert eine Spendenkampagne. Symbolische Zusagen, Fortschritt, Lagebericht, Zitate und Urkunde erzählen von einem vollen Kühlschrank und der Sehnsucht nach einem Burger.
- **Gestaltungsziel** · Frontale, scrollbare Kampagnenseite mit Abschnittsnavigation anstelle eines Spielmenüs. CHF-Betrag und Fortschritt als sachliche Anzeigen. Ruhig und ohne aufgedrängte Musik oder akustischen Spendenjubel. Der Text trägt den Witz.
- **Erhalten und prüfen** · Satire, lokale Speicherung und rein symbolische Zusage erhalten. Im Katalog bleibt das Extra ausserhalb der Zufallsauswahl. Sein Aufruf verändert weder die letzten Spiele noch die Startzahl oder den Erfolg beim zehnten Start. Keine Abbuchung oder Abfrage von Zahlungsdaten. Betrag, Dialog, Bericht, Druck und Tastaturnavigation prüfen.

**Code** · Hauptverzeichnis · JavaScript und CSS in der HTML-Datei
