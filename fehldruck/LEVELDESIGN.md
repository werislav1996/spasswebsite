# Fehldruck · Wege, Architektur und Spielwelt

**Prüfstand vom 23. Dezember 2026** · Spielcode `9f1f7f9687eac418146d729039355181fbee9508` · Ausgangsstand `a550161c706fd8f183865c44d24324eeb6b47d14`. Die Änderungen liegen auf `fehldruck/leveldesign-2312`. Der Nachtrag enthält den Bericht und Prüfwerkzeuge. Die Reihenfolge in `swiss-reihenfolge.js`, die 13 Kartenkennungen und die bisherigen Speicherplätze bleiben erhalten.

**Beide Routen aller 13 Kapitel erreichten den Missionsbericht.** Die automatisierten Durchläufe mit der Eingabeschleife des Spiels legten insgesamt 45 928,8 m zurück. Bei 122 Speicherereignissen konnte der Test eine Kopie laden und das aktuelle Einsatzziel bestätigen. Er spielte dann die laufende Partie weiter. [Strecken, Zeiten, Lebenspunkte und WebGL-Messwerte](LEVEL-MESSWERTE.md) stehen der unveränderten Basis gegenüber.

## Ortsplan und Abnahme

Beide Routen bestanden in jeder Tabellenzeile. Die Zahlen bei «Wege» zählen auch die Hilfsachsen der jeweiligen Karte. Die Raumzahl blieb in jedem Kapitel gleich. «Blicke» zählt getrennt angesetzte Spielproben mit Drehung und kurzem Hin- und Rückweg. Die letzte Spalte nennt das örtliche Prüfergebnis oder eine verbleibende Einschränkung.

