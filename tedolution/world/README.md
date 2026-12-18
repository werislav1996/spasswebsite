# Aurelis IX

[Zum Spiel](../README.md) · [Szenenaufbau](../world.js) · [Missionsziele](../mission.js)

## Szenen und Reaktionen

| Abschnitt | Sichtbare Elemente und Auslöser |
| --- | --- |
| Hangar | Wartungsarme, bewegte Lichtkegel und Dampf am Podest. Hinter dem offenen Tor ziehen Eskorte und Flotte vorbei. |
| Landung | Ein Transporter im Anflug, Warnlicht, schwingende Griffe und eine abklappende Rampe. Die Konsole schaltet das Leitfeuer ein. |
| Kathedralenplatz | Rosette, Spitzbögen, Fialen, Wächterstatuen, Feldlazarettfahrzeuge, Siegel und Prozessionsweg. Die westliche Schleuse schliesst sich. Hinter der Lücke zwischen den Kapellen zieht ein vierbeiniger Kampfläufer vorbei. |
| Brennende Avenue | Wohnblöcke, aufgerissene Hochstrasse, Fernwärmerohre und Einschlagstellen. Die beiden Sperrbalken schwenken nach der Sprengung aus dem Weg. |
| Letzte Brücke | Schrägseile, Güterzug unter der Fahrbahn, Kreatur im Rauch. Der Magnetanker fährt ein. Nach Vorax bricht das östliche Nebenfeld weg. |
| Maschinendom | Drei Spulenbänke, Dampf und Zahnräder. Jeder aktivierte Verteiler erhöht die Helligkeit und beschleunigt das zugehörige Getriebe. |
| Letzte Bastion | Feuernde Batterien, vorbeiziehender Kampfläufer und nachgebende Befestigungen. Kopplung und Überbrückung schalten separate Leitungen ein. |
| Letzter Kreuzzug | Zwei versenkbare Verriegelungen, gyroskopischer Reaktorkern und acht Geschütztürme. Die Bossphasen kippen seitliche Energiepfeiler. Beim Finale feuern die Geschütze und die Flotte zieht sich zurück. |

## Wege durch die Stadt

Auf den beiden erhöhten Strassenabschnitten jedes Kapitels führt eine Treppe zur Eingangshalle. Gegenüber liegt eine Rampe. Die Gebäude haben je zwei Stirntüren und einen Ausgang zur Mitte der Strasse. Der Weg durch die Gassen führt um versetzte Mauern herum. Wer eine Deckung oder einen Türpfeiler zerstört, kann die entstandene Öffnung sofort nutzen.

| Kapitel | Erster Aufgang in Marschrichtung | Zweiter Aufgang |
| --- | --- | --- |
| Landung | Rechts zum Frachtterminal | Links zur Sanitätsstation |
| Kathedralenplatz | Links zur Seitenkapelle | Rechts zum Kreuzgang |
| Brennende Avenue | Links zur Zollhalle | Rechts zum Fahrzeugdepot |
| Letzte Brücke | Links zum Ankerhaus | Rechts zum Stellwerk |
| Maschinendom | Rechts zum Turbinenraum | Links zur Druckkammer |
| Letzte Bastion | Rechts zur Feldleitstelle | Links zum Artilleriebunker |
| Letzter Kreuzzug | Links zur Induktionshalle | Rechts zur Relaiskammer |

[Aufgang zur Kapelle](proof-0.jpg) · [Innenraum](proof-1.jpg) · [Treffer am Türpfeiler](proof-2.jpg) · [Bastion unter Beschuss](proof-3.jpg)

## Technik

[world.js](../world.js) baut mit `buildWorld(scene, chapter, quality)` den Hangar (−1) oder ein Kapitel (0 bis 6). `update(t, dt, progress)` erwartet Sekunden. `dispose()` löst die Szene ab und gibt Instanzen, Materialien und GPU-Texturen frei. Bei aktiviertem Ausgang kann [render.js](../render.js) das Folgegebiet in einer Leerlaufphase vorbereiten. Das geschieht auf dem Hauptthread. Der erste Upload auf die Grafikkarte kann weiterhin eine kurze Pause verursachen.

