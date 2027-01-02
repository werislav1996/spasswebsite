# Gegner von Aurelis IX

[Figuren](README.md) · [Kampfregeln](../combat/README.md) · [Entwurf](../WAFFEN_UND_GEGNER.md) · [Prüfungen](../tests/invaders.test.mjs)

## Im Gefecht

Die Höhe entspricht der Spielfigur in der Kampfsimulation. Ausgespreizte Flügel, Krallen, Lanzen und Zierkämme können darüber hinausreichen. Die Trefferflächen sind weiterhin die Zylinder der Kampfsimulation. Anbauteile haben keine eigenen Lebenspunkte. Alle Grössenangaben sind in Metern.

| Vesperbrut | Höhe | Erkennungsmerkmal |
| --- | ---: | --- |
| Kriecher | 0,92 | Hält die Schuppen dicht am Boden. Bei einem Treffer knickt die getroffene Seite ein. |
| Springer | 1,22 | Die verdickten Sehnen der Hinterbeine spannen sich bei Absprung und Landung. |
| Speier | 1,48 | Der gerippte Kehlsack dehnt sich vor dem Schuss. |
| Chitinwächter | 2,20 | Schiebt eine Schulter vor. Die getroffene Platte dreht sich weg, während die Beine weiterarbeiten. |
| Flügeljäger | 1,30 | Legt die Flügel beim Sinkflug nach hinten an. |
| Brutträger | 2,05 | Der gerundete Hinterleib pulsiert unter gebogenen Rippen. |
| Schattenläufer | 1,72 | Versetzt die sechs Füsse einzeln und führt die langen Sicheln flach. |
| Belagerungsbestie | 3,50 | Stemmt den Brustpanzer über die Greifklauen. In Engstellen zieht sie die Beine an. |

| Aschenlegion | Höhe | Erkennungsmerkmal |
| --- | ---: | --- |
| Aschensoldat | 2,10 | Marschiert mit kurzen Schritten und stützt das Gewehr mit dem zweiten Arm. |
| Schildbrecher | 2,40 | Dreht die gezackte Schulter in den Angriff. |
| Scharfschütze | 2,05 | Senkt sich zum Schuss auf ein Knie. Über dem Lauf liegt eine lange Optik. |
| Flammenwächter | 2,24 | Dunkle Druckflaschen mit Schellen und glühenden Ventilen ragen hinter den Schultern auf. |
| Schwerer Legionär | 2,50 | Geht unter der Kanone in die Knie und fängt den Rückstoss mit dem Oberkörper ab. |
| Resonanzpriester | 2,22 | Hebt beim Einsatz seines Schutzfelds den Stab. Die Strahlenkrone weitet sich. |
| Gefallener Kommandant | 2,40 | Zwei zerschlissene Standarten schwingen über den Schulterplatten. |
| Aschenritter | 2,70 | Führt die Klinge tief und zieht sie spät zum Schlag hoch. |

| Eisenhorde | Höhe | Erkennungsmerkmal |
| --- | ---: | --- |
| Plünderer | 1,75 | Läuft vornüber und reisst die gepanzerten Unterarme beim Angriff auseinander. |
| Schrottschütze | 1,90 | Verkantet die Laufgruppe und dreht den Rumpf seitlich ein. |
| Rammer | 2,30 | Senkt einen zweiteiligen Keil vor dem Ansturm. |
| Schildträger | 2,28 | Rammt die zwei Spitzen seines Schilds in den Boden. |
| Sprungkämpfer | 2,08 | Die Dämpfer der Unterschenkel federn nach dem Sprung ein. |
| Mechaniker | 1,76 | Schwenkt zwei Greifwerkzeuge zur Reparatur aus. |
| Schwerer Brecher | 2,68 | Holt mit der grösseren rechten Armplatte aus und dreht beim Schlag den Rumpf mit. |
| Laufpanzer | 3,30 | Spreizt seine vier Stützen vor dem Schuss. Der Rückstoss bewegt Laufgruppe und Rumpf. |

