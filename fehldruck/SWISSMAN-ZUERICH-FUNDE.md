# SWISSMAN 01 · Vorräte in Zürich

Das Hofdepot ist aufgelöst. Auf dem Hauptweg stehen Werkbank und offener Spind in der Tiefgarage. Am leisen Ausgang steht der Erste-Hilfe-Kasten unter dem Trockendach. Die offene Ladekante des Dienstwagens zeigt zurück zum Wohnhof. Beide Wege erreichen den Sanitätsraum von der jeweils eigenen Seite, bevor sie den Drucksaal betreten. Der direkte Weg zum Gefecht bleibt frei.

## Fundorte und Mengen

| Bereich | Auflage | Inhalt | Stufen |
| --- | --- | --- | --- |
| Bad | Wandbord | Kleines Medkit im Umfang eines Verbands | Alle |
| EG · Briefkästen | Transportkiste | Kleine Packung Munition | Alle |
| Trockenplatz | Geöffneter Erste-Hilfe-Kasten | Verband | Alle |
| Spielhof | Kiste am Spielhaus | Schutzplatte | Alle |
| Parkfelder | Offene Kiste im Dienstwagen | Mittleres Munitionspaket | Alle |
| Tiefgarage | Werkbank neben dem Einsatzwagen | Kleine Packung Munition | Alle |
| Tiefgarage | Offener Spind an der Einfahrt | Weste mit Ersatzplatten für 24 / 20 / 15 Rüstung | Alle |
| Tiefgarage | Wandkasten | Erste-Hilfe-Set | Alle |
| Einkaufshalle | Unterschrank hinter dem Sicherheitsdienst-Tresen | Ersatzplatten | Alle |
| Tramhalt | Kiste am Unterstand | Schutzplatte | Alle |
| Marktplatz | Kiste am Stand | Erste-Hilfe-Set | Alle |
| Papierlager | Kiste neben dem Werkschutzspind | Mittleres Munitionspaket | Alle |
| Sanitätsraum | Wandbord, Bank und Transportkiste | Sanitätskoffer, volle Weste und grosse Munitionskiste | Alle |
| Papierlager | Sockel | Sanitätsstation | Leicht und Normal |
| Versand | Spind und Transportkiste | Weste und mittleres Munitionspaket | Leicht und Normal |
| Waschküche, Marktplatz und Ladenpassage | Bord und zwei Kisten | Verband, Schutzplatte und kleine Munition | Leicht |

Die grossen Bestände standen vorher mitten im Drucksaal. Wer vor dem Gefecht auffüllen möchte, kann aus Versand oder Papierlager in den Sanitätsraum abbiegen. Dort ist jeder Bestand einzeln nutzbar. Ist die entsprechende Reserve voll, bleibt der Gegenstand liegen.

| Schwierigkeit | Einzelbestände | Gesundheit | Rüstung | Schuss mit MP5 und SG 550 |
| --- | ---: | ---: | ---: | ---: |
| Leicht | 21 | 355 | 144 | 605 |
| Normal | 18 | 290 | 120 | 390 |
| Schwer | 15 | 140 | 76 | 236 |

Die Rechnung verwendet die MP5 mit 30 Schuss für die kleinen und mittleren Packungen. Die grosse Kiste führt zusätzlich Patronen für das 20er-Gewehr. Andere Waffen und Magazine ergeben die in [SWISSMAN-FUNDORTE.md](SWISSMAN-FUNDORTE.md) beschriebene Menge. Startausrüstung, Gegnerbeute und Kontrollpunkthilfe werden getrennt gezählt.

Die optionale Walze 12 im Einsatzwagen und die Spalte 5 im Werkschutzspind kommen **ungeladen**. Wer eine davon benutzen möchte, tauscht sie ein, nimmt die passende Munition auf der Werkbank bzw. neben dem Spind und lädt nach. Bereits für eine andere Waffe angebrochene Pakete bleiben an diese gebunden. Die Automatik tauscht keine Waffe. Bei eingeschalteter Munitionsautomatik kann die kleine Packung auf der Werkbank bereits der zuvor geführten Waffe gutgeschrieben worden sein.