| Kapitel · ID | Wege vorher → heute | Umbau und erhaltene Alternative | Blicke und Befund |
| --- | ---: | --- | --- |
| 01 Zürich · swiss01 | 205 → 205 | Leitstreifen an den Parkfeldern und überdachte Leserpassage zwischen Zeitungsverkauf und Abobüro. Wohnhof, Veloweg, Hoftreppe, Fussaufgang zur Tramquerung und rückwärtige Lieferung bleiben getrennt nutzbar. | 35 · Der zusätzliche Rundgang über Haus, Garage, Markt, Hof und Druckerei ergab beidseits 1407,4 m, 421,87 s und 100 HP. Neun Scheibenmitten bleiben verdeckt. |
| 02 Kloten · swiss02 | 142 → 151 | Schalter, Kontrolle, Dienstgang und Crewschleuse führen an WC und Pausenraum vorbei. Vor der Waage liegen Rangierbogen und gerade Einfahrt. Parktreppe, Aufzugskern, Bandwarte und B14 bleiben erreichbar. | 25 · Beide Nebenräume sind separat erreichbar. Die Klotener Bauproben umfassen 336 Sprünge. Zehn Scheibenmitten bleiben verdeckt. |
| 03 Mittelland · swiss03 | 524 → 527 | Vorfahrt und Windfang, Materialübergabe unter dem Ladedach, Rolltor zur Reifenmontage und Schleppkurve zum Hoftor. Die Service- und Fahrzugänge bleiben offen. | 23 · Werkstattkette in beiden Richtungen bestanden. Stand am Werkhof um 1,5 m versetzt geprüft. |
| 04 Meggen · swiss04 | 194 → 201 | Der Pflegeweg führt über Rosentor und Rosenbogen am Beet entlang. Die Holzterrasse geht über das Badehaus und zwei Gartenläufe von 4 über 2 auf 0 m. Dienstweg, Badesteg und Bootsanleger bleiben zugänglich. | 33 · Abstieg, Rückweg und Bootsphase bestanden. Sieben Scheibenmitten bleiben verdeckt. |
| 05 Luzern · swiss05 | 113 → 119 | Rückhäuser und Hofmauer fassen den Weg vom Mühlentor über Bäckergasse und Backhaustor zum Kornmarkt. Mehlhof und Speichertor führen zum Kopfsteinplatz. Die Arkaden bleiben offen. | 21 · Der obere Kaibelag greift beim Sprung nicht mehr vor. Beide Höhenabfragen ergeben 3,48 m. |
| 06 Tiefschlag · swiss06 | 75 → 78 | Zwei Treppen und getragene Stege erschliessen den Flugstand. Am See teilen sich die drei früher doppelten Wegpaare jeweils eine 12 m breite Fahrbahn. Gehstreifen, Querung, Hallensteg und Segelmacherei bilden die Fusswege. | 13 · Die Kolonne behält ihre Phasen. Beide Seiten am besetzten Aussentor und die Unterführung sind passierbar. |
| 07 Schöllenen · swiss07 | 68 → 68 | Galerieabschluss, Arbeitsfläche an der Bergungsbucht, ausgespartes Podest und einzeln angesetzte Holme am schrägen Steg zur Gischt. Talroute und Portal bleiben erhalten. | 16 · Beide Abfragen auf dem Lauf ergeben 14,61 m. Der Steg bleibt vom Bankett her betretbar. |
| 08 Adlerauge · swiss13 | 122 → 125 | Der Lieferhof hat eine gemeinsame Querung. Westtreppe und östlicher Kabelweg führen getrennt zur Beobachtung. Sichtschutz, Pult, Rückweg zur Wartungsschleuse und Bahnportale sind ausgebaut. | 14 · West- und Ostaufstieg sowie Hallenrückweg bestanden. [Pult, Anflug und Kamerabilder](SWISSMAN-ADLERAUGE-LEVELDESIGN.md). |
| 09 Réduit · swiss08 | 124 → 131 | Materialschleuse und Ausgabeflur führen an der Schichtausgabe zur Kantine. Stationszimmer und Behandlung liegen am gemeinsamen Flur, der Personalzugang bleibt offen. Installationshof, Decken und Abgang sind geschlossen. | 20 · Nach der Korrektur am Südgang bestanden beide Routen. Der Holm hält am Höhenabfall. Eine Scheibenmitte bleibt verdeckt. |
| 10 Oberalp · swiss09 | 110 → 118 | Wirtschaftshof zur Skiausgabe und Skischuhweg über Käsereigasse und Gasthaus treffen an der Station zusammen. Skikeller und Rettungszugang bleiben offen. Die Dachunterzüge enden ausserhalb der Läufe. | 17 · Beide Wege und alle 36 Scheibenmitten am Hotelsteg geprüft. Die beiden belegten Fahrzeugpunkte wurden von der Zufahrt aus geprüft. |
| 11 Schattenried · swiss10 | 181 → 185 | Wehrsteg und Wartungstreppen ergänzen den oberen Zaunweg. Dienstweg, Vorfeld und Wendeflächen schliessen an die Hallen an. Hinter der Nordhalle führt eine gedeckte Galerie in den Bürohof. | 30 · Beide Hangarzugänge, Flug und Geleit bestanden. Die Kamera für die Nahaufnahmen der Besatzung wurde gezielt gesetzt. |
| 12 Thun · swiss11 | 76 → 108 | Personalgang und Montage, Ostring an der Versandhalle und Messstrecke zur Waschplatte. Umkleide, Werkzeug und Kulissenrampe bleiben als Alternativen offen. | 16 · 8835 Fahrbahnproben, Vorwärts- und Rückwärtsfahrten durch beide Kurven bestanden. Zwei Scheibenmitten bleiben verdeckt. |
| 13 Bern · swiss12 | 135 → 139 | Lauben und gedecktes Zwischenjoch, rückwärtige Kabeltrasse, Bühnentor und Medienladehof bis zum Seitenausgang. Öffentlicher Zugang und Seitensteg bleiben unabhängig nutzbar. | 17 · Die Westkante hält auch beim diagonalen Sprung. Vier Scheibenmitten bleiben verdeckt. |

## Wo die sieben Änderungen im Code liegen

