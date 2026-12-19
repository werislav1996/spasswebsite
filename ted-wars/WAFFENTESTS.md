# Ted Wars · Testmatrix für Waffen und Werkzeuge

Am 19. Dezember 2026 auf Windows mit Node.js 24.15.0 im Arbeitsbaum auf Basis von `1698923` geprüft. Grundlage ist `WAR_WEAPONS` im [Spiel](../ted-wars.html), Suchanker `TED_WARS_ARSENAL`. Die [Simulationsprüfung](../tests/ted-wars-weapons.test.cjs) lädt dieselben Skripte wie die Seite und lässt sich im Hauptverzeichnis mit `node tests/ted-wars-weapons.test.cjs` wiederholen. Die separat erwähnten Selbstprüfungen stammen aus `WarGame.verifyRules()` und laufen auch mit `node tests/ted-wars.test.cjs`.

## Ergebnis der Simulation

**Bestanden** für M1, M9 und T8 im unten beschriebenen Umfang. Alle 52 eindeutigen Einträge waren im Training auswählbar und hatten dort unbegrenzte Munition. Im lokalen Zweiteamspiel bestanden je 52 Einsätze, 52 Versuche am linken Rand, 52 am rechten Rand und 52 Fälle mit Tod der aktiven Figur nach dem Auslösen. Dazu kamen Gegenproben für Hindernisse, Abwurfziele, Zünder, Wind und Suchflug.

- `prepare` wählt die passende Figur, prüft die Anfangsmunition, zeitliche Sperren, leere Vorräte und das Ausrüsten. Die kontrollierte Testinsel verwendet die echte Geländemaske, einen ebenen Boden und bei Bedarf zusätzliche Hindernisse. Ein Schritt dauert 1/60 Sekunde.
- `functional` prüft den Verbrauch, die Wirkung und die Zugphase. Bei einstellbarer Stärke werden zwei Vorschauen verglichen und die erste Flugstrecke nach dem Schuss mit der Vorschau abgeglichen. Für Zielpunkte prüft der Test die Koordinaten und verwirft ungültige Zahlen. Bei wählbarem Zünder prüft er den Bereich von einer bis fünf Sekunden sowie einen Ablauf nach einer Sekunde ohne vorzeitigen Kontakt.
- `boundary` richtet jede Waffe am linken und rechten Rand nach aussen. Zielpunkte werden auf die Karte begrenzt. Bei fehlendem Platz, Anker oder Gegner darf das Spiel die Aktion nur ohne Verbrauch abweisen. Im Todesfall sind zusätzliche Schüsse, Waffenwahl und Sprünge gesperrt. `finish` prüft in allen vier Läufen, dass die nächste lebende Seite mit endlichen Positionswerten und ohne offene Angriffe übernimmt.
- Bei Schadenswaffen zählt der Test nur den Schaden, den die Waffe selbst beim Gegner anrichtet. Fallschaden zählt separat. Der Test prüft die Obergrenze pro Angriff. Werkzeuge ohne Schadenswirkung werden an ihrem jeweiligen Effekt gemessen. Eine Grasfläche, einzelne Schusswinkel und feste Ziele ersetzen keinen Durchlauf aller möglichen Karten, Teams und Windwerte.

## Browserprüfungen

**Bestanden** am 19. Dezember 2026 unter Windows mit Playwright und Chrome 159.0.8154.108. Die Mobilansichten verwenden Browser-Touchereignisse in emulierten Viewports. Die Tests lesen das gestartete Spiel und die Kamera aus. Ausrüsten, Zielen und Feuern erfolgen über die Bedienelemente.

