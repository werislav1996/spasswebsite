# FEHLDRUCK · Waffenwerkstatt 6.3 bis 6.7

Öffne **Archiv → 3D-Waffenbank**. Die Suche nach einer Versionsnummer wie `6.6` zeigt die betroffenen Modelle. Für den Kameravergleich wähle `6.7`, schalte bei **Führung** auf **Akimbo**, starte **Nachladen** und wechsle zwischen **Paar** und **Detail**. Die Zeitleiste behält dabei die Position.

## 6.3 · Leere Waffen und Zweibeine

- Bei der Beretta 93R bleibt das Innenrohr fest am Modell, wenn der Schlitten offen steht. Auch links und rechts unterschiedlich geladene Waffenpaare behalten ihre Anschlüsse.
- SCAR-H und VSS haben einen längeren Magazinschacht, G36C und Steinwächter einen mitlaufenden Ansatz am Spannhebel. Bei der PKM sitzt das Scharnier am Gehäuse. Der vordere Visierträger der RPG-7 bleibt auch nach dem Schuss abgestützt. Die M202 FLASH hat eine seitliche Führung für den leeren Viererblock.
- Bei M4A1, SG 550, Minimi, SCAR-H, M60, Remington 700, VSS und SVD sitzt die Kombileuchte mit Zweibein oberhalb der Laserdiode. Nach dem Abnehmen kehrt die Brücke in ihre normale Stellung zurück. Über **Feldteile → Kantenstütze** kannst du das Auflegen und Einklappen betrachten.

## 6.4 · Gehäuse vergleichen

Die Suche `6.4` zeigt 63 Waffen mit insgesamt 89 überarbeiteten Gehäusevarianten. Vergleiche bei der MP7A1 **Karabiner** und **Flache Front**, bei der SIX12 **Kurzer Handschutz** und **Kassettenindex** oder bei der KSG **Mittelsteg** und **Kit · Modernisiert**. Der Konturtest misst nur die starre Schale. Für jedes Paar wird der Anteil der Fläche ermittelt, den nur eine der beiden Seitenansichten bedeckt. Er liegt bei allen 3.748 gemessenen Paaren über fünf Prozent. Bewegliche Teile, Optik und Schaft gehen dabei nicht in die Messung ein.

## 6.5 · Greifen, Prüfen und Rücklauf

Alle 111 Nachladeproben aus 6.0 zeigen bei Einzelwaffen die Hände. Die Suche `Griffprobe` führt zu den Modellen mit Handansichten. Beim taktischen Wechsel behält die freie Hand das Restmagazin. Bei einem schnellen Wechsel gibt sie es frei. Der Daumen geht voran, die Finger greifen je nach Bauform und Breite des Magazins nach. Eine oben eingesetzte Kassette, ein Magazin im Heck und eine Trommel bewegen sich beim Prüfen unterschiedlich. Füllung und Auflage beeinflussen den sichtbaren Rücklauf.

## 6.6 · Spezialwaffen

| Modell | Zusätzliche Auswahl | In der Vorführung |
| --- | --- | --- |
| Nagelpistole | Gabelschaft, Formgriff | Vorschubschuh und Feder hinter der letzten Stiftreihe |
| Nietgerät | Gabelschaft, Formgriff | Mitlaufende Klaue im Schlitz und Vorschub in der Klarsichtkassette |
| Calico | Gabelschaft | Wickelrad und Läufer im durchsichtigen Schneckenmagazin |
| Striker | Mantellauf, Formgriff | Bewegung der Trommel beim Schuss und Laden |
| XM25 | Mantellauf, Bogenmagazin mit sieben Plätzen | Wechselweg nach Bauform des eingesetzten Magazins |

## 6.7 · Paarkamera und Prüfungen

**Paar** zeigt beide Waffen und die dazugehörigen Hände. Beim Nachladen senkt sich die jeweils andere Waffe zum Holster, damit die Hand für den Wechsel frei wird. **Detail** folgt dem aktiven Exemplar. Der Zeitpunkt des Handwechsels richtet sich nach den tatsächlichen Ladezeiten. Die Paarkamera lässt sich drehen, zoomen und bildweise vor- und zurückspulen.

Die Leuchte am Taser sitzt auf der gegenüberliegenden Seite der herausgezogenen Kartusche. Beim Javelin folgt das Kombimodul dem Wechselrohr. Beim Murmeltier sitzt das Modul ausserhalb der Raupen, damit diese beim Absetzen den Lichtstrahl freilassen.

Alle Befehle laufen im Verzeichnis `fehldruck`.

| Test | Prüfumfang |
| --- | --- |
| `node tests/werkstatt63.mjs` | Leerzustände aller 1.090 Waffen- und Gehäusevarianten |
| `node tests/werkstatt63-licht.mjs` | Beide Lichtachsen bei jedem veränderten Stand der Zweibeine |
| `node tests/werkstatt64.mjs` | Seitliche Gehäusekonturen, Kontakt und Abgleich der Suchliste |
| `node tests/werkstatt60-bild.mjs` und `node tests/werkstatt65.mjs` | Kamerabilder, Hände, Fingerbewegungen und Magazinübergaben |
| `node tests/werkstatt66.mjs` | Einbau, Ladezustände, Magazinwechsel und Abwurf der Spezialwaffen |
| `node tests/werkstatt67.mjs` | 43 Paare, zwei Bildformate, Schussachsen und Sprünge in der Zeitleiste |
| `node tests/werkstatt67-bewegung.mjs` | Lichtachsen in ausgewählten Phasen aller Animationsarten und der 325 Sonderproben aus 6.0 |
| `python3 -B tests/werkstatt48.py touch desktop` | Suche, Paarkamera, Feldteile und Montage in Chromium |

Die Tests decken gezielt verschiedene Kombinationen ab. Sie erfassen keine vollständige Kreuzung aller Ausrüstungsteile.

[Waffenverzeichnis](WAFFEN.md) · [Zurück zu FEHLDRUCK](README.md)
