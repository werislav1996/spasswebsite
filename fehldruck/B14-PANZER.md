# B14 und B15 · Gegnertreffer und Wiederaufnahme

Stand 23.12.2026, Basis `43e11465a6bd616470c1a4c8bf4fcb8151ade80f`. Alle Befehle laufen ab `fehldruck/` unter Node 24.15.0.

## B14 · Befund und Änderungen

Die Referenzprobe an `swiss11/gegenpanzer` traf die Wanne von vorn, seitlich und von hinten. Vor dem Umbau kostete ein Treffer mit der Pistole 7.4 HP, mit der Eagle 69 HP, mit der M82 228 HP, mit einer M82-Sprengpatrone 141 HP, mit einer vollständigen Rotationsdruck-Sprenggarbe 17.4 HP, mit `gl` oder `sechser` 135 HP, mit `werfer` 98 HP, mit `quad` 88 HP und mit `rocket` 190 HP. Die 2.75 m hohe horizontale Turmprobe von vorn verfehlte mit Pistole, Eagle, M82, Sprenggarbe, `quad` und `rocket` den gesamten Kollisionskörper. Die Bogenwerfer sanken bis zur Wanne ab. Eine Turmhülle gab es zuvor nur beim Luftdienst. Die Rotationsdruck-Garbe verlor wegen der früheren Einzelgrenze von 66 HP bei jedem Korn 80 Prozent ihrer Wirkung.

- `combat.js` übergibt aus `contactHit`, `kornTreffer` und `explode` die Waffenkennung, die getroffene Station, den Ort und die Ladung. `fly` berücksichtigt auch die geworfene Spielergranate. `blastDamage` in `environment.js` bearbeitet weiterhin die zerstörbare Umgebung. Die Deckungsprobe für Panzer erfolgt davor. Das verhindert Druck durch eine gerade erst getroffene Scheibe.
- `swiss-fahrt.js` übergibt in `einschlag` denselben Kontext für Bordgeschosse. `swiss-konvoi.js` nimmt in `einschlagWagen` als optionales siebtes Argument `{at, load, druck, bord}` entgegen. Der Direktkontakt enthält die vorgesehene Explosion genau einmal. `druckAufPanzer` überspringt seine Fahrzeug-ID. Jeder andere Panzer erhält pro Detonation höchstens einen Anteil. Bei Explosivschrot wird die Druckenergie durch die Zahl der Körner geteilt.
- `swiss-panzerwirkung.js` ermittelt in `panzerDruck` den nächsten frei erreichbaren Punkt auf Wanne oder Turm. Die Wirkung fällt linear bis zum Radius auf null. `clear` überspringt nur das Ziel. Fahrzeuge und Deckung dazwischen bleiben wirksam. Fremde Missionsregeln, die eigene Flotte und `swiss10/dienst` bleiben in ihren bisherigen Pfaden.
- `swiss-fuhrpark.js` teilt `panzerKontur` zwischen Kollision und Druckprobe. Die Wanne dreht mit dem Fahrzeug, der Turm um das Lager bei lokal −0.23 m mit der tatsächlichen Turmrichtung. Die vereinfachte Hülle erfasst den Turmkörper, das dünne Rohr und Anbauteile haben keine separaten Trefferzonen. `swiss-bordabwehr.js` und `swiss-dienst.js` sparen bei der Sichtprobe vom bzw. zum Turmlager den eigenen Rumpf aus. Sonst würde der neue Turmkörper das Erfassen und den Start des Gegenpanzers blockieren.
- `panzerwirkung` verwendet im lokalen Rahmen an der Front 90 %, an der Seite 100 % und am Heck 125 %. Die Turmfläche, das Wannendach und Treffer ohne Ortsangabe erhalten die neutrale Wirkung. Standardmunition wirkt zu 12 %, Hartmunition zu 22 %, M82 zu 25 bzw. 32 %, Sprengpatronen zu 75 %, Handgranaten und Folgebrandexplosionen zu 45 %, Bord-MG zu 20 % und die Werfer und schweren Bordgeschosse mit ihrem eigenen Profil. Alte Aufrufe ohne Waffenkennung behalten die Schwelle von 66 HP. Der Spielname «Raketenwerfer» trägt die ID `rocket`, ebenso das Projektil der eigenen Panzerkanone und der schweren AC-Ladung. Eine weitere «Panzerfaust» existiert im Arsenal nicht. `quad` heisst «Vierdruck».

## B14 · Messmatrix nach Integration mit V6 aus PR 38

