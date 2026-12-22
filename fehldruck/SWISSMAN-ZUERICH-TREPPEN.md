# Zürich · Die beiden Wohnhaustreppen

Die Vergleichsbasis ist `e0ca0ff`. In beiden Ständen wurden dieselben Fusspositionen, Laufrichtungen und Blickziele verwendet. Der Ausgangsbefund betrifft nur `swiss01`.

## Was an der Wende passierte

Beim Sprung prüfte `space.js → move` die seitliche Bewegung auf der momentanen Flughöhe. Der Abstand zum geneigten Lauf wurde dabei grösser. Sobald die Füsse über einem Holm lagen, konnte Martin seitlich in dessen Grundriss geraten. Anschliessend senkte ihn `mission.js → locomotion` in den Holm. Die Standprobe sperrte dann auch den Rückweg. Ein Hocker oder Tisch konnte dieselbe Wirkung haben.

Die Tabelle zeigt sieben Eingabeproben über `step()` mit 120 Takten pro Sekunde. Höhen und Wege sind in Metern angegeben. Die letzte Spalte misst die Bewegung während 24 Rückwärtstakten nach der Landung.

| Start und Richtung | Fusshöhe unmittelbar vor dem Aufsetzen, Bodenhöhe im alten Stand | Alter Kontakt | Rückweg alt → neu |
| --- | --- | --- | --- |
| Hof, oberer Lauf, 30 % der Strecke, Sprint gerade | 10,0329 / 10,0000 | Quergeländer bei z 20,54 | 0 → 0,69 |
| Hof, oberer Antritt, 0,3 rad schräg nach innen | 10,7569 / 10,7214 | Innerer Holm bei x 18,765 | 0 → 0,69 |
| Haus, oberer Antritt, Sprint gerade | 10,0267 / 10,0000 | Fensterbrüstung bei z 4,07 | 0 → 0,69 |
| Wohnzimmer, seitlich zur Hockerecke | 12,0154 / 12,0000 | Hocker | 0 → 0,69 |
| Wohnzimmer, gerade zum Tisch | 12,0154 / 12,0000 | Tisch | 0 → 0,69 |
| Garage, gerade und schräg zur Kiste | 0,0154 / 0,0000 | Kein Feststecken reproduziert | 0,69 → 0,69 |

Für den geraden Hofsprung beginnt Martin bei (17,925 / 11,4 / 16,144) in Richtung +z. Er kam bei z 20,4605 auf Höhe 10 an, nur 7,95 cm vor der Geländerachse. Jetzt endet der Sprung bei z 20,1695, auf demselben Podest und derselben Höhe. Auf der Haupttreppe änderte sich die Landeposition von z 4,466 auf 4,6115. Eine fälschlich gewählte obere Etage liess sich in diesen Fällen nicht belegen.

`move` prüft für den Zürcher Spieler mit freiem Fall den Raum vom möglichen Landeboden bis zur aktuellen Kopfhöhe für jede Achse. Eine gesperrte Achse lässt die andere frei. Der Körperradius bleibt 32 cm. Das gezielte Übersteigen hat weiterhin seinen eigenen Ablauf. Die Bodenabfrage über `layout.js → floorAt` und `swiss-karte.js → untergrund` liefert die Höhe. Eine Positionskorrektur im laufenden Sprung ist unnötig.

Die zusätzliche Bewegungsprobe kombiniert zwölf Läufe, drei Querpositionen, fünf Absprungstellen, fünf Richtungen und zwei Geschwindigkeiten. Sie verwendet die echte Bewegung und Bodenabfrage mit nachgeführtem Sprungimpuls und Schwerkraft. Unter 1’800 Bahnen endeten zuvor 671 in einem Hindernis. In 80 Bahnen fiel der abgefragte Boden zeitweise mehr als 24 cm unter die Zielhöhe. Die beiden Zählungen können sich überschneiden. Nach dem Umbau liegen beide bei null. Jede Landung erlaubt die geprüfte Rückbewegung. Diese Matrix ist vom durchgängigen Spieltest getrennt.

## Anschlüsse und Kopffreiheit

- **Hofstiege.** Die offene Stirnkante reichte im 3. OG bei z 13 von der Fassade x 19,50 bis zur Stützenachse x 20,915. Unterhalb endet die Fassade bei x 19,45. Dazu kamen 14 cm Rücksprung an der Seitenwange. Die neuen Holme und Pfosten folgen der tatsächlichen Kante. Die obere Tür bleibt 1,45 m breit. Der seitliche Zugang im EG hat 1,82 m lichte Breite.
- **Beide Treppen.** Querholme schliessen die inneren Wangen am Podest. Auflager tragen die Laufenden zwischen Wand oder Stützen. Jeder Lauf behält zwölf Stufen, 29 cm Auftritt und insgesamt zwei Meter Höhenunterschied. Je Lauf wurden 61 Stationen auf drei Spuren geprüft. Das kleinste gemessene vertikale Mass bis zur nächsten Trefferfläche beträgt 3,607 m. Die drei Fenster der Hofwende blicken durch Glas in den bespielten Hof.
- **Windfang und Briefkästen.** Der Windfang endet jetzt bei z 14,95 direkt am Boden des Briefkastenraums. Die frühere Lücke von einem Zentimeter wurde durch die Toleranz der Bodenprobe verdeckt. Die Öffnungen am Windfang und am Hoftor verwenden feste Kanten anstelle der aus den Wegachsen berechneten Schnitte. Sechs Zargen, Stürze und Schwellen stehen gemeinsam in `swiss-zuerich.js → durchgang`. Alle sechs Durchgänge wurden in beiden Richtungen gerade und auf zwei Diagonalen passiert.
- **Laden.** Vor der Waffenaufnahme kann der aktuelle Stand noch ohne Vorratsdaten sein. Die bisherige Erkennung für alte Fussradien verschob dabei Wache 34 an Tür 9 um 18 mm. `swiss-lauf.js → lesen` prüft nun auch die Zürcher Versionsmerkmale. Der laufende Türdurchgang bleibt beim Laden erhalten. Fünf lokale Altstandsproben mit dem Originalspiel prüften die beiden Wenden, die Hausecke und den Hocker. Eine freie Position blieb exakt erhalten, die vier blockierten Positionen blieben innerhalb von 60 cm auf derselben Etage.

