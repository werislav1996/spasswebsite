# FEHLDRUCK · Waffenwerkstatt 6.8 bis 7.2

Öffne **Archiv → 3D-Waffenbank** und suche nach `7.0` für die neuen Gehäuse oder `7.1` für die Magazine. Zum Ausprobieren eignet sich das **Bren Mk I**. Wähle den **Sattel**, den **Fenstermantel** und das **Sichelmagazin**. Starte **Nachladen → Detail** und halte beim Einsetzen an. Mit **Hände an** und **Hände aus** vergleichst du den Griff mit dem Sitz des Magazins im selben Bild.

## 6.8 · Magazinsitze und Lichtachsen

- M4A1, G36C und USAS-12 haben bei 18 Kombinationen zusätzliche Führungen am Magazinschacht. Auch ein leerer Kasten bleibt mit dem Gehäuse verbunden. Beim gekoppelten Magazin von SG 550 und G36C greift die obere Führung am Reservekasten.
- In sechs Gehäusen der Compoundarmbrust tragen zwei Führungen die Bolzen. Der Heber und seine Blattfedern bewegen sich mit dem Vorrat und bleiben beim Herausziehen an der Kassette.
- Bei P226, G36C und Minimi sitzen Lampe und Laser in acht zuvor verdeckten Kombinationen ausserhalb der Laufkontur.

## 6.9 · Hände beim Nachladen

Die Detailkamera zeigt bei Einzelwaffen die Hände in 354 Nachladevorführungen. Zu den bisherigen 111 kommen 243 weitere bei 139 Modellen. Der Schalter blendet die Hände ein und aus, ohne die Zeitposition oder den Bildausschnitt zu verändern. Bei Akimbo zeigt die Kamera **Paar** weiterhin beide Waffen.

Vergleiche das Einlegen einzelner Patronen mit dem Zuführen eines Gurts. Beim Bullpup greift die Hand weiter hinten an, bei der Trommel öffnen sich die Finger weiter. Beim taktischen Wechsel behält die Hand das alte Magazin, beim schnellen gibt sie es frei.

## 7.0 · Sieben neue Gehäuse

| Modell | Gehäuse |
| --- | --- |
| VSS | Kompaktbett mit integriertem Dämpfer |
| Lewis Gun | Offene Kühlspange |
| DP-27 | Geteilte Laufwiege |
| Bren Mk I | Kompaktgehäuse · Sattel |
| M1919A6 | Offener Kastenträger |
| Chauchat | Zweifaches Holzjoch |
| Striker | Kompaktgehäuse · Ringsteg |

Für jedes Modell gibt es zwei weitere Läufe und zwei Vorderschäfte. Der **Kühlrippenlauf** verkürzt die Zeit bis zum Anschlag, der **Fenstermantel** reduziert den Rückstoss. **Muldenwangen** und **Leitersteg** ändern den vorderen Griff. Beim Laufwechsel führt die Hand die Hülse. Jedes Gehäuse hat eine eigene Detailfahrt für die Inspektion.

## 7.1 · Fünf neue Magazine

| Modell | Magazin | Kapazität | Sichtbare Bewegung |
| --- | --- | ---: | --- |
| Lewis Gun | Speichenteller | 32 | Mitnehmer am offenen Kranz |
| DP-27 | Segmentteller | 36 | Mitnehmer unter neun Fenstern |
| Bren Mk I | Sichelmagazin | 38 | Schieber im gebogenen Obermagazin |
| G11 | Langkassette | 54 | Feder und Zubringer in zwei Fenstern |
| Calico M950 | Stegschnecke | 72 | Läufer im durchsichtigen Zylinder |

Der angezeigte Vorrat folgt der verbleibenden Munition. Auch ein abgeworfenes Magazin behält seinen Füllstand. Der Wechsel vom Schiessstand in die Vorführung setzt die Blickneigung zurück, damit derselbe Zeitpunkt beim Zurückspulen wieder dieselbe Pose zeigt.

## 7.2 · Bewegung und Leistung

Die Leuchte der Gämse sitzt auf der freien Seite des Greifers. Beim Öffnen des Hakens bleibt der Lichtstrahl frei. Das Spiel überspringt die Berechnung der Weltmatrizen ausgeblendeter Magazin- und Stützvarianten. Die Anker für die Hände bleiben aktiv.

Die Prüfung der 142 Modelle umfasste 1.097 Gehäusevarianten und 4.095 Kombinationen aus Waffe, Gehäuse und Magazin. Daraus ergaben sich 12.173 verschiedene Ladezustände. Bei Kapazität eins fallen halbvoll und leer zusammen. Zusätzlich wurden 4.651 Laufkombinationen, 7.588 Lichtachsen und 2.214 Sichtlinien durch Visiergläser geprüft.

Der Bewegungstest kontrollierte 22.445 Bilder mit 5.553 Ereignismarken. Bei der Gämse, dem Taser, dem Javelin und dem Murmeltier wurden die kritischen Abläufe in Schritten von 1/120 Sekunde geprüft. In Chromium liefen die Bedienungstests am Desktop und in gedrosselter Touch-Emulation.

Die folgenden Prüfungen laufen im Verzeichnis `fehldruck`.

| Befehl | Geprüfter Bereich |
| --- | --- |
| `node tests/werkstatt68.mjs` | Magazinsitz, Bolzenheber, Leerzustand und Nachladen |
| `node tests/werkstatt69.mjs` | Nachladeproben, Finger, Kamera und Zurückspulen |
| `node tests/werkstatt70.mjs` | Neue Gehäuse, Läufe, Vorderschäfte, Montage und Inspektion |
| `node tests/werkstatt71.mjs` | Profile, jeder Füllstand der fünf neuen Magazine, Wechselarten und Abwurf |
| `node tests/werkstatt72-magazine.mjs` | Gehäuse mit allen zulässigen Magazinen, leer, halbvoll und voll |
| `node tests/werkstatt72.mjs` | Laufenden, Mündungsblitze, Lichtachsen und Durchblick durch offene Visiere |
| `node tests/werkstatt67-bewegung.mjs` | Animationsmarken, Zwischenbilder, Hände, Mündungen, Lichtachsen und Rücksprünge |
| `node tests/werkstatt72-leistung.mjs` | Matrixaktualisierungen und Vergleich der sichtbaren Posen mit und ohne Optimierung |
| `python3 -B tests/werkstatt48.py touch desktop` | Suche, Bedienung, Kameras und Montage in Chromium |

Die Prüfungen kombinieren Gehäuse jeweils mit Magazin, Lauf oder Visier. Weitere Anbauteile sind in ausgewählten Vorführungen vertreten. An elf Modellen in 280 Bildern sank die Zahl der Aufrufe von `updateMatrixWorld` von 212.905 auf 71.463. Das entspricht 66,4 Prozent weniger Aufrufen bei identischen sichtbaren Posen. Die Bildrate auf einzelnen Geräten hängt auch von Grafikchip, Auflösung und Spielszene ab.

[Waffenverzeichnis](WAFFEN.md) · [Zurück zu FEHLDRUCK](README.md)