`node tests/b14-panzer.mjs` misst für beide Fahrzeugtypen je 19 Ladungen an fünf Orten. Die Zahl vor dem Schrägstrich ist der tatsächliche HP-Verlust beim ersten Treffer, begrenzt durch die verbleibenden 355 bzw. 490 HP. Die zweite Zahl zählt die ausgeführten Schüsse bis zum Wrack. Ein Strich bedeutet keine Wirkung am Messpunkt. Die Werte sind auf drei Dezimalstellen gerundet.

Die AC-Minigun prallt in V6 am Kampfpanzer ab. Beim APC bleibt ein begrenzter Schaden. Der direkte Hecktreffer kann den Antrieb sofort stoppen. Die V6-Anzeige berücksichtigt auch den ausrollenden Motor im Luftdienst.

Die isolierte Aufstellung verwendet den freien Rand der Karte 11, um 0.67 rad gedrehte Ziele, eine Mündung 0.52 m vor dem Auge, 6 m Abstand vom Auge zur Wanne oder 7 m zur Turmachse und keine Zufallsstreuung. Der Bodenschuss fällt senkrecht aus 7 m Höhe 1 m neben die Wannenseite. Die kleinen Abstände zwischen Explosion und Oberfläche ergeben sich aus dem regulären Flugschritt. Die Handwaffen benutzen `loadedSpec → shot → fly`, die Bordproben ein eingesetztes Flugobjekt und `fahren → flugzeit → einschlag`. Die Matrix misst verfügbare Wirkung unabhängig von Magazin und Nachladezeit. Ein vollständiger Missionslauf folgt separat.

| apc | Front | Seite | Heck | Turm | Boden |
|---|---|---|---|---|---|
| pistol | 3.996 / 89 | 4.44 / 80 | 5.55 / 64 | 4.44 / 80 | 0 / – |
| eagle | 7.452 / 48 | 8.28 / 43 | 10.35 / 35 | 8.28 / 43 | 0 / – |
| m82 | 51.3 / 7 | 57 / 7 | 71.25 / 5 | 57 / 7 | 0 / – |
| m82 hard | 65.664 / 6 | 72.96 / 5 | 91.2 / 4 | 72.96 / 5 | 0 / – |
| m82 explosive | 95.175 / 4 | 105.75 / 4 | 132.188 / 3 | 105.75 / 4 | 26.122 / 14 |
| rotation explosive | 58.725 / 7 | 65.25 / 6 | 81.563 / 5 | 65.25 / 6 | 0 / – |
| sg550 explosive | 31.725 / 12 | 35.25 / 11 | 44.063 / 9 | 35.25 / 11 | 4.278 / 83 |
| gl | 121.5 / 3 | 135 / 3 | 168.75 / 3 | 135 / 3 | 106.277 / 4 |
| sechser | 121.5 / 3 | 135 / 3 | 168.75 / 3 | 135 / 3 | 106.277 / 4 |
| werfer | 88.2 / 5 | 98 / 4 | 122.5 / 3 | 98 / 4 | 71.867 / 5 |
| quad | 79.2 / 5 | 88 / 5 | 110 / 4 | 88 / 5 | 60.5 / 6 |
| rocket | 171 / 3 | 190 / 2 | 237.5 / 2 | 190 / 2 | 157.241 / 3 |
| Kanone | 315 / 2 | 350 / 2 | 355 / 1 | 350 / 2 | 291.667 / 2 |
| Koax | 8.64 / 42 | 9.6 / 37 | 12 / 30 | 9.6 / 37 | 0 / – |
| PaveAlt | 333 / 2 | 355 / 1 | 355 / 1 | 355 / 1 | 310.323 / 2 |
| Pave | 283.5 / 2 | 315 / 2 | 355 / 1 | 315 / 2 | 257.727 / 2 |
| Minigun | 8.64 / 42 | 9.6 / 37 | 12 / 30 | 9.6 / 37 | 0 / – |
| Spreng | 148.5 / 3 | 165 / 3 | 206.25 / 2 | 165 / 3 | 135.536 / 3 |
| Schwer | 355 / 1 | 355 / 1 | 355 / 1 | 355 / 1 | 355 / 1 |

