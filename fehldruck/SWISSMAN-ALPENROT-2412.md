# Operation Alpenrot · Prüfbericht vom 24. Dezember 2026

[Vorher und nachher](previews/alpenrot-2412/index.html) · [Sechs Übergänge](previews/alpenrot-2412/index.html#wechsel) · [Einsatzbilder](previews/alpenrot-2412/index.html#einsatz) · [Bewegung](previews/alpenrot-2412/index.html#bewegung) · [Eingabeläufe](previews/alpenrot-2412/laeufe.csv) · [Messwerte](previews/alpenrot-2412/messungen.csv) · [Geänderte Dateien](previews/alpenrot-2412/dateien.txt)

Der Vergleich beginnt bei `841c87b4`. Die Umsetzung enthält den zwischenzeitlich eingetroffenen Stand `bf6fbe6b` mit dem neuen Menü, den Waffenänderungen und Werkhof West. Das Verzeichnis umfasst das lokale Spiel und die Prüfbelege. Der Spielstart lädt keine Galeriebilder.

## Die 13 Kapitel in Spielreihenfolge

Jede Zeile verlinkt die zugehörigen Ansichten und den Grundriss. Die Zeitpaare sind Sekunden aktiver Spielzeit auf Normal. Links steht der zusammenhängende Durchgang mit Freischaltungen, rechts der zweite Weg ab Kapitelstart. Beide Wege haben in allen Zeilen das reguläre Missionsziel erreicht. Die Dateinamen in der letzten Spalte sind relativ zu `fehldruck/`.

| Rang und Vergleich | Raum und sichtbarer Unterschied | Nachgewiesener Verlauf · Sekunden | Suchanker |
|---|---|---|---|
| [01 Zürich](previews/alpenrot-2412/index.html#01) · swiss01 | Küchenlicht und Briefkästen führen zur nassen Tramachse. Gestaffelte Rückhäuser öffnen vom [Cafévorplatz](previews/alpenrot-2412/index.html#01/01-Versandseite) die Sicht auf Versand 02. Der Lieferschein trägt R17. | Koffer und beide Marktwege bleiben spielbar. Der Zettel ist optional. Bei Alarm beziehen die beiden vorhandenen Hofposten Stellung. **240,61 / 207,83** | `swiss-zuerich.js` · `parzellen`, `swiss-zuerich-strasse.js` · `annahme`, `swiss-nachtspur.js` · `zuerich` |
| [02 Kloten](previews/alpenrot-2412/index.html#02) · swiss02 | Der Holzrahmen und die Stellwand unterscheiden sich vom normalen Gepäck. Nordgalerie, Band, Werkstatt und Hallenausfahrt zeigen den Weg der Ladung. | Blick auf das Sperrgut und Funk am Band ergänzen sich. Die Treppe schränkt den Südblick ein. Verladung, Übernahme und sichtbare Abfahrt wurden auf beiden Wegen erreicht. **281,18 / 253,32** | `swiss-kloten-verladung.js` · `sperrgut` und `bandfunk`, `swiss-nachtspur.js` · `kloten` |
| [03 Mittelland](previews/alpenrot-2412/index.html#03) · swiss03 | Beleuchtete Kontrolle, trockene Röhre, Abzweigung im Regen und Pförtnerhaus gliedern den Fahrzeugwechsel. | P6 reagiert auf die Kennung. Der schwarze Wagen trennt sich am Zubringer. Wer ihn verliert, erhält die Spur an der Pforte und am Waldrand. **309,22 / 312,04** | `swiss-eskorte.js` · `Bremszone`, `swiss-nachtspur.js` · `mittelland` |
| [04 Meggen](previews/alpenrot-2412/index.html#04) · swiss04 | Das Waldtor zeigt den Zufahrtsweg. Die Terrasse öffnet den Seeblick. Im oberen Geschoss verraten Tonspur und Schnittplatz die Wiederholung. | Der Mitarbeiter muss das Pult erreichen. Nach dem Abschalten bleiben Schnitt und Aufnahmeraum als Belege erreichbar. Der Steg führt zum Boot. **142,21 / 272,62** | `swiss-nachtspur.js` · `tonplatz` und `meggen`, `swiss-einsatz.js` · `villenmotiv` |
| [05 Luzern](previews/alpenrot-2412/index.html#05) · swiss05 | Kabelbrücke, gelbe Fläche, Windenzufahrt und freier Kai sind vom Wagen aus erkennbar. Auf den Beitrag folgt das Passbild. | R3 kann ankuppeln und den Wagen ziehen. Buchse, Kollision und Ziel folgen ihm. Die Einspeisung lässt sich mit bereits gesendetem Anteil fortsetzen. **270,05 / 263,42** | `swiss-abschleppdienst.js` · `ankuppeln`, `nachziehen`, `buchse`, `swiss-sender.js` |
| [06 Vierwaldstättersee](previews/alpenrot-2412/index.html#06) · swiss06 | Kap, Schilfufer, Werftdächer und orange markierte Rampe machen den Weg zwischen See und Werkstrasse sichtbar. | Der bestehende Pave-Low-Flug führt von der Seitentür zur Bugansicht. Überlebende Transporte fahren mit ihren Insassen zum Kai. Ausfälle werden bei der Übergabe ausgelassen. **394,47 / 402,03** | `swiss-werktross.js` · `werftdamm` und `passauftrag`, `swiss-werft-06.js` |
| [07 Schöllenen](previews/alpenrot-2412/index.html#07) · swiss07 | Am Unterbogen sieht man Auflager und Pegelsteg. Kehre und obere Galerie zeigen dieselbe Strasse in zwei Höhen. Am Werkstor kehrt die Kennfarbe wieder. | Der geschützte Pegelweg hat einen Rückweg über denselben Steg. Mit Funkwarnung rückt der Tross früher zum Tor vor. Ohne übergebene Besatzung bleibt der Stellplatz frei. **268,42 / 268,23** | `swiss-schoellenen-steg.js` · `pegelweg`, `swiss-werktross.js` · `abfahrtszeit` und `torwarnung` |
| [08 Adlerauge](previews/alpenrot-2412/index.html#08) · swiss13 | Vom Vorplatz sind geschlossene Baukörper zu sehen. [West](previews/alpenrot-2412/index.html#08/13-West) und [Ost](previews/alpenrot-2412/index.html#08/13-Ost) haben überdeckte Treppen und eigene Podeste. Erst am Leitstand öffnet sich das Tal. Die [Werkstatt](previews/alpenrot-2412/index.html#08/13-Werkstatt) liegt am separaten Rückweg. | West- und Ostaufstieg, Schutz des Zuges, Tor und Rückkehr zur Halle bestanden. Die Zahl der Überlebenden gelangt in Bericht und Folgekapitel. **306,83 / 290,02** | `swiss-adlerauge-karte.js` · `westkern`, `swiss-adlerauge-kartebild.js` · `sonnrainBild`, `swiss-sonnrain-alt.js` · `migriereSonnrain` |
| [09 Réduit](previews/alpenrot-2412/index.html#09) · swiss08 | F7, Prüfspur, Sperrfläche und Hallentor verbinden beide Karten. Am Maschinensteg laufen die neuen Leitungen zur Regie. | Techniker oder Schichtbuch melden die Nachtschicht. Filmbelege und Lastenlift funktionieren. Vier historische Speicherorte wurden geladen und verlassen. **245,05 / 235,92** | `swiss-sonnrain-halle.js` · `pruefspur`, `swiss-reduit-einsatz.js` · `nachtschicht` |
| [10 Oberalp](previews/alpenrot-2412/index.html#10) · swiss09 | Die Tafel trennt Produktion 01 von Kamera 02. Auf Schneefeld und Dach folgen im Haslital zunehmend dunkle Hänge. | Die Gondel bedient beide Richtungen. Das Helideck wird entlang der Anreise bestückt. Die Sicht auf das Ziel bricht am Grat ab und kehrt wieder. Sechs Wege geprüft. **352,66 / 354,03** | `swiss-oberalp-lage.js` · `helideck` und `oberalpSchritt`, `swiss-fahrt.js` · `fluganteil` |
| [11 Schattenried](previews/alpenrot-2412/index.html#11) · swiss10 | Im Regen stehen Bodencrew und Dienstwagen an der Haltelinie. Das H1-Dach ist im normalen Luftbild und im Wärmebild wiederzuerkennen. | Der Bericht trennt die Rettung der Crew vom Zustand der entkommenen Fahrzeuge. Beide, nur R3, nur der Transporter und kein Geleit wurden bis Thun geprüft. **456,50 / 522,36** | `swiss-flugplatz.js` · `flugbericht`, `swiss-dienst.js` · `uebergabe` |
| [12 Thun](previews/alpenrot-2412/index.html#12) · swiss11 | Unter dem Glasdach führen die Prüfspur und die Rückseite des Bühnenbaus zum kopierten Pult. Die Montage bietet ein zweites Motiv. | Panzerfahrt und gültiger Bildbeleg sind beide erforderlich. Ein bereits gesicherter Beleg bleibt gültig. Sechs Läufe mit unterschiedlichen Zufahrten und Besatzungen bestanden. **236,32 / 248,41** | `swiss-bildbeweis.js` · `nachbau` und `belegstand`, `swiss-einsatz.js` · `pflicht` |
| [13 Bern](previews/alpenrot-2412/index.html#13) · swiss12 | Das Pult aus Thun steht hier im Saal. Regie, Projektor und öffentliche Anzeige zeigen unterschiedliche Bilder. Von der Terrasse sind Ufer und arbeitende Druckerei sichtbar. | Original einspeisen, Vergleich zuschalten und im Saal oder Foyer bestätigen. Eine Unterbrechung erhält das lokale Bild. Früher Terrassenbesuch ersetzt keinen Schritt. Sechs Wege bestanden. **267,55 / 228,77** | `swiss-bildbeweis.js` · `einspeisen`, `sendekontrolle` und `fernbild`, `swiss-bern-medienhaus.js` |

## Zugschutz und Predator

- **Sonnrain.** Die Innenwege verbinden die Höhen 10, 18, 26 und 36 m. Sichtstrahlen von Vorplatz, beiden Aufstiegen, Quergang und Aussenpositionen trafen bei geöffneten Türen in allen 630 Proben vor dem Rückweg auf Deckung. Alle 21 Sprungproben auf den Läufen landeten wieder auf begehbarem Boden. Die Galerie enthält hier 39 feste Ansichten mit 20 Zwischenpodesten und Austritten. Einzelne Vergleichspunkte liegen beim alten Bau in der Luft. Die Kamerakoordinaten blieben zum Vergleich unverändert.
- **Ziel und Steuerung.** `swiss-adlerauge-drohnen.js` prüft in `fussgegner`, `drohnenZiel` und `anflug` die Identität, Sicht, Freigabe und den ersten Kontakt. Nach 0,35 s stabiler Erfassung ist der Schuss frei. Erst loslassen und erneut drücken beschleunigt einmalig um Faktor 1,8. Halten und weitere Klicks verbrauchen keine zusätzliche Ladung. Der Flug bleibt lenkbar. Zielwechsel, Gegner mit ID 0, Bewegung, Gruppen, Schild, Rauch, Wand, dünnes Dach, geschützte Personen, Transport, Zug, Fehlschuss und Rückkehr wurden geprüft.
- **Messung.** Dieselbe Strecke ergab bei 30, 60 und 120 Hz sowie in einem einzelnen langen Schritt 3,500 s regulär und 1,993 s mit Boost. Der erste Kontakt blieb gleich. Im normalen Eingabelauf trafen vier beschleunigte Einsätze Fussziele. Die vier Fahrzeugziele benötigten mit der M82 3 + 3 + 2 + 2 Treffer. Mit regulärer Munition erreichten 7 von 8 Personen nach 305,52 s das Ende des Einsatzes, bei ausgeschöpftem Vorrat und vier Patronen aus dem Notfach 6 von 8 nach 335,22 s.
- **Zug.** `swiss-adlerauge-zug.js` führt `passagiere` und die acht festen Personen-IDs mit Wagen und Zustand. `bilanz` zählt auch sitzende und bereits gerettete Personen. In `bahnSchritt` hält das übernommene Signal den Zug an. `swiss-adlerauge-schutz.js` prüft vor einem angekündigten Treffer Quelle, Sicht, Deckung und besetzten Wagen. Jede Wagenhülle fängt zwei schwere Treffer ab. Gleichzeitige Abwehr hat Vorrang vor dem Treffer. Die letzte Todesmeldung hat Vorrang vor dem Torabschluss.
- **Ausgang.** Auf Schwer gelangen 8/8, 7/8 und 1/8 durch den normalen Eingabelauf bis zum Bericht und ins Réduit. Ohne Schutz endeten die isolierten Angriffsproben nach 190,90 s auf Leicht, 163,00 s auf Normal und 134,25 s auf Schwer. Beim letzten Todesfall während des Flugs gab es genau eine Niederlage, keine spätere Flugwirkung und keinen Sieg. `niederlage` räumt Kamera und Angriff auf. Frühere Zugstände übernehmen acht lebende Techniker an der gespeicherten Position. Neue Verluste überstehen das Laden. Der Neustart setzt den Zug zurück.
- **Bilder.** [Tal vor dem Einsatz](previews/alpenrot-2412/index.html#einsatz/4) · [Anflug](previews/alpenrot-2412/index.html#einsatz/5) · [Abdrehen](previews/alpenrot-2412/index.html#einsatz/6) · [Verlust und HUD](previews/alpenrot-2412/index.html#einsatz/9) · [Niederlage und Neustart](previews/alpenrot-2412/index.html#einsatz/10) · [Freigabe](previews/alpenrot-2412/index.html#einsatz/11) · [Fussziel und Boost](previews/alpenrot-2412/index.html#einsatz/16) · [Touch](previews/alpenrot-2412/index.html#einsatz/19) · [Menü und Kapitelwahl](previews/alpenrot-2412/index.html#einsatz/24).

### Fahrzeugpräsenz und gemeinsamer Modus

`swiss-fahrzeugrahmen.js` entscheidet mit `vorOrt` über Anwesenheit. `swiss-konvoi.js` steuert die Bereitstellung. Das betrifft Darstellung, Insassen, Trefferkörper, Rotoren, Effekte und EMP. In Adlerauge enthielt der [alte Startzustand](previews/alpenrot-2412/evakuierung/vorher/zustand.json) fünf Modelle und zwei Rotorgruppen. Der [neue Zustand](previews/alpenrot-2412/evakuierung/nachher/zustand.json) enthält vor der Freigabe keine davon und keine Trefferkörper. R2 und der Angriffshelikopter haben getrennte Anflüge. Bei einer Wiederholung nach dem Laden erscheinen sie je einmal.

Die Zustandsprobe umfasste 54 später eingesetzte Fahrzeuge und neun begründet vor Ort stehende Fahrzeuge. Spätere Einsätze nach Rang betrafen Zürich (1), Kloten (3), Luzern (2), See (14), Schöllenen (1), Adlerauge (5), Oberalp (5), Schattenried (19), Thun (3) und Bern (1). Mittelland hat fünf bereits anwesende Fahrzeuge. In Meggen und Réduit gibt es keinen späteren Konvoidienst dieser Art. Die Probe ruft die Freigabe gezielt auf. Die Wegtests prüfen ergänzend die Auslöser im Spiel. Ausserhalb der Kampagne deckt `fahrbetrieb.mjs` unter anderem Tram, Postzug, Hafendeck und Tresorflucht ab.

[Werkhof West](previews/alpenrot-2412/index.html#einsatz/21) nutzt weiterhin freie Einschläge, eigene Einsatzzeiten und Credits. `werkhof-luft.js` und `werkhof-anzeige.js` übernehmen die Freigabe für Fussziele und die zweite Betätigung. Im Test bei 60 Hz verkürzte sich der Anflug von 2,617 auf 1,483 s. Chrome zeigte mit Maus, emuliertem RT und Touch 21 und dann 37,8 m/s bei unveränderter Ladungszahl. Die Rückkehr stellte die gewöhnliche Anzeige wieder her. Drei Folgen zu je 30 Wellen und das Gefecht liefen durch.

## Spielablauf, Übergänge und Speichern

`swiss-reihenfolge.js` behält die Folge 01–07, 13, 08–12 bei. Zwei Läufe pro Karte ergaben 26 Abschlüsse mit je sechs Abschnittszeilen. Die Summe der simulierten aktiven Spielzeiten betrug 3 771,07 s im Kampagnenlauf und 3 859,00 s auf dem zweiten Weg. Das sind Zeiten des Testspielers. Er sendet Bewegungs-, Blick-, Waffen- und Aktionsbefehle an die Spiellogik. Sie sagen wenig über die Dauer eines ersten menschlichen Durchgangs aus.

`swiss-folge.mjs` schrieb und lud am Kapitelstart sowie an den Speicherereignissen, darunter 51 reguläre Kontrollpunkte. Es prüfte Türen, Reserven, Konvoi, Energie, Gegner, Kapitelwahl, Freischaltung, Übergaben, den Rückfall bei defekten Daten und das Ende nach Bern. Das Laden wird im Kampagnenlauf an einer zweiten Instanz geprüft. Separate Tests spielen ab gespeicherten Ständen weiter, unter anderem in Kloten, am Lastenlift, in der Gondel, auf dem Flug, bei der Zugrettung und am Sender. Die Alternativläufe starten einzeln. Die Eingabetests laufen im beschleunigten Simulationsbetrieb.

- **Zürich bis Meggen.** Die drei vorhandenen Markierungen des Zürcher Wagens, die Klotener Verladung und die vier Fahrzeuge der Verfolgung bleiben erhalten. Für das Erkennen der Abzweigung wurde das Tempo der Kolonne in der Bremszone auf 80 km/h begrenzt. Die Prüfung umfasst beide Galerien und die Ersatzbelege nach dem Abschalten der Wiedergabe.
- **Reuss und See.** R3 erreichte in der Luzerner Einsatzprobe das Kabel nach 23,533 s bei 36,19 % und die Sendung lief bei 74,7 s weiter. Die getrennte Windenprobe erhielt 31,59 % beim Versetzen des Bildwagens bis x 16,15 und z 19,40. Die neue Buchse lag bei x 21,15 und z 23,20. Am See wurden 74 954 Prüfhüllen sowie 5 020 Sichtstrahlen aus der Tür und 2 687 aus der Bugansicht ausgewertet. Zehn Kontakte der Festmacherleine am Liegeplatz sind im Protokoll gesondert ausgewiesen.
- **Werft und Festung.** Die Übergabeprobe erhielt zwei Fahrzeuge, unter anderem einen Wagen mit 209 Lebenspunkten und einen Mitfahrer mit 21. Ein ausgefallener Wagen fehlte am Pass. Die Direktwahl erzeugte keine frühere Besatzung. Auf dem 456 m langen Pegelweg wurden Stand, Breite und Höhe geprüft. In Sonnrain verschiebt `migriereSonnrain` alte Treppenpositionen auf den entsprechenden Lauf. Ein unzulässiger Stand auf der gesperrten Seite scheitert an der Prüfung. Am Kapitelwechsel stammen die Hallenmerkmale aus einer gemeinsamen Bauvorschrift.
- **Oberalp und Flugplatz.** Die Gondelprobe lud frühere Stände an Tal, Berg, Hotel und im Flug. Der Tiefflug ergab 84 294 Proben ohne Hüllenkontakt. Die Bodenwege am Flugplatz wurden an 11 340 Positionen geprüft. `validGeleit` prüft Fahrzeug-ID, Sitze und Besatzung. In Thun starteten die Wege A bis F mit keinem Geleit, R3, Transporter, beiden, beiden und keinem Geleit.
- **Bildbeweis.** `belegstand` übernimmt ältere gültige Thuner Belege und ordnet ältere Berner Sendungen ihren nachgewiesenen Schritten zu. Bern C hielt die Einspeisung 23,917 s an. Ein Drittel blieb lokal verfügbar. Die Wege D bis F prüften abweichende Reihenfolgen, Laden und Umkehr. Im Finale wurden Papierbahn, Walzen und Kolonne von der Terrasse aus erfasst.

## Geometrie und Darstellung

Die 13 Grundrisse lesen Räume, Höhen, massive Bauteile, Leitwege, Fahrstrecken und die ausgewählte Sichtachse aus `karte`. Die farbigen Wege zeigen die gespeicherten Routen. Die Pläne projizieren alle Geschosse übereinander. Engstellen und Fahrzeughüllen werden im dreidimensionalen Spielraum geprüft.

- `level-treppen.mjs` erfasste 151 Läufe, 2 718 Durchgänge, 2 718 Sprünge, 906 Holmproben und 68 112 Bodenproben. Keine Fehler, keine gesperrten Absprünge. `level-ortswege.mjs` prüfte 50 Abschnitte mit zusammen 5 041 m. [Treppenprotokoll](previews/alpenrot-2412/treppen.csv)
- `swiss-wetter.js` koppelt den Lichteinfall an die Karte und prüft den Niederschlag am Ort der Partikel. Die Wetterprobe erfasste 498 Dachfelder und 33 Schrägproben. `swiss-kulisse.js` übernimmt mit `licht`, `haut` und `horizont` die lokale Sichtweite auch im geänderten Nebelshader. Die Shaderprobe umfasst alle 13 Karten. Wohnung, Villa, Thun und Wärmebild verwenden weiterhin ihre besonderen Lichtpfade.
- Die [Übergänge](previews/alpenrot-2412/index.html#wechsel) stellen R17, Morgendämmerung, Werftfarbe, Fahrzeughalle, Flugplatznacht und Bühnenbild direkt nebeneinander. Die [neun Bewegungsfolgen](previews/alpenrot-2412/index.html#bewegung) zeigen je fünf Bilder pro Qualitätsstufe bei 170 ms Abstand und 1,35 m/s. Enthalten sind unter anderem Tram, Tunnel, Wohnraum, Badesteg, Bildwagen, See, Gondel, Flugplatz und Aareufer. Die Aufnahmen zeigen Stichproben von Niederschlag, Licht und Wasser entlang kurzer Kamerafahrten.

### Gleiche Kameras im WebGL-Spiel

123 Blickpunkte × zwei Qualitätsstufen × zwei Versionen ergeben **492 Aufnahmen ohne HUD**. `alpenrot-galerie.py` vergleicht Position, Blickziel, vertikales Sichtfeld, Auflösung, Abschnitt und Szenenkennung vor dem Kopieren. Die Aufnahmen verwenden 960 × 540 Pixel. Die niedrige Stufe setzt `quality='auto'` mit `low=true`. Die hohe Stufe setzt `quality='ultra'`. Die Ansichten für IR, Anflug und Sendestufen setzen den passenden Darstellungszustand am gleichen Abschnitt. Die Aufgabenfolge wird separat unter Eingaben geprüft.

Messgerät war derselbe Windows-Rechner mit Chrome, ANGLE, D3D11 und Radeon 740M. Beide Serien wurden nacheinander aufgenommen. Nach dem Aufwärmen wird jedes der drei Einzelbilder mit `gl.readPixels` synchronisiert. Angegeben ist je Spalte der Median über die 123 Blickpunkte. Bei der Zeit ist es der Median der drei Messungen pro Blick und danach der Median über die Blicke.

| Stufe | Stand | Zeichenaufrufe | Dreiecke | Zeit pro Bild |
|---|---|---:|---:|---:|
| Ultra | 841c87b4 | 295 | 225 345 | 11,6 ms |
| Ultra | Überarbeitung | 249 | 219 134 | 11,7 ms |
| Niedrig | 841c87b4 | 293 | 225 345 | 11,8 ms |
| Niedrig | Überarbeitung | 249 | 219 110 | 11,8 ms |

Die Zahl der Zeichenaufrufe sank im Median. Ein belastbarer Geschwindigkeitsgewinn lässt sich aus den Bildzeiten nicht ableiten. Eine frühere Serie bei wechselnder Last ergab 12,9 und 14,8 ms auf Ultra sowie 12,8 und 15,0 ms auf Niedrig. Die CSV enthält die direkt aufeinanderfolgenden Vergleichsläufe. Zwischen den beiden Versionen liegen auch die Änderungen des Hauptzweigs.

Die Webgalerie verwendet 640 AVIF-Dateien mit zusammen 15 168 469 Bytes. Die Auflösung blieb gleich. Die Kompression kann kleine Farb- und Helligkeitsunterschiede erzeugen. Die [ursprünglichen JPEG- und PNG-Aufnahmen](https://github.com/werislav1996/spasswebsite/tree/beeb8d951edf8459a53bb20d9da8f23fa49067f5/fehldruck/previews/alpenrot-2412) bleiben für die Detailprüfung erhalten. Die Messzeiten stammen aus dem Spiel vor der Konvertierung.

Die Galerie enthält zusätzlich 30 Einsatzpaare mit HUD, verschiedene Momente im selben Spielstand und Eingabeproben. Die Offlineprüfung hat alle 306 auswählbaren Kombinationen aus Paaren und Qualitätsstufen sowie 13 Pläne im Browser dekodiert. Die Navigation wurde zusätzlich bei 390 Pixel Breite geprüft.

## Ausgeführte Prüfungen

Auswahl aus den erfolgreichen Aufrufen unter `fehldruck/`. Die beiden übergeordneten Verzeichnisse der isolierten Arbeitskopie dienten als lokaler Prüfbereich. Die Verzeichnisse für frühere Spielstände und die zweite Arbeitskopie werden nur für historische Vergleichsläufe gebraucht. Der normale Spielstart benötigt sie nicht.

```powershell
node tests/swiss-folge.mjs
node tests/swiss-weg.mjs 1,2,3,4,5,6,7,13,8,9,10,11,12 1
node tests/swiss-weg.mjs 1 0,1 normal
node tests/swiss-weg.mjs 13 0,1 normal
node tests/swiss-stand.mjs
node tests/swiss-altbau.mjs
node tests/swiss-sicht.mjs --galerie
node tests/swiss-welt.mjs
node tests/swiss-v6-belaege.mjs
node tests/level-ortswege.mjs
node tests/level-treppen.mjs --csv ../../stufen-final.csv
node tests/alpenrot-wetter.mjs
node tests/alpenrot-sichtweite.mjs
node tests/swiss-nachtspur.mjs --fahrt
node tests/kloten-nachtschicht.mjs
node tests/meggen-einsatz.mjs
node tests/luzern-einsatz.mjs
node tests/alpenrot-winde.mjs
node tests/vierwaldstaettersee-freiraum.mjs --sicht
node tests/swiss-werktross.mjs
node tests/schoellenen-wege.mjs
node tests/swiss-sonnrain.mjs
node tests/swiss-adlerauge-karte.mjs
node tests/swiss-adlerauge-speicher.mjs
node tests/swiss-adlerauge-zug.mjs
node tests/swiss-adlerauge-schutz.mjs --spiel --teil
node tests/swiss-adlerauge-drohnen.mjs
node tests/swiss-adlerauge-predator.mjs
node tests/swiss-adlerauge-barrett.mjs normal --leer
node tests/swiss-adlerauge-barrett.mjs normal --infanterie
node tests/swiss-adlerauge-barrett.mjs normal --infanterie --leer
node tests/reduit-halle.mjs
node tests/reduit-lift.mjs
node tests/reduit-film.mjs
node tests/reduit-stand.mjs
node tests/oberalp-gondel.mjs ../../evakuierung/oberalp-stand
node tests/oberalp-wege.mjs A,B,C,D,E,F
node tests/oberalp-flug.mjs
node tests/swiss-v6-flug.mjs ../../flug-aktuell
node tests/thun-einsatz.mjs ../../flug-aktuell ABCDEF
node tests/thun-glas.mjs
node tests/bern-signal.mjs
node tests/bern-runden.mjs ABCDEF
node tests/swiss-dienst.mjs
node tests/swiss-dienst-wege.mjs
node tests/swiss-dienst-sender.mjs
node tests/swiss-fahrzeugpraesenz.mjs
node tests/swiss-fahrt.mjs --geleit
node tests/swiss-fahrt.mjs --ohne-geleit
node tests/startwaffen-modelle.mjs
node tests/arsenal47-ladung.mjs
node tests/b14-panzer.mjs
node tests/fahrbetrieb.mjs
node tests/werkhof.mjs
node tests/werkhof-gefecht.mjs
node tests/werkhof-predator.mjs
```

### Browser und Bildbelege

Die Aufnahmeprogramme bedienen Chrome über Playwright und einen lokalen HTTP-Server. `--spiel` verweist beim Vergleich auf die unveränderte Referenz. Die zusätzlichen Serien liegen unter `evakuierung/`, `predator/` und `bewegung/` im Prüfbereich. Die beiden abschliessenden Kameraserien wurden vor der Auswertung als `vorher/` und `nachher/` zusammengeführt.

```powershell
python -B -X utf8 tests/swiss-kampagne.py
python -B -X utf8 tests/swiss-browser.py --ids 1,2,3,4,5,6,7,13,8,9,10,11,12 --shots ../../kapitelwahl-final
python -B -X utf8 tests/swiss-browser.py --ids 1,4,10,12,1,4,10,12,1,4,10,12
python -B -X utf8 tests/swiss-adlerauge-praesenz.py ../../evakuierung/nachher
python -B -X utf8 tests/swiss-adlerauge-sinkflug.py --shots ../../predator/nachher --rundgang
python -B -X utf8 tests/swiss-adlerauge-pult.py --shots ../../predator/interaktiv --breiten 1440,740,844 --stufen normal,reduziert --bilder 12
python -B -X utf8 tests/werkhof-browser.py ../../evakuierung/werkhof --gpu --sensor
python -B -X utf8 tests/werkhof-browser.py ../../werkhof-voll --gpu
python -B -X utf8 tests/alpenrot-blick.py ../../laufzeit/vorher --spiel "$HOME\Desktop\spasswebsite-fehldruck\fehldruck"
python -B -X utf8 tests/alpenrot-blick.py ../../laufzeit/nachher
python -B -X utf8 tests/alpenrot-blick.py ../../bewegung --bewegung --ids 1 --namen Tram
node tests/alpenrot-plan.mjs previews/alpenrot-2412/plaene
python -B -X utf8 tests/alpenrot-galerie.py ../../
python -B -X utf8 tests/alpenrot-galerie.py ../../ --avif
git diff --cached --check -- .
```

Der optionale Schalter `--avif` ruft `tests/alpenrot-avif.cjs` mit Node und Sharp 0.35.6 auf. Beim Packen kam Sharp aus einem temporären Verzeichnis über `NODE_PATH`. Die fertige Galerie benötigt nur einen Browser mit AVIF-Unterstützung. Die Originalfassung lässt sich ohne diesen Schalter in einer separaten Arbeitskopie erstellen.

### Kapitelwahl und Profildaten

Die direkte Kapitelwahl war in Chrome mit dem alten Freischaltstand für alle 13 Einstiege bei 1366 × 768 und mit emuliertem Touch bei 740 × 360 erfolgreich. Pause und Rückkehr ins Hauptmenü gelangen in allen 26 Fällen. Auf dem kleinen Bildschirm überlappten sich die sichtbaren Felder für Ziel, Gesundheit, Hinweis, Reserve, Munition, Alarm und Pause zum jeweiligen Messzeitpunkt nicht. Drei Wechselrunden durch Zürich, Meggen, Schattenried und Bern bestanden auf beiden Bildschirmgrössen. Beim Vergleich von Runde zwei und drei blieben die Zahl der registrierten Ereignisbeobachter und die Zahl der Teilmodelle der Waffe gleich. Der Test erlaubt bis zu zwölf zusätzliche Geometrien und eine zusätzliche Textur je wiederholtem Einstieg. Er prüft keine vollständige Freigabe des Arbeitsspeichers.

Die getrennte Prüfung der Startauswahl erfasste 47 Waffenmodelle auf 24 Karten mit 2 256 Ausgaben samt Laden, 432 Paarproben und zwölf Kapitelwechseln. Im ersten Browserlauf mit leerem Profil erreichte der Test alle 13 Berichte. Danach meldete sein alter Vergleich einen zusätzlichen Eintrag im Browserspeicher. Die Aufzeichnung des Schreibzugriffs zeigte, dass `swiss-menue.js` im ersten Bericht `startwaffenFreigeben` in `bilanz.js` aufruft. Diese Freigabe gehört bereits zum Stand `bf6fbe6b`. Die Prüfung vergleicht jetzt vor und nach jedem Bericht sämtliche Schlüssel ausserhalb der Kampagne mit dem erwarteten Bestand. Beim ersten Abschluss darf genau die Startwaffenfreigabe hinzukommen.

Der wiederholte Chrome-Lauf mit leerem Profil bestand alle 13 Kapitel, zwölf Weiter-Schaltflächen, die 13 Freischaltungen, das Ende nach Bern und die Kontrolle der lokalen Berichte. Der Vergleich vor und nach jedem Bericht bestätigte die einmalige Freigabe und den unveränderten übrigen Profilbestand. Der Browserlauf benutzt die Materialausgabe des Menüs. Die Zeiten in der Kapiteltabelle stammen aus den separat protokollierten Node-Läufen.

## Behobene Befunde und Grenzen

In den ersten Bildern verdeckten Rückhäuser die Lieferseite in Zürich. Zwei Felsvorsprünge ragten in Sonnrain bis zu Spinden und Schaltschrank. Der neue allgemeine Nebel liess die gegenüberliegende Häuserzeile in Luzern zu früh verschwinden. Nach Korrektur von Baukörpern und Sichtweite wurden die betroffenen Bilder erneut aufgenommen. Die Réduit-Probe berücksichtigt die Schaftmigration älterer Waffen einschliesslich abgelegter Gegnerwaffen. Beim vollständigen Werkhof-Test scheiterte ein Hubschraubermodell am Zugriff auf die fehlenden Oberalp-Daten. Der gemeinsame Modellcode behandelt diese Angaben jetzt als optional. Die vollständige Werkhof-Probe mit allen Fahrzeugtypen, Fortsetzung, Neustart, AC-130 und Touch sowie die separate Sensorprobe liefen danach erfolgreich durch.

Der Einstieg in Adlerauge wurde vom Hauptmenü über Kapitelwahl und Materialausgabe geprüft. Am Pult wurden 1440 × 900, 740 × 360 und 844 × 390 mit normaler und reduzierter Darstellung getestet. Weitere Prüfungen nutzen gezielt geladene Spielzustände. Die Galerie kombiniert reproduzierbare Kameras mit getrennt beschrifteten Ablaufbildern. Ein kompletter manueller Durchgang in Echtzeit, physische Mobilgeräte und Controller, weitere Browser, eine Langzeitmessung von Bildrate und Speicherverbrauch sowie eine lückenlose Sichtprüfung jedes Blickwinkels stehen aus. Die kurzen Fahrten und die Geometrieproben können vereinzeltes Flimmern oder Überschneidungen ausserhalb der Stichproben nicht ausschliessen.
