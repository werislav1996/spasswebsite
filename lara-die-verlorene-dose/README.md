# LARA – Die verlorene Dose

Eigenständiges Third-Person-Abenteuer für den Katalog von Nassfutter Studios. General Ted entdeckt eine Karte in einem Karton. Lara sucht mit ihm die goldene Futterdose, während Martin die Verpflegung und Diana den Transport übernehmen.

## Starten

Im Stammverzeichnis von `spasswebsite` einen statischen Webserver starten.

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

[Expedition öffnen](http://127.0.0.1:8000/lara-die-verlorene-dose/index.html) oder im [Katalog](http://127.0.0.1:8000/) unter **Abenteuer & Story** auswählen. WebGL 2, JavaScript und HTTP(S) sind erforderlich. Browser blockieren die ES-Module beim direkten Öffnen über `file://`. Sämtliche Spielressourcen liegen im Repository. Kein Build, CDN oder Onlinekonto erforderlich.

## Bedienung

| Aktion | Tastatur und Maus | Touch und Gamepad |
| --- | --- | --- |
| Auswahl im Hauptmenü | Pfeile, A/D, Mausrad, Objekt oder Diamant anklicken, Enter | Wischen, Pfeile oder Objekt antippen. Steuerkreuz und A |
| Bewegung und Blick | WASD, zum Umsehen Maus ziehen oder Pfeiltasten nutzen | Linker Stick und freie Fläche rechts. Beide Gamepad-Sticks |
| Sprint und vorsichtiger Schritt | Shift und Strg | Touch-Stick weit auslenken oder fein dosieren. RB und LB |
| Springen und hochziehen | Leertaste | ↑ oder A |
| Greifen und Benutzen | E, beim Sprung gedrückt halten | E oder X |
| Klettern und Hangeln | W/S an Kletterhilfen, A/D an Kanten. Strg lässt los | Stick, ✧ oder LB zum Loslassen |
| Kriechen und Tauchen | C halten, mit Leertaste auftauchen | ↓ und ↑ oder B und A |
| Ausweichrolle | R, optional mit Richtung | ↻ oder L3 |
| Ted rufen | T oder direkt 1 bis 4 | Ted, R3 oder Pause |
| Abwehr und Licht | Q für den Lichtblitz, F für die Stirnlampe | Sonne und Ausrüstungsmenü oder RT und LT |
| Rucksack | I, Pfeile, mit der Maus drehen oder R drücken | I oder Y, Objekt ziehen. Steuerkreuz und A |
| Tagebuch und Hilfe | Tab und H. Wiederholte Hinweise werden genauer | ☷ oder View, dann „Hinweis“ |
| Pause und Speichern | Esc | Ⅱ oder Start |
| Filme überspringen | Leertaste, Enter, Esc oder E | Schaltfläche, A oder B |

An goldenen Kanten springen und E halten. Im Hang mit Leertaste hochziehen. Oben am Rand mit E kontrolliert hinunterlassen. Die Greifhilfe ist abschaltbar. Blöcke von der breiten Seite aus mit E nach Osten schieben und mit C + E zurückziehen. An einem Relief A/D oder die eingeblendeten Pfeile verwenden und jedes Zeichen einzeln bestätigen. Die Reihenfolge steht im Tagebuch. Für ein Siegel beide Hälften sammeln und unter **Schlüssel & Rätsel** kombinieren.

Mit Anlauf kurz vor der Kante abspringen. Die Figur behält mehr Geschwindigkeit als beim Sprung aus dem Stand. S oder A/D mit der Sprungtaste erlauben Rückwärts- und Seitwärtssprünge. Beim Balancieren schützt ein langsamer Schritt vor dem Absturz. Ein kurzes Zeitfenster in der Mitte der Rolle schützt vor Treffern.

**Ted** versteht vier Kommandos. 1 lässt ihn folgen, 2 hält ihn an, 3 schickt ihn zu einem Fund oder einer Tür und 4 weist ihn am Durchlass an, die Pfotenplatte zu betätigen. Auch E am Durchlass erteilt diesen Auftrag. Warten oder Folgen bricht den Auftrag ab. Ted kann vor Wasser und grossen Abgründen zurückbleiben. Wenn die Wegsuche scheitert, kann er sich auf sicherem Boden bei Lara neu sammeln. Der Durchlass und die Platte müssen danach weiterhin durchlaufen werden.

Die Villa ist vom ersten Start an offen. Martin wartet beim Kühlschrank, Diana in der Garage. Der lose Buchrücken im Westflügel öffnet die Schatzkammer im Nordwesten. Die Uhr beginnt erst an der Startglocke. Mauer, Sprungstein und Balken in dieser Reihenfolge betreten und die Zielglocke läuten.

## Kapitel und Fundorte

Die Karte zeigt Norden oben. Ein grosser Pfeil zeigt Laras Position und Blickrichtung. Ein Punkt steht für Ted, drei Striche für Aufstiege. Rauten für Aufgaben sind erst nach dem Benutzen des Kompasses sichtbar. Versteckte Funde, Sternenschlüssel und Geheimschalter bleiben verborgen. Jedes Kapitel hat drei Hauptaufgaben und fünf Artefakte. Geheimfächer der ersten acht Kapitel werden separat vermerkt.

| Kapitel | Hauptaufgaben | Geheimräume |
| --- | --- | --- |
| 1 · Teds geheimer Keller | Doppelhebel, Wappenstein, Katzenklappe | Familiengruft, Speicher |
| 2 · Das Geheimnis der Alpen | Bronzerad, Gegengewicht, Sanduhr mit Steinlawine | Eisgrotte, Aussichtshütte |
| 3 · Der Tempel der neun Leben | Mondrelief, Gewichtsschalter, Pfotenplatte | Orchideenaltar, Brunnen der Neun |
| 4 · Die versunkene Stadt | Fluten, Uhrwerk, Ablassen | Korallenhöhle, Luftkammer |
| 5 · Die Pyramide des Futternapfs | Sonnenspiegel, Symbolfolge, Siegel | Königinnengrab, Sonnenarchiv |
| 6 · Die vergessene Festung | Zugbrücke, Zeittor, Archivhebel | Wachturm, Lastenaufzug |
| 7 · Die Stadt der Katzen | Kanal entleeren, Ted schicken, Licht umlenken | Fischmarkt, Kanalpalast |
| 8 · Die Dose der ewigen Fütterung | Siegel, Uhrwerk, Wächter mit zwei Energiequellen | Vorraum des Orakels, Sternenbrücke |
| 9 · Der überwucherte Tempel | Wurzelhebel, Pfotenplatte, Sonnenspiegel | Saatkammer, Farnkanzel |
| 10 · Die versunkene Katzenstadt | Hafen leeren, Pumpenrad, Zeittor und Flut | Lotsenstube, Trockendock |
| 11 · Das Kloster der heiligen Dose | Drei Glocken, Gewichtsplatte, zwei Sakristeien | Schreibstube, Chorempore |
| 12 · Die unterirdischen Kristallhöhlen | Prisma, See entleeren, Bohrer | Geodenherz, Echowarte |
| 13 · Die Pyramide des ewigen Hungers | Mühle, Sanduhr mit Steinlawine, Doppelwaage | Mehlkammer, Kornspeicher |
| 14 · Die Grabkammer des ersten Katers | Kronenhälften, Doppelwaage, Zeichenfolge | Kronengruft, Archiv der Namen |

In Kapitel 4 hebt das Flutventil die Tore des Westüberlaufs zwischen Korallenhöhle und Uhrwerk. Tauche dort unter dem Querbogen hindurch und nimm das Bronzerad am nördlichen Beckenboden. Am anderen Ende führt eine Leiter hinaus. Nach dem Ablassen liegt der östliche Wartungsgang zwischen Flutkammer und Luftkammer frei. Gehe an den versetzten Mauern vorbei und krieche unter dem Querträger durch. Die türkis markierten Räder in den drei Haupthallen wechseln den Pegel danach beliebig oft. Die Haupttore und alle Funde bleiben erhalten. Der Plan zeigt den offenen Rückweg. Unter Wasser werden auch der Luftvorrat und der aktuelle Pegel gespeichert.

In den ersten acht Kapiteln öffnet eine verborgene Steinpfote ein Geheimfach. Der kurze Kameraschwenk zeigt, wo es liegt. In Kapitel 8 führt der Weg nach dem Öffnen der Dose über die einstürzende Brücke zum Team. Im Deckel steckt die Karte der zweiten Reise. Ab Kapitel 9 gehört zu jedem Ort ein eigener Fundplatz für den Sternenschlüssel. Neue Funde landen in der gemeinsamen Sammlung. Beim Kapitelwechsel ergänzt Martin eine leere Verbandskategorie um ein Paket. Innerhalb eines Kapitels werden Vorräte beim Laden oder Wiederaufstehen nicht aufgefüllt.

### Wege lesen

- **Keller und Alpen** · Im Keller führen Fassrampe und Buchbinderei um das Kartenarchiv herum. Über dem Weinkeller liegt der Speicher. In den Alpen folgen die Höhen dem Gletscherbach, der Bergstation und dem Grat. Das Gegengewicht öffnet einen direkten Rückweg ins Tal.
- **Festung und Markt** · In der Festung führt der Weg über die Zugbrücke, die Westtreppe und den Wehrgang zurück ins Innere. Nach dem Ablassen des Kanals in der Katzenstadt kann Lara zur Marktgasse hochklettern. Der Palast ist über die Dächer erreichbar.
- **Kloster** · Von der Anlieferung führen Küche und Westkapelle zum Glockenturm. Die Lastplatte im Refektorium löst die Bremse. Den Aufzug an der Etage rufen, in die Mitte treten und mit E zur nächsten Haltestelle fahren. C und E wählen die Gegenrichtung. Mit derselben Kombination lässt sich hier auch der Wappenstein zurückziehen.
- **Kristallhöhlen** · Der Einstieg liegt hoch über dem Schwarzen See. Das Prisma entriegelt die Ablaufwinde am Ostufer. Der ablaufende See legt die Salzbank und einen Messkasten frei. Den Bohrer unter dem Einstieg einziehen und den Förderkorb im Südwesten zum Lichtkamin nehmen.
- **Mühle und Grabkammer** · Der Weg durch die Mühle folgt dem Getreide vom oberen Mahlwerk bis zur Abfüllung. In der Grabkammer führen die zwei Trauerwege an den Seiten zurück zur zentralen Waage.

Die lokal abgelegten Spielansichten und die Modellstudie zeigen die Ankunft in jedem Gebiet und vier Ansichten pro Figur.

Q betäubt patrouillierende Gegner und unterbricht kurz den Puls des Wächters. In der Katzenstadt steigt auf der Flucht der Wasserstand. Ausstiege gibt es an beiden Enden des Flutbeckens. Bei einem Absturz stellt der Kontrollpunkt alle brüchigen Platten wieder her.

## Dateien und Suchanker

Alle folgenden Dateien liegen in `lara-die-verlorene-dose/`, soweit kein anderer Pfad angegeben ist.

| Datei | Verantwortung und Suchanker |
| --- | --- |
| `index.html` | Einstieg, WebGL-Canvas, Wappen, `#wheel`, `#touch`, `#glyphPad`, HUD und Filmrahmen |
| `style.css` | Menü, Rucksack, Tagebuchseiten und responsive Darstellung über `pointer: coarse` und Seitenverhältnis |
| `game.js` | `game.begin`, `save`, `movie`, `skip`, `report`, Eingaben, `gamepad`, `step`, `draw` und `frame`. Eine Animationsschleife, fester Simulationsschritt von 1/90 s |
| `expedition.js` | `chapters`, `routes`, `layout`, `wingAreas`. Auswahl über die Kartenversion, Grundbauteile, Trainingsvilla, Wasserstadt und ältere Karten |
| `sanctuaries.js` | `buildSluices` für die neuen Seitenkanäle im vierten Kapitel. `buildSanctuary`, `trials`, `crossings`. Bisherige Geometrie der Kapitel 9 bis 14 für ältere Spielstände |
| `journey.js` und `journey-art.js` | `buildJourney`, `journeyArt`. Elf Grundrisse mit Etagen, Rückwegen, Gefahren, Hinweisen, Schaltern und ortsgebundener Architektur |
| `monastery.js` und `monastery-art.js` | `buildMonastery`. Glocken, Sakristeien, Lastplatte, dreistöckiger Aufzug und Klosterbauten |
| `caverns.js` und `caverns-art.js` | `buildCaverns`. Höhenabhängige Gebiete, See, Winde, Bohrer, Förderkorb und Felsformen |
| `estate-art.js` und `shrine-art.js` | Villa, Aquädukt und Grabarchitektur |
| `sculpt.js`, `portrait.js`, `wardrobe.js`, `ted-model.js` | Körperformen, modellierte Gesichtszüge, Augenbewegung, Kleidung und Teds Anatomie |
| `terrain.js` | `indexTerrain`, `floor`, `blocked`. Räumlicher Index mit Referenzen auf bewegliche Kollisionskörper |
| `companion.js` | `command`, `path`, `segment`, `regroup`, `companion`. Wegsuche mit Sprungprüfung, Ortsprüfung und Pfotenbewegung |
| `temple.js` | `court`, `approach`, `temple`. Gewölbe, Kapitelsilhouetten, Inschriften, Licht, Wasserfälle und Abschlussinszenierung |
| `simulation.js` | `start`, `enter`, `sync`, `nearby`, `grab`, `climbStep`, `locomotion`, `recover`, `danger` und `tick` |
| `ledge.js` und `ledge-pose.js` | `grips`, `shuffle`, `transfer`, `transferStep`, `pelvis` und `ledgePose`. Belastete Hand, Beckenbahn, Aufstieg und Absenken |
| `ik.js` und `stride.js` | `reach`, `advanceStride`, `plantLeg`, `poseStride`, `land` und `rollStep`. Arme, Sohlen, Sprungphasen und Rollen |
| `interaction.js` | `interact` bewegt die Hände und das Knie gemäss dem in `puzzles.js` berechneten Objektkontakt |
| `puzzles.js` | `target`, `pattern`, `hint`, `label`, `combine`, `updateInteraction`, `use` und `solve`. Rätsel, Hilfestufen, Zwischenspeicherung und Torfahrten |
| `world.js` | `mechanism`, `World.update`, `World.camera` und `World.dispose`. Perspektive, Kollisionsabstand, Mechanik, Schatten, Lichtstrahl und Figuren |
| `landmarks.js` | `landmarks`, `frieze`, `horizon`. Kapitelarchitektur, Fenster, Bewuchs, Fernsilhouetten und Reliefbänder |
| `scenery.js` | `decorate`, `fire`, `liquid`, `ripple`, `motes`, `sign`. Wiederverwendbare Kulissen und Effekte |
| `art.js` | `surface`, `model`, `idol`, `batch`, `dispose`. Geometrien, Texturen, Instancing, Inventarmodelle und Freigabe |
| `actors.js` | `human`, `animate`, `ted`, `catPose`. Gelenkhierarchie, Expeditionskleidung, prozedurale Posen und Fixierung der Handschuhe am Kontaktpunkt |
| `stage.js` | `Stage`, `intro`, `choices`, `Wheel.pick` und `Wheel.draw`. Kamerafahrt, Karton und Karte sowie räumliche Objektwahl mit Strahltest |
| `story.js` | `films`, `dialogue`, `inscriptions`. Überspringbare Szenen, Gespräche, Kapitelabschlüsse und Fundbeschreibungen |
| `interface.js` | `bag`, `map`, `show`, `hud` und `action`. Fünf Kategorien, Objektdetails, Aktionsmenüs, Karte, Berichte und Einstellungen |
| `audio.js` | `themes`, `Audio.init`, `fx`, `tick`. Modal komponierte Kapitelmotive, Filter, Wind, Entdeckungs- und Fluchtakzente |
| `ferne.webp` | Fernkulisse hinter dem in Echtzeit gerenderten Hauptmenü |
| `README.md` | Start, Bedienung, Technik, Testumfang und Bildnachweise |
| `../index.html` | Bestehender Katalog, neuer Eintrag mit `data-game="lara-die-verlorene-dose"` unter `data-category="abenteuer"` |
| `../assets/thumbnails/lara-die-verlorene-dose.webp` | Individuelles Cover, 1600 × 900 Pixel |
| `../assets/thumbnails/720/lara-die-verlorene-dose.webp` | Zweite Auflösung für das Katalog-`srcset`, 720 × 405 Pixel |
| `../tests/lara-route.mjs` | `driver`, `play`, `villa`. Reproduzierbare Wege über die echte Bewegungssimulation |
| `../tests/lara-sanctuaries.mjs` | `expedition`. Eingaberouten der Kapitel 9 bis 14 mit Rückwegen und allen Funden |
| `../tests/lara-mechanics.mjs` | Isolierte Ausgangszustände für Kollision, Klettern, Wasser, Kontrollpunkte und Ted |
| `../tests/lara-model.mjs` und `../tests/lara-motion.mjs` | Lokales Three.js-Modell, Villa, Kanten in vier Richtungen, Griffwechsel, Aufstieg, Absenken und Schwimmwinkel |
| `../tests/lara-stride.mjs` und `../tests/lara-interactions.mjs` | Schritte, Sprünge, Rollen, Auflagepunkte, Geräusche, Hebel, Block, Funde und Begleiter |
| `../tests/lara-actors.py`, `../tests/lara-frames.py` und `../tests/lara-frames.mjs` | Playwright prüft die Gelenke und die Kamera und rendert auf Wunsch vergleichbare Bewegungsfolgen |
| `../tests/lara-browser.py` | `desktop`, `mobile`. Playwright, temporärer HTTP-Server, Speichern, Eingaben und Browserdurchlauf |

### Übernommene Technik und eigener Zustand

Das Spiel verwendet die lokale Three.js r180 in `assets/cast/three.min.js`. Lara, Ted, Martin und Diana bestehen aus beleuchteten 3D-Netzen. Kopf, Profil, Augenlider, Haare, Katzenohren, Schnauze und Ausrüstung sind räumlich modelliert. Die Figuren laden keine Bildporträts. Die WebP-Bilder bleiben als Referenzen für die Gestaltung und das separate Cover erhalten. `assets/audio/clips.js` und `assets/audio/scene.js` liefern lokale Geräusche und den Mixer `TedScene`. Die Zuordnung der CC0-Aufnahmen steht in `assets/audio/CREDITS.txt`.

Bei der Sichtung dienten `last-boarding/mission.js` und `sequence.js` als Vorbild für gruppierte Instanzen und Szenenwechsel. `general.js` und `cast.js` zeigen die Bindung von Porträts an animierte Köpfe. `mobility.js`, `foley.js` und `soundtrack.js` lieferten Ansätze für gedämpfte Bewegung und Klänge. Für Zeitsteuerung und Spielzustand waren `martin-city/game.js` und `view.js` relevant. Die eingebettete Technik von `martin-kart.html` und die Porträt- und Menülogik von `mortaltedbat.html` wurden zum Vergleich gesichtet. Die anderen Spiele laufen unabhängig.

Die Logik verwendet positive Z-Werte nach Norden. Im Renderer entspricht das der negativen Z-Achse. Das aktuelle Kapitel wird beim Betreten aufgebaut. Für die bisherigen Längskarten gilt die Distanzprüfung in 20-Meter-Abschnitten. Auf den neuen, mehrfach gefalteten Wegen bleiben auch seitliche und übereinanderliegende Abschnitte für die Sichtfeldprüfung verfügbar. Die Kamera prüft den Weg von der Figur zur gewünschten und zur geglätteten Position. Hohe Qualität aktiviert einen begrenzten Schattenbereich, die beiden anderen Stufen senken das Pixelbudget. Beim Kapitelwechsel werden Weltgeometrien, Instanzpuffer, individuelle Materialien und Lichtressourcen freigegeben. Gemeinsame Geometrien und Texturen bleiben im Cache.

`localStorage` trennt das Profil `lara.dose.v1.profile` mit Optionen, Bestzeit, Sammlung und Freischaltungen von der Automatik `lara.dose.v1.0` und den manuellen Plätzen `.1` bis `.3`. Der Zustand enthält Spielzeit, Inventar, Position, Begleiter, Wasserfortschritt, Schalter, Blöcke, Türzustände, Hinweise und besuchte Räume. Beim Laden rekonstruiert `enter` die Welt aus Kapitelnummer und `layoutVersion`. Neue Reisen und neu betretene Kapitel verwenden Version 2. Ein Stand ohne Versionsangabe verbleibt bis zum Kapitelwechsel auf der ursprünglichen Karte. So bleiben auch Sprünge, Tauchgänge und Positionen auf beweglichen Plattformen räumlich zugeordnet. `sync` überträgt die gespeicherten Werte. Im Training bleibt der automatische Kampagnenspielstand erhalten. Eine neue Expedition oder Kapitelwiederholung ersetzt den automatischen Stand. Manuelle Stände bleiben erhalten. Die Daten sind an Browserprofil, Protokoll, Host und Port gebunden.

Die neuen Kapitel belegen die Nummern 9 bis 14 und die neuen Artefakte die Nummern 40 bis 69. Ein alter Abschlussbericht aus Kapitel 8 bietet „Weiterreisen“ an. Die Wegsuche speichert keine Objektverweise im Spielstand. `enter` erstellt den räumlichen Index und baut einen Weg aus dem gespeicherten Auftrag neu auf. Der Zeitwert älterer Ted-Aufträge hat keine Wirkung auf Schalter.

## Körpergewicht und Bewegungsprüfung am 19. Dezember 2026

[Wechselgriff](bewegungspruefung/Wechselgriff.jpg) · [Hochziehen](bewegungspruefung/Hochziehen.jpg) · [Herablassen](bewegungspruefung/Herablassen.jpg) · [Landung](bewegungspruefung/Landung.jpg) · [Kraulen](bewegungspruefung/Kraulen.jpg)

Jede Tafel zeigt sieben Zeitpunkte mit gleichen Eingaben vor und nach der Änderung. Oben ist das Profil zu sehen, unten ein Ausschnitt aus der kollisionsgeprüften Spielkamera. Der Zähler läuft in Schritten von 1/90 s. Die Höhenangabe gehört zu Laras Position in der Simulation. Wenn sie das Bein über die Kante zieht, kann ein Stiefel noch tiefer hängen. Die Bildfolgen stammen aus Chrome 159 mit der lokalen Three.js r180.

### Wie die Figur ihr Gewicht verlagert

- Beim Anflug streckt Lara die Arme aus. Der eigentliche Fangbereich bleibt unverändert. Der Griff speichert die Kante, die Handpositionen und die belastete Seite. Die freie Hand greift nach jeweils 21,5 cm tatsächlich zurückgelegtem Weg um. Bei einem kurzen Gegenimpuls geht sie auf ihrem bisherigen Weg zurück. Ein Hindernis oder der Rand stoppt den Vorschub.
- Beim Hochziehen übergibt der Hang dieselben Griffpunkte an den Aufstieg. Nach rund 0,33 s liegt das vordere Knie auf. Der erste Stiefel übernimmt, bevor die Arme loslassen. Nach rund 0,61 s steht Lara 55 cm hinter der Kante. E am Rand beginnt die umgekehrte Bewegung mit einem Schritt und einer Drehung. Sie dauert 0,9 s. Die Simulation prüft den Weg des Körpers und des Kopfes vorab und während der Bewegung. Wird der Ausstieg versperrt, geht Lara auf dem freien Teil der Bahn zurück. Bricht die Stütze weg, fällt sie.
- Die Phase für Schritte und Klettergriffe folgt dem Weg nach der Kollisionsprüfung. Für jede Sohle werden Untergrund und Neigung getrennt ermittelt. Die Landung verwendet die Geschwindigkeit vor dem Aufsetzen. Nur die aktiv ausgelöste Ausweichrolle besitzt das bisherige Schutzfenster. Der Schwimmzyklus läuft separat. Beim Treiben paddelt Lara, mit Vortrieb krault sie.
- Die Rätsel reagieren weiterhin auf den Tastendruck. Der logische Block und sein Kollisionskörper wechseln dabei sofort das Feld. Die sichtbare Bewegung folgt dem Griff. Am Hebel, Block und Fund darf Lara sich auf freier Fläche kurz ausrichten. Bewegungseingaben unterbrechen diesen Schritt. Unter einer niedrigen Decke und im Wasser bleibt die dort erforderliche Körperhaltung erhalten.
- Die Schlüssel unter `lara.dose.v1.` und die Auswahl der Kartenversion bleiben erhalten. Beim Laden prüft `enter` eine vorhandene Kante und berechnet Griffpunkte neu. Ein älterer Stand ohne diese Zusatzfelder funktioniert weiterhin. Ein Verweis auf ein Objekt der laufenden Szene wird nicht mitgespeichert.

### Messungen

Der Vergleich verwendet den Ausgangsstand von `simulation.js` (`9a28ea5d6784`) und `actors.js` (`c762496cb629`). Der Test spielt den vollständigen Villaweg mit allen vorherigen Aufstiegen. Er aktualisiert das Modell nach jedem Simulationsschritt. Für die Hand zählt die Handschuhmitte in Weltkoordinaten, für die Sohle ein Punkt 10,2 cm unter dem Fussgelenk und für die Kniestütze die Unterseite 8,2 cm unter dem Kniegelenk. Das sind geometrische Kontaktmessungen. Kräfte oder Druckverteilungen werden nicht simuliert.

| Messstelle | Ausgangsstand | Neuer Stand |
| --- | --- | --- |
| Abstand beider Handschuhe zur Kantenlinie beim Hochziehbefehl | je 217,7 mm | 4,1 mm und unter 0,1 mm |
| Zwei Schritte später | 520,7 und 535,2 mm | 3,3 mm und unter 0,1 mm |
| 45 Schritte am seitlichen Anschlag | `shimmy`, Phase +3 rad | `hang`, Phase unverändert, kein Bewegungston |
| Herablassen bei z ≈ 42,43 | 1,90 m Höhenverlust im ersten Schritt | Im Eingabeschritt kein Versatz, danach höchstens 5,8 cm räumlicher Weg pro Schritt |
| Landung aus 1,0 und 3,2 m Höhe | tiefste Hüfte jeweils 0,682 m | 0,689 und 0,577 m, unterschiedliche Aufsetzgeräusche |
| Grösster Rücklauf beim Kraulen mit 30 / 60 / 90 / 120 Bildern pro Sekunde | 148,36° / 74,18° / 49,45° / 37,09° | 0° bei allen vier Bildraten |

Die belastete Hand blieb über 192 gemessene Hangelschritte mit 18 Wechseln innerhalb von 0,1 mm am Weltpunkt. Alle 56 Bilder vom Hochziehbefehl bis zum Stand hatten mindestens eine Stütze. Die Knie- und Fusskontakte belegten davon fünf bzw. 17 Bilder, teils gleichzeitig mit den Händen. Auf ebenem Boden, Rampe und Balken lagen Sohlenfehler und Drift in den geprüften Stützphasen unter 0,1 mm. Beim Kraulen betrug die grösste Vorwärtsdrehung nach dem Einschwingen 7,64° / 3,82° / 2,55° / 1,91° pro Bild. Die Messung verfolgt beide Oberarme im Raum über mehr als zwei volle Umdrehungen.

### Ausführung und Grenzen

Alle elf unten aufgeführten Node-Läufe bestanden mit Node 24.15.0. Die automatisierten Routen erreichten alle 14 Kapitel, 42 Hauptaufgaben, 70 Funde und acht Geheimfächer. Die isolierten Fälle umfassen unter anderem 81 Aufstiege, 15 Becken und 106 Prüfungen von Start und Rückkehr. Die neuen Prüfungen erfassen auch wiederholte kurze Gegenimpulse, eine seitliche Wand im Drehweg des Kopfes, eine brechende Kante, die Abwehrrolle und die Landerolle sowie die Kontakte an Rätselobjekten.

Die beiden Python-Prüfungen bestanden unter Windows in Chrome 159 und Firefox 155 mit isolierten Playwright-Profilen. In 206 Bildern an der Villakante betrug der grösste gemessene Kameraschritt 10,2 cm. Geprüft wurden Tastatur, Maus, emulierte Touch-Eingaben und simulierte Gamepad-Eingaben. Die Fenstergrössen des Spieltests waren 1160 × 680, 390 × 844 und 844 × 390 Pixel. In Firefox laufen die zwei Ziehgesten über den Mauszeiger. Physische Mobilgeräte, ein echter Controller, Safari, die veröffentlichte Website und ein manueller Echtzeitdurchlauf bleiben ungeprüft.

Für neue Tafeln aus dem Stammordner `python tests/lara-frames.py --output bildvergleich` ausführen. Mit `--before PFAD` kommt ein zweiter vollständiger Ausgangsstand für die Vergleichsreihen hinzu. Der Browser lädt beide Fassungen über lokale HTTP-Server. Die Tafeln messen ausgewählte Zeitpunkte. Die lückenlose Kontaktprüfung übernimmt `tests/lara-motion.mjs`.

## Prüfung der Wasserwege in Kapitel 4

`node tests/lara-waterworks.mjs` prüft beide Wege, fallende und steigende Pegel, alte Spielstände und das erneute Fluten. `node tests/lara-route.mjs` führt mit Bewegungseingaben über beide Rückwege zu allen fünf Funden und dem Geheimfach. `python tests/lara-browser.py` lädt den Tauchgang wieder aus dem lokalen Speicher.

## Prüfung der neuen Karten und Figuren

Aus dem Stammordner ausführen. Die Browsertests benötigen Python, Playwright und den passenden Browser. Standard ist Chrome. Für Firefox in PowerShell vorher `$env:LARA_BROWSER='firefox'` setzen.

```powershell
node tests/lara-layouts.mjs
node tests/lara-route.mjs
node tests/lara-sanctuaries.mjs
node tests/lara-monastery.mjs
node tests/lara-caverns.mjs
node tests/lara-waterworks.mjs
node tests/lara-mechanics.mjs
node tests/lara-journey.mjs
node tests/lara-motion.mjs
node tests/lara-stride.mjs
node tests/lara-interactions.mjs
python tests/lara-actors.py
python tests/lara-browser.py
```

`lara-layouts.mjs` prüft alle 15 alten Einstiege ohne Versionsfeld, die Patrouillen und die Rücksetzpunkte aus den Eingaberouten. `lara-journey.mjs` liefert die Wege durch die elf Karten von `buildJourney`. Die beiden Spezialtests decken unter anderem Aufzugfahrten, Umkehr und Wiederladen ab. `lara-mechanics.mjs` prüft gezielt die ältere Geometrie. Mit `--output VERZEICHNIS` speichert der Figurentest die Ansichten der Modelle.

Die automatisierte Kampagne umfasst 42 Hauptaufgaben, 70 Funde und acht Geheimfächer. Die Firefox-Prüfung verwendet emulierte Touch-Tipps, Zeigereingaben für die beiden Ziehgesten und ein simuliertes Gamepad. Die Eingaberouten prüfen ausgewählte Wege. Andere Sprungwinkel, physische Mobilgeräte und Controller sowie ein vollständiger manueller Echtzeitdurchlauf sind damit nicht abgedeckt.

## Historische Prüfung am 17. Dezember 2026

Aus dem Stammordner von `spasswebsite` ausführen.

```powershell
node tests/lara-route.mjs
node tests/lara-sanctuaries.mjs
node tests/lara-mechanics.mjs
python tests/lara-browser.py
```

- Die Eingaberouten durchlaufen die Villa und die 14 Kapitel mit 42 Hauptaufgaben, 70 Artefakten und acht zusätzlichen Geheimfächern. Sie verwenden den festen Simulationsschritt. Der Treiber überspringt Kamerawartezeiten. Die Testrouten schreiben weder Laras Position noch die Rätsellösungen.
- Der Mechaniktest setzt gezielt einzelne Ausgangslagen. Geprüft wurden 79 Aufstiege einschliesslich Laden während des Kletterns, 13 Wasserbecken sowie 106 Start- und Kontrollpunktfälle. Dazu kommen Sprungrichtungen, Anlauf, Rollen, Warten, Körperpflege, Schlaf, Untersuchen, Umwege, Sprungbögen und Abgründe. Jede der sechs Katzenöffnungen wurde für mehr als neun Sekunden verschlossen und danach wieder freigegeben. Vor der Freigabe durfte keine Pfotenplatte auslösen. Ein nachgebildeter Altstand und das Speichern während der Pfotenbewegung sind eigene Fälle.
- Der Browsertest verwendet ein isoliertes Chrome-Profil mit Playwright. Er reist über die Abschlussberichte durch die ganze Kampagne, kombiniert Siegel im Rucksack und prüft unter anderem Laden nach einem Seitenwechsel, Block- und Wasserzustand, Handschuhkontakte an der Kante, Kamerakollision, Wiederholung eines Zeittors, Touchbedienung in Hoch- und Querformat und simulierte Gamepad-Eingaben.

### Grenzen der Fassung vom 17. Dezember

Die Kapitel verwenden wiederkehrende Bauteile, Grundrisse und Fluchtmechaniken mit angepassten Raumfolgen und Hindernissen. Die Körperanimationen sind prozedural, die Gesichter verwenden die vorhandenen Porträts. Dialoge erscheinen als Untertitel. Die automatisierten Routen belegen einen durchgängigen Weg und gezielte Grenzfälle. Sie decken weder jeden Sprungwinkel noch jede mögliche Eingabefolge ab. Ein kompletter manueller Echtzeitdurchlauf, physische Mobilgeräte, echte Controller, Safari, Firefox und eine veröffentlichte Website wurden nicht geprüft. Die Tests greifen nicht auf persönliche Browserprofile zu.

## Bildnachweis

Beide Bilder wurden mit der integrierten Bildgenerierung (Imagegen) erstellt und als WebP für die Website ausgegeben. Für das Cover dienten `assets/cast/lara.webp`, `ted.webp` und `martin.webp` in dieser Reihenfolge als Referenzen.

<details>
<summary>Vollständiger Prompt für das Cover</summary>

Use case: illustration-story. Create a premium widescreen 16:9 game cover, landscape 2048x1152. Match the identities from the three supplied reference images exactly: Lara (1, adult woman with shoulder-length wavy chestnut hair, little nose hoop and distinctive smile), General Ted (2, round-faced shorthaired grey cat with a stern gaze), Martin (3, smiling male hiker). Cinematic hand-painted vintage adventure key art with luminous realistic faces and richly detailed gouache texture. At the left in foreground Lara, in a dark pine-green trekking jacket, headlamp on forehead, climbing pack and gloves, holds a glowing golden cat food tin with embossed paw and pull tab. At right, proud Ted with small khaki expedition hat perched atop a carved ancient cat statue. Further back, a tiny comical Martin struggling with a ridiculously overstuffed pack on a rope bridge. Layered deep teal jungle, a waterfall and ruined temples dominated by an enormous monumental golden feline idol, dramatic honey-coloured sun shafts in mist. Design a beautifully typeset integrated two-line title centered across the lower third, readable at small scale, huge dimensional antique incised gold serif "LARA" above smaller bold pale gold "DIE VERLORENE DOSE". Keep faces and can clear of typography. Generous safe margins. No other lettering, no logo, no border. Original standalone characters and mythology.

</details>

<details>
<summary>Vollständiger Prompt für die Fernkulisse</summary>

Use case: stylized-concept. Wide 16:9 panoramic environment matte painting for the distant background layer in an original cinematic 3D exploration game. A sublime immense abandoned ancient temple of the cats in a lost jungle gorge, viewed from a shadowy limestone cavern. Deep mysterious petrol teal and turquoise atmospheric perspective, waterfalls descending from countless weathered stepped towers, exquisitely carved stone colonnades with gold accents, draping vines, huge lush arching ferns silhouette the upper corners. The left 35% fades into rich dark inky blue green shade. The focal point is on the right at 70% width: slanted dramatic pale golden sunbeams streaming from the upper right through emerald canopy into mist, illuminating a monumental glowing ring with geometric ancient gold etchings set in the far wall and distant hanging gardens. A sliver of luminous turquoise pool along lower quarter. Highly detailed painterly realism for a prestige adventure game with a touch of retro fantasy, strong depth, dark moody foreground. No characters, no animals, no foreground statues, no UI or text, no watermark, no borders.

</details>
