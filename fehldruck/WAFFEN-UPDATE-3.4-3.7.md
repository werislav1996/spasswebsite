# FEHLDRUCK · Waffenwerkstatt 3.4–3.7

Im **Archiv → 3D-Werkstatt** kannst du alle 120 Modelle ausprobieren. Die Suche nach **Sonderprobe** zeigt das ganze Arsenal. Mit **Sonderprobe 3.6** findest du die 24 Vorführungen aus **3.2d** und die 33 weiteren Filmproben. Für die Nahansicht der Mechanik wählst du das taktische Kit und die zweite Ausführung des jeweiligen Beschlags.

## 3.4 · Spezialwaffen

Suche nach **3.4** und probiere die acht Modelle aus.

- **CornerShot C1** – Wechsle mit **B** die Richtung. Der Laser folgt dem Lauf, der Mündungsblitz sitzt auch beim Schwenken am Laufende. Mit montiertem Vordergriff folgt die Stützhand dem Gelenk. Ohne Zusatzgriff bleibt sie am festen Gehäuse.
- **Compoundbogen Steinbock** – Halte die Feuertaste gedrückt. Pfeilnocke und Sehne bleiben beim Ausziehen zusammen.
- **Kettensäge Forst** – Lass den Motor mit **B** laufen. Die Kette läuft über beide Rundungen der Schiene.
- **Lenkwerfer Falke, Haftwerfer Gecko und Handmörser Steinadler** – Vergleiche die Ladebewegungen und die verfügbaren Läufe. Beim Gecko kannst du auch das transparente Magazin und den kurzen Schaft kombinieren.
- **Wurfmesser Trio und ballistisches Messer** – Achte beim Nachladen auf die Reserveklingen und die Bewegung des Spannmechanismus.

## 3.5 · Mechanik und Formen

Alle 120 Modelle haben eine eigene Kit-Ausführung. Die Suche nach **3.5** umfasst die 24 Detailvarianten aus **3.2d**, die 33 weiteren Ausführungen und die neuen Schaft- und Gehäuseformen. Je nach Bauart bewegen sich etwa die Clipklinke des Garand, der Trommelstern der Striker oder die Feder der AA-12. Die Sichtfenster der KSG zeigen die beiden Röhren separat.

Suche nach **Gabelschaft** oder **Keilschaft**. Beide Schulterstützen passen an 18 Modelle. Der Gabelschaft bleibt zwischen den Streben offen. Der Keilschaft hat eine durchgehende Backe. Das Magazin bleibt beim Wechsel an seiner Aufnahme.

| Gehäuse | Modelle in der Werkstatt |
| --- | --- |
| Stufenmantel | HK UMP45, MP5, MP7, Bizon, AKM, AA-12 |
| Spantgehäuse | Vector, G36C, Colt M4A1, SG 550, SCAR, USAS-12 |
| Muldenchassis | M14 EBR, G28, SG 550-1 Sniper, SVD, Remington 700, M82 |

## 3.6 · Vorführungen, Hände und Rückstoss

Die Sonderproben zeigen den jeweiligen Mechanismus aus der Nähe. Bei acht Modellen mit einer eigenen Vorführung für den freien Umbau gibt es jetzt zusätzlich eine Kit-Probe. Zwischen den Filmen bleibt der eigene Entwurf erhalten.

Vergleiche an einer Waffe ein schlankes Magazin und eine Trommel. Griffweite und Einsetzbewegung ändern sich mit der Form. Vergleiche danach das gleiche Modell mit und ohne Schaft. Beim Schuss ändern sich der Rücklauf und die Bewegung der Hände.

## 3.7 · Modellprüfung und Leistung

Die Werkbank kopiert nur sichtbare Teile. Die zweite Waffe wird beim ersten Einsatz als Paar aufgebaut. In der laufenden Partie bleiben zuvor gezogene Waffen wiederverwendbar, ohne dass die Szene ihre Positionen in jedem Bild neu berechnet. Bei reduzierter Grafik ist die längere Seite der Werkstattansicht auf 1024 Renderpixel begrenzt.

Die Kontaktprüfung berücksichtigt alle Gehäuse sowie die angebotenen Schaft- und Magazinformen. Weitere Teile wechseln zwischen den Durchläufen. Die Prüfung verwendet die räumlichen Grenzen einzelner Modellteile mit je einem Millimeter Toleranz. Kleine Beschriftungen und Lackflächen zählen dabei nicht als eigenständige Baugruppen. Die Prüfung erkennt abgetrennte Baugruppen, kann jedoch weder jede Durchdringung noch jede Kombination von Zusatzteilen ausschliessen.

### Prüfungen im Verzeichnis fehldruck

```sh
node tests/werkstatt32d.mjs
node tests/werkstatt32d-klang.mjs
node tests/werkstatt34.mjs
node tests/werkstatt35.mjs
node tests/werkstatt36.mjs
node tests/werkstatt36-bewegung.mjs
node tests/werkstatt37.mjs
node tests/werkstatt37-achsen.mjs
node tests/werkstatt37-leistung.mjs
node tests/werkstatt33-bild.mjs
python3 -B tests/werkstatt34.py
```