| Punkt | Dateien und Suchanker | Ergebnis |
| --- | --- | --- |
| #01 | `swiss-adlerauge-drohnen.js` · `schwenken`, `drohnenBlick`, `anflug`, `drohnenSchritt`, `drohneZurueck`, `pruefeDrohnen`. `swiss-adlerauge-anzeige.js` · `sinkflug`. | Eigene Kamera am Flugkörper. Geradeaus 3,50 s, Höchstdauer 5,4 s. Gegenläufige Eingaben trennen die Kurse nach 1,77 s um knapp 11 m. Erster Kontakt, Verfehlen, Verdeckung, Zug, Personen, Abbruch, Rückgabe und Ladung geprüft. |
| #02 | `swiss-ortswege.js` · `ortswege`, `via`. `swiss-plan.js` · `entwurf`, `m.konvoi.ufer`. `swiss-adlerauge-karte.js` · `sonnrain`. `swiss-schattenried-feld.js` · `feldwege`. `swiss-thun-ring.js` · `werkverkehr`. | Verbindungen, Gegenrichtungen, Abstecher und Führungswege folgen den Ortszugängen. 50 gerichtete Teilwege über rund 5041 m sowie die separaten Kapitelproben bestanden. |
| #03 | `swiss-ortsraum.js` · `ortsraum`, `platte`, `aufPlatten`. `swiss-karte.js` · `ausbau`, `untergrund`. `swiss-welt.js` · `boden`, `weg`. | Platten sind am vorhandenen Belag zugeschnitten. Eine reine Navigationsachse über dem Hof erzeugt dort keinen zweiten Standrand. |
| #04 | `swiss-ortsraum.js` · `ortsbild`, `haus`. `swiss-adlerauge-talbild.js` · `dachseiten`. `swiss-schattenried-bild.js` · `hangar`. `swiss-thun-ufer.js` · `uferbild`. | Gegenfassaden, Tragwerke, Schleusen, Dächer und Hofabschlüsse. 280 geprüfte Abzweigungen und 2813 Bildpaare. |
| #05 | `swiss-treppen.js` · `treppenPlan`, `bauteile`. `world.js` · `stairwork`. | 151 Läufe mit Tritten, Wangen, Anschlüssen und Untersichten. [Messmatrix und Fotos](LEVEL-TREPPEN.md). |
| #06 | `swiss-treppen.js` · `imLauf`. `space.js` · `move`, `stand`, `collisionMap`. `mission.js` · `locomotion`. `lauf.js` · `vaultFree`. | 2718 Durchgänge, 2718 Sprünge, 906 Holmproben und 69 gezielte Eingabefolgen bestanden. In Réduit und Bern bleibt der Höhenabfall ausserhalb des Geländers erhalten. |
| #07 | `swiss-fahrzeugrahmen.js` · `inDeckung`. `dienst.js` · `deployed`. `actors.js` · `cast`. `swiss-konvoi.js` · `konvoiSchritt`. | Neun geschlossene Fahrzeuge mit 24 Sitzen. Körper, Waffen, Licht, Schatten, Wärmebild und Treffer folgen der Hülle. Unabhängige Gegner bleiben eigene Figuren. Beim geladenen Ausstieg war bei 64 % niemand und bei 95 % nur Figur 63 sichtbar. [Bilder und Fahrproben](LEVEL-WERK.md). |

## Speicherstände und Grenzen der Prüfung

- `swiss-lauf.js` lädt alte Ortsstände über `ortsstand` und `werkstand`. Von 105 gesetzten Altpositionen in acht Karten wurden 46 auf freie Flächen desselben Abschnitts versetzt. Die Werkproben umfassen zusätzlich einen im alten Spiel angefahrenen Ostringstand. An allen 36 Waffenfundorten gelangen Wechsel und Rückgabe.
- `swiss-glas-alt.js` übernimmt alte Schäden an 1912 unveränderten und 584 umnummerierten Scheiben. Für 150 entfernte Scheiben entfällt der jeweilige alte Bruch. Die Strahlprobe erreichte 2690 von 2723 Feldmitten. Die übrigen 33 liegen wie in der Referenz hinter Bauteilen. Ein freier Blick aus jedem einzelnen Fenster ist damit nicht belegt.
- Beim Rundblick standen die Türen offen und die Wachen ruhten. An sieben belegten Knoten lag der freie Stand 1,5 bis 3,5 m entfernt. Die Kameraserien umfassen 1058 Fensterblicke, 326 Treppenblicke, vier Richtungen an Wegpunkten und 70 Ortsansichten. Einige Gegenbilder treffen in der anderen Fassung auf Wände. Die Prüfung umfasst Stichproben von Hand. Eine vollständige manuelle Sichtabnahme aller Bildpaare steht aus.
- Für die vier gemeldeten Kanten zeichnete Chromium je 19 Augenpositionen aus `step` nochmals in umgekehrter Reihenfolge. Alle 76 Bilder waren am selben Ort bytegleich. Das deckt zustandsabhängige Unterschiede bei der Rückkehr ab. Winkelabhängiges Flackern zwischen zwei Bildern lässt sich damit nicht ausschliessen.
- Chrome prüfte das Kampagnenmenü mit Tastatur bei 1366 × 768 und emuliertem Touch bei 844 × 390 und 390 × 844. Das Pult lief zusätzlich mit Maus, emuliertem Stick und emuliertem Touch. Physische Mobilgeräte und Controller sowie eine Messung auf Spielerhardware stehen aus. Die WebGL-Zeiten enthalten synchrones Auslesen und parallele Testlast. Insbesondere Kloten, Luzern und Thun zeigten höhere Bildzeiten. Die Messungen erlauben keine verlässliche Aussage zur Bildrate auf einem Spielgerät.