## Auftritte und Schwächefenster

| Boss | Auftritt | Kampf |
| --- | --- | --- |
| Gromm · 5,20 | Der rechte Stiefel setzt bei 19 % auf. Die Fräse am linken Arm erreicht zwischen 30 und 63 % den Asphalt. Ab 32 % dreht die Scheibe auf. Zum Ansturm kommen beide Schultern vor. | Der beschädigte Antrieb zieht beim Abbremsen nach. Die Brustplatten verschieben sich und geben den Kern während der Schwäche frei. |
| Vorax · 5,50 | Erst greifen die Klauen über die Kante, dann senken sich die sechs Beine nacheinander. Der Kamm öffnet sich. | Vor dem Beben verlagert Vorax sein Gewicht nach vorn. In der Schwäche spreizen sich die beiden Kammhälften. |
| Malachor · 4,85 | Fünf Segmente schliessen den Nimbus. Malachor hebt die Kanone. Der Kern scheint durch die Platten. | Mit jeder Phase lösen sich die Segmente weiter aus ihrer Ordnung. Während der Überladung pulsiert der Kern schneller. |

[invaders.js](invaders.js) legt die Grundformen und die Referenzhöhen der ursprünglichen Figuren fest. Neue Standarten und Auspuffrohre ändern den Massstab des Körpers dadurch nicht. [regalia.js](regalia.js) und [silhouettes.js](silhouettes.js) bauen Panzer, Werkzeug und bewegliche Anbauteile in dieselbe Geometrie ein. Jede Klasse teilt sich eine indizierte Geometrie. Jede Figur hat ein eigenes Skelett mit zwei separat ablösbaren Panzerteilen.

[hostile-motion.js](hostile-motion.js) liest `stride`, `windup`, `attack`, `jump`, `fire`, `skillCD`, `phase` und `weak` aus dem aktuellen Kampfzustand. Die dauerhaft geänderte Panzerstellung folgt der Phase. Nur ein positives `weak` öffnet im Kampf die zusätzliche Schwachstelle. `impactState` liefert Material, Seite, Höhe, Kraft und Alter des Kontakts. Die Reaktion verändert keine Schadenswerte, Zeiten oder Angriffsentscheidungen. `clearance` steuert das Einziehen grosser Gliedmassen. Die Routen selbst bestimmt [space.js](../combat/space.js).

Während des jeweiligen Auftritts läuft `entrance` von 0 bis 1. Die Regie bewegt die gesamte Figur. Die Animation steuert ihre Gelenke. Bei einem Sprung direkt ins Gefecht erhält sie wieder die normale Kampfpose. Die Nullhöhe für Füsse, Schild und Greifklauen ist die Standfläche an der Figurenmitte. Einzelne Stufen unter weiter ausgestreckten Gliedmassen werden dabei angenähert.

## Prüfung

```sh
node --test --test-isolation=none tests/invaders.test.mjs
```

Der Test prüft für alle 27 Rollen die Knochenmatrizen an 21 Zeitpunkten, das erneute Belegen eines Modells und die Ablösung der Panzerteile. Er projiziert die bewegten Geometrien der 24 regulären Gegner aus zehn und zwanzig Metern frontal über die Schulter und von der Seite. Weitere Fälle vergleichen Treffer links und rechts, geschlossene und geöffnete Schwachstellen, Fräsenhöhe, Klauen, Nimbus und abgespreizte Stützen. Die Projektion prüft Bildgrenzen. Beleuchtung und Verdeckung durch die Umgebung müssen im Spiel beurteilt werden.

Für den Bildvergleich eignen sich «Halte die Treppe zur Seitenkapelle» auf dem Kathedralenplatz, «Störe die Resonanz am Westpfeiler» im Maschinendom und «Stoppe den Panzerzug an der Zollhalle» auf der Avenue. An der letzten Bastion treffen alle drei Fraktionen aufeinander.
