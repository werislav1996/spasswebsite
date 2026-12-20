# Die acht Bezirke von ZH 13

Die [Bezirkskarte](map.js) zeigt die Reihenfolge der Sendung. Das Studiosignet auf der Karte, die Strassen und der See gehören zur Fiktion. [data.js](data.js) enthält alle acht Grundrisse, Höhenprofile, festen Hindernisse, Start- und Bosspositionen, Gegnerfolgen, Routen und Fundorte. Die Kulissen entstehen erst beim Wechsel in den jeweiligen Bezirk.

| Bezirk und Boss | Orientierung und Wege | Aufgaben |
| --- | --- | --- |
| Zürich Underground · Der Kontrolleur | Stationsuhr, zwei Perronzugänge, tiefer liegende Schienen, Kiosk und Wartungshalle hinter dem Gitter | Gepäckwagen-Slalom, Gleis-Bowling |
| Industriebetrieb 13 · Herr Schrott | Containerhof, versetzte Transportbänder, fahrender Kran über dem Durchgang, erhöhte Maschinenplattform | Kran-Steuerung, Förderband-Rodeo |
| Autobahn A1 · Dr. Stau | Lange Brückenrampe zwischen versetzten Baustellen, Ausweichspuren an den Fahrzeugen und Zufahrt links zum Depot | Schilderwurf, Freie Fahrt |
| Shopping Hell · Die Filialleitung | Wasserbecken als Insel zwischen Regalreihen, Seitenpassagen, Auffahrt links aufs Parkdeck | Einkaufsrausch, Jackpot |
| Lunapark · King Klown | Umlauf um das Karussell, zwei Hochwege, Zeltnischen und Manege vor dem Riesenrad | Trampolin-Kombo, Autoscooter |
| Block 9 · Der Direktor | Zellenflügel, versetzte Sperrgitter, Seitenwege und Schleuse rechts zum Hochsicherheitstrakt | Schleusendienst, Zugangscode |
| Nassfutter Industries · Dosenöffner 3000 | Regalstrassen, gegeneinander versetzte Fliessbänder, riesiger beweglicher Katzenkopf vor dem Hochregallager | Dosenstapel, Greifarm-Express |
| The Boardroom · Der Aufsichtsrat | Symmetrische Tischgruppen, ansteigende Vorstandsetage und Dachstudio mit wechselnden Bildschirmwänden in drei Bossphasen | Kopierer-Chaos, Bürostuhlrennen |

## Hinter dem Startplatz

Ein Pfeil im Boden zeigt auf die neue Tribünenseite jedes Bezirks. Von der Startrichtung aus liegt sie hinter der Spielfigur. Jeder Grundriss wurde dafür um 22 bis 29 Meter verlängert. Die rechteckige Grundfläche vor Abzug der Hindernisse ist um 52 bis 76 Prozent gewachsen. Die begehbare Galerie darüber kommt noch hinzu.

| Bezirk | Grundriss in m | Galerie | Höhe in m | Bühnenwechsel ab der zweiten Bossphase |
| --- | --- | --- | --- | --- |
| Zürich Underground | 34 × 61 | Nachtperron | 4,45 | Ein Tram fährt zur Schlusskontrolle ein und öffnet seine Türen. |
| Industriebetrieb 13 | 39 × 69 | Giesserei | 4,25 | Zwei Zahnräder treiben den pendelnden Greifer an. |
| Autobahn A1 | 26 × 82 | Pannenstreifen | 3,85 | Die Umleitung fährt hoch und zwei Schranken sperren die Ausfahrt. |
| Shopping Hell | 44 × 60 | Food Court | 4,35 | Zwei übergrosse Kassenbons rollen ab. |
| Lunapark | 40 × 69 | Hochseilakt | 4,90 | Ein Clownsgesicht beisst im Takt der Attacken zu. |
| Block 9 | 34 × 77 | Freigang | 5,10 | Fallgitter senken sich. Ein Suchscheinwerfer tastet die Rückwand ab. |
| Nassfutter Industries | 44 × 65 | Katzensteg | 4,15 | Eine zweite Abfülllinie schiebt Riesendosen durch die Halle. |
| The Boardroom | 36 × 69 | Pressebalkon | 4,25 | Die Studiowände rücken um den Abstimmungsring. In Phase drei wird er breiter und bewegt sich schneller. |

Zwei Rampen führen auf jeden Steg. Zwischen den Stützen gibt es einen durchgehenden Weg auf Strassenniveau. Je eine der beiden Comicseiten liegt oben, die andere hinten im Bezirk. Pro Schauplatz gibt es neun Waffenfundorte, davon drei im neuen Bereich. Die erste Punkteschwelle schaltet eine weitere Station unter den neun frei. Die dritte Schwelle öffnet den Zugang zum letzten Bereich. Die fünfte aktiviert die freiwillige Bosswahl. Bei der Annahme versetzt die Regie beide Kontrahenten in die Bosszone.

## Bodengefahren der Bosse