## Umsetzung und Übernahme

- [swiss-zuerich-fundorte.js](swiss-zuerich-fundorte.js) baut die Träger vor der übrigen Möblierung. Die Plattenoberkante bestimmt die Höhe jedes Modells. [swiss-zuerich-fundbild.js](swiss-zuerich-fundbild.js) ergänzt Beschläge, Schilder und Fahrzeugdetails. [swiss-fundbild.js](swiss-fundbild.js) zeigt vorhandene Vorräte, [pickups.js](pickups.js) das tatsächliche Exemplar auf jeder Waffenablage.
- [swiss-versorgung.js](swiss-versorgung.js) vergleicht die Standhöhe mit dem Laufboden und prüft die freie Linie zum Gegenstand oberhalb seiner Auflage. Beim Waffentausch prüft [beute.js](beute.js) den echten Ablageort erneut. Die offene Spindtür und das geschlossene Türblatt bleiben Hindernisse.
- Beim Laden eines alten Zürcher Kontrollpunkts prüft `uebernehmeFunde` alle bisherigen Kennungen und übernimmt jedes Bestandsobjekt genau einmal. Die bisherigen Munitionsorte in Redaktion und Disposition liegen jetzt im Papierlager bzw. Versand. Verbrauch, Rest, Modell, Sorte, Kontrollpunkte und Notreserve bleiben erhalten. Vorhandene Waffen behalten ihren Ladestand. [save.js](save.js) zählt auch in den beiden Ablagen vertauschte Exemplare zur Inventarprüfung und kontrolliert die Herkunft abgelegter Gegnerwaffen.

## Geprüft

- `node tests/swiss-zuerich-funde.mjs <alter-fehldruck-Ordner>` prüfte die drei Budgets, die örtlichen Wege in beide Richtungen, die geschlossene Personalpforte, Tausch, Rücktausch und Laden. Mit dem alten Spielcode aus `e0ca0ff` wurden alle 54 Bestände der drei Pläne angebrochen und zweimal geladen. Für die Ortsproben wird die Figur gezielt an den Fundort gesetzt. Ohne Verzeichnis entfällt der Vergleich mit dem alten Spielcode.
- `node tests/swiss-fundorte.mjs` prüfte 675 lokale Entnahmen in 36 Plänen. Dazu gehören die automatische Entnahme, Sichtbarkeit und das Ablehnen ungültiger Restmengen.
- `node tests/swiss-neuversuch.mjs` spielt vom TV über den Waffenkoffer und die Haupttreppe zum Dienstwagen. Auf Normal passen mit der serienmässigen MP5 alle 60 Patronen in die Reserve. Auf Leicht nimmt die MP5 mit 72er-Doppeltrommel 98 von 216 Patronen auf und erreicht die Grenze von 350. Nach Tod und Laden liegen noch 118 im Wagen. Nach fünf Schüssen lädt der Spieler die Trommel von 25 auf 72 Schuss, nimmt 47 weitere Patronen aus dem Paket und lässt 71 liegen.
- `python -B tests/swiss-zuerich-funde.py --shots previews/zuerich-2212/funde` prüfte die beiden Tauschaktionen mit der F-Taste und mit emuliertem Touch in Chrome. Die fünf Desktopansichten zeigen [Bad](previews/zuerich-2212/funde/Bad.jpg), [Trockenplatz](previews/zuerich-2212/funde/Trockenplatz.jpg), [Dienstwagen](previews/zuerich-2212/funde/dienstwagen.jpg), [Einsatzwagen](previews/zuerich-2212/funde/einsatzwagen.jpg) und [Werkschutz](previews/zuerich-2212/funde/werkschutz.jpg) bei ausgeblendeter Bedienoberfläche. Die Browserprobe verwendet feste Standorte.