- [terrain.js](terrain.js) definiert dieselben Höhen für Bodengeometrie, Figuren und Flugbahnen. Abnehmendes Z entspricht der Marschrichtung. `ground(chapter, x, z)` liefert die Höhe in Metern, `rooms(chapter)` die Raumzentren. Die höchsten Treppenabsätze liegen 2,4 Meter über dem Ausgangsniveau.
- [districts.js](districts.js) baut die begehbaren Räume und Ecken. [space.js](../combat/space.js) unterscheidet zwischen Laufwegen und Schussbahnen. Dächer und Türstürze blockieren Geschosse und die Kamera. Tiefe Schüsse treffen auf Treppenstufen und Rampen. Figuren können unter Überhängen hindurchgehen.
- [destruction.js](destruction.js) wertet Treffer und Explosionen über `impact(event)` aus. Beschädigte Bauteile dunkeln nach. Fällt ein tragender Türpfeiler, löst sich der Sturz. Die Kollisionsbox beider Bauteile wird sofort deaktiviert. Die einzelnen Steine, Streben und Platten erhalten einen vom Trefferort und ihrer Masse abhängigen Impuls. Gravitation, Drehimpuls, Reibung und Kontakt mit dem Gelände bestimmen die weitere Bewegung. `destroyed()` liefert die Indizes ausgefallener Bauteile. `restoreDamage(indices)` stellt diese beim Laden wieder her. Angeschlagene, noch stehende Teile erhalten dabei ihre volle Festigkeit zurück.
- [architecture.js](architecture.js) und [locations.js](locations.js) formen Fassaden, Plätze, Brückenseile, Hallen und Maschinen. [foundry.js](foundry.js) fasst Geometrien pro Material und Baugruppe zusammen. [surfaces.js](surfaces.js) erzeugt die Texturen samt Normalen-, Rauheits- und Metallkarten lokal.
- [atmosphere.js](atmosphere.js) berechnet ab der zweiten Qualitätsstufe die Lichtstreuung entlang des Blickstrahls in begrenzten Staubvolumen. Je nach Stufe werden fünf, acht oder zwölf Proben genommen. [effects.js](effects.js) steuert Rauch, Feuer, Funken und bodennahe Schatten. Die Schattenkamera der Spielansicht richtet [render.js](../render.js) ein.
- [battlefield.js](battlefield.js) bewegt Schiffe, Truppformationen, Kampfläufer und Artillerie. Die Batterien feuern zeitversetzt über die Stadt. Einschläge am gegenüberliegenden Stadtrand folgen der Flugzeit. [events.js](events.js) reagiert auf den Missionsfortschritt und stellt bereits erreichte Ereignisse beim Laden wieder her.

## Prüfungen

Aus dem Website-Stammverzeichnis mit Node 24 ausführbar. Der Bildtest benötigt zusätzlich Python mit Playwright und installiertem Chrome.

```sh
node --test --test-isolation=none tedolution/world/geometry.test.mjs tedolution/tests/combat.test.mjs
node tedolution/world/export-obstacles.mjs
python tedolution/world/review.py
```

Die vier Tests in [geometry.test.mjs](geometry.test.mjs) prüfen reproduzierbare Kollisionen, Erreichbarkeit der Missionsziele, Bossflächen, alle 14 Raumdurchquerungen samt Seitentüren, Treffer auf Treppen und Dächer sowie das Brechen, Zurücksetzen und Wiederherstellen von Bauteilen. Der Node-Export lädt das lokale Three.js, überspringt die 2D-Zeichnung der Texturen und gibt die echten Kollisionsboxen als JSON aus.

[review.py](review.py) rendert die vier verlinkten Vergleichsbilder in Chrome mit 800 × 450 Pixeln auf der Stufe Hoch. Playwright beantwortet alle Anfragen aus lokalen Dateien. Es läuft kein Webserver. Die Prüfung zeigt die Umgebung ohne Spielfiguren, HUD und die Schattenkamera des Hauptspiels.

## Grenzen

Die Aussenmauern, Dächer und die entfernte Stadt bleiben statisch. Physikalisch abbrechen können die vorbereiteten Mauern, Barrikaden, Türpfeiler und Stürze. Trümmer kollidieren mit dem Gelände, verursachen keinen Schaden und verschwinden nach acht Sekunden. Je nach Qualitätsstufe bewegen sich bis zu 64, 112, 160 oder 208 Fragmente gleichzeitig. Das Gelände hat pro Position eine begehbare Höhe. Dächer und weitere Stockwerke sind unzugänglich. Die Lichtstreuung wird lokal angenähert und simuliert keine Mehrfachstreuung im gesamten Stadtraum. Die Hintergrundkämpfe und der Einsturz des Brückennebenfelds sind inszeniert. Die tatsächlich kämpfenden Einheiten im Spielfeld verwaltet [combat.js](../combat.js).
