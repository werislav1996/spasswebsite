# Stürze, Nachwirkungen und Fundstücke

## Übergabe zwischen Treffer und Sturz

Für Wachen zu Fuss berechnet [gang-gelenke.js](gang-gelenke.js) mit `bein` und `gangTreffer` die Gelenke der aktuellen [Gangpose](SWISSMAN-GANG.md). Die Lage von Hüfte, Knie und Knöchel steht der Simulation vor dem Übergang in den Sturz zur Verfügung. `rememberGuards` in [combat.js](combat.js) sichert bei aktiven Geschossen die Daten vom Anfang des Bewegungsabschnitts.

[impact-pose.js](impact-pose.js) liefert die aktuelle Haltung in Weltkoordinaten. In [dienst-sturz.js](dienst-sturz.js) übernimmt `fallUebergabe` diese Positionen, den Laufschritt, die vertikale Bewegung und den letzten Treffer. Der seitliche Abstand des Treffers zur Hüfte erzeugt die Drehung. Bei einer bereits liegenden Person überwiegt das Rutschen. Der erste Weltschritt erfolgt in `bodyStep`. Ohne Weltfortschritt ändern sich die Positionen nicht.

`fallAuswahl` priorisiert Nähe und Wucht. Eine laufende Vollsimulation erhält 1,4 Meter Vorsprung für eine stabile Auswahl. Bis zu sechs Körper benutzen je 14 Kontakte. Der erste Kontakt ist die gemeinsame Fussbasis. Hinzu kommen Hüfte, Brust, Kopf sowie je zwei Schultern, Hände, Füsse, Ellenbogen und Knie. Drei Durchgänge begrenzen die Gelenkabstände. Eine fehlende Hand, ein fehlender Unterschenkel oder der zerstörte Kopf kann die verbleibenden Gelenke nicht durch einen eigenen Aufprall fortziehen. Bei weiteren Körpern prüfen drei tragende Kontakte weiter den Weg. `ergaenzen` rekonstruiert dort die übrigen Gelenke geometrisch.

| Spielwert | Einstellung |
| --- | --- |
| Simulationsschritt | 1/120 Weltsekunde |
| Schwerkraft | 17,6 m/s² |
| Kontakt der Hauptpunkte | Fussbasis 14,7 cm, Hüfte 21,7 cm, Brust 20,3 cm |
| Glasbruch durch Körper | Mehr als 4,8 m/s senkrecht zur getroffenen Fläche |
| Schwelle für kräftiges Anheben aus dem Stand | 5,85 m/s Anfangsimpuls |
| Abklingen auf ebener Fläche | 140 ms unter 0,23 m/s bei mindestens zwei Auflagen und geneigtem Körper |
| Stoss einer grossen Rakete | Maximal 9 m/s auf ausgeschaltete Körper, mit Entfernung und Sichtprobe je Kontakt |
| Relative Massen loser Teile | Helm 0,62, Arm 0,84, Bein 1,14 |
| Relative Waffenmassen | Kurzwaffe 0,65, sonst 0,92, LMG 1,24 |

Die Sturzwerte sind abgestimmte Spielparameter. Schadens- und Munitionswerte liegen weiterhin bei den Waffen. Der Radius der Sprengmunition kommt aus [ladungsprofile.js](ladungsprofile.js).

## Kollision, Ruhe und erneute Bewegung

[impact-kontakt.js](impact-kontakt.js) prüft den Weg vom vorherigen Ort pro Achse. Beim Wandkontakt bleibt die parallele Bewegung erhalten. Für die drei Hauptkontakte gilt das Geländer einschliesslich der Zwischenräume zwischen den Holmen. Ein Körper kann es nur über die Oberkante verlassen. Ein harter Kontakt mit einer Scheibe ruft den gemeinsamen Umgebungsbruch auf und prüft den Weg nochmals am Rahmen. Die Hangabwärtsbewegung benutzt die Höhen der örtlichen Treppe.

