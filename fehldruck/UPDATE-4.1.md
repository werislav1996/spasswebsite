# FEHLDRUCK 4.1 · Hände und Waffenmodelle

Unter **Archiv → 3D-Werkstatt** kannst du die 16 überarbeiteten Modelle drehen. Dort steht auch, in welchem [Kapitel und Raum](UPDATE-4.md) du die Waffe findest. Zum direkten Vergleich im Spiel unter **Üben** mit dem Mausrad eine Waffe auswählen, mit **I** prüfen und nach dem ersten Schuss mit **R** nachladen.

## Was beim Nachladen zu sehen ist

| Modell | Bewegung und Details |
| --- | --- |
| XM25 CDTE | Der Schaft dreht sich zur freien Hand. Das Magazin kommt hinter dem Griff hervor. Auf beiden Seiten ist die Restladung sichtbar. Auf der Rückseite der Optik wandert die Markierung beim Wechsel der Zündungsart. |
| Kel-Tec KSG | Die Waffe zeigt ihre Unterseite. Ein oder zwei helle Striche kennzeichnen die beiden Ladeöffnungen. Die Hand führt die Patrone zur gewählten Röhre und drückt deren Klappe ein. |
| HK G11 | Die Hand hebt das lange Magazin aus der oberen Führung. Beim Einsetzen sind die Markierungen auf der Oberseite und danach die Drehung des Spannrads sichtbar. Beim Feuern bewegen sich Lauf, Schlitten und Magazin gemeinsam einmal pro Salve. |
| Dragunov SVD und M14 EBR | Die Hand hakt das Magazin schräg ein und schwenkt es in den Sitz. Holzmaserung und Metallstreben unterscheiden die beiden Modelle. |
| HK G28 und SIG SG 550-1 Sniper | Das Magazin folgt dem geraden Schacht unter der Optik. Das G28 hat seitliche Schienen, die SIG einen gerippten Handschutz. |

In der schmalen Ansicht rückt die Waffe beim Laden weiter vom Auge weg. Der Wechsel vom alten zum neuen Magazin findet unterhalb des Bildrands statt. Die Zeiten für Entnahme, Einrasten und Schussbereitschaft bleiben gleich.

## Weitere Modelle

- Die Handschuhe haben bewegliche Fingerglieder und Daumen. Beim Umgreifen öffnen sich die Finger zeitversetzt. Die Manschetten folgen dem Handgelenk und behalten beim Strecken des Arms ihre Breite.
- Bei der S18-1000 sitzen die neuen Beschläge am bewegten Gehäuse, beim PKM am Gurtdeckel und beim Model 500 am Schnelllader. FMG-9 und MP9 haben neue Gelenkdetails. SKS, Karabiner 31, Stgw 57 und C96 haben zusätzliche Holz-, Lauf- und Verschlussdetails.
- Der Funker trägt eine längere, abgewinkelte Antenne. Der Türbrecher hat breitere, zweilagige Schulterplatten. Beim Deckungsschützen folgt der Gurtkasten der Gewichtsverlagerung im Schritt. Die Option für reduzierte Bewegung dämpft das Mitschwingen.

Die Änderungen betreffen die Darstellung. Trefferzonen, Schaden, Feuerraten, Munition, Fundorte und Speicherformat bleiben unverändert.

## Prüfung

Im Ordner `fehldruck` prüft `node tests/waffen41.mjs` die Ladewege in der Handkamera bei 1280 × 720 und 390 × 844. Sichtstrahlen prüfen an ausgewählten Zeitpunkten, ob Handschuhe oder Ärmel die Ladung verdecken. Der Test prüft auch beide KSG-Röhren, kurze und vollständige G11-Salven, die XM25-Anzeige und die Breite der Manschetten.

Weitere Prüfungen laufen über `node tests/arsenal63-animation.mjs`, `node tests/handwege.mjs`, `node tests/werkstatt-modelle.mjs` und `node tests/swiss-dienst-rollen.mjs`.
