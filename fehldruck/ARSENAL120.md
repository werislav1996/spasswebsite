# Spezial 8

In der 3D-Werkstatt nach **Spezial 8** suchen und ein Modell am Schiessstand ausprobieren. Die Nummern 1 bis 112 und die bisherigen Übungstasten bleiben erhalten.

| Nr. | Modell | Bedienung | Fundort in SWISSMAN |
| --- | --- | --- | --- |
| 113 | CornerShot C1 | B schwenkt links, rechts oder geradeaus. Seitlich zum Monitor zielen. Eine verdeckte Kamera sperrt den Schuss. | 02 Ground Zero · Gepäckzüge |
| 114 | Compoundbogen Steinbock | Halten spannt die Sehne, Loslassen schiesst. Freie Feldpfeile beim Vorbeigehen bergen. | 10 Weisser Tod · Talstation |
| 115 | Lenkwerfer Falke | Blickbewegung lenkt den Flug. B beendet die Kameraführung. Die Rakete fliegt weiter. | 12 Stahlgewitter · Vorführpanzer |
| 116 | Haftwerfer Gecko | Bis zu sechs Ladungen platzieren. Mit B alle gesetzten Ladungen auslösen. | 06 Tiefschlag · Schichtbüro |
| 117 | Wurfmesser Trio | Werfen, freie Messer bergen oder mit B zuschlagen. | 04 Stille Nacht · Keller |
| 118 | Ballistisches Messer | Klinge abfeuern, mit R nachspannen oder mit B zuschlagen. | 05 Die letzte Brücke · Kiosk |
| 119 | Kettensäge Forst | Feuer halten zum Anlassen und Sägen. B schaltet den Leerlauf um. | 09 Réduit · Maschinensaal |
| 120 | Handmörser Steinadler | Zielen zeigt die Flugbahn. B wechselt zwischen flachem und hohem Bogen. | 08 Adlerauge · Verteiler West |

Auf Touch übernimmt die beschriftete Waffenaktion die Funktion von B. Die Lenkwerferkamera verwendet die gewohnte Blickfläche.

Jedes Modell hat die Vorlagen Klassisch, Modern, Freier Umbau und zwei Modernisierungskits. Beide Kits enthalten eine Sonderprobe. Kit II hat ein wechselbares Detail. Die zwei Zubehörfächer aus 3.3 lassen sich unabhängig vom Gehäuse belegen.

## Prüfung

Im Verzeichnis `fehldruck` prüfen `node tests/arsenal120.mjs` und `node tests/arsenal120-werkstatt.mjs` die acht Modelle. Die erste Prüfung umfasst Missionslogik, Flug, Ladungen und ältere Spielstände. Die zweite verwendet die Three.js-Handkamera, die Werkstattvorschau und die erzeugten Audiopuffer. Die Sichtlinien und die Zubehörmontage prüfen `node tests/werkstatt29d-bild.mjs` und `node tests/werkstatt33-bild.mjs`.

Für die manuelle Abnahme je ein Modell mit Kit II und beiden Zubehörfächern öffnen, die Sonderprobe zurückspulen und am Schiessstand abfeuern. Beim Falke während des Fluges aussteigen, beim Bogen den Zug durch Waffenwechsel abbrechen und beim Gecko einen Kontrollpunkt mit gesetzten Ladungen laden. Auf Touch die Beschriftung beim Aktionswechsel kontrollieren.
