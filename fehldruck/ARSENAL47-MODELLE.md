# Arsenal 47 · Modelle und Animationen

Die 47 Grundwaffen nutzen für Werkstatt, Spiel und Studio denselben Modellbau in `arms.js`. Ein Paar besteht aus zwei Instanzen der gewählten Waffe und zählt als Konfiguration. `benchModel(id, g)` baut auch ohne laufendes Spiel einen Schaft in der gespeicherten Stellung und den zum Modell passenden Dämpfer.

## Lauf und Schlitten

`arms-lauf.js` baut den wechselbaren Abschnitt ab dem jeweiligen festen Übergang auf. `laufDelta` und `aufsatzLaenge` in `arms-punkte.js` bestimmen den Versatz für das Handmodell und den Spielablauf. Die Bremsen besitzen eigene Geometrie. Die Schlitten in `arms-schlitten.js` sitzen auf der beweglichen Gruppe des jeweiligen Modells. Bei der Desert Eagle bleibt das Korn am festen Lauf. Die Beretta zeigt ihren Lauf durch die offene Oberseite. `arms-optik.js` schliesst bei der Tragegriffoptik den Mantel zwischen den Ringen und hält den axialen Zielkanal frei.

## Geometrie und Bewegung

`arms-serie.js` baut die 16 neuen Modelle aus den Zeichenfunktionen von `arms-mesh.js`. Die beweglichen Teile haben lokale Drehpunkte. `arms-serienpose.js` berechnet Haltung, Wechsel, Inspektion, Schlag und Ladeweg aus dem jeweiligen Modell und der Aktionszeit. Der Spielzustand bleibt in der Waffenlogik.

| Modellgruppe | Im Bild nachprüfbar |
| --- | --- |
| G18, B93, MP7 | Eigene Schlitten oder Verschlüsse, Magazinformen, zweite Waffe bei Paarbetrieb |
| Vector, P90, Bizon | Bewegliche Verschlussmasse, nach oben entnommenes Längsmagazin oder unter dem Lauf geführte Schnecke |
| SCAR, AUG, FAMAS | Unterschiedliche Gehäuse und Griffpositionen, bei den beiden Bullpups liegt der Magazinwechsel hinter dem Griff |
| G36C, VSS | Seitlicher Wechsel der beiden gekoppelten Magazine bei 69 Prozent der Aktion, bei der VSS fest integrierter Dämpfer |
| SPAS, AA12 | Vorderschaftbewegung nach dem beim Schuss gespeicherten Modus, bei der AA12 wahlweise Trommel |
| M60, MG42 | Deckel, Gurt und Zuführung, an der MG42 zusätzlich die Wärme des Laufs |
| Harpune | Speer, Ladebewegung, wahlweise Seilrolle |

`arms-serie.js` setzt die vordere Klemme bei P90, Vector und MP7 über die letzten beiden Stege der Schiene. Die Bizon trägt das Korn an einer Schelle auf dem festen Lauf. Bei der Mini-Uzi verbindet ein Sockel in `arms-ausgabe.js` den Mittelsteg mit dem Gehäuse. Beim Optikwechsel verschwinden die Sockel zusammen mit Kimme und Korn. Die Zielhöhe bleibt gleich.

[arms-trommel.js](arms-trommel.js) baut die zusätzlichen Trommeln. An der G36C und der Spalte 5 teilen die beiden Trommelkörper eine Anzeige. Bei Dauerauftrag, M60 und MG42 folgt der Gurt dem beweglichen Deckel und der Gurttrommel. Die Hitzefelder hinten an der Minigun werden in `arms-schwer.js` aus `g.temp` gesetzt. `zielbild.js` verwendet im Paarbetrieb die Streuung der nächsten schussbereiten Hand für ein gemeinsames Kreuz.

[arms-griffe.js](arms-griffe.js) baut die Querschnitte und Beläge der [Haupt- und Vordergriffe](GRIFFE.md). Die Abmessungen und Farbakzente folgen dem Gehäuse. Holz, Griffband, Gummi, Metall und Nassgriff haben eigene Oberflächen. Die Griffachse bleibt beim Wechsel der Schale erhalten.

Für die 31 bisherigen Modelle und die neue Serie blendet `arms-werkstatt.js` die zur Konfiguration passenden Griffe, Schäfte und Zusatzteile ein. Dazu gehören etwa Leuchtband, Schutzrahmen, Füllstandsanzeigen und Kühlteile. Beim Locher sitzt der Handschutz am Gehäuse. In der Werkstatt stützt die zweite Hand den Magazinboden, damit der Bügel frei zu sehen ist. Der Vierdruck kann gleichzeitig den seitlich versetzten Tragegriff und einen offenen Zielrahmen tragen. Die Stellung für den Paarbetrieb wird bei der Anzeige abgeleitet. Die gespeicherte Einzelkonfiguration bleibt erhalten.