## Sichtprüfung

Chrome zeichnete die Spielwelt in 1152 × 648 Pixeln aus 1,65 m Augenhöhe ohne HUD, Figuren und Zielmarker. Diese Kameraproben vergleichen die Geometrie. Der Eingaberundgang folgt weiter unten.

| Ort | Vorher | Nachher |
| --- | --- | --- |
| Wende | ![Wende vor dem Umbau](previews/zuerich-2212/treppe/wende-vorher.jpg) | ![Wende nach dem Umbau](previews/zuerich-2212/treppe/wende-nachher.jpg) |
| Rücklauf zur Hausecke von der Tür | ![Rücklauf zur Hausecke von der Tür vor dem Umbau](previews/zuerich-2212/treppe/haustuer-vorher.jpg) | ![Rücklauf zur Hausecke von der Tür nach dem Umbau](previews/zuerich-2212/treppe/haustuer-nachher.jpg) |
| Fassadenanschluss von unten | ![Fassadenanschluss von unten vor dem Umbau](previews/zuerich-2212/treppe/hausecke-vorher.jpg) | ![Fassadenanschluss von unten nach dem Umbau](previews/zuerich-2212/treppe/hausecke-nachher.jpg) |
| Schwelle zur oberen Hofstiege | ![Schwelle zur oberen Hofstiege vor dem Umbau](previews/zuerich-2212/treppe/wohnung-vorher.jpg) | ![Schwelle zur oberen Hofstiege nach dem Umbau](previews/zuerich-2212/treppe/wohnung-nachher.jpg) |
| Servicetür im EG | ![Servicetür im EG vor dem Umbau](previews/zuerich-2212/treppe/schwelle-vorher.jpg) | ![Servicetür im EG nach dem Umbau](previews/zuerich-2212/treppe/schwelle-nachher.jpg) |
| Auflager und Unterseiten vom Hof | ![Auflager und Unterseiten vom Hof vor dem Umbau](previews/zuerich-2212/treppe/unterseite-vorher.jpg) | ![Auflager und Unterseiten vom Hof nach dem Umbau](previews/zuerich-2212/treppe/unterseite-nachher.jpg) |
| Windfang zur Haupttreppe | ![Windfang zur Haupttreppe vor dem Umbau](previews/zuerich-2212/treppe/windfang-vorher.jpg) | ![Windfang zur Haupttreppe nach dem Umbau](previews/zuerich-2212/treppe/windfang-nachher.jpg) |
| Übergang zu den Briefkästen | ![Übergang zu den Briefkästen vor dem Umbau](previews/zuerich-2212/treppe/briefkaesten-vorher.jpg) | ![Übergang zu den Briefkästen nach dem Umbau](previews/zuerich-2212/treppe/briefkaesten-nachher.jpg) |
| Vom Fenster zum Vordach | ![Vom Fenster zum Vordach vor dem Umbau](previews/zuerich-2212/treppe/fenster-vorher.jpg) | ![Vom Fenster zum Vordach nach dem Umbau](previews/zuerich-2212/treppe/fenster-nachher.jpg) |

## Wiederholen

Aus dem aktuellen Verzeichnis `fehldruck` ausführen. `$alt` bezeichnet das separat exportierte Verzeichnis `fehldruck` aus `e0ca0ff`. Beide Bildreihen verwenden dieselbe lokale Three.js-Datei.

```powershell
node tests/swiss-zuerich-treppen.mjs --vorher $alt
node tests/swiss-zuerich-treppen.mjs --rundweg
node tests/swiss-zuerich.mjs --nur-bau
node tests/swiss-dienst.mjs 1
node tests/swiss-umbau.mjs
python -B -X utf8 tests/swiss-zuerich-treppen.py --vorher $alt
python -B -X utf8 tests/swiss-zuerich-treppen.py
```

Der geduckte Eingaberundgang startete beim Fernsehen. Martin holte den Kofferinhalt im Schlafzimmer und ging durch Garderobe, Hofstiege, Servicetür und Trockenplatz zum Spielhof. Er kam auf demselben Weg ins Wohnzimmer zurück. Gemessen wurden 234,44 m und 138,07 s bei 100 HP, ohne Entdeckung, Alarm oder Schuss. Der Rundgang endet bei der Rückkehr ins Wohnzimmer. Der Diensttest prüfte 41 IDs und drei Ladevorgänge. Die Umbauprobe lief mit ihren eingebauten Fällen ohne externes Archiv aller Kapitel.
