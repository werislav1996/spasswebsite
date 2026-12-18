# Körper, Panzerteile und Waffeneffekte

`effects(scene)` in `../effects.js` legt eine Gruppe für Treffer, Geschosse und Trümmer an. Die Kampfsimulation bestimmt weiterhin Treffer, Flugbahnen, Schaden und Tod. Die Darstellung verändert weder Lebenspunkte noch Kollisionen der spielbaren Figuren.

## Ablauf eines Bildes

1. `event(e)` sammelt die Kampfereignisse zwischen zwei Bildern.
2. Der Renderer stellt die Modelle in `cast` bereit und berechnet ihre Posen.
3. `update(dt, sim, world, cast, quality, options)` wertet die Ereignisse mit den aktuellen Weltmatrizen der Knochen und Mündungen aus. `dt` ist in Sekunden angegeben. Weltkoordinaten enthalten die Geländehöhe bereits.
4. `reset()` leert die Warteschlange, entfernt Trümmer, gibt die Knochen wieder für Animationen frei und löscht Lichtimpulse. Beim Wechsel der Mission oder der Vorschau ruft der Renderer diese Funktion auf.

## Vom Abzug bis zum Einschlag

`combat/impact.js` liefert die Kontaktdaten an Ton, Animation, Kamera und Partikelsystem. `x, y, z` beschreiben die berührte Stelle in der Welt. `dx, dy, dz` geben die Bewegungsrichtung des Treffers an, `nx, ny, nz` die nach aussen gerichtete Normale. `side` und `height` lokalisieren den Einschlag am Körper. Die Trefferlinie endet am Kollisionszylinder der Simulation. Einzelne Dreiecke des sichtbaren Modells dienen weiterhin nur der Darstellung.

| Ereignis | Auslöser und Darstellung |
| --- | --- |
| `shot` | Ein Abschuss erhöht `shotSerial`. Bei direkten Waffen erreicht die Leuchtspur den berechneten Trefferpunkt bereits im ersten Bild. Bei einem fliegenden Geschoss bleibt zunächst nur das Mündungsfeuer. |
| `trail` | Der Flug folgt den physikalischen Teilstrecken. Bis 2,6 Meter gleicht die Darstellung den Versatz zwischen Modellmündung und Schussursprung aus. Der letzte Abschnitt endet am tatsächlichen Kontakt. |
| `impact` | Ein Schuss oder ein Nahkampfschlag trifft die Umgebung. Mauerwerk gibt Körner und Staub ab. Metall sprüht gerichtete Funken. |
| `melee`, `strike`, `contact` | Beim Ausholen beginnt die Schwungspur. Erst zur Kontaktzeit prüft die Simulation den Schlag gegen Umgebung und Gegner. Der erste getroffene Gegner löst den Kontaktton aus. Cathedral behält seine eigene Druckwelle jenseits der Hammerreichweite. |
| `hit`, `break`, `death` | Treffer, Rüstungsbruch und Tod teilen denselben Kontakt. Chitin splittert, Schilde leiten Lichtbögen zur Kante. Die Körperreaktion in `impactState` läuft unabhängig vom bestehenden Angriffsfenster. |

Bei einem Rüstungsbruch an einer lebenden Figur blitzt der Riss kurz auf. Nach rund 52 Millisekunden löst sich die getroffene Platte. Bei tödlichen Treffern beginnt der Fall sofort. Die Stossrichtung einer Explosion geht vom Explosionszentrum aus. Das gilt für lebende Gegner, neu fallende Körper und abgetrennte Platten. Für bereits liegende Körper und lose Teile prüft die Simulation die Sichtlinie zur Explosion. Die Zuordnung des Abschusses bleibt erhalten.

## Fallbewegung und Kollisionen

`physics.js` liest die Hautgewichte und die inverse Bindepose des Skeletts. Die Modelle weisen jeden Scheitelpunkt einem Knochen zu. Aus dessen Geometrie entstehen Körper mit Masse, Trägheit, Position, Orientierung, linearer Geschwindigkeit und Drehgeschwindigkeit. Der Startimpuls hängt von Angriffsrichtung, Waffe und Grösse der Figur ab. Explosionen können bereits liegende Körper erneut bewegen.

Die Gelenke verknüpfen zwei lokale Anker am ursprünglichen Drehpunkt. Der Löser korrigiert die Abstände und begrenzt die Verdrehung je nach Gelenk. Er berechnet höchstens 0,1 Sekunden pro Bild in Schritten von maximal 1/90 Sekunde. Bodenkontakt, Rückprall und Reibung wirken an den Enden der Glieder. Der Boden folgt `world.ground(x,z)`, Mauern und Deckung stammen aus `world.obstacles`.