Ab der zweiten Phase erscheint auf dem Boden eine rot schraffierte Fläche mit laufendem weissem Signal. Beim Beginn der Warnung wird die Position festgelegt. Die Figur hat 1,62 Sekunden Zeit zum Verlassen der Fläche. In der dritten Phase des Finales bleiben 1,38 Sekunden. Wer rechtzeitig springt, ausweicht oder hinter einer festen Wand in Deckung geht, bleibt verschont. Am Ende gibt es höchstens einen Bewegungsimpuls. Die Bodengefahr selbst zieht keine Lebenspunkte ab. Blocken reduziert den horizontalen Schub.

| Bezirk | Warnung | Wirkung bei Kontakt |
| --- | --- | --- |
| Zürich Underground | Stromschienen | Zwei parallele Streifen stossen die Figur seitlich und kurz nach oben. |
| Industriebetrieb 13 | Stanzpresse | Eine quadratische Fläche schleudert sie nach aussen und hoch. |
| Autobahn A1 | Geisterfahrer | Eine schräge Fahrspur schiebt sie in Fahrtrichtung. |
| Shopping Hell | Kassenband | Das Querband wechselt bei jeder neuen Warnung die Laufrichtung. |
| Lunapark | Drehkreuz | Die Kreuzarme geben einen seitlichen Schubs. Die Nabe bleibt frei. |
| Block 9 | Suchkegel | Ein Fächer zieht die Figur zum Direktor. |
| Nassfutter Industries | Kühlmittel | Eine runde Lache lässt sie nach aussen rutschen. |
| The Boardroom | Bildstörung und Sendekreuz | Drei Querstreifen wechseln in der dritten Phase zu diagonalen Balken mit zusätzlichem Aufwärtsimpuls. |

[combat/opponents.js](../combat/opponents.js) ruft [danger.js](danger.js) im Boss-Schritt auf. Die Bossinstanz hält die aktuelle Warnung. Sie beginnt mit dem Ereignis `hazard` mit Name und Bezirksindex. Der Simulationsschritt berücksichtigt Trefferpausen und Zeitlupe. Während der Warnung wird kein neues Ziel anvisiert. Der Tod eines Kontrahenten oder ein Phasenwechsel beendet die laufende Fläche. [warning.js](warning.js) zeichnet das gleiche 30-cm-Raster, das die Standposition beim Auslösen prüft. Ein wiederverwendetes Netz genügt für alle Felder eines Kampfes.

## Was sich benutzen lässt

Schwarz-weisse Bodenringe mit roter Raute markieren Aktionsobjekte. Die Beschriftung der Kontextaktion nennt das aktuell vorrangige Ziel. Waffen stehen auf hellen Sockeln mit rotem Ring. Über alle Karten verteilen sich 123 reguläre Aktionsobjekte und 128 Wurfgeräte. Sie nutzen zusammen 54 Objekttypen mit 15 Grundwirkungen.

### Gegner in Maschinen werfen

Die bisherigen 16 Wurfstationen je Bezirk sind in die Einrichtung eingebaut. Acht liegen im Hauptbereich, drei in der Bosszone und fünf im angeschlossenen Bereich. Eine Station ist jeweils auf dem Steg montiert. Nur das anvisierte Ziel erhält beim Tragen einen rotierenden Ring. Während der Rückstellzeit bleibt das Ziel von der Auswahl in [combat/throws.js](../combat/throws.js) ausgenommen. Die Wurfkette nutzt die markierten Übungsgeräte. Die beiden [Wurfvarianten](../TRAINING.md) stellen die Vorplatzlüftung und die Gepäcksortierung in Zürich sowie die Einzugspresse und die Lastwiege im Industriebetrieb an ihren regulären Standorten bereit.

Die Baupläne in [extensions.js](extensions.js) setzen `trap`, `trapStyle` und `mountYaw`. Die Darstellung in [traps.js](traps.js) liest die verbleibenden Sekunden aus `trip` und die Bereitschaft aus `cooldown`. Die 0,95 Sekunden lange Reaktion beginnt mit einem Treffer oder einer direkten Aktivierung. [combat/props.js](../combat/props.js) verwaltet die direkte Benutzung sowie die Rückstellung. [combat/flight.js](../combat/flight.js) berechnet die Flugbahn. [combat/devices.js](../combat/devices.js) definiert die Geräteprofile und prüft die Kontaktvolumen für Vorschau und Aufprall. [combat/machines.js](../combat/machines.js) löst den Abwurf, die Wirkung und die Folgetreffer aus.

| Wirkung | Objekte |
| --- | --- |
| Rollen und abprallen | Gepäckwagen, Stahlfass, Baustellenwalze, Einkaufswagen, Autoscooter, Wäschewagen, Riesendose, Bürostuhl |
| Werfen | Zeitungsbündel, Reisekoffer, Europalette, Verkehrsschild, Pylone, Teddybär, Ölsardine, Aktenordner |
| Wegdrücken | Lüfter, Konferenztisch |
| Heranziehen | Portalkran, Greifautomat, Greifarm |
| Schleudern | Gepäckschleuder, Federrampe, Hau den Lukas |
| Federn | Trampolin |
| Beschleunigen | Rolltreppe, Förderband, Kassenband |
| Drehen | Reinigungsmaschine, Glücksrad, Drehsperre |
| Quetschen | Tramtür, Verpackungspresse, Fallgitter, Aktenvernichter |
| Stromstoss | Billettautomat, Schweissroboter, Spielautomat, Kontrollpult |
| Betäuben | Abfahrtstafel, Presslufthammer, Scheinwerfer, Kopierer |
| Einfrieren | Kühltheke, Flüssigeis |
| Lebenspunkte | Snackautomat, Futternapf |
| Zerbrechen und Nachbarn auslösen | Werbetafel, Absperrung, Schaufenster, Sicherheitsglas, Dosenpyramide |
| Explodieren und Nachbarn auslösen | Drucklufttank, Fernsehwand |