| tank | Front | Seite | Heck | Turm | Boden |
|---|---|---|---|---|---|
| pistol | 3.996 / 123 | 4.44 / 111 | 5.55 / 89 | 4.44 / 111 | 0 / – |
| eagle | 7.452 / 66 | 8.28 / 60 | 10.35 / 48 | 8.28 / 60 | 0 / – |
| m82 | 51.3 / 10 | 57 / 9 | 71.25 / 7 | 57 / 9 | 0 / – |
| m82 hard | 65.664 / 8 | 72.96 / 7 | 91.2 / 6 | 72.96 / 7 | 0 / – |
| m82 explosive | 95.175 / 6 | 105.75 / 5 | 132.188 / 4 | 105.75 / 5 | 26.122 / 19 |
| rotation explosive | 58.725 / 9 | 65.25 / 8 | 81.563 / 7 | 65.25 / 8 | 0 / – |
| sg550 explosive | 31.725 / 16 | 35.25 / 14 | 44.063 / 12 | 35.25 / 14 | 4.278 / 115 |
| gl | 121.5 / 5 | 135 / 4 | 168.75 / 3 | 135 / 4 | 106.277 / 5 |
| sechser | 121.5 / 5 | 135 / 4 | 168.75 / 3 | 135 / 4 | 106.277 / 5 |
| werfer | 88.2 / 6 | 98 / 5 | 122.5 / 4 | 98 / 5 | 71.867 / 7 |
| quad | 79.2 / 7 | 88 / 6 | 110 / 5 | 88 / 6 | 60.5 / 9 |
| rocket | 171 / 3 | 190 / 3 | 237.5 / 3 | 190 / 3 | 157.241 / 4 |
| Kanone | 315 / 2 | 350 / 2 | 437.5 / 2 | 350 / 2 | 291.667 / 2 |
| Koax | 8.64 / 57 | 9.6 / 52 | 12 / 41 | 9.6 / 52 | 0 / – |
| PaveAlt | 333 / 2 | 370 / 2 | 462.5 / 2 | 370 / 2 | 310.323 / 2 |
| Pave | 283.5 / 2 | 315 / 2 | 393.75 / 2 | 315 / 2 | 257.727 / 2 |
| Minigun | 0 / – | 0 / – | 0 / – | 0 / – | 0 / – |
| Spreng | 148.5 / 4 | 165 / 3 | 206.25 / 3 | 165 / 3 | 135.536 / 4 |
| Schwer | 418.5 / 2 | 465 / 2 | 490 / 1 | 465 / 2 | 418.5 / 2 |

## B14 · Verfügbarkeit in der Kampagne

| Kapitel | Einsatzmittel und Befund |
|---|---|
| 06 | Für `radpanzer` sind bei der Pave-Bugstation zwei Viererbehälter vorhanden. Mit der aktuellen Pave-Ladung sind von vorn und von der Seite zwei Treffer nötig, vom Heck einer. Die Reserve enthält 24 Raketen. Der Ladevorgang dauert 3,2 s. PaveAlt bezeichnet das Flugprofil für ältere Geschosse. |
| 10 | `panzer1`, `panzer2`, `schuetze1` und `schuetze2` stehen den AC-Kalibern gegenüber. `schwer` lädt nach einem Schuss in 4 s, `spreng` nach vier Schüssen in 1.8 s vollständig nach. Für beide Kampfpanzer und beide APC reichen bei neutraler Trefferlage zusammen sechs schwere Treffer. |
| 11 | Die Panzerkanone steht nach 2.6 s wieder bereit und hat keine endliche Reserve. Im durchgespielten Hauptweg zerstörten je zwei Schüsse `schuetze` und `gegenpanzer`. |
| 13 | `talTreffer` bleibt die Ausnahme für `apcWest`, `apcOst` und die Helikopter. Der bestätigte M82-Kontakt zählt einmal, auch mit Sprengladung. Stillgelegte oder abgedrehte Ziele bleiben geschützt. 5 + 8 Patronen am Anfang und Fächer zu 8, 8 und 5 Patronen stehen dem Bedarf von 3 + 3 + 2 + 2 bestätigten Treffern gegenüber. Die APC drehen nach drei Treffern ab. |

Für die vorgesehenen Fahrzeugabschnitte ergab sich keine zwingende Nachschublücke. Zum Vergleich liefert `makeGun` für die optionalen Waffen `rocket` 1 + 2, `quad` 4 + 4, `gl` 1 + 3 und `sechser` 6 + 6. `unterlauf.js` gibt ausserhalb der Übung insgesamt zwei normale Werfergranaten aus, davon beim Anbau eine in den Lauf. Falls A in 11 einen reinen Fussweg mit einem einzigen frontal zu bekämpfenden Kampfpanzer vorsieht, fehlt beim Einzellader ein Schuss und beim Unterlauf fehlen vier. Ein geeigneter Ort für A wäre der Werkzeugbereich vor dem Werkring. B ändert keine Fundorte.