- `arms-punkte.js` liefert mit `suppressorLength`, `suppressorSize` und `laserOffset` die gemeinsamen Masse für Geometrie, Mündung und Laser. Beim Setzer bleibt die Oberkante trotz des grösseren Körpers bei 16 Modelleinheiten über der Laufachse. Die freie Fläche darunter bleibt für den Laser verfügbar. Die abnehmbaren Dämpfer von Dauerauftrag, M60 und MG42 tragen eigene Farbmarkierungen und Beschläge. Beim Schlussstrich folgt das gemeinsame Gehäuse mit zwei Öffnungen dem Kipplauf.
- `arms-optik.js` steuert die sichtbaren Visierteile einschliesslich Lupe und Seitenvisier. `arms-unterlauf.js` und der Mündungspunkt in `arms.js` verbinden den Flammenaufsatz mit seinem Füllstand und dem Ursprung der Flammenspur.
- Beim Dauerfeuer zeigt der Reflexrahmen die Temperatur aus `g.temp` in zwölf Segmenten an. `g.hot` schaltet die rote Warnmarke separat. Die Schutzscheibe des Hitzesatzes zeigt den Anteil der verbleibenden Füllung relativ zum montierten Tank in zehn Stufen an.
- `arms-ladung.js`, `arms-schwer.js` und `arms-trommel.js` bilden Magazin-, Kammer- und Rohrzustände ab. Bei den Klarsichtmagazinen von P90, AUG und SG550 folgt die sichtbare Patronenreihe dem tatsächlichen Bestand.

## Lokale Prüfungen am 23. und 24. Dezember 2026

Die Befehle starten im Verzeichnis `fehldruck`. Die beiden Python-Proben verwenden Playwright und Chrome mit einem lokalen HTTP-Server. Ohne `--gpu` wählen sie die Softwaredarstellung.

| Befehl | Beobachtetes Ergebnis |
| --- | --- |
| `node tests/arsenal47-bild.mjs` | Die Probe prüft bei sieben MPs die Visierlinie und den Sitz des Korns beim Zielen, Schiessen und Nachladen. Dazu misst sie am gebackenen Modell den Materialkontakt bis zum Gehäuse. 47 Studiomodelle, 996 Teileproben mit zugehörigen Ankern und 10 Paarkonfigurationen bestanden. Zusätzliche Prüfungen für Setzer, SPAS und drei Klarsichtmagazine bestanden. Die neuen Proben prüfen ausserdem drei Visierachsen, kalte und heisse Ringe, getrennte Studioexemplare, alle drei Tankgrössen und abnehmbare Griffe. |
| `node tests/trommel-modelle.mjs` | Alle 15 neuen Modelle beim Einsetzen, Abnehmen und Nachladen, drei Paare und 21 Deckel- und Gurtzustände bestanden. |
| `node tests/griffe.mjs` | 212 Hauptgriffe, 51 Vordergriffe und Bügel, 150 Stützhandpositionen, zehn Paare und 540 Nachladebilder bestanden. |
| `node tests/b-daempfer.mjs` | 33 Aufsätze und 43 Mündungen einschliesslich der Paare, Laserabstände und Kipplauf bestanden die Prüfung. |
| `node tests/b-animation.mjs` | 58 Einträge bei 30, 60 und 120 Hz einschliesslich Abbrüchen an Phasengrenzen bestanden. |
| `python -B -X utf8 tests/arsenal47-bild.py --gpu` | 141 Werkstattansichten und 978 Anker in drei Bildformaten ohne gemeldete WebGL- oder Browserfehler. |
| `python -B -X utf8 tests/mechanikbild.py --gpu` | 47 Grundmodelle, 888 Montageansichten, je 20 Griff- und Paarproben, 45 Visierlinien, 428 Ladestände, 83 Stützkonfigurationen, 18 Kammerzustände und 4 Halterübergaben bestanden. |

Mit `--bilder <Ordner>` erzeugt die Python-Bildprobe zusätzlich Vergleichstafeln. Bei 480 × 270 sind alle 47 Waffen abgebildet, bei 390 × 844 und 844 × 390 die 16 neuen. Der letzte Durchgang nutzt die linke Hand. Die automatischen Prüfungen laufen bei jeder Grösse über das ganze Sortiment.

Die Paarprobe vergleicht bei Sprint, Schuss und Beginn des Nachladens je elf Punkte auf beiden Dämpferachsen. Sie prüft die erfassten Zeitpunkte und Kombinationen. Die Geometrie- und Ankertests können einzelne Verdeckungen zwischen zwei Stichproben übersehen. Die schmalen Ansichten wurden im Desktop-Browser gerendert. Ein Test auf echten Mobilgeräten und eine Prüfung aller Variationen in sämtlichen Kampagnenabschnitten stehen ausserhalb dieses Modelltests.
