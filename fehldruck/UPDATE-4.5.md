# FEHLDRUCK 4.5 · Hülsenauswurf und Detailkamera

## In der 3D-Werkstatt

Öffne **Archiv → 3D-Werkstatt** und wähle ein Modell.

- **Druckluft-Nagelpistole → Austritt** hält den Nagel zwei Millisekunden nach dem Schuss an der Sicherungsnase an. Beim schweren Nagelgewehr sind es vier Millisekunden. Beide Geschosse haben jetzt eigene 3D-Modelle.
- **HK G28 → Auswurf** zeigt die Hülse direkt am Auswurffenster. Beim Karabiner 31 springt die Ansicht zum Repetieren, bei Revolvern zum Nachladen. Mit **Modell** kommst du zur Auswahl zurück.
- **Schuss**, **Nachladen** und **Prüfen** öffnen die laufende Animation. Wechsle zwischen **Hand**, **Rundum** und **Detail**, ohne die Wiedergabeposition zu verlieren. In den beiden Aussenansichten drehst du die Waffe durch Ziehen oder mit den Pfeiltasten. Mausrad oder Regler ändern den Zoom. **Zentrieren** stellt den Ausgangsblick wieder her.
- Wähle im Zeitmenü einen Handgriff, ziehe den Zeitregler oder gehe mit **−1** und **+1** zum vorherigen und nächsten Simulationstakt. Das Spiel rechnet mit 120 Takten pro Sekunde. **½×** und **⅛×** verlangsamen die Wiedergabe. Ein zweiter Klick auf die aktive Geschwindigkeit schaltet zurück auf Normaltempo.

## Im Einsatz

53 der 63 tragbaren Modelle werfen Hülsen aus. Der Auswurf berücksichtigt die aktuelle Haltung, bewegliche Verschlüsse, die zweite Hand und die Unterläufe. Die KSG und die P90 werfen nach unten aus. Bei der M82 bewegt sich das Fenster mit der Rücklaufgruppe. Bei teilweise leeren Trommeln kommen die Hülsen aus den abgeschossenen Kammern.

Nach dem Auswurf fliegt jede Hülse unabhängig von der Hand weiter. Die übrigen zehn Modelle, darunter das hülsenlose G11 und die beiden Nagelwerkzeuge, bleiben ohne Hülsenauswurf. Schaden, Trefferberechnung und Spielstände bleiben unverändert.

## Prüfen

Im Verzeichnis `fehldruck` ausführen.

- `node tests/update45.mjs` prüft die drei Ansichten für 188 Clips der 63 Waffen, die Projektion beim Auswurf, die Kammern, beide Hände und die Übergabe an die Spielwelt.
- `node tests/muendungsbild.mjs` prüft die Projektion der Mündungen und die sichtbaren Flugspuren.
- `node tests/update43.mjs` prüft die Wiedergabe, das Zurückspulen und die Tonmarken.
