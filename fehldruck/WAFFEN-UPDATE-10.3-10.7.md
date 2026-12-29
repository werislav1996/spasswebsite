# FEHLDRUCK · Waffenwerkstatt 10.3 bis 10.7

Unter **Archiv → 3D-Waffenbank** findest du mit der Suche nach `10.5` die acht Waffen mit neuen Gehäusen. Mit `10.6` findest du alle 46 Modelle, für die weitere Nahaufnahmen bereitstehen. Wähle ein Teil aus und starte die zugehörige Sonderprobe. Alle 31 neuen Teile lassen sich auch im Werkhof kaufen und im Spielstand behalten.

## Handmörser Steinadler

**Zielen** blendet die gestrichelte Flugbahn, die horizontale Entfernung und einen Ring am voraussichtlichen Einschlag ein. Mit **B** wechselst du zwischen Flach- und Hochwurf. Mit **T** übernimmst oder löst du eine Markierung der Hornisse.

Beim Flachwurf nimmt die Reichweite bis zum weitesten erreichbaren Ziel zu. Der Hochwurf berechnet für ebenen Boden den zweiten Bogen zum gleichen Ziel. Ein steiler Blick direkt vor die eigenen Füsse bleibt begrenzt. Auf Treppen und an Abhängen können beide Bögen an unterschiedlichen Stellen aufsetzen. Die Vorschau berücksichtigt die aktuelle Umgebung. Personen und bewegliche Hindernisse können die Granate während des Flugs abfangen.

Im Hof konnte eine Granate am höchsten Punkt die bisherige obere Kartengrenze überschreiten und verschwinden. Der zusätzliche Höhenraum gilt nur für die fliegende Mörsergranate. Andere Geschosse und die seitlichen Kartengrenzen bleiben unverändert.

## 10.3 · Griff und Lichtachsen

- Bei der Beretta 93R bleibt der Strahl auch bei angelegtem Klappgriff im Akimbo-Modus frei.
- Die Mauser C96 trägt das Etui bei der linken Waffe auf der gespiegelten Seite.
- Die Winchester 1887 hält am Tulpenprofil mehr Abstand zwischen Lampe und Vorderschaft.

## 10.4 · Trommeln und Magazinwechsel

Bei 99 Trommelvarianten ändert jede verbrauchte Patrone den sichtbaren Bestand. Darunter sind 42 Doppelrollen. Sie leeren sich abwechselnd und haben gegenläufige Spannräder mit Spiralfedern. Die Feder der zuletzt aktiven Seite bewegt sich noch kurz nach dem Schuss. Beim Wechsel gelten für das eingesetzte Magazin und das Ersatzmagazin eigene Füllstände.

Die Doppeltrommel schwenkt beim Einsetzen seitlich ein, lange Magazine werden tiefer geführt. Die Finger der Stützhand folgen dem breiteren Griff und dem Einrasten. Bei der **SG 550** kannst du die beiden Seiten der Doppeltrommel besonders gut von hinten vergleichen.

## 10.5 und 10.6 · Acht Gehäuse, acht Läufe, neun Schäfte und sechs Vorderschäfte

| Waffe | Gehäuse | Lauf | Schaft | Vorderschaft |
| --- | --- | --- | --- | --- |
| FN F2000 | Deltarahmen | Fensterkorb | – | – |
| ASh-12 | Spantgehäuse | Kaskadenlauf | – | – |
| FG 42 | Fachwerk | Fensterkorb | Rautenskelett, Pufferstummel | – |
| TKB-059 | Dreikanalchassis | Kaskadenlauf | – | – |
| GM-94 | Schlittenkäfig | Kaskadenlauf | Schlaufenbügel, Pufferstummel | – |
| Neostead 2000 | Gabelwiege | Fensterkorb | – | – |
| Calico M950 | Spulenkern | Kaskadenlauf | Schlaufenbügel | – |
| Gotthard | Bogenchassis | Fensterkorb | Rautenskelett | – |
| M79 Thumper | – | – | Schlaufenbügel | Hohlkehle, Gitterauflage |
| Milkor MGL | – | – | Rautenskelett | Gitterauflage, Fingermulden |
| B&T GL06 Billard | – | – | Pufferstummel | Fingermulden, Hohlkehle |

Die 115 neuen Nahaufnahmen verteilen sich auf acht Gehäuse, 23 weitere neue Teile und 84 bestehende Anbauteile. Die Kamera folgt der jeweiligen Baugruppe. Beim M79 und beim GL06 bewegt sich die Griffschale mit dem Kipplauf. Die Calico erhält zusätzlich eine Vorführung mit zwei Spulenkernen im Akimbo-Modus.

## 10.7 · Bewegungen und Gesamtprüfung

Bei der Montage unterscheiden sich das Greifen kleiner Optiken, das Drehen einer Laufhülse und das Ansetzen eines breiten Magazins. Bei der Inspektion verändert sich die Haltung mit Optik, Lichtmodul, Trommel und Vorderschaft. Lauflänge, Mündungsaufsatz und Schaft beeinflussen die sichtbare Rückstossbewegung.

Die Katalogprüfung erfasst 142 Serienmodelle, 998 Wechselgehäuse und 401 Magazinoptionen. Die Kollisionsprüfung wählt pro Gehäuse eine gemischte Ausstattung und prüft 1 140 Einzelaufbauten sowie 352 erlaubte Waffenpaare. Die Auswahl deckt die Gehäuse ab. Sie erfasst nicht jede mögliche Kombination aller Anbauteile.

## Tests wiederholen

Im Ordner `fehldruck` laufen die Modelltests mit der mitgelieferten Three.js-Version. Die Browserprüfung verwendet Chromium und Playwright.

```sh
node tests/handmoerser.mjs
node --import ./tests/swiss-three.mjs tests/flugbahn.mjs
node tests/laufziel.mjs
node tests/werkstatt103.mjs
node tests/werkstatt104.mjs
node tests/werkstatt87-werkhof.mjs --106
node tests/werkstatt92.mjs --106
node tests/werkstatt92-katalog.mjs
node tests/werkstatt95.mjs
node tests/werkstatt97.mjs
node tests/werkstatt99.mjs
node tests/werkstatt107.mjs
python3 tests/werkstatt48.py --aktuell
```