| Prüfung | Befehl im Hauptverzeichnis | Beobachtung |
| --- | --- | --- |
| A3, A4, M9, P5, T1, T2 | `python tests/ted-wars-arsenal.browser.py` | 52 von 52 Einträgen bei 390 × 844 im Training per Touch ausgerüstet und ausgelöst. Alle zwölf Zielwaffen erhielten einen Punkt auf der Insel. Ein ungültiger Laserpunkt löste keinen Angriff aus. Bei den sechs wählbaren Zündern bestätigte der Test die eingestellte Laufzeit am Geschoss. |
| A4, M9, P5, T1, T2 | derselbe Lauf | Handgranate, Ente, Schrotflinte, Seil, Jetpack, Teleporter und Laserpointer zusätzlich bei 360 × 800, 430 × 932, 844 × 390, 932 × 430 und 768 × 1024. Zusammen 87 Einsätze. Bei 1366 × 768 sieben Ausrüstungen per Maus. Der Test misst die sichtbaren Bedienelemente und prüft ihre Erreichbarkeit. |
| A4, P5, T2 | derselbe Lauf | Winkelkorrektur und zweiter Schuss mit zwei Fingern, gleichzeitiges Schwingen und Einziehen sowie Lenken mit Schub. Abbruch, Loslassen ausserhalb der Feuertaste und Verlust der Zeigererfassung lösen keinen Schuss aus. Simulierte Sicherheitsabstände bei 360 × 800 oben 36 und unten 24 Pixel, bei 844 × 390 beidseits 46 und unten 20 Pixel. |
| A4, A5, A6, M1, T1, T2 | `python tests/ted-wars-burger.browser.py` | Auf allen sechs Touchgrössen während und nach dem Rückzug gesteuert. Nach mehr als zwei Sekunden und bei `retreatTime === 0` ändern Links, Rechts, Hoch und Runter die gemessenen Geschwindigkeiten in der erwarteten Richtung. Auch Diagonale, Halten, Kamera, stehende Figur, Restzeit, Abbruch und Ablauf nach vier Sekunden bestanden. |
| A4, A5, A6, M10 | derselbe Lauf | Erfassung verloren, mit gehaltenem Stick pausiert, fortgesetzt, früh eingeschlagen und Zug gewechselt. Am Desktop (1366 × 768) Pfeiltasten, gesperrte Kameragesten und Neustart im Flug geprüft. Eine Bildwiederholung hielt die Partie an und übernahm keine Bewegung in den nächsten Zug. |
| A1, A5, A6, A7, T4, T5, T7 | `python tests/ted-wars-browser.py` | Dateistart und HTTP-Unterpfad, Katalog, Vollbild, Training, Eingaben, Editor, vier Teams, Kampagne, KI, Wiederholung, Drehung ins Querformat und Speicherfehler. |
| M2, M4, M10, T8 | `node tests/ted-wars.test.cjs` | 164 Selbstprüfungen, 16 Soloaufträge, 14 gewonnene Kampfmissionen, beide zusätzlichen Seilparcours, 14 KI-Simulationen, vier Teams und Kartenformat. Der KI-Burgertest setzt gezielt die KI-Zuordnung und vergleicht die Bahn mit und ohne Eingabe. |
| M4, T8 | `node tests/ted-wars-topology.test.cjs` | 750 Kartenpaare über beide Geländegenerationen. |

Zusätzlich in Playwright-WebKit 26.6 bei 390 × 844 und 932 × 430 den Burger per Touch ausgerüstet und abgeschossen, Stick angetippt und losgelassen, Anzeige und Kamerabild kontrolliert, pausiert und fortgesetzt. Die vollständige Richtungsprüfung mit mehreren Fingern lief in Chrome. Für die genauen Flugzeitpunkte steuert der Burgertest die Browseruhr, die Spielphysik läuft weiterhin in Schritten von 1/60 Sekunde.

**Nicht geprüft** sind physische Android- und iOS-Geräte, die Lautstärkebalance, die Bildrate auf schwächeren Telefonen und sämtliche beliebigen Kombinationen aus eigenen Karten, Teams und Steuerfolgen. Die 87 Touch-Einsätze prüfen Bedienung und Aktivierung. Schaden, Gelände, Tod und Zugabschluss prüft die Simulation separat.

Beim Wechsel vom Katalog zum Spiel meldete der lokale Python-Testserver in einzelnen Läufen abgebrochene Verbindungen beim Senden von Dateien (Windows 10053). Alle Browserprüfungen liefen mit Rückgabewert 0 durch. Beim separaten Wiederholungslauf des Katalogtests trat die Meldung nicht auf.

## Fehler und Nachprüfung

