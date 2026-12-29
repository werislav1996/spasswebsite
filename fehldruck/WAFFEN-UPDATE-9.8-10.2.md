# FEHLDRUCK · Waffenwerkstatt 9.8 bis 10.2

In **Archiv → 3D-Waffenbank** zeigt die Suche nach `10.0` die fünf neuen Gehäusemodelle. Unter `10.1` stehen neun Waffen mit weiteren Anbauteilen. Insgesamt gibt es 35 neue, im Werkhof kaufbare Teile für elf Waffen und 50 neue Detailvorführungen.

Zum Ausprobieren bei der **AWM** das **Leiterchassis** und die **Kammertrommel** wählen. Die Vorführung **Offene Nabe im Magazinwechsel** zeigt den Wechsel zwischen den beiden Trommeln. Bei der **SG 550** lässt sich beim Einklappen des **Drahtbügels** das seitliche Gelenk verfolgen.

## 9.8 · Laser und Lampen

Die Halterungen von 79 Modellen berücksichtigen den Platzbedarf vor dem Rand von Diode und Reflektor. Die 3D-Darstellung und die Lichtberechnung verwenden denselben Versatz. Ein angepasster Fuss verbindet das Modul mit der bisherigen Aufnahme. Beim HS10 sitzt der Reflektor im Ring der Lampe.

Die Prüfung reproduziert alle 309 nach 9.7 auffälligen Aufbauten. Pro sichtbarer Austrittsfläche werden 113 Strahlen durch Mitte und Rand geschickt. Zwei gemischte Ausstattungen pro Gehäuse ergänzen diese Fälle. In 2.573 Durchläufen blieben alle 448.384 Messpunkte an 3.968 Austrittsflächen frei. Ein zusätzlicher Durchlauf mit den Teilen aus 10.1 prüfte 220 Aufbauten und wiederholte 41 der früheren Fälle.

## 9.9 · Handhaltung, Rückstoss und Inspektion

Je nach Griff ändern sich Daumenlage und Fingerbeugung. Beim Schuss beeinflusst die Schulterstütze, wie weit die Waffe zurückläuft und wie schnell sie sich wieder setzt. Beim Inspizieren dreht die Hand kompakte Gehäuse nach aussen und bringt bei einem hinteren Magazinschacht das Heck nach vorn.

15 neue Vorführungen unterscheiden die bisher identischen Abläufe bei UMP45, Winchester 1897, MAC-10, Škorpion, Garand, Chronos, Gämse, Javelin, Intervention, Tomahawk, Billard, Hornisse und M2. Bei MAC-10 und Škorpion sind jeweils zwei Gehäuse betroffen. Der Katalogtest vergleicht die Vorführungen je Modell ohne die reinen Montageschritte.

## 10.0 · Fünf Gehäuse mit eigenen Detailfahrten

| Waffe | Gehäuse | Bewegung oder Form |
| --- | --- | --- |
| Armsel Striker | Speichenkranz | Speichen und Ringe drehen sich mit der Trommel |
| AWM | Leiterchassis | Offene Längsholme und Querstege am Lauf |
| XM25 | Sattelrahmen | Die Kassette gleitet zwischen den hinteren Wangen |
| M202 FLASH | Vierholmrahmen | Freier Kassettenweg und bewegliche Rastenwelle |
| Browning M2 | Ringmantel | Manschetten am Lauf und ein Joch auf dem beweglichen Gurtdeckel |

## 10.1 · 30 Teile mit eigenen Vorführungen

| Waffe | Lauf | Schaft | Vorderschaft | Magazin |
| --- | --- | --- | --- | --- |
| Striker | Stegmantel | Drahtbügel | Bogenwiege | — |
| AWM | Stegmantel | Gabelskelett | Lamellengriff | Kammertrommel · 10 |
| XM25 | Stufenmantel | — | Bogenwiege | Sichtkassette · 6 |
| SG 550 | Stegmantel | Drahtbügel | Lamellengriff | Ringmagazin · 40 |
| G28 | Stufenmantel | Gabelskelett | Bogenwiege | Sichtkasten · 15 |
| M14 EBR | — | Gabelskelett | Lamellengriff | Ringmagazin · 32 |
| SVD | — | Kurzkeil | Bogenwiege | Sichtkasten · 15 |
| AKM | — | Kurzkeil | Lamellengriff | — |
| M4A1 | Stufenmantel | Drahtbügel | Bogenwiege, Lamellengriff | — |

Der Füllstand bestimmt die sichtbaren Patronen und die Stellung des Nabenzeigers oder Zubringers. Beim taktischen Wechsel behalten die beiden Magazine ihren eigenen Bestand. Die Munitionsmarkierung sitzt auf der geschlossenen Rückwand der Trommel. Beim Falten folgt die Kamera dem Scharnier des Drahtbügels.

## 10.2 · Leistung und Prüfung

Bei starren Flächen ohne lokale Transformation übernimmt das Spiel die Weltmatrix des Trägers. Bewegliche Flächen verwenden weiter die normale Berechnung. Die getrennten Zeichenbereiche von Haupt- und Ersatzmagazin teilen sich die unveränderlichen Geometriedaten.

- Bei elf Modellen entfallen so 8.526.880 Byte an doppelten Geometriedaten. Die sichtbaren Matrizen stimmten in 762 Animationsbildern mit der vollständigen Berechnung überein. Das ist kein Messwert für die Bildrate.
- Der Katalog umfasst 142 Seriengehäuse und 990 Umbauten. 401 Magazinvarianten verteilen sich auf 3.348 gültige Kombinationen mit Einzelwaffen. Für Akimbo wurden 351 Gehäuse und 1.155 Magazinkombinationen geprüft.
- Alle sechs neuen Magazine wurden von leer bis voll geprüft, zusammen 124 Füllstände. Der Werkhoftest kauft die 35 Teile einzeln, speichert und lädt erneut. Bereits bezahlte Teile müssen kostenlos bleiben.
- Die 50 neuen Vorführungen wurden in 600 Bildern mit Quer- und Hochformat sowie Rückwärtssprüngen getestet. Die Browserprüfung läuft mit Maus und emulierter Touch-Eingabe in Chromium. Reale Mobilgeräte und sämtliche frei kombinierbaren Ausstattungen sind durch diese Stichproben nicht abgedeckt.

## Prüfungen wiederholen

Im Verzeichnis `fehldruck` ausführen.

```sh
node tests/werkstatt98.mjs --alles
node tests/werkstatt98.mjs --101
node tests/werkstatt99.mjs
node tests/werkstatt102.mjs
node tests/werkstatt82.mjs --101
node tests/werkstatt87-werkhof.mjs --101
node tests/werkstatt92-katalog.mjs
node tests/werkstatt92-kontakt.mjs
node tests/werkstatt92.mjs --101
node tests/werkstatt97.mjs
node tests/muendungsbild.mjs
python3 -B tests/werkstatt48.py --aktuell touch desktop
```