## Prüfungen wiederholen

Aus `fehldruck/` mit Node 24, für Browserbilder zusätzlich Python, Playwright, Chromium bzw. Chrome. Das Übergabepaket enthält die Referenz ohne die historischen Vorschaubilder. `../Pruefung` ist im folgenden Beispiel ein neuer Ausgabeordner. In der Übergabe liegen die fertigen Ergebnisse eine Ebene weiter oben in `Pruefung/`. `Atlas.html` zeigt beide Kartenstände, neun Ebenenarten und 37 Ausschnitte. `Vergleich.html` enthält 1650 Paare, `Ergaenzung/Vergleich.html` weitere 1163. In `Gehen/index.html` lässt sich die Position am Treppenaustritt verschieben.

```powershell
$alt = '../../fehldruck-level-referenz/fehldruck'
$aus = '../Pruefung'
New-Item -ItemType Directory -Path $aus -Force
node tests/swiss-v6-zuerich.mjs
node tests/swiss-v6-routen.mjs 1,2,3,4,5,6,7,13,8,9,10,11,12 0,1
node tests/level-ortswege.mjs
node tests/level-rundblick.mjs "$aus/Rundblick.json"
node tests/level-ortsstand.mjs $alt
node tests/level-glas-alt.mjs $alt
node tests/swiss-v6-glas.mjs
node tests/swiss-v6-abzweige.mjs
node tests/swiss-v6-auslagen.mjs
node tests/swiss-v6-uebergaenge.mjs "$aus/uebergaenge.json"
node tests/swiss-v6-schwellen.mjs "$aus/schwellen.json"
node tests/swiss-geometrie.mjs
node tests/swiss-v6-belaege.mjs
node tests/swiss-v6-ausgabe.mjs
node tests/save.mjs
node tests/level-atlas.mjs $alt "$aus/Atlas.html"
python -B -X utf8 tests/swiss-v6-menue.py "$aus/Bedienung"
python -B -X utf8 tests/level-blick.py "$aus/vor" --root $alt --klein
python -B -X utf8 tests/level-blick.py "$aus/nach" --vor "$aus/vor" --klein
python -B -X utf8 tests/level-blick.py "$aus/Ergaenzung/nach" --zusatz "$aus/vor" --klein
python -B -X utf8 tests/level-blick.py "$aus/Ergaenzung/vor" --root $alt --vor "$aus/Ergaenzung/nach" --klein
python -B -X utf8 tests/level-vergleich.py $aus
python -B -X utf8 tests/level-vergleich.py "$aus/Ergaenzung"
python -B -X utf8 tests/level-gehblick.py "$aus/Gehen"
```

Die zusätzlichen Befehle für [Treppen und Sprünge](LEVEL-TREPPEN.md), [Adlerauge](SWISSMAN-ADLERAUGE-LEVELDESIGN.md) sowie [Fahrzeuge, Schattenried und Thun](LEVEL-WERK.md) stehen in den jeweiligen Prüfberichten. `Routen.json` enthält beide Durchläufe jeder Fassung einschliesslich Missionszielen und Ladestufen.
