# Huttwil frei erkunden

Im FEHLDRUCK-Hauptmenü **Huttwil → Frei erkunden** auswählen. Der [Rundgang](./huttwil/) startet auf dem Bahnhofplatz. Er hat eigene Eingaben und verändert keine Spielstände. Die fünf Sprungziele sind beliebige Einstiege in eine zusammenhängende Aussenwelt.

| Aktion | Steuerung |
| --- | --- |
| Gehen oder rennen | WASD, zusätzlich Umschalt zum Rennen |
| Umsehen | Maus ziehen, ins Bild klicken oder Pfeiltasten benutzen |
| Vogelblick und zurück | F |
| Ortsplan | M, dann den Plan verschieben, zoomen oder auf eine freie Stelle tippen |
| Pause und zurück zum Bahnhof | Menü oben rechts oder Esc nach Freigabe der Maus |
| Touchscreen | Links den Stick bewegen, rechts über das Bild streichen |

## Massstab und Abdeckung

Eine Spieleinheit entspricht einem Meter. Die X-Achse zeigt nach Osten, Z nach Süden, Y nach oben. Alle Importe teilen denselben Ursprung im Schweizer Bezugssystem LV95 / LN02.

| Spiel | Berechnung in Metern |
| --- | --- |
| X | Ostwert − 2 631 000 |
| Z | 1 218 000 − Nordwert |
| Y | Höhe über Meer − 640 |

Das 6 × 5,2 km grosse Rechteck reicht von E 2 627 800 bis 2 633 800 und N 1 215 200 bis 1 220 400. Es umfasst die gesamte Gemeinde Huttwil (BFS 954) und Teile der Nachbargemeinden. Die Objektzahlen beziehen sich auf den ganzen Ausschnitt. Die 3D-Ansicht baut die Umgebung abhängig von der Entfernung auf. Der Ortsplan lässt sich bis zur Gesamtansicht verkleinern.

## Geodaten

| Quelle | Übernahme |
| --- | --- |
| swissALTI3D ©swisstopo | 46 Höhendateien aus 2025 und am Ostrand eine davon aus 2022. Im Zentrum 1 m Gitterweite auf 1 600 × 1 200 m, sonst 4 m. Das Laufmodell verwendet die Dreiecke des Bodens. |
| swissBUILDINGS3D 3.0 Beta ©swisstopo | Sechs CityGML-Kacheln von 2021 und 2024, 2 973 Bauobjekte einschliesslich 54 offener Dächer. Wände und Dächer in 3D, Grundrisse für Kollisionen. Bahnhof EGID 191613311, Kirche EGID 191069470. |
| [MOPUBE](https://www.agi.dij.be.ch/de/start/geoportal/geodaten/detail.html?type=geoproduct&code=MOPUBE) | Amtliche Vermessung vereinfacht © Amt für Geoinformation des Kantons Bern. 2 321 Flächen, darunter Strassen, Trottoirs, Perrons, Verkehrsinseln, Wald und Gewässer. 68 Gleislinien mit zusammen 13,64 km Länge. |
| Amtliches Strassenverzeichnis ©swisstopo | 90 Strassennamen für Huttwil, entlang der Strassenachsen gesetzt. |
| SWISSIMAGE 2024 und swissSURFACE3D Raster 2023 ©swisstopo | Orientierung für Fahrbahnmarkierungen und die Vorplätze im Städtli. Geschätzte Baumkronen im zentralen Quadrat von 2 × 2 km. Weiter aussen stehen generierte Bäume in vermessenen Waldflächen. |

[Hinweise zur Nutzung der Geodaten von swisstopo](https://www.swisstopo.admin.ch/de/nutzungsbedingungen-kostenlose-geodaten-und-geodienste)

## Detailstand

Der erste ausgearbeitete Abschnitt führt über Bahnhofplatz, Bahnhofstrasse und Marktgasse zum Brunnenplatz und zur Kirche. Perronstützen, Fahrleitungen, Turmhelm, Uhren, Brunnen, Markierungen und einzelne Auslagen wurden für die Spielgrafik ergänzt. Die geometrischen Daten stammen aus verschiedenen Erfassungsjahren. Fenster, Läden, Farben, Fahrzeuge und Einrichtung sind gestalterische Annäherungen. Die Karte enthält keine Bilder oder Geometrie von Google Maps oder Street View.

Die Begehung nutzt eine Geländeebene. Unterführungen, überlagerte Verkehrswege und Treppen sind noch nicht als eigene begehbare Ebenen modelliert. An steilen Hängen kann das Gelände Teile einer Fassade verschneiden. Im Vordergrund stehen die Aussenräume. Es gibt keine Innenräume, Missionsziele oder Verkehrssimulation.

## Lokal testen

Die für das Spiel aufbereiteten Daten liegen in `huttwil/data/`. Zur Laufzeit ist kein Kartenserver nötig. Aus dem Stammverzeichnis des Repositories mit `python3 -m http.server 8000` starten und [die Karte](http://localhost:8000/fehldruck/huttwil/) in einem aktuellen Browser mit WebGL 2 öffnen.

Mit Node.js 22 oder neuer prüft `node fehldruck/tests/huttwil.mjs` die komprimierten Daten, Geländenähte, Baukörper, Sprungziele und die 584,9 m lange Teststrecke bis zum Brunnenplatz. Der Test verwendet die Bewegung des Spiels einschliesslich der Kollisionen mit der Ausstattung.

## Daten neu importieren

Nur für eine Aktualisierung erforderlich. Die Skripte brauchen Python 3.10 oder neuer, curl und die folgenden Pakete. Den Cache ausserhalb des Repositories ablegen. Gelände und Baumkronen verwenden dieselben Höhendateien.

```sh
python3 -m venv "$HOME/.venvs/fehldruck-geo"
. "$HOME/.venvs/fehldruck-geo/bin/activate"
python3 -m pip install numpy scipy Pillow rasterio 'shapely>=2' 'pyarrow>=14' fiona lxml
cache="$HOME/.cache/fehldruck/huttwil"
for layer in terrain buildings ways labels trees
do
    python3 "fehldruck/tools/huttwil/$layer.py" --cache "$cache" || break
done
node fehldruck/tests/huttwil.mjs
```

Bei einer neuen Ausgabe der amtlichen Vermessung oder des Strassenverzeichnisses können sich die Objektzahlen ändern. Vor einer Übernahme die Abweichungen, Beschriftungen und Anschlüsse der von Hand gesetzten Details prüfen.
