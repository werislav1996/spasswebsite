# ZOOMIES

Eigenständiges Canvas-Spiel in `werislav1996/spasswebsite`. Lokaler Stand des Momentum-Updates vom 17. Dezember 2026. Das Spiel verwendet die bestehenden Motive, Figuren und Schauplätze der Nassfutter-Spielhalle.

## Spielen

`zoomies/index.html` öffnet das Spiel. Der Katalog verlinkt es unter **Arcade & Geschick**. Für einen gleichbleibenden Speicherort im Browser kann man im Repository `python -m http.server 8000 --bind 127.0.0.1` starten und [das Spiel lokal aufrufen](http://127.0.0.1:8000/zoomies/). Das Spiel benötigt keinen Build, kein CDN und keinen Serverdienst für Spielstände.

| Aktion | Tastatur | Touch | Standard-Gamepad |
| --- | --- | --- | --- |
| Laufen und bremsen | A/D oder Pfeiltasten | Links/rechts | Stick oder Steuerkreuz |
| Springen, für mehr Höhe halten | Leer | Hüpf | A |
| Ducken, rutschen oder rollen | S oder Pfeil nach unten | Roll | B |
| Sprint aufladen | Im Stand ducken, Sprung halten und lösen | Roll und Hüpf | B und A |
| Dash | Umschalttaste | Dash | X |
| Volle Zoomies-Anzeige nutzen | E | E | Y |
| Pause | Esc | Pausentaste | Start |

Der gelbe Balken zeigt den Streckenfortschritt, der schmale türkise Balken die Dash-Bereitschaft. Wer vor einer Abzweigung rollt, kommt auf den unteren Weg. Für die obere Spur helfen Tempo, Sprunghöhe und der richtige Zeitpunkt zum Loslassen der Wäscheleine. Der mittlere Weg ist an Plattform- und Leinenpassagen verfügbar. Im Pfotenlabor verursacht ein Treffer keinen Schaden.

Jedes Level enthält eine dreistöckige Verzweigung. Wer mit über 110 km/h einläuft, folgt der schnellen oberen Bahn. Ein Dash kurz vor der Weiche hilft. In der Mitte wirft das Katapult Ted auf die erste schmale Plattform. Kurze Sprünge führen über die restlichen Absätze. Durch Rollen lässt sich das Katapult umgehen und der Lift benutzen. Wer schon an der Weiche rollt oder einen Sprung verpasst, landet im weich gepolsterten unteren Weg. Dort verbirgt sich ein Goldfischli. Auch oben wartet eines.

Ein Goldfischli aktiviert einen Schutz für einen Treffer. Dabei behält Ted seine Fischli. Der Treffer zählt für die Wertung. Ein Goldfischli oder ein bis dahin fehlerfrei erreichter Looping öffnet den Bonustunnel am Schluss. Er bringt 1’500 Punkte und ein weiteres Goldfischli. Wer den ganzen Lauf ohne Treffer, Absturz von einer Steilbahn und Rückkehr zum Checkpoint beendet, erhält 5’000 Zusatzpunkte.

Die drei Pfoten belohnen Zielankunft, Richtzeit und die angezeigte Levelaufgabe. Das Spiel speichert die höchste in einem Durchlauf erreichte Pfotenzahl. Kampagne und Zeitrennen vergeben Bronze fürs Ziel, Silber für die Richtzeit und Gold für einen fehlerfreien Lauf innerhalb der Richtzeit mit Goldfischli. Unter **Teds Fell** lassen sich Mandarine nach einer Medaille, Minze nach drei Goldmedaillen, Mitternacht nach drei bestandenen Schadensjagden und Sternenstaub nach 32 Streckenmedaillen wählen. Alle Varianten verwenden dieselbe Physik.

In der **Schadensjagd** zählen die Kosten bis ins Ziel. Über die mittlere Route und unter dem Bonustunnel stehen besonders viele teure Gegenstände. Die Levelvorstellung nennt die drei CHF-Grenzen. Die Abrechnung führt Vasen, Sessel, Geschirr, Fernseher, Zimmerpflanzen und Regale einzeln. „Martin informiert“ ist ein Spielwitz ohne Netzwerkzugriff. Ein bereits zerstörter Gegenstand wird beim erneuten Vorbeilaufen und nach einem Checkpoint-Neustart kein zweites Mal verrechnet.

Der Boss-Rush umfasst die bisher freigeschalteten Schlusslevel mit kurzem Anlauf und gemeinsamer Abrechnung. Zeitrennen führt eine eigene Bestzeit und speichert die Strecke des schnellsten Laufs als Geist. Im Endlosmodus speichert die Pause die Weite.

## Dateien und Suchanker

| Pfad | Aufgabe und Einstieg |
| --- | --- |
| `../index.html` | Vorhandener Katalog, ergänzt um `data-game="zoomies"`, Titel, Beschreibung, Bildvarianten und Link |
| `index.html`, `style.css` | Spielfläche, Hauptmenü, Dialoge, Bedienelemente, `#hud`, `#controls`, Hoch- und Querformat |
| `physics.js` | `Track`, `Grid`, `point`, `platform`, `animate`, `sweep`, `ground`, `air`, `solid`, `move`, `Clock`, `camera` |
| `lab.js` | Reproduzierbare Teststrecken mit variabler Anlauflänge und Material für Looping, Wand, Gefälle und dünnes Hindernis |
| `levels.js` | `worlds`, `scores`, `challenges`, `Course.build`, `training`, `endless`. Enthält alle 32 von Hand angeordneten Streckenfolgen |
| `race.js` | `Race.tick`, `advance`, `interact`, `encounter`, `swing`, `scatter`, `hit`, `bossTick`, `bossPose`, `targetPose`, `returns`, `coreHit`, `prune`, `rating` |
| `ted.js` | `brush` und `ted`, gelenkig animierter grauer Kurzhaarkater mit geschwindigkeitsabhängiger Haltung, Mimik und Leerlaufposen |
| `art.js` | `pictures`, `background`, `rail`, `person`, `enemy` und Zeichnung der Sammelobjekte |
| `render.js` | `paint`, `boss`, `things`, `property`, `Effects` mit 172 wiederverwendeten Plätzen, `titleRun`, `film` für Anfang und Ende |
| `audio.js` | `Sound extends TedAudio`, `songs`, `replies`, `_schedule`, `cue`, `lines`. Acht eigene Melodien mit zweiter Phrase und Zusatzstimmen für hohes Tempo und Bosskämpfe |
| `progress.js` | `read`, `write`, `result`, `ghostKey`, `ghost`, `wardrobe`. Lokale Rekorde, alte Laufzeiten und Fellvarianten |
| `game.js` | `screen`, `select`, `start`, `results`, `poll`, `input`, `frame`, `credits`, Tastatur und Pointer Capture |
| `worlds0.webp`, `worlds1.webp` | Zwei Hintergrundatlanten für die Welten 1–4 und 5–8 |
| `../assets/thumbnails/zoomies.webp`, `../assets/thumbnails/720/zoomies.webp` | Arcade-Cover in 1600 × 900 und 720 × 405 Pixeln |
| `../tests/zoomies-route.js` | `steering` und `drive` für verschiedene Eingabefolgen ab Start |
| `../tests/zoomies-checks.js` | Gemeinsame Prüfungen für Node und Chrome, Einstieg `Zoomies.checks()` |
| `../tests/zoomies.test.cjs` | Einstieg für den Node-Test |
| `../tests/zoomies-browser.py` | HTTP-Testserver, Chrome, Katalogeinstieg, Touch, Spielmodi und vollständiger Kampagnendurchlauf |
| `README.md` | Bedienung, Architektur, Prüfergebnisse und Bildnachweis |

Die vorhandenen Porträts aus `assets/cast/` dienen als Vorlagen und werden für Auftritte und Kommentare geladen. Teds Spielfigur wird aus beweglichen Körperteilen gezeichnet. Der örtliche Mixer aus `assets/ted-audio.js` übernimmt Audio-Freischaltung, Instrumente und Pausen. Die Speicher- und Eingabelogik orientiert sich an `tedple-run/progress.js`, `tedple-run/game.js` und `metal-ted/app.js`. Das Spiel nutzt die lokalen Schriften Bangers und DM Sans und verändert keine Speicherstände anderer Spiele.

## Physik und Streckenbau

`Clock` verarbeitet 120 Physikschritte pro Sekunde. `move` zerlegt sie abhängig von der Geschwindigkeit weiter. Ted läuft mit einer vorzeichenbehafteten Geschwindigkeit entlang der Bogenlänge einer Schiene. Die vertikale Tangentenkomponente bestimmt die Hangbeschleunigung. Beim Sprung wird die Geschwindigkeit in die kartesischen Komponenten der Tangente und der Oberflächennormalen zerlegt. `Track.sweep` ermittelt den ersten Schnitt mit einer von oben erreichten Oberfläche. Ein räumlicher Index mit 256 Pixel breiten Zellen begrenzt die Kollisionsabfragen.

Ein Looping zweigt am Tangentialpunkt vom flachen Boden ab. Bei negativer erforderlicher Normalkraft oder Stillstand im steilen Abschnitt wechselt Ted in den freien Flug. Der flache Weg bleibt als Auffangfläche bestehen. Die Kamera dreht sich nicht. Die Laufgeschwindigkeit bestimmt den Blickvorsprung und die Bildbreite. Die Optionen erlauben reduzierte Bewegung.

Die Einträge in `scores` kombinieren handgesetzte Streckenbausteine. Zahlen bestimmen Höhen, Tiefe oder Radius in Pixeln. In `F125yc` hat die Verzweigung den Höhenparameter 125, unten liegt Wolle und oben eine Dose. Die Abkürzungen `c`, `p`, `y`, `n` stehen für Dose, Foto, Wolle und Katzenminze. Die Buchstaben von ZOOM erhalten je einen eigenen Platz.

| Code | Geometrie oder Begegnung |
| --- | --- |
| D, T, I, B | Tal, Teppichhügel, Eis und weltabhängige Fahrbahn |
| L, W, F | Looping, Wandlauf und schnelle Abzweigung |
| J, S, R | Plattformen, Federbett oder Brötchen und Wäscheleine |
| K, X | `Course.interchange` mit drei Höhen, Weltmechanik, Katapult und Lift sowie `bonusRoom` mit freischaltbarem Expressrohr |
| V, G, P | Windfeld, geänderte Schwerkraft und Katzenklappe |
| @, ~ | Gegner und bewegliche Maschinen |
| `#`, `\|`, `!`, `boss` | Durchbrechbares Hindernis, Duckschranke, Checkpoint und Weltfinale |

Die beweglichen Plattformen werden einmal pro Physikschritt aktualisiert. `Track.sweep` prüft die Relativbewegung von Pfote und Deck innerhalb des Teilschritts. Die Kamera nutzt einen vorausliegenden Punkt der aktuellen Bahn, begrenzt den Bildausschnitt bei Steilfahrten und dreht sich im Looping nicht mit. Die Katzenklappen befördern Ted in kontinuierlichen Schritten durch den Zwischenraum. Die Endlosstrecke entfernt veraltete Geometrie, Plattformen und Objekte hinter dem Checkpoint.

## Bosskämpfe und Spielstände

Martin verfolgt Ted mit der Decke und bremsenden Kissen. Diana stellt Motorradsperren auf. Der Elektrogrill erfordert drei Rollschalter. Die beschleunigende Schneekugel schickt Schneewehen, im Park pendeln Wagen entgegen. Am Flughafen verlängern drei Gates die Frist. In der Fabrik zieht der Sauger mit wechselnder Stärke an Ted. Die Rückansicht zeigt entfernte Verfolger in einem Rahmen.

Im Finale liefert `Race.targetPose` die Position der drei Futterkugeln für Darstellung und Kontaktprüfung. Rollen, Dash oder Zoomies lenken eine berührte Kugel zum Minz-Prototyp. `Race.bossPose` liefert die Weltposition, Neigung, Skalierung und den Kernkreis. `coreHit` prüft das Bewegungssegment relativ zum mitbewegten Kern in beiden Achsen. `render.js` verwendet denselben Kreis. Erst drei tatsächliche Einschläge und das Erreichen des Abschnittsendes lösen den Sieg aus. `reset` verwirft Schüsse und Gegnerzustand und reaktiviert die drei Ziele.

`zoomies.save.v1` behält Version 1 und erhält `layout: 2`. Beim Lesen früherer Spielstände bleiben Freischaltungen, Pfoten, Fotos, Wolle, Endlosweite und Optionen erhalten. Frühere Streckenzeiten werden je Level unter `classic` geführt und in der Auswahl als „Früher“ angezeigt. Sie sind wegen der veränderten Streckenlänge separat gewertet. Alte Geister bleiben in `zoomies.ghost.<ID>` erhalten. Bei vorhandener alter Zeit schreibt das Spiel den neuen Geist nach `zoomies.ghost.momentum.<ID>`. Neue Aufzeichnungen enthalten Position, Winkel, Blickrichtung, Geschwindigkeit, Laufstrecke, Boden- und Rollzustand. Die Anzeige interpoliert zwischen den Messpunkten.

## Ausgeführte Prüfungen

Aus dem Stammverzeichnis des Repositories ausgeführt. Chrome wird über Playwright für Python mit `channel="chrome"` gestartet.

| Befehl | Beobachtung |
| --- | --- |
| `node --test tests/zoomies.test.cjs` | 7’431 Prüfungen. 248 Kampagnenläufe für 32 Level mit drei Höhenrouten, alle 50 Loopings, acht Bosse, drei erreichbare Pfoten pro Level und 5’144 erreichte Sammelobjekte über alle Eingabevarianten. Zusätzlich 32 Läufe mit Rückkehr an allen 40 Checkpoints und 32 Schadensjagden mit Gold |
| `python -X utf8 tests/zoomies-browser.py` | Physikprüfungen im Browser. Zusätzlich Kampagne über die Benutzeroberfläche bis zum Abspann, Fellwechsel, Schadensjagd mit Bronze und Gold, kompletter Boss-Rush, Zeitrennen mit gespeichertem Geist, Endlosmodus, Training, Pause und Neustart. Touch-Emulation mit Weltkarte bei 390 × 844, 844 × 390, 360 × 740 und 1024 × 768. Katalogeinstieg bei 1366 × 768 |
| `node --check` für die JS-Dateien in `zoomies/` | Syntaxprüfung bestanden |

Auch beim direkten Aufruf der lokalen `zoomies/index.html` in Chrome liessen sich die Kampagne starten, das Intro überspringen und Ted beschleunigen. Alle sechs Bildquellen der Spielgrafik wurden geladen.

Die Laborprüfungen vergleichen Beschleunigung, Reibung, Ausrollen, Gegenlenken, Hangenergie, Sprungabbruch, Rampenabsprung, Sprint, Steilwand, Aufprall auf eine drei Pixel dünne Wand und den Kameraverlauf. Fünf Anläufe prüfen den Looping bei unterschiedlichen Eintrittsgeschwindigkeiten. Die Simulation liefert bei 24, 30, 60, 90, 120 und 144 Bildern pro Sekunde denselben geprüften Zustand. Weitere Tests betreffen Zoomies-Aufbau und Ablauf, Treffer, Fischli-Verlust, Schutzzeit, den zweiten Treffer ohne Fischlis, Checkpoint-Rückkehr, Ghost-Speicherung und die Speicherbegrenzung der Endlosstrecke.

Die Streckentests geben Richtungen und Tasten vor. Sie setzen weder Positionen noch Erfolge. Sie umfahren die Portale durch Rollen und prüfen jeden Schritt der Kampagnenrouten auf unerwartete Positionssprünge. Ein separater Test durchläuft die Katzenklappe. Die Testlinie mit Dash und Abkürzungen benötigte im Mittel 19 Prozent weniger Zeit als die sichere Linie. Gemessen wurde der Mittelwert der relativen Zeitersparnis je Level mit den Eingabefolgen aus `tests/zoomies-route.js`.

Die Routenprüfung vergleicht die tatsächlich berührten Bahnen je Level in der Reihenfolge, in der `Course` sie erzeugt. Die Hauptfahrten und die ergänzenden Eingabefolgen in `detours` erreichen zusammen 1’564 von 1’564 Bahnen, einschliesslich aller 63 beweglichen Plattformen und 31 Wandläufe. Jede der drei Höhen der neuen Verzweigung wird separat vom Einstieg bis zum Auslauf geprüft. Die Messung erfasst keine beliebigen Kombinationen aus allen möglichen Abzweigungen.

Für die Checkpoint- und Schutztests rufen die Prüfungen nach Erreichen des jeweiligen Ortes `Race.reset` beziehungsweise `Race.hit` auf. Weitere Testfahrten lassen sich einholen und verfehlen alle drei Futterkugeln vor einem erfolgreichen Wiederholungsversuch. Tests für `coreHit` prüfen auch Vorbeiflüge über und unter dem Kern. Der Migrationstest arbeitet mit einem nachgebildeten alten Spielstand und prüft beide Geister nach erneutem Lesen.

Der längere Browserdurchlauf steuert den Zeitstempel von `requestAnimationFrame` und schickt Tastaturereignisse. Die Spiellogik und die Zeichenfunktionen laufen dabei regulär. Die Prüfung verwendet 24, 30 und 40 simulierte Bilder pro Sekunde im Wechsel. Desktop-Einstieg und Mehrfingertests laufen mit der normalen Browseruhr.

## Grenzen der Prüfung

- Die handgesetzten Levels nutzen gemeinsame Geometrie- und Begegnungsbausteine. Sammelobjekte auf getrennten Wegen erfordern mehrere Versuche. Die Erreichbarkeit ist pro Objekt nachgewiesen.
- Es gab keinen Test auf einem physischen Smartphone, mit einem echten Controller, in Safari oder Firefox. Die simulierten Zeitstempel messen keine erreichbare Bildrate auf konkreter Hardware.
- Spielstand und Geist sind lokal an den Browser und Ursprung gebunden. Der Geist speichert bis zu sechs Minuten mit 20 Punkten je Sekunde. Blockierter oder voller Browserspeicher kann die dauerhafte Speicherung verhindern.
- Die Audioereignisse liefen in Chrome. Eine Hörprobe auf unterschiedlichen Lautsprechern sowie eine Bewertung der Schwierigkeit durch unabhängige Spieler stehen aus.
- Kein Upload, Push oder Deployment wurde vorgenommen.

## Bildnachweis und endgültige Prompts

Eingebautes Imagegen-Werkzeug. Die beiden Aufnahmen für das Cover waren `assets/cast/ted.webp` und `assets/cast/martin.webp`. Die erzeugten Bilder wurden lokal als WebP exportiert.

### Cover und Katalogvariante

> Use case: illustration-story. Create a premium, wildly kinetic 16:9 horizontal arcade game cover, edge to edge. Reference image 1 is the actual Ted, the stocky round-cheeked blue grey British shorthair with a pale silver muzzle, charcoal little nose and grey-green eyes. Reference 2 is Martin, preserve his recognizable head, blond short swept hair and light beard. Cinematic, energetic, feature animation quality painterly 3D illustration, crisp glossy stylized fur, strong silhouettes, vibrant indigo midnight interior, glowing cyan light trails and warm golden highlights. In a Swiss living room at night Ted is absolutely hurtling towards us, diagonally from deep left to front right, his enormous dilated wide-open excited eyes and swept-back ears dominating the RIGHT half. Huge foreshortened outstretched running paws, extended body and trailing tail. Furniture, pillows, feathers, little shiny gold fish shaped tokens fly in his wake. A curved swooping carpet racetrack banks through the apartment, luminous cyan and orange speed streaks. In the middle distance a visibly exhausted Martin in blue striped pajamas staggers in a doorway. A small luminous digital alarm clock clearly reads "03:17". At UPPER LEFT an enormous beautifully designed, clearly readable slanted chunky arcade wordmark "ZOOMIES" spelled Z O O M I E S once, white to golden yellow gradient letters with dark indigo extrusion and cyan rim light, title entirely within frame. Keep the area below the title, bottom left quadrant, relatively dark with sweeping speed lines so game buttons can go there later. No other type, no UI, no border, no watermark. Clearly separated expressive faces. Stunning polished video game key art, dramatic low wide angle.

### Welten 1–4

> Use case: illustration-story. A production sprite atlas with EXACTLY FOUR distinct atmospheric painted background landscapes for a colorful side scrolling cat platformer. Wide 16:9 canvas, perfectly regular TWO BY TWO rectangular grid of four equal 16:9 scenes, dividing at exact horizontal & vertical center, touching edge to edge, NO margins, borders, frames, logos, letters, numbers, marks or labels. Each quadrant is a COMPLETE independent 2D game background. Side view, straight-on level camera. No player, characters, platforms, gameplay objects, UI or ground in front. Only the richly layered environment in soft middle distance and far distance. Beautiful stylized animation studio lighting at 3 AM, sophisticated indigo and violet shadows, glowing cool blue and warm amber practical lights, strong cinematic silhouettes, soft textures, playful, calm, restrained contrast for use behind gameplay. Compose detail in upper half of each landscape. TOP LEFT: cosy lived-in Swiss apartment living room with big moonlit windows, billowing curtains, bookcases, houseplants, framed pictures, sofa and floor lamp. TOP RIGHT: midnight Zürich rooftop skyline with neon cyan and pink lights, chimneys, church towers, canal, cranes, twinkling stars, big moon. BOTTOM LEFT: whimsical giant hamburger diner kitchen with huge burgers, red striped awning, stainless counters, bright fridge and hanging pots. BOTTOM RIGHT: luminous snowy Swiss Alps, Matterhorn, pale pink dawn sky over snowy peaks, cable cars, cozy alpine chalet restaurants glowing and snowy pine trees.

### Welten 5–8

> Use case: illustration-story. A production sprite atlas with EXACTLY FOUR distinct atmospheric painted background landscapes for a colorful side scrolling cat platformer. Wide 16:9 canvas, perfectly regular TWO BY TWO rectangular grid of four equal 16:9 scenes, dividing at exact horizontal & vertical center, touching edge to edge, NO margins, borders, frames, logos, letters, numbers, marks or labels. Each quadrant is a COMPLETE independent 2D game background. Side view, straight-on level camera. No player, characters, platforms, gameplay objects, UI or ground in front. Only the richly layered environment in soft middle distance and far distance. Beautiful stylized animation studio lighting at 3 AM, sophisticated indigo and violet shadows, glowing cool blue and warm amber practical lights, strong cinematic silhouettes, soft textures, playful, calm, restrained contrast for use behind gameplay. Compose detail in upper half of each landscape. TOP LEFT: delightful Swiss amusement park at night with bright glowing pink and gold ferris wheel, sweeping rollercoaster, booths and fireworks. TOP RIGHT: Zurich international airport at night with lit control tower, glass terminal and parked jet plane, glowing runway lights. BOTTOM LEFT: bright turquoise and copper cat food cannery factory interior, tubes and valves, machinery and tin cans with fish symbol. BOTTOM RIGHT: completely surreal violet dream universe with glowing nebula, swirling pastel clouds, upside down floating furniture, giant floating canned fish tins, cat flap portals, magical stars.