Nach der Bewegung enthält `bodyFall.rest` je Kontakt drei Ganzzahlen relativ zum Fussort mit einer Auflösung von 0,1 mm. Die Geschwindigkeiten entfallen. `ruhePose` in [impact-gelenke.js](impact-gelenke.js) liefert daraus die Positionen für das Modell. Ein weggekippter Tisch löst die Auflage. Bei älteren Endlagen ohne Gelenkpositionen nutzt `alteLage` den ursprünglich gesicherten Fussort, Fallwinkel und die Richtung.

`druckstoss` läuft vor dem Schaden an lebenden Personen und vor dem Umbau der Umgebung. Dadurch erhält eine bei diesem Ereignis ausgeschaltete Wache genau den Stoss aus ihrer Trefferentscheidung. Die Druckwelle prüft den freien Weg zu bereits ausgeschalteten Körpern und losen Gegenständen einzeln. Bei einer zweiten Explosion beginnt die neue Bewegung mit `bodyFall.start`. Die ursprüngliche Todeszeit, der Abschuss, die Fokusgutschrift und der Inhalt der Waffe bleiben erhalten. Aufgabe und K. o. sind geschützt.

[impact-teile.js](impact-teile.js) führt die tatsächlich abgeworfene Waffe ab der Hand. Hauptwaffe und Reserve führen getrennte Identitäten aus Eigentümer, Generation und Ablage. Abgetrennte Gliedmassen und Helm besitzen je einen festen Platz in `e.parts`. Lage und Knick übernehmen sie aus der Pose. Beim nächsten Stoss setzen sie die eigene Bewegung fort. Die Einstellung der Comicgewalt wird in der Physik nicht abgefragt.

`mitfuehren` verschiebt Körper und Gegenstände getrennt auf der Kabine in Hochhaus und Hotel, in der Tram, auf dem Frachter, auf dem Sturmsteg und im abkuppelnden Postwagen. [schicht-bestand.js](schicht-bestand.js) und [zug-bestand.js](zug-bestand.js) berücksichtigen die zusätzliche Ablage auch bei alten Grundrissen. `validateFalls` und `pruefeTeile` prüfen Koordinaten, Geschwindigkeiten, Identitäten, Gelenkzahl und Zeitmarken.

## Wiederholbare Prüfungen

Ab der Wurzel des Repositorys ausführen.

```sh
node fehldruck/tests/impact-serie.mjs
node fehldruck/tests/impulse.mjs
node fehldruck/tests/impact-bestand.mjs
node fehldruck/tests/dienst-trupp.mjs
node fehldruck/tests/physik.mjs
node fehldruck/tests/trefferklang.mjs
node fehldruck/tests/schwer.mjs
node fehldruck/tests/gueterzug.mjs
node fehldruck/tests/schicht-ereignisse.mjs
```

- **A06** führt Schrot sofort und im Flug, beide Hände und alle vier Rohre einzeln durch die Simulation. Das Messziel hat für die Serienprüfung erhöhte HP. Im Zehnsekundenlauf mit zwei Unterbrechungen ergaben die Gruppen von 30, 60 und 120 Bildern pro Sekunde jeweils 113 Schüsse, 110 Treffer, 312 Takte mit Überhitzung und maximal 6,6 Wucht. Die Gruppierung prüft die Gleichheit der festen Simulationsschritte. Bildrate und Lautstärke am Gerät erfordern eine eigene Messung.
- **A07** löst eine echte Rakete am Treppenabsatz des Hochhauses aus. Der Test vergleicht die Endpose mit und ohne Wiederaufnahme direkt beim Aufschlag. Weitere Proben betreffen gleich weit entfernte Körper beidseits einer Mauer, die Höhe der Hüfte beim Überqueren des Geländers, den Scheibenbruch, zehn Körper, vier einzelne Gliedmassen, die linke Waffenhand, K. o. und die Liftfahrt.
- **A10** prüft unter anderem den Rohstand mit 27 Wachen im Tramdepot, den Bestand beider Waffen und die Ablehnung beschädigter Zustände.
- Im Klangtest verlaufen die drei Bahnen zur Schutzplatte jetzt knapp unter der vorgelagerten Stützhand. In der Prüfung des Flächenschadens folgt die Zielachse der sinkenden Brust. Die bisherigen Grenzwerte gelten weiterhin für alle zwanzig Direkttreffer.