Die Kollisionsformen sind Näherungen. Nicht direkt verbundene Glieder derselben Figur stossen sich über Kugeln ab. Verschiedene gefallene Figuren können sich überlappen. Die Gelenkwinkel beziehen sich auf die Pose beim Treffer. Finger, Ausrüstung und Gesicht folgen ihren übergeordneten Knochen.

`remains.js` setzt die berechneten Weltmatrizen in lokale Knochenmatrizen um. Der Renderer kann `unit.ragdollPosition` für den Kontaktschatten verwenden. Ruhende Körper behalten ihre Pose. Bei Wiederbelebung oder neuer Belegung des Modells werden die automatische Matrixberechnung und die Sichtbarkeit der Ausrüstung wiederhergestellt.

## Abgesprengte Panzerung

Bei einem Rüstungsbruch, Phasenwechsel oder Tod wählt `remains.js` die Platten des Modells aus. Gegner liefern die Bereiche für `shellL` und `shellR`, beim Trupp stammen die Schulterstücke von `padL` und `padR`. Der abgetrennte Teil behält die ursprünglichen Dreiecke, Normalen, Farben und Texturkoordinaten. Er erhält einen eigenen Impuls und rotiert nach dem Aufprall weiter. Lose Teile verschwinden nach 2,2 bis 3,65 Sekunden. Die ursprüngliche Platte bleibt bis zur Reparatur, Wiederbelebung oder Rückgabe des Modells ausgeblendet. Gemeinsam genutzte Geometrien bleiben unverändert.

## Feuer und Geschosse

`pyro.js` bestimmt für jede der zwölf Schusswaffen Farbe, Kern, Länge, Radius, Dauer und Form des Mündungsfeuers. Kinetische Waffen zeigen Hülsen und am Ziel ausklingende Leuchtspuren. Solaris breitet einen Hitzekegel aus, Infernum erzeugt eine Flammenbahn, Longinus zeigt einen durchgehenden Strahl mit Druckringen und Tempest verzweigte Lichtbögen. Plasma, Geschosse und Granaten folgen den Positionen aus `sim.projectiles`. Die sechs Nahkampfwaffen haben eigene Farben für die Schwungspur.

Explosionen erzeugen einen Lichtimpuls, Druckringe, Feuer, aufsteigenden Rauch, Funken, Splitter und bei Bodennähe eine Russspur. `options.effects` beeinflusst die Teilchenmenge. `options.gore === false` ersetzt organische Spritzer durch Funken.

`batch.js` bündelt die Darstellung in neun Instanzgruppen. Rauch und Flammen erhalten ihre Form über prozedurale Shader. Zwei wiederverwendete Punktlichter beleuchten die Umgebung. Für die vier Qualitätsstufen gelten folgende Grenzen.

| Stufe | Aktive Effekte | Lose Platten | Fallende Figuren mit regulärer Iterationszahl | Iterationen |
| --- | ---: | ---: | ---: | ---: |
| 0 | 285 | 6 | 3 | 4 |
| 1 | 430 | 10 | 5 | 4 |
| 2 | 685 | 16 | 8 | 6 |
| 3 | 890 | 24 | 12 | 6 |

Bei höherer Last erhalten zusätzliche gewöhnliche Gegner zwei Iterationen. Der Trupp und Bosse behalten die reguläre Iterationszahl. Ruhende Körper benötigen keine weiteren Löserdurchläufe.

## Prüfung

Aus dem Ordner `tedolution` mit Node.js und der lokalen Three.js-Datei unter `../assets/cast/three.min.js` ausführen.

```powershell
node --test --test-isolation=none tests/effects.test.mjs tests/impact.test.mjs
```

Die Tests prüfen Gelenkabstände, Impulsübertragung, Boden- und Mauerkontakt, alle 27 Gegnermodelle, Ted, Begleiter und Wachen, den Bruch und die Reparatur der Panzerung, die Wiederverwendung von Modellen sowie die zwölf Waffenprofile und das Auslaufen der Effekte. `impact.test.mjs` vergleicht die Kadenz bei 30, 50, 60 und 144 Hz, die drei Kontaktzeiten des Hammers, Flug und Einschlag, die Wirkung von Deckung und die Wege grosser Gegner an der Kathedrale. Zur visuellen Kontrolle eignen sich ein Granatentreffer zwischen mehreren Gegnern, ein Tempest-Schuss und die Wiederbelebung eines Begleiters. Die Tests messen keine Bildrate auf Mobilgeräten.