- **Vorher fehlgeschlagen, jetzt bestanden.** Bei 360 × 800 blieb nach dem Abschuss der Pfeiltasten-Hinweis stehen. In `WarRenderer._drawProjectiles` fehlte dem Aufruf von `line` der Canvas-Kontext. Chrome meldete `TypeError: c.beginPath is not a function` und die Bildschleife brach ab. Der Browserlauf erfasst jetzt Fehler der Seite und misst die fortlaufende Bewegung.
- Bewegung, Sprung, Zeiger und Kamera hatten keinen gemeinsamen Flugzustand. `BURGERFLUG`, `BURGER_STICK` und `WAFFENBEDIENUNG` trennen die aktive Flugsteuerung vom Rückzug. Die Simulation ordnet Eingaben nur dem menschlich gestarteten Geschoss zu.
- Der Arsenal-Dialog ignorierte Sicherheitsabstände. Der Zielhinweis und eine Fehlermeldung konnten sich überdecken. Die nachgemessene Zündertaste war nur 17 Pixel hoch. Die neuen Messungen umfassen Fenstergrenzen, Sicherheitsabstände, Überschneidungen und Trefferflächen.
- Verbrauchte Werkzeuge und der zweite Schrotflintenschuss meldeten teilweise leere Vorräte trotz möglicher Folgeaktion. Seil und Jetpack konnten gleichzeitig laufen. Der Fallschirm verschwand zu früh und eine laufende MP-Salve drehte sich beim Rückzug mit der Figur.
- Der Laserpointer verglich nur die horizontale Distanz. Das Portal konnte eigene Figuren treffen und auf kleinen Inseln alle zufälligen Landeplätze verfehlen. Ablagen über dem Rand kosteten Munition. Die Maus suchte kein Ziel, der Saugroboter sprang nicht über Lücken und der Doppel-Stinkefinger erzeugte nur eine Welle. Jetzt teilen sich zwei Wellen die bisherigen 55 Schadenspunkte.
- Rundungsreste konnten Zünder, Schub und Rückzug um einen Takt verlängern. Der letzte Flugschritt bleibt in Vorschau und Spiel erhalten. Die Ente verwendet den gemeinsamen Zünder, das Jetpack weiterhin 4,5 Sekunden. Die Beschreibungen der Chaosgranate und der Handfeuerwaffe nennen die tatsächlich geltenden Grenzen.

## Matrix

Die Spalte **Vorrat** nennt die anfängliche Anzahl pro berechtigter Figur. Ein Stern kennzeichnet die Freischaltung nach 120 Sekunden. Die heilige Nassfutterdose ist auf eine Ladung pro Team begrenzt. **Zug** gibt die Rückzugszeit in Sekunden an. «Weiter» bedeutet, dass nach dem Werkzeug eine weitere Aktion möglich bleibt. Beim Burger gehört die Steuerung bis zum Einschlag oder Ablauf dem Geschoss, auch wenn die normale Rückzugszeit bereits abgelaufen ist.

