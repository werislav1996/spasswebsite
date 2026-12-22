# FEHLDRUCK · Bruch, Deckung und Folgebrände

## Eine Explosion im möblierten Raum ausprobieren

1. Unter **Sondereinsätze → Hochhaus** über das Archiv zum Lift und in **20 · Direktion** gehen. Im Westbüro steht neben der bodentiefen Scheibe ein Holztisch mit Dose und Flasche.
2. Etwa sechs Meter Abstand halten. Vom offenen Büro aus eine Granate an die Scheibe werfen. Für den Vergleich mit der Bildfolge liegt der Kamerastand bei `x 21,52 / y 10 / z 14,25`, der Zielpunkt im Glas bei `23,6 / 11,45 / 6,76`. Die Kameraprobe verwendet den Raketenwerfer.
3. Auf die Kante der Tischplatte, den Weg der Dose und den Fensterrahmen achten. Die Wache hinter einer bis zum Einschlag geschlossenen Scheibe bleibt für diese Druckwelle geschützt. Eine weitere Explosion erreicht sie durch die Öffnung. Eine Wache im Schwenkbereich verhindert, dass der Tisch durch sie hindurch kippt.
4. Für den Deckungsvergleich eine frische Szene benutzen. Am Tisch **F** drücken oder ihn mit einem kräftigen Treffer umwerfen. Die alte Standfläche wird frei. Hinter der quer liegenden Platte sind tiefe Schüsse gedeckt, höhere Schüsse gehen über die Kante.

In der Redaktion des Druckhauses steht der entsprechende Tisch bei `96,84 / 5 / 18,10`. Beim Hafen-Zoll liegen Getränke auf dem Arbeitstisch, der Stuhl steht auf der Büroseite. Das Regal am südlichen Ende der Zollstelle bricht bis auf den Sockel zusammen. In der Rollenannahme und im Werkhof der Verlagsvilla lassen sich die beiden gekennzeichneten Laster in Brand setzen. Nach der Warnflamme bleibt die Karosserie als Deckung stehen.

## Spielregeln

| Objekt | Was sich im Spiel ändert |
| --- | --- |
| Fensterglas | Ein leichter Wurf erzeugt zunächst einen örtlichen Riss. Ein weiterer Treffer oder ein kräftiger Schuss bricht die Scheibe. Rahmen, Brüstung, Sicherungsstange und benachbarte Felder bleiben erhalten. |
| Holztisch, Schrank und Regal | Die Möbel kippen über ihre Kante. Das Regal hinterlässt einen 16,2 cm hohen Sockel. Eine belegte Schwenkfläche stoppt die Bewegung. |
| Stuhl, Dose und Flasche | Der Stuhl fällt und rutscht bis zum Hindernis. Dosen rollen nach einer Druckwelle aus. Eine herabfallende Flasche zerbricht beim Aufschlag. Ein Bolzen aus einem weggebrochenen Bauteil fällt auf die nächste Unterlage und bleibt aufnehmbar. |
| Bildschirm und Leuchte | Das Bild erlischt, die Rückwand bleibt als Trefferfläche erhalten. Bei der Leuchte verschwinden Lichtkegel und Bodenlicht. Bereits erworbene Informationen bleiben im Auftrag. |
| Türen | Bei freigegebenen Holzfüllungen kann der erste Treffer die Oberfläche beschädigen, der zweite das Blatt entfernen. Die beiden Sturmöffnungen von `swiss04` sind nach dem Bruch dauerhaft offen. Sie lösen keine weitere Türzeitlupe aus. |
| Tragwerk und Missionsobjekte | Putz und Beton behalten begrenzte Einschlagsspuren. Lift, Kartenbegrenzung, Auftrag, Einstieg, Fluchtweg und Fahrbetrieb sind getrennt gekennzeichnet. Der Schuss auf eine gesicherte Tür ersetzt keinen Schalter. |
| Fahrzeuge und Papier | Die markierten Tanks verlangen Brandwirkung oder die höchste Sprengklasse. Die Zündfrist beträgt 1,45 Sekunden Weltzeit. Papier schwelt 0,84 Sekunden. Nebeneinanderliegende Ballen geben den Brand nur bei freier Verbindung weiter. |