## B15 · Ausfälle und Kontrolle

- `einschlagWagen` summiert bei echten Turmkontakten `trefferTurm` bis 104. Im Luftdienst gilt weiter der ungekürzte Turmwert, sonst der wirksame Schaden. `waffenausfall` verwirft mit `verloren` die Zielerfassung und stoppt neue Schüsse. Bereits abgefeuerte Geschosse bleiben auf ihrer Bahn.
- Ein direkter Hecktreffer ab 80 wirksamen HP setzt das neue optionale Flag `antriebsausfall: true`. `speed` fällt sofort auf null. Der Konvoi geht beim Fahrbefehl auf `Posten`. Das Geschütz kann innerhalb des bestehenden Feuerauftrags weiterarbeiten. `defekt` bleibt dem bisherigen Fahrer- oder Gesamtausfall vorbehalten.
- `transportTreffer` setzt bei null HP sofort `Wrack`, stoppt die Ketten und meldet den Ausfall einmal. `wrackKontur` verwirft die alte Trefferhülle noch im selben Simulationsschritt. `konvoiSchritt` beendet auch eine alte Ausrollphase ohne erneute Explosion. `durchfahrt` in `swiss-strassenantrieb.js` lässt den eigenen Panzer über das abgesenkte Wrack fahren. Für Beschuss und andere Verkehrsteilnehmer bleibt es Deckung. Die Fahrprobe kam in einer Sekunde gegen einen intakten Rumpf 1.1 m und über ein Wrack 10.92 m weit.
- `konvoiGrenzen → panzerstand` prüft Typ, Ausfall, Geschwindigkeit und den Zusammenhang von Turmwert und Waffensperre. Bestehende Daten ohne neue Felder bleiben lesbar. Der Test speichert und lädt alle sieben regulären gegnerischen Panzer jeweils mit Motor-, Geschütz- und Totalausfall über `swiss-lauf.js → lesen`, einschliesslich Teiltreffer und ungültiger Gegenproben. In der freien KI-Probe feuerte der unbewegliche Panzer innerhalb von 2 s einmal, der entwaffnete und der zerstörte keinmal.
- In der Deckungsprobe hielten ein zweiter Rumpf und das echte Fensterband «Glasdach» in Kapitel 11 den Druck vollständig ab. Auf der freien Seite derselben Scheibe kostete der Vergleichstreffer 266.7 HP. Der Test prüft auch Nachbarziele, abnehmende Wirkung, die eigene besetzte Wanne und die gesonderte Schadenslogik des Dienstwagens.

## B15 · Prüfungen

| Befehl | Ergebnis |
|---|---|
| `node tests/b14-panzer.mjs --fahrt` | 190 isolierte Messungen und Zustandsprüfungen bestanden. Mit unveränderten Eingaben aus `tests/swiss-weg.mjs` endete Kapitel 11 auf Normal nach 236.32 s im Bericht. Vier Kanonenschüsse und zwei Wrackexplosionen. |
| `node tests/b15-panzerbild.mjs` | Alle sieben regulären Panzer bestanden die Prüfung am tatsächlichen Three-Modell. Sichtbare Meshes intakt, nach 1, 31 und 56 s beim APC 39/45/43/40, beim Kampfpanzer 43/49/47/44. `swiss-cockpit-modelle.js → modell` nutzt den vorhandenen Brand und Rauch auch im Werk. Geometrie und Sichtbarkeit geprüft, keine Pixel- oder akustische Bewertung. |
| `node tests/swiss-panzer.mjs kurve` | Vier komplette Läufe durch 11 bestanden, einschliesslich Rückwärtsfahrt, Verlust und Wiederaufnahme der Sicht auf allen drei Schwierigkeitsgraden und Waschplatz. |
| `node tests/swiss-luftdienst.mjs` | Beide Nullflüge 06/10 und Abzweige bestanden. Dazu gehören belegte Landeplätze, Fahrerausfall, Ladeproben und Turmsperre. |
| `node tests/swiss-orbit.mjs` | Durchgehender AC-Orbit und Einzelproben aus echten Checkpoints bestanden. Die schwere Ladung liess bei beiden Kampfpanzern je 25 von 490 HP übrig und zerstörte beide APC in den einzelnen Abzweigen. Die Crew erreichte in der Grenzprobe H1 bei 105.892 s. |
| `node tests/swiss-adlerauge-barrett.mjs normal` | Kapitel 13 in 283.13 s abgeschlossen. Zehn bestätigte M82-Fahrzeugtreffer. Keine Drohnenladung verbraucht. |
