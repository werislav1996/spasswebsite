# ZOOMIES

Eigenständiges Canvas-Spiel in `werislav1996/spasswebsite`. Lokaler Stand vom 19. Dezember 2026. Das Spiel verwendet die bestehenden Motive, Figuren und Schauplätze der Nassfutter-Spielhalle.

## Spielen

`zoomies/index.html` öffnet das Spiel. Der Katalog verlinkt es unter **Arcade & Geschick**. Für einen gleichbleibenden Speicherort im Browser kann man im Repository `python -m http.server 8000 --bind 127.0.0.1` starten und [das Spiel lokal aufrufen](http://127.0.0.1:8000/zoomies/). Das Spiel benötigt keinen Build, kein CDN und keinen Serverdienst für Spielstände.

| Aktion | Tastatur | Touch | Standard-Gamepad |
| --- | --- | --- | --- |
| Laufen und bremsen | A/D oder Pfeiltasten | Links/rechts | Stick oder Steuerkreuz |
| Springen, für mehr Höhe halten | Leer, W oder ↑ | Hüpf | A |
| Ducken, rutschen oder rollen | S oder Pfeil nach unten | Roll | B |
| Sprint aufladen | Im Stand ducken, Sprung halten und lösen | Roll und Hüpf | B und A |
| Dash | Umschalttaste | Dash | X |
| Volle Zoomies-Anzeige nutzen | E | E | Y |
| Pause | Esc | Pausentaste | Start |

Der gelbe Balken zeigt den Streckenfortschritt, der schmale türkise Balken die Dash-Bereitschaft. Wer vor einer Abzweigung rollt, kommt auf den unteren Weg. Für die obere Spur helfen Tempo, Sprunghöhe und der richtige Zeitpunkt zum Loslassen der Wäscheleine. Der mittlere Weg ist an Plattform- und Leinenpassagen verfügbar. Im Pfotenlabor verursacht ein Treffer keinen Schaden.

## An den Wegweisern abbiegen

In allen 32 Kampagnenleveln gibt es zwei aufeinanderfolgende Wegweiser. Wenn der Hinweis erscheint, wählt ein kurzer Druck auf Sprung den höheren oder auf Rolle den tieferen Weg. Weiterlaufen behält die Spur. Für einen zweiten Richtungswechsel die Taste erneut drücken. Die gestrichelten Linien markieren die Alternativen. Der gewählte Weg wird durchgezogen. Dieselben Strecken gelten für Zeitrennen und Schadensjagd.

In **2–1, First am Morgen**, gibt es sieben Verbindungen. Die beiden Entscheidungen liegen gleich am Anfang des Levels.

| Erster Weg | Zweite Wahl |
| --- | --- |
| Dachfirst mit Sprung | Geradeaus zum Turmsprung oder mit Rolle hinunter zum Tramplatz |
| Marktgasse im Lauf | Mit Sprung zum Turm, geradeaus zur Tram oder mit Rolle zur Wassermühle |
| Limmatsteg mit Rolle | Mit Sprung über die Treppe zum Tramplatz oder geradeaus zur Wassermühle |

An der Tram und auf dem Dach katapultieren die türkisfarbenen Winkel Ted über die Lücke. In der Mühle lohnt sich der goldene Rollbooster. Die tieferen Wege enthalten mehr Fischli. Alle Ausgänge führen zurück vor die nächsten gemeinsamen Aufgaben. In der Abrechnung steht der zuletzt gefahrene Weg. Die Levelwahl zählt die unterschiedlichen abgeschlossenen Verbindungen pro Level. Auf einzelnen Querverbindungen ändern sich Bodenhaftung und Antrieb. Andere führen durch ein Rollrohr oder an zerbrechlichen Gegenständen vorbei. Ein Checkpoint-Neustart vor der Gabelung lässt eine neue Wahl zu.

Zusätzlich enthält jedes Level die bisherige dreistöckige Tempoweiche. Wer mit über 110 km/h einläuft, folgt der schnellen oberen Bahn. Ein Dash kurz vor der Weiche hilft. In der Mitte wirft das Katapult Ted auf die erste schmale Plattform. Kurze Sprünge führen über die restlichen Absätze. Durch Rollen lässt sich das Katapult umgehen und der Lift benutzen. Wer schon an der Weiche rollt oder einen Sprung verpasst, landet im weich gepolsterten unteren Weg. Dort verbirgt sich ein Goldfischli. Auch oben wartet eines.

Ein Goldfischli aktiviert einen Schutz für einen Treffer. Dabei behält Ted seine Fischli. Der Treffer zählt für die Wertung. Ein Goldfischli oder ein bis dahin fehlerfrei erreichter Looping öffnet den Bonustunnel am Schluss. Er bringt 1’500 Punkte und ein weiteres Goldfischli. Wer den ganzen Lauf ohne Treffer, Absturz von einer Steilbahn und Rückkehr zum Checkpoint beendet, erhält 5’000 Zusatzpunkte.

Die drei Pfoten belohnen Zielankunft, Richtzeit und die angezeigte Levelaufgabe. Das Spiel speichert die höchste in einem Durchlauf erreichte Pfotenzahl. Kampagne und Zeitrennen vergeben Bronze fürs Ziel, Silber für die Richtzeit und Gold für einen fehlerfreien Lauf innerhalb der Richtzeit mit Goldfischli. Unter **Teds Fell** lassen sich Mandarine nach einer Medaille, Minze nach drei Goldmedaillen, Mitternacht nach drei bestandenen Schadensjagden und Sternenstaub nach 32 Streckenmedaillen wählen. Alle Varianten verwenden dieselbe Physik.

In der **Schadensjagd** zählen die Kosten bis ins Ziel. Über die mittlere Route und unter dem Bonustunnel stehen besonders viele teure Gegenstände. Die Levelvorstellung nennt die drei CHF-Grenzen. Die Abrechnung führt Vasen, Sessel, Geschirr, Fernseher, Zimmerpflanzen und Regale einzeln. „Martin informiert“ ist ein Spielwitz ohne Netzwerkzugriff. Ein bereits zerstörter Gegenstand wird beim erneuten Vorbeilaufen und nach einem Checkpoint-Neustart kein zweites Mal verrechnet.

Der Boss-Rush umfasst die bisher freigeschalteten Schlusslevel mit kurzem Anlauf und gemeinsamer Abrechnung. Zeitrennen führt eine eigene Bestzeit und speichert die Strecke des schnellsten Laufs als Geist. Im Endlosmodus speichert die Pause die Weite.

## Freiwillige Fahrziele

Die Kursvorschau und das Pausenmenü zeigen das Fahrziel. Im Zielbild erscheint eine Bestätigung, wenn es geklappt hat. Die drei Pfoten, Belohnungen und Rekorde folgen weiter den üblichen Regeln. Ein Treffer oder ein Rücksetzen zum Checkpoint bricht einen offenen Versuch ab. Ein bereits erfülltes Fahrziel gilt bis zum Ende dieses Laufs.

- **Fliegend umsteigen · 2–1 «First am Morgen»**. Wähle mit Rolle den Limmatsteg. Drücke beim zweiten Wegweiser auf Sprung, um zum Tramplatz abzubiegen. Die türkisen Markierungen auf den Tramdächern zeigen Absprung und Landefläche. Lass dich über den Stromabnehmer tragen und lande vor der Zusammenführung. Geradeaus geht es vom Steg zur Wassermühle.
- **Im Takt · 8–1 «Das Sofa schwebt»**. Nimm die mittlere Spur und rolle am Katapult vorbei. Lande auf dem ersten Sofa. Die Pfeile rechts am Polster zeigen, ob es steigt oder sinkt. Springe vom Sofa auf einen der folgenden mittleren Absätze. Aufwärts trägt der Sprung höher. Ohne Sprung fängt dich die untere Bahn auf. Die schnelle obere Spur bleibt offen.

## Endlos-Zoomies

Auf der Rampe entscheidet der Schwung am Absprung. Der Wegweiser zeigt das ungefähre Tempo für die Hochbahn. Halte die Richtung und nutze bei Bedarf kurz vor der Kante den Dash. Ted hebt von selbst ab. Oben warten ein Goldfischli und ein Laufbooster. Bei einem kurzen Flug landet er unten auf dem Teppich bei der Dose. Wer schon vor der Rampe rollt, kann unten bleiben und den goldenen Rollbooster mitnehmen. Beide Wege treffen sich vor dem nächsten Hindernis.

`Course.extend` kombiniert mit `endlessScore` fünf Anläufe, drei Sprungweiten und sieben Streckenfolgen. Nach 105 verschiedenen Abschnitten beginnt die Folge wieder von vorn. Das Zeichen `H` vor der Weite baut in `Course.springboard` eine Rampe, eine Hochbahn und den Teppich darunter. Die Rampe endet frei. Die Flugbahn folgt der letzten Tangente und Teds tatsächlicher Geschwindigkeit. Das Spiel prüft die Landung wie bei anderen Sprüngen. Jeder Abschnitt endet an einem Checkpoint. Die Pause speichert die Bestweite. Die Zeitrennen behalten ihre bisherigen 32 Strecken und Geister.

## Booster, Rolltore und Sternflüge

Über **türkise Pfeile mit Blitz** läuft Ted vorwärts. Auf **goldenen Pfeilen mit Drehpfeil** halte die Rolle. Der Schub addiert sich zum mitgebrachten Tempo bis zur Geschwindigkeitsgrenze. Beide Varianten lassen sich überspringen. Sie verbrauchen keinen Dash und geben keinen Schutz vor Treffern.

Im zweiten Level kommt nach dem Wandlauf der Couchtisch. Seine Unterkante dient als Rolltor. Der Hinweis erscheint vor dem Tor, auf Touch-Geräten leuchtet die Rolltaste gelb. Halte S, ↓, B am Gamepad oder die Rolltaste. Wenn Ted schon vor dem Tor steht, genügt auf dem goldenen Feld ein Druck auf die Rolltaste. Ted bleibt bis zum Ausgang eingerollt. Auf dem Teppich folgt der Wegweiser zum Spielzeugregal, zum Teppichweg und zur Holzbahn.

Ein Stern in der Luft gibt 150 Punkte und vier Einheiten für die Zoomies-Anzeige. Alle drei Sterne einer Reihe im selben Flug bringen zusätzlich 750 Punkte und zwölf Einheiten. Bei laufenden Zoomies lädt die Anzeige wie bei Fischli nicht nach. Am Federbett genügt der richtige Anlauf. Bei Rückenwind oder Mondgravitation lohnt sich ein Sprung schon am Anfang der Senke. Die Abrechnung zeigt ausgelöste Booster, Sterne und vollständige Sternflüge.

## Teds Auftritt

Unter **Teds Fell** wechseln die Pfeile das Kostüm. General Ted, Sonnenbrille, Büro-Ted, Weihnachts-Ted, Rennfahrer und Burger-Mütze lassen sich mit jeder freigeschalteten Fellfarbe kombinieren. «Ohne Extras» und das erste Fell ergeben den ursprünglichen grauen Kater. Das zusätzliche Feld `outfit` im bestehenden Spielstand ist optional. Fehlende und unbekannte Werte ergeben «Ohne Extras». Die Reihenfolge der fünf Fellfarben, die Bedingungen, Rekorde und das Format der Geister bleiben erhalten.

Der spielbare Ted nutzt folgende Bilder aus der Spielhalle. Beide WebP-Dateien wurden direkt aus den eingebetteten Daten übernommen. Zoomies lädt keine HTML-Datei eines anderen Spiels.

| Datei | Herkunft und Verwendung |
| --- | --- |
| [gesichter.webp](gesichter.webp) | `TEDOOM_ASSETS.tedExpressions` aus [TEDOOM](../tedoom.html), 1536 × 1024. Die obere Reihe zeigt den prüfenden Blick, geschlossene Augen und Konzentration. Unten folgen Schreck, Misstrauen und Freude. Die Ohren drehen sich separat. |
| [fell.webp](fell.webp) | `UT.ASSETS.coat` aus [Untitled Ted Game](../untitled-ted-game.html), 720 × 504. Rücken, Keule, Pfoten und der schmale Fellstreifen unten liefern die Texturen. |
| [Originalporträt](../assets/cast/ted.webp) | Vergleich für Proportionen, Wangen, Schnauze, dunkle Nase und Lidschräge. Auch für Kommentare, Sammelfoto und während des Ladens des Gesichtsbogens. |

`prepareTed` baut nach dem Dekodieren kleine, wiederverwendbare Canvas-Teile auf. `expression` verbindet die Gesichtsbilder mit Iris, Lidern, Schnurrhaaren und Maul. `Race.events` hält die Zeitpunkte für Absprung, Landung, Fischli, Beinahetreffer und Ziel am jeweiligen Läufer fest. Die Zeit stoppt in der Pause. Bei einem Neustart erhält Ted einen frischen Animationszustand. `surroundings` prüft im sichtbaren Lauf unter anderem Staubsauger, bewegte Gegner und erreichbare Fischli. `Sound.voice` synthetisiert die Laute über den vorhandenen Effektkanal mit einer gemeinsamen Sperrzeit.

`p.x` und `p.y` bleiben der Bodenkontakt. `stride` und `stepPose` leiten den Schritt aus der Strecke entlang der Schiene ab. In der Stützphase gleicht die Pfote den Weg des Läufers aus. Auf Kurven liefert `point` die Höhe unter jeder Pfote. Beim Einrollen zieht Ted die vier Pfoten zum Rumpf, beugt den Rücken und wickelt den Schwanz um den Körper. Sein Kopf behält die Grösse aus dem Sprint. Bei der Rolle dreht sich der Körper mit höchstens 14 Radiant pro Sekunde. Der Kopf folgt mit begrenzter Neigung. Der Zeichenfaktor bleibt auch im Rolltor bei 1,62 im Querformat beziehungsweise 1,71 im Hochformat. Die Kamera lässt bei Tempo mehr Details stehen und fährt im Ziel etwas näher heran.

Der Titel zeigt Sprint, Bremsung, Blick und Fellpflege. Weltkarte, persönliche Bestzeiten in der Levelwahl, Fellvorschau und Abrechnung verwenden dieselbe Figur. Bei einem verlorenen Versuch folgt wie bisher die Rückkehr zum Checkpoint. Es gibt keine separate Online-Rangliste und keinen eigenen Game-over-Dialog.

## Dateien und Suchanker

| Pfad | Aufgabe und Einstieg |
| --- | --- |
| `../index.html` | Vorhandener Katalog, ergänzt um `data-game="zoomies"`, Titel, Beschreibung, Bildvarianten und Link |
| `index.html`, `style.css` | Spielfläche, Hauptmenü, Dialoge, Bedienelemente, `#hud`, `#controls`, Hoch- und Querformat |
| `physics.js` | `Track`, `Grid`, `point`, `platform`, `animate`, `sweep`, `detach`, `launch`, `clearEdge`, `ground`, `air`, `solid`, `travel`, `move`, `Clock`, `camera` |
| `lab.js` | Reproduzierbare Teststrecken mit variabler Anlauflänge und Material für Looping, Wand, Gefälle und dünnes Hindernis |
| `levels.js` | `worlds`, `scores`, `challenges`, `Course.build`, `booster`, `lanes`, `stars`, `training`, `endless`. Enthält alle 32 von Hand angeordneten Streckenfolgen |
| `branches.js` | `plans`, `withBranch`, `buildBranch`, `select`, `branchStep`, `routeKeys` für Einbauposition, Verlauf, aktive Verbindungen und Wegwahl |
| `contours.js`, `scenery.js` | Gemessene Kontaktpunkte, `drawScenery`, `landscapeRail` und `drawJunction` für Panoramen, Gebäudekanten, Materialien und Wegweiser |
| `race.js` | `Race.tick`, `advance`, `interact`, `encounter`, `swing`, `scatter`, `hit`, `bossTick`, `bossPose`, `targetPose`, `returns`, `coreHit`, `prune`, `rating` |
| `ted.js` | `brush`, `prepareTed`, `expression`, `head`, `stepPose`, `accessory` und `ted`. Bewegliche Katze mit gemeinsamen Gelenken und Texturen für alle Posen |
| `art.js` | `pictures`, `background`, `rail`, `person`, `enemy` und Zeichnung der Sammelobjekte |
| `render.js` | `paint`, `boss`, `things`, `booster`, `rollGate`, `star`, `property`, `Effects` mit 172 wiederverwendeten Plätzen, `titleRun`, `film` für Anfang und Ende |
| `audio.js` | `Sound extends TedAudio`, `songs`, `replies`, `_schedule`, `cue`, `lines`. Acht eigene Melodien mit zweiter Phrase und Zusatzstimmen für hohes Tempo und Bosskämpfe |
| `progress.js` | `read`, `write`, `result`, `ghostKey`, `ghost`, `wardrobe`. Lokale Rekorde, alte Laufzeiten und Fellvarianten |
| `game.js` | `screen`, `select`, `start`, `results`, `poll`, `input`, `frame`, `credits`, Tastatur und Pointer Capture |
| `worlds0.webp`, `worlds1.webp` | Zwei Hintergrundatlanten für die Welten 1–4 und 5–8 |
| `../assets/thumbnails/zoomies.webp`, `../assets/thumbnails/720/zoomies.webp` | Arcade-Cover in 1600 × 900 und 720 × 405 Pixeln |
| `../tests/zoomies-route.js` | `steering` und `drive` für verschiedene Eingabefolgen ab Start |
| `../tests/zoomies-checks.js` | Gemeinsame Prüfungen für Node und Chrome, Einstieg `Zoomies.checks()` |
| `../tests/zoomies.test.cjs` | Einstieg für den Node-Test |
| `../tests/zoomies-browser.py` | HTTP-Testserver, Chrome, Katalogeinstieg, Touch, Spielmodi und vollständiger Kampagnendurchlauf. `--motion` prüft die vier Linien mit `motion_checks` |
| `README.md` | Bedienung, Architektur, Prüfergebnisse und Bildnachweis |

Die vorhandenen Porträts aus `assets/cast/` dienen als Vorlagen und werden für Auftritte und Kommentare geladen. Teds Spielfigur wird aus beweglichen Körperteilen gezeichnet. Der örtliche Mixer aus `assets/ted-audio.js` übernimmt Audio-Freischaltung, Instrumente und Pausen. Die Speicher- und Eingabelogik orientiert sich an `tedple-run/progress.js`, `tedple-run/game.js` und `metal-ted/app.js`. Das Spiel nutzt die lokalen Schriften Bangers und DM Sans und verändert keine Speicherstände anderer Spiele.

## Physik und Streckenbau

`Clock` verarbeitet 120 Physikschritte pro Sekunde. `move` zerlegt sie abhängig von der Geschwindigkeit weiter. Ted läuft mit einer vorzeichenbehafteten Geschwindigkeit entlang der Bogenlänge einer Schiene. Die vertikale Tangentenkomponente bestimmt die Hangbeschleunigung. Beim Sprung wird die Geschwindigkeit in die kartesischen Komponenten der Tangente und der Oberflächennormalen zerlegt. `Track.sweep` ermittelt den ersten Schnitt mit einer von oben erreichten Oberfläche. Ein räumlicher Index mit 256 Pixel breiten Zellen begrenzt die Kollisionsabfragen.

Ein Looping zweigt am Tangentialpunkt vom flachen Boden ab. Bei negativer erforderlicher Normalkraft oder Stillstand im steilen Abschnitt wechselt Ted in den freien Flug. Der flache Weg bleibt als Auffangfläche bestehen. Die Kamera dreht sich nicht. Während der Fahrt durch den Looping weichen Weganzeige, Meldungen und Sprechblasen aus dem Bild. Die Laufgeschwindigkeit bestimmt den Blickvorsprung und die Bildbreite. Die Optionen erlauben reduzierte Bewegung.

Die Einträge in `scores` kombinieren handgesetzte Streckenbausteine. Zahlen bestimmen Höhen, Tiefe oder Radius in Pixeln. In `F125yc` hat die Verzweigung den Höhenparameter 125, unten liegt Wolle und oben eine Dose. Die Abkürzungen `c`, `p`, `y`, `n` stehen für Dose, Foto, Wolle und Katzenminze. Die Buchstaben von ZOOM erhalten je einen eigenen Platz.

| Code | Geometrie oder Begegnung |
| --- | --- |
| D, T, I, B | Tal, Teppichhügel, Eis und weltabhängige Fahrbahn |
| L, W, F | Looping, Wandlauf und schnelle Abzweigung |
| J, S, R | Plattformen, Federbett oder Brötchen und Wäscheleine |
| Y | Zwei Wegweiser, sechs oder sieben mögliche Verbindungen, Rückkehr in die gemeinsame Strecke |
| K, X | `Course.interchange` mit drei Höhen, Weltmechanik, Katapult und Lift sowie `bonusRoom` mit freischaltbarem Expressrohr |
| V, G, P | Windfeld, geänderte Schwerkraft und Katzenklappe |
| @, ~ | Gegner und bewegliche Maschinen |
| `#`, `\|`, `!`, `boss` | Durchbrechbares Hindernis, Rolltor mit Anlaufstreifen, Checkpoint und Weltfinale |
| `:boost`, `:roll`, `:split`, `:stars` | Laufbooster, Rollbooster unten, beide Spuren einer Verzweigung oder drei Flugsterne am bezeichneten Streckenstück |

Die Startbahn beschleunigt Ted bei freiem Lauf in 97 Schritten auf 96 km/h. `branchStep` wertet die Eingabe vor `move` aus. Die Auswahl verbindet die tatsächlichen Schienen in beide Richtungen. `locked` sperrt die anderen Varianten für Landungen, Fischli, Sachschaden und Booster. Die Spielerfigur bleibt während des Wechsels in Weltkoordinaten. Die Flugpunkte der Sprungfelder folgen der normalen Schwerkraft. Der obere Weg in 4–1 hat einen eigenen Alpenlooping. Die Richtzeiten enthalten für die neuen Abschnitte sechs zusätzliche Sekunden, in 2–1 sieben.

Die sieben Panoramen stammen aus der eigens für Zoomies erstellten Weltvorschau. `sofa.webp` und `tisch.webp` zeigen die Wohnung. `gasse.webp`, `first.webp`, `tram.webp` und `muehle.webp` gehören zu Zürich. `alpen.webp` zeigt den Felsbogen. `panorama` lädt sie bei Bedarf einmal pro Seite. Kontaktpunkte und Bild verwenden denselben Ursprung und Massstab. Ausserhalb dieser Bildabschnitte zeichnen die Welten ihre Materialien und Kulissen mit Canvas. Solange ein Bild lädt, zeigt das Spiel die physische Bahn.

Die Kampagne enthält 184 Laufbooster und 112 Rollbooster, darunter 44 Verzweigungen mit beiden Varianten und fünf Rolltore. Dazu kommen 65 Sternfolgen. Die 40 verstärkten Looping-Anläufe ersetzen dort die kleinen Tempohelfer. Die restlichen `pad`-Objekte vor Loopings und Dreifachweichen behalten ihre bisherige Mindestgeschwindigkeit. `Race.interact` prüft Schiene, Bogenlänge, Laufrichtung und Haltung. Pro Durchfahrt löst der Streifen einmal aus. Beim Verlassen wird der Kontakt aufgehoben, für erneutes Auslösen gilt eine Sperrzeit von 0,65 Sekunden. Die Checkpoints behalten ihre Reihenfolge. Durch die neuen Wege ändern sich die Distanzen.

Die Toröffnung ist 82 Weltpixel hoch. Der Couchtisch ist 830 Weltpixel breit, die weiteren Tore sind 170 breit. Ausschliesslich für dieses Hindernis prüft `solid` 76 Pixel eingerollt oder 88 Pixel aufrecht und berücksichtigt mit `gateReach` den Überhang des Körpers. Andere feste Hindernisse behalten ihre bisherigen 21 beziehungsweise 42 Pixel. `p.passage` hält die Rolle vom goldenen Anlaufstreifen bis hinter den Torrahmen und verhindert Aufstehen und Absprung im Durchgang. Am Ausgang gilt wieder die aktuelle Eingabe.

Die beweglichen Plattformen werden einmal pro Physikschritt aktualisiert. `Track.sweep` prüft die Relativbewegung von Pfote und Deck innerhalb des Teilschritts. Die Kamera nutzt einen vorausliegenden Punkt der aktuellen Bahn, begrenzt den Bildausschnitt bei Steilfahrten und dreht sich im Looping nicht mit. Die Katzenklappen befördern Ted in kontinuierlichen Schritten durch den Zwischenraum. Die Endlosstrecke entfernt veraltete Geometrie, Plattformen und Objekte hinter dem Checkpoint.

### Absprung, Pfoten und Landung

Beim Ablaufen an einer freien Kante merkt sich `detach` in `p.edge` die letzte Tangente, das Tempo entlang der Bahn und das vertikale Lifttempo. Während der 90 ms Sprungkulanz verwendet `command` denselben Absprung wie auf dem Boden. `launch` rechnet den Lift einmal ein und erhält die seit der Kante hinzugekommene horizontale Steuerung. Die Sprungeingabe bleibt 115 ms gepuffert. Loslassen verkürzt den Sprung.

`travel` zählt nach `solid` und vor den Begegnungen nur den zurückgelegten Bodenweg. Das schliesst das Reststück bis zur Kante und beide Seiten einer Bahnnaht ein. Vor dem Rolltor stützt sich Ted mit den Vorderpfoten ab. `p.gait` und `p.steps` stehen während der Blockade still. Die Schrittgeräusche folgen den Stützphasen und liegen mindestens 85 ms auseinander. Die Drehung in der Luft läuft unabhängig weiter.

`air` ermittelt vor der Projektion die Geschwindigkeit senkrecht zur Oberfläche relativ zum Boden. `p.impact` bestimmt über `impactWeight` in `ted.js` die Bewegung der Gelenke, den Staub in `Effects.land` und den Pegel in `Sound.cue`. Nach einer harten Landung federt die Brust nach 56 ms am stärksten ein. Hinterpfoten, Ohren und Schwanz folgen bis 205 ms. Ein neuer Sprung hat Vorrang. Das Ereignis `land` übergibt weiter die Flugdauer für `p.flight` und die bisherige Wertung.

`levels.js` legt beide Ziele unter `task` fest. `Course.interchange` ordnet dem Sofa seine Landebahnen zu. `buildBranch` in `branches.js` liefert die Positionen für die Trammarkierungen in `render.js`. Die zweite Weiche nimmt den Sprungbefehl entgegen. `Race.interact` prüft daher die tatsächlich befahrenen Schienen von Steg und Verbindung `21`. `Race.taskEvent` prüft die Landung oder die Abfolge von Sofakontakt, Sprung und mittlerer Bahn. Der offene Versuch liegt auf dem Fahrer, `taskDone` beim Rennen. `taskHint` und `results` in `game.js` zeigen Hinweis und Abschluss. Der Spielstand erhält kein neues Feld.

## Bosskämpfe und Spielstände

Martin verfolgt Ted mit der Decke und bremsenden Kissen. Diana stellt Motorradsperren auf. Der Elektrogrill erfordert drei Rollschalter. Die beschleunigende Schneekugel schickt Schneewehen, im Park pendeln Wagen entgegen. Am Flughafen verlängern drei Gates die Frist. In der Fabrik zieht der Sauger mit wechselnder Stärke an Ted. Die Rückansicht zeigt entfernte Verfolger in einem Rahmen.

Im Finale liefert `Race.targetPose` die Position der drei Futterkugeln für Darstellung und Kontaktprüfung. Rollen, Dash oder Zoomies lenken eine berührte Kugel zum Minz-Prototyp. `Race.bossPose` liefert die Weltposition, Neigung, Skalierung und den Kernkreis. `coreHit` prüft das Bewegungssegment relativ zum mitbewegten Kern in beiden Achsen. `render.js` verwendet denselben Kreis. Erst drei tatsächliche Einschläge und das Erreichen des Abschnittsendes lösen den Sieg aus. `reset` verwirft Schüsse und Gegnerzustand und reaktiviert die drei Ziele.

`zoomies.save.v1` behält Version 1 und verwendet `layout: 3`. Beim Lesen früherer Spielstände bleiben Freischaltungen, Pfoten, Fotos, Wolle, Endlosweite und Optionen erhalten. Frühere Streckenzeiten werden je Level unter `classic` geführt und in der Auswahl als „Früher“ angezeigt. Sie sind wegen der veränderten Streckenlänge separat gewertet. Alte Geister bleiben in `zoomies.ghost.<ID>` erhalten. Zeiten aus Layout 2 stehen unter `momentum`. Bei einer solchen Zeit schreibt das Spiel den neuen Geist nach `zoomies.ghost.routes.<ID>`. Bei ausschliesslich klassischen Zeiten bleibt der neuere Schlüssel `zoomies.ghost.momentum.<ID>` in Gebrauch. Ohne archivierte Zeit gilt der ursprüngliche Schlüssel. `routes` speichert die bereits abgeschlossenen Verbindungen, zum Beispiel `21` für Limmatsteg und Tramplatz. Neue Aufzeichnungen enthalten Position, Winkel, Blickrichtung, Geschwindigkeit, Laufstrecke, Boden- und Rollzustand. Die Anzeige interpoliert zwischen den Messpunkten.

## Bewegungsprüfung vom 19. Dezember 2026

ZOOMIES (`zoomies`) unter Windows mit Node 24.15.0 und Chrome 159 über Playwright. Die lokalen ZOOMIES-Dateien entsprachen zu Beginn `e06e4ac` mit `physics.js` aus Git-Blob `b2abe20c3414`. Die temporäre Diagnose lief vor und nach der Änderung. Der dauerhafte Test `First sofa from spawn` erkennt das Verlassen des ersten Lifts in einer Referenzfahrt und setzt die Sprünge in neuen Läufen relativ zu dieser Kante.

| Messung | Vorher | Nachher |
| --- | --- | --- |
| 8–1 ab Start, Höhe in px, letzter Bodentick und erste zwei Luftticks | 88,00 / 152,01 / 152,01 | 88,00 / 89,38 / 89,38 |
| Erste Landung auf der mittleren Bahn, x in px | 18’995 / 19’281 / 19’288 | 18’995 / 19’002 / 19’010 |
| Isolierter Lift abwärts, Höhe in px bei 0 / 1 / 2 Ticks Verzögerung | 85,19 / 152,01 / 152,01 | 85,19 / 86,63 / 86,63 |
| Isolierter Lift aufwärts, gleiche Eingaben | 237,10 / 152,01 / 152,01 | 237,10 / 235,65 / 235,65 |
| 240 blockierte Ticks an fünf Rolltoren und im Pfotenlabor, Weg in px / Gangzyklen | +15,917 / +0,279 | 0 / 0 |

Alle drei Fahrten ab Start erreichten das Ziel mit sieben Sternen ohne Treffer oder Rücksetzung. Der erste Landepunkt verschob sich bei einem Tick Verzögerung um 7 statt 286 Pixel. An allen sechs Toren genügte ein Rollbefehl für die Durchfahrt mit einem Boost.

| Prüfung | Status | Ausführung und Beobachtung |
| --- | --- | --- |
| M1, M4, M7–M9, T4–T5, T8 | Bestanden | `node --test tests/zoomies.test.cjs` vor der Änderung 10/10, danach 20/20. 11’629 gemeinsame Prüfungen, 582 Kampagnenfahrten, 200 Routen, 7’502 Sammelobjekte und 2’118 Bahnen. Eingabegrenzen, Gegenrichtung, schräge Kanten, Dash, Loopingnaht, Landestärke, Zusatzaufgaben, Wertung und Geister geprüft. |
| A1, A4–A6, M6, M9, T1–T2 | Bestanden | `python -X utf8 tests/zoomies-browser.py` vom Katalog durch die Kampagne bis zum Abspann, Boss-Rush, Schadensjagd, Zeitrennen mit Geist, Endlosmodus, Training, Touch-Weiche und Ein-Tipp-Rolle. |
| A4–A5, A8, M4, M9, P4–P5, T1–T2 | Bestanden | `python -X utf8 tests/zoomies-browser.py --motion` für Tramplatz, Wassermühle, Sofasprung und Hochbahn. 12 Fahrten mit identischen Eingaben pro Linie, 40’188 übereinstimmende Physikschritte bei 120 Hz. Simulierte Bildausgabe mit 30 Hz bei 1366 × 768 per Tastatur, 60 Hz bei 390 × 844 und 120 Hz bei 844 × 390 per Touch-Emulation. Gleichzeitiges Lenken und Springen, Pause und Fortsetzung, stummer Ton und einmalige Bestätigung im Ziel geprüft. |
| A9, T8 | Bestanden | `node --check` für Spiel- und Testskripte sowie `git diff --check` für ZOOMIES und seine Tests. |
| P2–P4 | Bestanden | Separate Canvas- und `OfflineAudioContext`-Probe in Chrome für Tor, Landung und Folgesprung. Härtere Landung bei gleicher Testumgebung lauter als Streifkontakt. Zwölf gleichzeitige Schrittaufrufe erzeugten einen Ton. Stumm und in Pause blieb das Signal null. |
| T2–T3, P3 | Nicht geprüft | Kein physisches Mobilgerät, keine Messung der tatsächlichen Bildwiederholrate oder Eingabeverzögerung und keine Hörprobe über Lautsprecher. |

## Frühere Prüfungen vor der Bewegungsänderung

Aus dem Stammverzeichnis des Repositories ausgeführt. Chrome wird über Playwright für Python mit `channel="chrome"` gestartet.

| Befehl | Beobachtung |
| --- | --- |
| `node --test tests/zoomies.test.cjs` | Zehn Tests mit 11’406 gemeinsamen Prüfungen. 582 Kampagnenfahrten über 32 Level, alle 200 neuen Verbindungen, alle 51 Loopings, acht Bosse, drei erreichbare Pfoten pro Level und 7’502 erreichte Sammelobjekte über alle Eingabevarianten. Alle 296 Booster und 65 Sternfolgen erreicht. Zusätzlich 32 Läufe mit Rückkehr an allen 40 Checkpoints und 32 Schadensjagden mit Gold |
| `python -X utf8 tests/zoomies-browser.py` | Physikprüfungen im Browser. Zusätzlich Kampagne über die Benutzeroberfläche bis zum Abspann, Fellwechsel, Schadensjagd mit Bronze und Gold, kompletter Boss-Rush, Zeitrennen mit gespeichertem Geist, Endlosmodus, Training, Pause und Neustart. Zwei Touch-Eingaben vom Limmatsteg zur Tram, Ein-Tipp-Rolle am Couchtisch in beiden Ausrichtungen und Touch-Emulation mit Weltkarte bei 390 × 844, 844 × 390, 360 × 740 und 1024 × 768. Katalogeinstieg bei 1366 × 768 |
| `node --check` für die JS-Dateien in `zoomies/` | Syntaxprüfung bestanden |

Auch beim direkten Aufruf der lokalen `zoomies/index.html` in Chrome liessen sich die Kampagne starten, das Intro überspringen und Ted beschleunigen. Die Bildquellen wurden im Spiel geladen. Die lokalen Aufnahmen sind unter `Zoomies-Weltvorschau/Spiel/index.html` neben dem Repository zusammengefasst. Die Galerie enthält 48 aktuelle Ansichten und 28 Vergleichsbilder. Bei den Strecken zeigt sie die ältere und die neue Umgebung. Durch die neue Geometrie und Beschleunigung stimmen Zeit und Position zwischen den Aufnahmen nicht immer überein.

Bei 390 × 844 und 1366 × 768 wurden alle sieben Zürcher Verbindungen zusätzlich direkt über die Tastatureingabe in Chrome bis zur Zusammenführung gefahren. Auf dem Weg Limmatsteg – Wassermühle dauerte das Zeichnen von 159 Bildern mit synchronem Auslesen eines Pixels in der Desktopansicht im Median 8,2 ms, im 95. Perzentil 16,4 ms. Die Zeichenfläche war dabei intern 1024 × 576 Pixel gross. In der schmalen Ansicht mit 390 × 844 Pixeln waren es 5,8 und 9,0 ms. Das sind lokale Messungen der Zeichenzeit im Desktopbrowser. Die Bildrate auf einem physischen Mobilgerät bleibt ungeprüft.

Die Laborprüfungen vergleichen Beschleunigung, Reibung, Ausrollen, Gegenlenken, Hangenergie, Sprungabbruch, Rampenabsprung, Sprint, Steilwand, Aufprall auf eine drei Pixel dünne Wand und den Kameraverlauf. Fünf Anläufe prüfen den Looping bei unterschiedlichen Eintrittsgeschwindigkeiten. Die Simulation liefert bei 24, 30, 60, 90, 120 und 144 Bildern pro Sekunde denselben geprüften Zustand. Weitere Tests betreffen Zoomies-Aufbau und Ablauf, Treffer, Fischli-Verlust, Schutzzeit, den zweiten Treffer ohne Fischlis, Checkpoint-Rückkehr, Ghost-Speicherung und die Speicherbegrenzung der Endlosstrecke.

Die Streckentests geben Richtungen und Tasten vor. Sie setzen weder Positionen noch Erfolge. Sie umfahren die Portale durch Rollen und prüfen jeden Schritt der Kampagnenrouten auf unerwartete Positionssprünge. Ein separater Test durchläuft die Katzenklappe. Die Testlinie mit Dash und Abkürzungen benötigte im Mittel 20 Prozent weniger Zeit als die sichere Linie. Gemessen wurde der Mittelwert der relativen Zeitersparnis je Level mit den Eingabefolgen aus `tests/zoomies-route.js`.

Die Routenprüfung vergleicht die tatsächlich berührten Bahnen je Level in der Reihenfolge, in der `Course` sie erzeugt. Die Hauptfahrten und die ergänzenden Eingabefolgen in `detours` erreichen zusammen 2’118 von 2’118 Bahnen, einschliesslich aller 63 beweglichen Plattformen und 31 Wandläufe. Jede der drei Höhen der Tempoweiche wird separat vom Einstieg bis zum Auslauf geprüft. Für die beiden zusätzlichen Wegweiser wird jede vorgesehene Kombination gefahren. Die Prüfungen vergleichen die benutzten Schienen, die Checkpoint-Reihenfolge und die gesperrten Objekte der inaktiven Wege. Die Messung erfasst keine beliebigen Kombinationen aus allen sonstigen Abzweigungen.

Für die Checkpoint- und Schutztests rufen die Prüfungen nach Erreichen des jeweiligen Ortes `Race.reset` beziehungsweise `Race.hit` auf. Weitere Testfahrten lassen sich einholen und verfehlen alle drei Futterkugeln vor einem erfolgreichen Wiederholungsversuch. Tests für `coreHit` prüfen auch Vorbeiflüge über und unter dem Kern. Der Migrationstest arbeitet mit einem nachgebildeten alten Spielstand und prüft beide Geister nach erneutem Lesen.

Der längere Browserdurchlauf steuert den Zeitstempel von `requestAnimationFrame` und schickt Tastaturereignisse. Die Spiellogik und die Zeichenfunktionen laufen dabei regulär. Die Prüfung verwendet 24, 30 und 40 simulierte Bilder pro Sekunde im Wechsel. Desktop-Einstieg und Mehrfingertests laufen mit der normalen Browseruhr.

### Frühere Streckenprüfung vor dem Einbau der Wegweiser vom 17. Dezember 2026

Windows, Chrome 159 über Playwright und Node. Die Aufnahmen des Streckenupdates liegen lokal ausserhalb der Website im Ordner `Zoomies-Strecken-20261217`.

| Prüfung | Status | Beobachtung |
| --- | --- | --- |
| M1, M9, P2 | Bestanden | Alle fünf Rolltore und die Trainingspassage aus dem Stand mit einem Tastendruck durchfahren. Ein Test prüft das Sperren des Sprungs unter dem Rahmen und den Sprung nach der Ausfahrt. Getrennte Fahrten prüfen Überlaufen, Überspringen und Umgehen eines Laufboosters sowie die Punkte und Energie für eine Sternfolge. |
| T1, T2, P5 | Bestanden | `roll_gate` in Chrome fährt zur ersten Schranke, hält an und tippt einmal auf «Roll». Bei 390 × 844 und 844 × 390 blieb der Zeichenfaktor bis zur Ausfahrt konstant. Eingabehinweis und Farbwechsel der Taste wurden geprüft. |
| M6–M8, T8 | Bestanden | Nach einem zu schnellen Anlauf auf den Freizeitpark-Boss wurde vor dem Finale ein normaler Looping-Anlauf beibehalten. Mit den ergänzten Absprungvarianten erreichten die Testfahrten wieder sämtliche Plattformen und Fischli. Die Kampagne lief im Browser bis zum Abspann durch. |
| T3, P3 | Nicht geprüft | Für die Streckenfassung gibt es keine neue Messung der Bildzeiten auf Mobilhardware und keine Hörprobe der Booster- und Sternklänge. |

### Frühere Bild- und Bewegungskontrolle vom 17. Dezember 2026 vor dem Streckenupdate

ZOOMIES (`zoomies`), Windows, Chrome 159 über Playwright. Der Vergleich mit dem Ausgangsstand `7677bb4` liegt lokal ausserhalb der Website im Ordner `Zoomies-Vergleich-20261217`. In `Vergleich.html` schaltet ein Klick zwischen den Aufnahmen um. Die Bilder sind höchstens so gross wie im aufgenommenen Spiel.

Die Grössenproben verwendeten 1,53, 1,62 und 1,71. Mit 1,62 im Querformat bleiben bei 182 km/h Augen, Schnauze und Vorderpfoten erkennbar und die nächste Bahn ist sichtbar. Im Hochformat gibt 1,71 dem Gesicht auf dem schmalen Bildschirm mehr Platz. Das sind rund 33 und 40 Prozent mehr als der bisherige Zeichenfaktor 1,22. Der tatsächliche Platz auf dem Bildschirm hängt auch von der Kamerafahrt ab. Die damalige Verkleinerung an der Schranke wurde im anschliessenden Streckenupdate entfernt.

| Prüfung | Status | Beobachtung |
| --- | --- | --- |
| A1, A4–A6, M1, M6–M8, T8 | Bestanden | Die oben genannten Node- und Chrome-Läufe wurden wiederholt. Drei zusätzliche Node-Tests prüfen den Bodenkontakt aller vier Pfoten bei fünf Geschwindigkeiten und beiden Grössen, Aufwachen, Absprung, Landung, Rolltempo, Checkpoint und Kostümdaten. |
| P1, P2, T1 | Bestanden | 24 Bildpaare bei 1366 × 768 und in emulierten Mobilansichten bei 390 × 844 und 844 × 390. Gleiche Eingabefolgen und Aufnahmezeitpunkte für Stand, Gangarten, Sprung, Rolle, Looping, Bremsen, Treffer, Boss, Titel, Ziel, Menüs, Schranke und Ruheposen. Die beiden `Zustaende.json` stimmen einschliesslich gerundeter Position und Geschwindigkeit überein. Vollbild ein und aus sowie Fensterwechsel im laufenden Spiel geprüft. |
| P2, P5, M9 | Bestanden | Nach Korrektur der zweiten Bildreihe prüft der Browsertest den Bildkontrast aller sechs Gesichter. Nachkontrolle der Sprungpose mit freier Schnauze und der getrennten Lauf- und Putzphasen in der Vorschau. Alle sechs Kostüme und «Ohne Extras» in Auswahl und Spiel aufgenommen. |
| T2, T4, T5 | Bestanden | Tastatur, Touch-Emulation, simuliertes Gamepad, Fokusverlust, Pause und Fortsetzung geprüft. Ein isolierter Spielstand behielt nach Kostümwechsel und Neuladen die Freischaltungen und Wertungen. Beschädigte Daten, verweigerter Lesezugriff und Schreibfehler wurden mit Testobjekten geprüft. |
| P3, P4 | Bestanden | Im `OfflineAudioContext` ergaben zehn einzelne Reaktionen einschliesslich zweier Landestärken ein messbares Signal. Sperrzeit, stummgeschaltete Effekte und Pause geprüft. |
| T3 | Bestanden | Vergleich der reinen Zeichenzeit von `paint` mit synchronem Auslesen eines Pixels in Level 8–4. Nach 30 Aufwärmbildern wurden je 120 Bilder gemessen. Bei 1366 × 768 stieg der Median von 11,5 auf 15,1 ms und das 95. Perzentil von 14,8 auf 17,6 ms. Bei 390 × 844 stieg der Median von 7,7 auf 9,1 ms und das 95. Perzentil von 9,8 auf 11,2 ms. |
| T2, T3, P3 | Nicht geprüft | Für Hardwaretests, Eingabeverzögerung und eine Hörprobe standen keine externen Geräte zur Verfügung. Die Bildzeiten stammen vom selben PC. Sie enthalten weder Eingabe noch Bildschirmausgabe. |

## Grenzen der Prüfung

- Die handgesetzten Levels nutzen gemeinsame Geometrie- und Begegnungsbausteine. Sammelobjekte auf getrennten Wegen erfordern mehrere Versuche. Die Erreichbarkeit ist pro Objekt nachgewiesen.
- Es gab keinen Test auf einem physischen Smartphone, mit einem echten Controller, in Safari oder Firefox. Die simulierten Zeitstempel messen keine erreichbare Bildrate auf konkreter Hardware.
- Spielstand und Geist sind lokal an den Browser und Ursprung gebunden. Der Geist speichert bis zu sechs Minuten mit 20 Punkten je Sekunde. Blockierter oder voller Browserspeicher kann die dauerhafte Speicherung verhindern.
- Die Audioereignisse liefen in Chrome. Eine Hörprobe auf unterschiedlichen Lautsprechern sowie eine Bewertung der Schwierigkeit durch unabhängige Spieler stehen aus.
- Kein Upload, Push oder Deployment wurde vorgenommen.

## Bildnachweis und endgültige Prompts für Cover und Hintergründe

Eingebautes Imagegen-Werkzeug. Die beiden Aufnahmen für das Cover waren `assets/cast/ted.webp` und `assets/cast/martin.webp`. Die erzeugten Bilder wurden lokal als WebP exportiert.

### Cover und Katalogvariante

> Use case: illustration-story. Create a premium, wildly kinetic 16:9 horizontal arcade game cover, edge to edge. Reference image 1 is the actual Ted, the stocky round-cheeked blue grey British shorthair with a pale silver muzzle, charcoal little nose and grey-green eyes. Reference 2 is Martin, preserve his recognizable head, blond short swept hair and light beard. Cinematic, energetic, feature animation quality painterly 3D illustration, crisp glossy stylized fur, strong silhouettes, vibrant indigo midnight interior, glowing cyan light trails and warm golden highlights. In a Swiss living room at night Ted is absolutely hurtling towards us, diagonally from deep left to front right, his enormous dilated wide-open excited eyes and swept-back ears dominating the RIGHT half. Huge foreshortened outstretched running paws, extended body and trailing tail. Furniture, pillows, feathers, little shiny gold fish shaped tokens fly in his wake. A curved swooping carpet racetrack banks through the apartment, luminous cyan and orange speed streaks. In the middle distance a visibly exhausted Martin in blue striped pajamas staggers in a doorway. A small luminous digital alarm clock clearly reads "03:17". At UPPER LEFT an enormous beautifully designed, clearly readable slanted chunky arcade wordmark "ZOOMIES" spelled Z O O M I E S once, white to golden yellow gradient letters with dark indigo extrusion and cyan rim light, title entirely within frame. Keep the area below the title, bottom left quadrant, relatively dark with sweeping speed lines so game buttons can go there later. No other type, no UI, no border, no watermark. Clearly separated expressive faces. Stunning polished video game key art, dramatic low wide angle.

### Welten 1–4

> Use case: illustration-story. A production sprite atlas with EXACTLY FOUR distinct atmospheric painted background landscapes for a colorful side scrolling cat platformer. Wide 16:9 canvas, perfectly regular TWO BY TWO rectangular grid of four equal 16:9 scenes, dividing at exact horizontal & vertical center, touching edge to edge, NO margins, borders, frames, logos, letters, numbers, marks or labels. Each quadrant is a COMPLETE independent 2D game background. Side view, straight-on level camera. No player, characters, platforms, gameplay objects, UI or ground in front. Only the richly layered environment in soft middle distance and far distance. Beautiful stylized animation studio lighting at 3 AM, sophisticated indigo and violet shadows, glowing cool blue and warm amber practical lights, strong cinematic silhouettes, soft textures, playful, calm, restrained contrast for use behind gameplay. Compose detail in upper half of each landscape. TOP LEFT: cosy lived-in Swiss apartment living room with big moonlit windows, billowing curtains, bookcases, houseplants, framed pictures, sofa and floor lamp. TOP RIGHT: midnight Zürich rooftop skyline with neon cyan and pink lights, chimneys, church towers, canal, cranes, twinkling stars, big moon. BOTTOM LEFT: whimsical giant hamburger diner kitchen with huge burgers, red striped awning, stainless counters, bright fridge and hanging pots. BOTTOM RIGHT: luminous snowy Swiss Alps, Matterhorn, pale pink dawn sky over snowy peaks, cable cars, cozy alpine chalet restaurants glowing and snowy pine trees.

### Welten 5–8

> Use case: illustration-story. A production sprite atlas with EXACTLY FOUR distinct atmospheric painted background landscapes for a colorful side scrolling cat platformer. Wide 16:9 canvas, perfectly regular TWO BY TWO rectangular grid of four equal 16:9 scenes, dividing at exact horizontal & vertical center, touching edge to edge, NO margins, borders, frames, logos, letters, numbers, marks or labels. Each quadrant is a COMPLETE independent 2D game background. Side view, straight-on level camera. No player, characters, platforms, gameplay objects, UI or ground in front. Only the richly layered environment in soft middle distance and far distance. Beautiful stylized animation studio lighting at 3 AM, sophisticated indigo and violet shadows, glowing cool blue and warm amber practical lights, strong cinematic silhouettes, soft textures, playful, calm, restrained contrast for use behind gameplay. Compose detail in upper half of each landscape. TOP LEFT: delightful Swiss amusement park at night with bright glowing pink and gold ferris wheel, sweeping rollercoaster, booths and fireworks. TOP RIGHT: Zurich international airport at night with lit control tower, glass terminal and parked jet plane, glowing runway lights. BOTTOM LEFT: bright turquoise and copper cat food cannery factory interior, tubes and valves, machinery and tin cans with fish symbol. BOTTOM RIGHT: completely surreal violet dream universe with glowing nebula, swirling pastel clouds, upside down floating furniture, giant floating canned fish tins, cat flap portals, magical stars.
