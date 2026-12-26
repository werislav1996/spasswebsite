# FEHLDRUCK 4.4 · Laufmündungen und Einsatzplan

## Der erste Moment des Schusses

Die Druckluft-Nagelpistole hat eine bewegliche Sicherungsnase. Der Nagel folgt beim Austritt jetzt dieser Nase, auch mit kurzem Lauf. Handkamera und Weltkamera haben unterschiedliche Sichtfelder. Der sichtbare Startpunkt wird deshalb aus der aktuellen Handpose in die Weltansicht übertragen. Nach den ersten 2,4 Metern folgt das Bild vollständig der berechneten Flugbahn.

Die gleiche Korrektur gilt für Bolzen, Pfeile, Harpunen, die XM25 und weitere Werfer, Raketen, Leuchtgeschosse, die Kontakte des Tasers und sichtbare Kugeln und Schrotgarben im Fokus. Sie berücksichtigt die zweite Hand, beide Flintenläufe, die vier Raketenrohre und Unterläufe. Spuren, Funken und Rauch beginnen an der sichtbaren Mündung. Trefferprüfung, Streuung, Deckung und gespeicherte Flugbahnen bleiben unverändert.

## Waffen in SWISSMAN finden

- **Archiv → SWISSMAN · Einsatzplan öffnen** zeigt die 13 Kapitel in Spielreihenfolge. Die Karten enthalten die 52 festen Waffenablagen, darunter die 16 blauen Reservespinde. Beute von Wachen und frei fallengelassene Waffen sind dort nicht eingetragen.
- **Archiv → 3D-Werkstatt → Fundort auf der Karte** öffnet direkt den Raum des Modells. Bei mehreren Vorkommen weist ein Stern in der Kapitelauswahl auf weitere Fundorte hin.
- **Pause → Einsatzplan** zeigt den aktuellen Standort, das Missionsziel, sofern es einen Zielpunkt gibt, und den aktuellen Inhalt der Ablagen. Bei einem Tausch steht dort die zurückgelassene Waffe. Im Spiel leuchtet die Nummerntafel bei Originalbelegung grün, bei Tausch gelb und bei einem leeren Fach rot.

Wähle eine Nummer oder eine Zeile, um den Raum auf der passenden Höhe anzuzeigen. Mit **Übersicht** siehst du wieder alle Höhen. Ziehe die Karte mit Maus oder Finger. Zoome mit dem Mausrad, zwei Fingern oder den Tasten **+** und **−**. Die fokussierte Karte lässt sich auch mit den Pfeiltasten verschieben.

Wenn das Fusswegenetz eine Verbindung zum Raum findet, zeigt **Fussweg zum Raum anzeigen** den gestrichelten Weg im Ganzen. Der Weg endet am Raum und kann Treppen oder Türen enthalten. Bei gesperrten oder nur per Fahrzeug erreichbaren Abschnitten kann die Linie fehlen.

**Markieren** blendet zu Fuss eine türkise Nummer mit Luftlinie und Höhenrichtung ein. Das goldene Missionsziel bleibt erhalten. Beim Zielen, in Fahrzeugen und unmittelbar am Fundort verschwindet der Hinweis. Pro Kapitel ist eine Markierung möglich. Sie gilt bis zum Neuladen der Seite und ändert keinen Spielstand.

| Modell | Kapitel | Ort | Nr. |
| --- | --- | --- | --- |
| Druckluft-Nagelpistole | 01 Der erste Schuss | Schichtbüro | 02 |
| Dragunow SVD | 07 Teufelsbrücke | Messkanzel | 04 |
| HK G28 | 07 Teufelsbrücke | Fensternische | 05 |
| XM25 CDTE | 12 Stahlgewitter | Portierloge | 03 |

## Prüfen

`node tests/muendungsbild.mjs` vergleicht Hand- und Weltprojektion in Quer- und Hochformat. Es prüft auch die tatsächlich gezeichneten Linien im 3D-Instanzpuffer. `node tests/update44.mjs` prüft die Zuordnung in allen Kapiteln, den Wechsel zwischen belegten, getauschten und leeren Fächern sowie die Unverändertheit der Spieldaten.