| ID | Waffe oder Werkzeug | Wer | Vorrat | Eingabe | Zug | Geprüfte Wirkung |
| --- | --- | --- | ---: | --- | --- | --- |
| `bazooka` | Bazooka | Alle | ∞ | Winkel, Stärke | 2 | Gegenwind und Rückenwind verändern die Flugbahn. Treffer hinterlässt einen Krater. |
| `grenade` | Handgranate | Alle | ∞ | Winkel, Stärke, Zünder | 2 | Prallt ab und sprengt nach Ablauf des gewählten Zünders den Boden auf. |
| `shotgun` | Schrotflinte | Alle | 2 | 2 × Winkel | 2 | Zweimal zielen, zweimal 25 Schaden. Währenddessen ist der Waffenwechsel gesperrt. Eine Patrone pro Zug. |
| `dynamite` | Dynamit | Alle | 1 | Ablegen | 2 | Ablage, Flucht und Detonation mit festem Drei-Sekunden-Zünder. |
| `mine` | Landmine | Alle | 1 | Ablegen | 2 | Vor der Scharfschaltung kein Treffer. Danach löst eine nahe Figur die Mine aus. |
| `rope` | Ninja-Seil | Alle | 2 | Winkel, Seilsteuerung | Weiter | Über Kopf einhaken, einziehen, schwingen, verlängern und ohne zweite Ladung lösen. |
| `jetpack` | Jetpack | Alle | 1 | Flugsteuerung | Weiter | 4,5 Sekunden Tankinhalt, Schub, Sinkflug, beide Richtungen und Abschalten ohne zweite Ladung. |
| `teleport` | Teleporter | Alle | 1 | Zielpunkt | 0,6 | Freie Landung auf festem Boden. Über einem breiten Loch bleibt die Ladung erhalten. |
| `tuna` | Heilige Thunfischgranate | Ted | 1 | Winkel, Stärke, Zünder | 2 | Abpraller, Explosion und Krater nach Ablauf des Zünders. |
| `hairball` | Haarball-Kanone | Ted | 2 | Winkel, Stärke, Zünder | 2 | Ein Hauptgeschoss und fünf eigene Splitter mit insgesamt sechs Explosionen. |
| `paw` | Pfoten-Punch | Ted | 2 | Winkel | 2 | 30 Schaden mit starkem horizontalem Rückstoss. |
| `mouse` | Kamikaze-Maus | Ted | 1 | Blickrichtung | 2 | Rollt bis zur Figur, explodiert und entfernt Boden. Die Selbstprüfung kontrolliert die Zielsuche. |
| `nine` | Neun Leben | Ted | 1 | Aktivieren | 0,6 | Heilt 25 HP. Von zwei Treffern mit je 20 Schaden zählt der erste halb und der zweite voll. |
| `meteor` | CATPOCALYPSE | Ted | 1\* | Zielpunkt | 2 | Verzögerter Meteorit mit Schaden und Krater. Ein massives Dach fängt ihn ab. |
| `martin9000` | Martinator 9000 | Martin | 1 | Winkel, Stärke | 2 | Vier Vorschauen und vier Raketen. Das Schadenslimit gilt für die ganze Salve pro Figur. |
| `chair` | Raketen-Bürostuhl | Martin | 1 | Blickrichtung | 2 | Der fahrende Stuhl erreicht die Figur und explodiert mit Bodenschaden. |
| `vacuum` | Amok-Staubsauger | Martin | 1 | Blickrichtung | 2 | Zieht das Ziel bereits vor der Kontaktexplosion an. |
| `scrap` | Schrottkanone | Martin | 2 | Winkel | 2 | Fünf Strahlen im Streufächer. Eine massive Wand schützt die Figur dahinter. |
| `magnet` | Magnet des Wahnsinns | Martin | 1 | Zielpunkt | 2 | Figur und Kiste bewegen sich auf das Feld zu. Die Figur erleidet 20 Schaden. |
| `ufo` | Operation Grössenwahn | Martin | 1\* | Zielpunkt | 2 | Drei Laserimpulse mit drei Explosionen. Beim Kontrollschuss trifft jeder das Dach. |
| `fingers` | Doppel-Stinkefinger | Diana | 2 | Winkel | 2 | Zwei kurze Wellen räumen die Mauer weg und richten zusammen 55 Schaden an. |
| `chaos` | Chaosgranate | Diana | 2 | Winkel, Stärke, Zünder | 2 | Drei kleine Explosionen bei kräftigen Abprallern und eine grössere zum Schluss. |
| `tornado` | Diana-Tornado | Diana | 1 | Zielpunkt | 2 | Wirbel hebt das Ziel an, verschiebt es seitlich und verursacht 35 Schaden. |
| `duck` | Todesente | Diana | 2 | Blickrichtung, Zünder | 2 | Hüpft, bis sie eine Figur trifft. Ohne Kontakt endet der Flug mit dem Zünder. |
| `portal` | Drama-Portal | Diana | 1 | Winkel, Stärke | 2 | 15 Schaden und neuer freier Standplatz. Die Selbstprüfung deckt kleine Inseln und das eigene Team ab. |
| `doom` | Mittelfinger des Verderbens | Diana | 1\* | Winkel | 2 | Zwei lange Wellen durchs Mauerwerk und zusammen 90 Schaden. |
| `airstrike` | Taktischer Luftangriff | Lara | 1 | Zielpunkt | 2 | Fünf Bomben und fünf Explosionen. Bei der Dachprobe bleibt das Ziel unverletzt. |
| `laser` | Kommandanten-Laser | Lara | 2 | Winkel | 2 | Direkttreffer mit 45 Schaden. Mauer stoppt den Strahl und wird beschädigt. |
| `supply` | Versorgungspaket | Lara | 1 | Zielpunkt | 2 | Abwurf am Fallschirm und Abholung nach dem Zugwechsel mit 30 HP und persönlicher Munition. |
| `shield` | Chefinnenschild | Lara | 1 | Aktivieren | 0,6 | Der erste Treffer kostet 10 statt 20 HP, der nächste wieder 20 HP. |
| `hammer` | Disziplinarmassnahme | Lara | 2 | Winkel | 2 | 40 Schaden und starker Rückstoss nach oben. |
| `barrage` | Feierabend gestrichen | Lara | 1\* | Zielpunkt | 2 | Sieben Einschläge. Alle sieben werden in der Gegenprobe vom Dach abgefangen. |
| `seeker` | Fischli-Sucher | Alle | 2 | Winkel, Stärke | 2 | Erst nach der Startphase ändert sich der Kurs. Ein verdecktes oder verkleidetes Ziel zieht das Geschoss nicht an. |
| `pistol` | Handfeuerwaffe | Alle | ∞ | Winkel | 2 | 22 Schaden bei freier Sicht. Mauer stoppt das Geschoss und bekommt einen kleinen Krater. |
| `smg` | Maschinenpistole | Alle | 2 | Winkel | 2 | Acht Strahlen mit zusammen 48 Schaden. Massive Deckung stoppt alle acht. |
| `drill` | Tiefenbohrer | Alle | 3 | Bohren | Weiter | Boden bis zur Schachttiefe frei, darunter fest. Figur landet im Schacht. |
| `torch` | Schweissbrenner | Alle | 3 | Winkel | Weiter | Tunnel durch eine Wand, Decke bleibt stehen und die Figur geht hindurch. |
| `bat` | Baseballschläger | Alle | 2 | Winkel | 2 | 22 Schaden mit starkem, flachem Rückstoss. |
| `firefist` | Feuerfaust | Alle | 2 | Winkel | 2 | Angreifer und Ziel schnellen nach oben. Der Treffer verursacht 34 Schaden vor dem Fall. |
| `chute` | Fallschirm | Alle | 2 | Öffnen | Weiter | Gebremster Fall mit Windversatz. Nach sicherer Landung ist der Schirm verbraucht. |
| `bridge` | Brückenteil | Alle | 2 | Blickrichtung | Weiter | Ein begehbarer Steg schliesst die Lücke und lässt sich wieder durchtrennen. |
| `costume` | Kartonverkleidung | Alle | 1 | Aktivieren | 2 | Scharfe Mine bleibt bei verkleideter Figur inaktiv. Separater Gegenversuch mit dem Suchgeschoss. |
| `wall` | Schutzwand | Alle | 2 | Blickrichtung | Weiter | Blockiert die Sichtlinie und lässt sich mit einem Loch wieder öffnen. |
| `holy` | Die heilige Nassfutterdose | Alle | 1\* | Winkel, Stärke, Zünder | 2 | Teamvorrat aufgebraucht, Gegenteam unverändert. Abpraller und Sprengung nach Zünder. |
| `bot` | Explosiver Saugroboter | Alle | 1 | Blickrichtung | 2 | Sechs Sekunden Laufzeit und Richtungswechsel zum Ziel. Die Selbstprüfung prüft den Sprung über eine Lücke. |
| `burger` | Fliegender Burger | Alle | 1 | Winkel, Stärke, Flug | 2 | Vorschau, Kontakt, Explosion und Krater. Die Selbstprüfung prüft auch Lenkung, Ablauf und KI-Trennung. |
| `litter` | Katzenstreuregen | Alle | 1 | Zielpunkt | 2 | Neun Abwürfe ergeben neun Änderungen der Maske. Die Figur kann auf der Streu stehen und läuft langsamer. |
| `officechair` | Martins Bürostuhl | Alle | 1 | Blickrichtung | 2 | Drei Sekunden Laufzeit. Gegner und Verbündeter werden je einmal getroffen, ohne Explosion. |
| `afterwork` | Dianas Feierabend | Alle | 1 | Zielpunkt | 2 | Verzögerter Impuls trennt zwei Figuren. Hinter Deckung sinkt der Schaden. |
| `pointer` | Teds Laserpointer | Alle | 1 | Zielpunkt | 2 | Ein sichtbarer Gegner läuft zum Punkt. Bei verdecktem Ziel bleibt die Ladung erhalten. |
| `artifact` | Laras Artefakt | Alle | 1 | Aktivieren | Weiter | Folgeschuss mit halber Schwerkraft. Beim Zugwechsel gilt wieder der normale Wert. |
| `board` | Die Geschäftsleitung | Alle | 1\* | Zielpunkt | 2 | Ein Karton fällt auf die Figur. Bei der Dachprobe entsteht der Krater oben. |

**Nicht geprüft durch diese Simulation** sind die Darstellung, die tatsächliche Touch-Bedienung, Audio und die Lesbarkeit der Hinweise. Die Modellläufe setzen gezielt Ausgangslagen, Todesfälle und Hindernisse. Sie ersetzen keine Browser- oder Gerätetests.