## Aufbau und Grenzen

- [world.js](world.js) baut Boden, feste Wände, Schleuse und Bossmarkierung. [gallery.js](gallery.js) ergänzt zwei Rampen, den in drei ausblendbare Abschnitte geteilten Steg und drei Tribünen mit je 13 Zuschauern. Die Zuschauer bewegen sich in drei versetzten Gruppen. Bei längeren Kombos springen sie höher.
- [data.js](data.js) und [extensions.js](extensions.js) definieren die gemeinsame Geometrie. `ground(index,x,z)` liefert das untere Gelände. Mit der Fusshöhe als viertem Argument wird auch die höher gelegene Fläche berücksichtigt. [Floor](../combat/collision.js) ermittelt die Standhöhe, sperrt die massiven Rampenkeile gegen seitliches Eindringen, bremst Sprünge unter der Brücke und steuert die Wegsuche zwischen den Ebenen. `Floor.clear` blockiert Treffer und Interaktionen durch die Brückendecke.
- [press.js](press.js) fasst starre Formen in indizierte Netze mit Vertexfarben zusammen. Ein Texturatlas pro Szene liefert die Schilder. [station.js](station.js), [sets.js](sets.js) und [fixtures.js](fixtures.js) zeichnen Architektur und Hintergrund. Grosse Hindernisse haben vereinfachte rechteckige Kollisionsflächen, auch das Karussell. Der Kulissenwechsel in [showdown.js](showdown.js) folgt der Bossphase und den Angriffen. Die bewegliche Rückwand und das Publikum sind dekorativ. Die markierten Geräte und Aufgabenziele besitzen eigene Spielregeln.
- [props.js](props.js) hält die interaktiven Modelle pro Bezirk in einem Pool. Beim Wechsel gibt die Bühne ihre Geometrien, das Druckmaterial und die Textur frei. [skyline.js](skyline.js) baut die Startseite.

## Prüfungen am 18. Dezember 2026

- `node --test --test-isolation=none levels/danger.test.mjs levels/districts.test.mjs tests/sim-actions.mjs tests/sim-content.mjs tests/sim-zurich.mjs` bestand im Spielordner mit 115 Prüfungen. Davon gehören 40 zu [districts.test.mjs](districts.test.mjs). Die Prüffälle decken Tore, Slalomabschnitte, Fundorte, Objektabstände, Kettenreaktionen und alle 16 Rampen in beiden Richtungen ab. Sie laufen auch unter dem Steg hindurch, versuchen einen Sprung durch die Decke, sammeln die obere Comicseite und lassen einen Gegner die Spielfigur hinauf und hinunter verfolgen.
- [danger.test.mjs](danger.test.mjs) prüft in 17 Fällen die neun verschiedenen Warnmuster, das Ereignis, den einmaligen Impuls, Rückstellung, Sprung, Ausweichen, Verlassen der Fläche, Deckung, Unverwundbarkeit, Tod und den Wechsel des Finales. In einem weiteren Simulationslauf mit 660 Schritten pro Bezirk, gesetzter Bossgesundheit und stillstehender Spielfigur lösten alle Bosse mindestens zwei Warnungen aus.
- Der Wurftest sucht für jedes der 128 Geräte einen freien Ansatz aus 3,9 Metern Entfernung. Er setzt einen gegriffenen Gegner und die Zielauswahl, ruft `hurl` auf und lässt die Simulation bis zum tatsächlichen Kontakt laufen. Alle 128 Geräte wurden erreicht. Die Prüfung deckt mindestens eine freie Richtung je Maschine ab.
- Eine Sichtprüfung mit Playwright und lokalem Chrome bei 870 × 500 Bildpunkten umfasste alle acht Bosskulissen und neun Warnmuster bei gesetzter zweiter oder dritter Phase. Weitere Stichproben betrafen den Gang unter dem Steg, den Blick vom Oberdeck, den Zielring und ausgelöste Geräte. Im Standbild vom Oberdeck mit Blick in den Startbereich wurden in Zürich, der Giesserei und auf der A1 jeweils 112 bis 126 Zeichenaufrufe und rund 139 000 bis 145 000 Dreiecke gemessen. Diese Aufnahmen mit der Testszenenkamera belegen weder die Bildrate auf Mobilgeräten noch das Durchspielen der acht Bezirke. Für vollständige Spielverläufe gelten die Angaben im [Entwicklungsstand](../PLAN.md).
