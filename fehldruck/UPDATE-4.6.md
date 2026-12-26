# FEHLDRUCK 4.6 · Magazinwechsel

## In der Werkstatt

Öffne **Archiv → 3D-Werkstatt**, wähle **HK G28** und drücke **Abwurf**. Die Detailkamera hält vier Simulationstakte nach dem Loslassen an. Am Magazin siehst du die oberste Patrone und im Bild den Stand **5/10**. Drehe die Ansicht mit der Maus oder dem Finger. Mit **−1** und **+1** verfolgst du den Übergang in einzelnen Takten.

Unter **Nachladen** gibt es für die 37 Modelle mit mehrschüssigem Wechselmagazin drei Abläufe.

| Auswahl | Was passiert beim G28 mit Standardmagazin? |
| --- | --- |
| Leer | Das leere Magazin fällt. Die Hand setzt ein volles ein und bedient den Verschlussfang. |
| Taktisch | Die Hand nimmt das Magazin mit fünf Patronen ab und verstaut es. |
| Schnell | Ein zweiter Nachladeimpuls verkürzt den Vorgang. Das Magazin fällt mit fünf Patronen heraus. |

Die Anzeigen beziehen sich auf das entnommene Magazin. Die Übung nimmt für den Teilwechsel eine halbe Füllung, abgerundet auf ganze Patronen. Sie verwendet eigene Vorräte. Die Taste **Abwurf** springt bei einer laufenden Abwurfanimation zur Übergabe. Aus einer Vorführung ohne Abwurf wechselt sie dafür zum Schnellwechsel.

Probiere auch die seitliche Zuführung der Solothurn S18-1000, das Obermagazin des G11, die XM25 und die Trommel der Rotation aus. Beim Taser und beim einzelnen Raketenwerfer gibt es nur den Leerwechsel. Hier siehst du die verbrauchte Kartusche beziehungsweise den leeren Ladungsträger.

## Im Einsatz

Lade bei angebrochenem Magazin einmal mit **R** nach, um die restlichen Patronen zu behalten. Für den Schnellwechsel drückst du kurz hintereinander zweimal **R**. Die Restmunition im fallenden Magazin geht verloren. Eine nachgerüstete Trommel wird beim normalen Wechsel auch leer aufbewahrt. Das Schwenken des G36C-Koppelmagazins wirft keinen Kasten ab.

Das abgegebene Modell übernimmt die sichtbare Form, die Orientierung, den Füllstand und die Ladungsmarkierungen der Handwaffe. Der erste Bodenkontakt hat einen eigenen Klang. Fünf Gruppen mit je vier Varianten unterscheiden kompakte Magazine, Blechkästen, Kunststoffgehäuse, schwere Behälter und Trommeln. Untergrund und Restmunition verändern den Ton. Die Werkstatt verwendet einen virtuellen Betonboden.

In der Spielwelt bleiben höchstens 14 abgeworfene Magazine sichtbar. Sie sind Teil der Animation. Die Regeln für Munition, Schaden, Nachladezeiten und Spielstände bleiben erhalten.

## Lokale Prüfung

Im Verzeichnis `fehldruck` ausführen.

- `node tests/update46.mjs` prüft den Modellwechsel, die Restmunition, beide Hände, das Spulen, den ersten Aufprall und die erzeugten Klangvarianten.
- `node tests/handwege.mjs` prüft die Griffübergänge, Paarwaffen und Ausstattungen.
- `node tests/update45.mjs` und `node tests/muendungsbild.mjs` prüfen den Hülsenauswurf und die Mündungen.
