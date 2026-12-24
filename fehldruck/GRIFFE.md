# FEHLDRUCK · Griffe im Spiel und in der Werkstatt

`arms-griffe.js` baut den Griff jedes Exemplars für Spiel, Werkstatt und Ablage. `griffreihe` liest die angebotenen Varianten aus `ausruestung.js`. `formen` beschreibt Höhe, Breite, Neigung und Handballenauflage. Für die sichtbare Oberfläche erzeugt `schale` je nach Material Holzmaserung, Wicklung, Profil, Metalleinlage oder Fingermulden. `facette` in `arms-mesh.js` fügt die Flächen in die vorhandene Geometrie mit Farb- und Konturpass ein.

`vordergriff` setzt die Aufnahme an die zugehörige Schiene. Der Klappgriff besitzt einen eigenen Drehpunkt. Die Hand folgt im Spiel der lokalen Achse der jeweiligen Auflage in `arms-anbau.js`. Die Haupthand bleibt beim Schuss und Nachladen am bisherigen Griffpunkt. Nur beim Vorzeigen in der Werkstatt verlagert sie sich zum Griffende. Die Stützhand hält dabei Klappgriff oder Vorderbügel von unten. Beide Handwege stehen in `arms-haltung.js`.

## Nachprüfen

Im Verzeichnis `fehldruck` prüft `node tests/griffe.mjs` die verfügbaren Griffvarianten an den echten Spielmodellen und ihren Studiokopien. Der lokale Durchgang umfasste 47 Grundmodelle, 212 Hauptgriffe, 51 Vordergriffe und Bügel, 150 Stützhandpositionen, zehn Paare und 540 Nachladebilder. Die Prüfung erfasst Sichtbarkeit, Geometrie, Handpunkte und Auswahl beim Wechsel. Sie erkennt einzelne Überschneidungen von Finger und Griff zwischen den Stichproben nicht zuverlässig.

`python -B -X utf8 tests/griffe.py --gpu --bilder <Ordner> --vorher 2c43849` rendert aus dem lokalen Git-Stand und dem Arbeitsverzeichnis je 36 Ansichten in Chrome. Die Vorherbilder tragen das Präfix `2c43849-`, die neuen Bilder `aktuell-`. Je neun Ansichten zeigen Hauptgriffe, Vordergriffe, Präsentation und Handhaltung. Der Test liest den alten Stand im Speicher. Er lässt die ausgecheckten Dateien und den Git-Index unverändert. Ohne `--vorher` rendert er nur den Arbeitsstand. Ohne `--gpu` nutzt er SwiftShader.