## Simulation und Kontrollpunkte

`raumInventar` in `einrichtung.js` ergänzt die bestehenden Karten aus `layout.js` und `extras.js`. Die Geschichte, alle fünf Sondereinsätze und die sechs Orte der Zweiten Schicht benutzen dasselbe Register `breakables`. Die beiden freigegebenen Schweizer Türen kommen aus `swiss-karte.js`. Das Verkehrsmodell von SWISSMAN behält die Zuständigkeit für Insassen, Sitze und Übergaben.

`impact` schreibt je Objekt genau einen Eintrag in `s.damage`. Stufe 0 enthält zwei lokale Koordinaten für den ersten Riss. Stufe 1 beschreibt je nach Gegenstand Bruch, Bewegung oder die Warnphase. Stufe 2 ist der zweiten Papierlage, dem ausgebrannten Objekt und der zerschellten Flasche vorbehalten. Der Eintrag einer bewegten Dose oder Flasche enthält Position, Geschwindigkeit, Drehung und Ruheflag. Die Prüfung `schadenGueltig` prüft IDs, Wertebereiche, passende Zustände und die Übereinstimmung zerstörter Sturmöffnungen mit den Türdaten. Einträge ohne Schaden bleiben gültig.

`blastDamage` prüft alle Strahlen gegen dieselbe Ausgangsgeometrie und wertet danach die Treffer in stabiler Reihenfolge aus. `folgebrand` verarbeitet pro Weltschritt höchstens acht fällige Quellen. Vor dem Auslösen der Folgewelle ist der Tank bereits als Wrack eingetragen. Neue Brände bekommen ihre eigene Warnfrist. Die Bewegung der Kleinteile läuft über `updateEinrichtung`, die der gelösten Bolzen über `moveBolts`. Die aktive Spielfläche für Schüsse und Wege kommt aus `obstacle` in `space.js`. Die Three.js-Gruppen in `world-damage.js` und `world-einrichtung.js` beziehen die Pose aus demselben Spielstand.

## Wiederholbare Prüfungen

Im Ordner `fehldruck` ausführen.

```text
node tests/impact-umgebung.mjs
node tests/einrichtung.mjs
node tests/umgebung.mjs
node tests/brandstellen.mjs
node tests/nebenwege.mjs
node tests/kulissen.mjs
node tests/beute.mjs
node tests/save.mjs
node tests/dienst-trupp.mjs
node tests/swiss-dienst.mjs
node tests/swiss-dienst-wege.mjs
node tests/swiss-dienst-villa.mjs
node tests/swiss-fahrt.mjs
node tests/swiss-stand.mjs
```

Der A09-Test prüft zwei detonierende Granaten vor der Bürofront, die unterschiedliche Wirkung auf dieselbe Wache, beide Laufradien, einen Gewehrschuss auf die Platte und das Laden während des Falls. Hinzu kommen Stuhl, Regal, Bildschirm, gesicherte Tür, beide Sturmöffnungen, beide Tankbrände, unveränderliche Wracks, unzulässige Speicherwerte und ein Vergleich der sichtbaren Three.js-Gruppen mit den Kollisionskörpern. Für die optische Kameraprüfung dient die gesonderte Browserfolge `zimmer` in `tests/impact.py`.

Bei der SWISSMAN-Prüfung werden dieselben Sitze vor und nach der Ankunft, blockierte Türen, ein unterbrochener Transport und ausgefallene Reserven verfolgt. Der Hubschrauber in Mission 06 geht vom Flug zum Fussweg über. In Mission 10 kehrt Martin nach der AC-130-Ansicht an die Bodenstation zurück. Ohne Beschuss erreichen zwei Wagen mit fünf Personen Mission 11. Nach dem Abschuss des Begleitwagens bleibt ein Wagen mit zwei Personen. Die beiden Villa-Fahrten prüfen ausserdem die Aufgabe von Wachen und den Abschluss ohne Schuss. Die Zeiten und Zustände stammen aus der lokalen Simulation.
