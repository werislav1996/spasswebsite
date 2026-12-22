# SWISSMAN · Auf der Strasse und im Montagewerk

Die Eingabefahrten vom 22. Dezember 2026 ergänzen [SWISSMAN-FAHRT.md](SWISSMAN-FAHRT.md). Dort stehen die Bildvergleiche und Browserzeiten. Ausgangspunkt für die Vergleichsfahrten war der vor dem Umbau vorhandene Stand `caef2ae`.

## So wurden die Fahrten gemessen

`node tests/swiss-panzer.mjs` spielt beide Kapitel bis zum Bericht. Die Gruppe `auto` fährt die vier unabhängigen Streckenpaare. `direkt` und `ost` testen je vier Geleite und drei Arten der Bewaffnung. `tempo` vergleicht langsame und schnelle Fahrt, `kurve` den Rückzug und die Fahrt über den Waschplatz. Die Läufe benutzen `spielen` in `tests/swiss-weg.mjs` mit regulären Eingaben an `step` bei aktiver KI und 120 Simulationsschritten je Sekunde. `steuern` in `tests/swiss-fahrer.mjs` regelt Lenkwinkel und Tempo. Am Ziel prüft der Fahrer den Ausstieg, danach geht es zu Fuss weiter.

Der Test kann die vier Übergaben aus 10 selbst spielen. Für die Messreihe erhielten die Gruppen `direkt` und `ost` als weiteres Argument die JSON-Ausgabe von vier bereits abgeschlossenen Spielen in Schattenried. Die Schlüssel `keine`, `escort`, `R3` und `beide` bezeichnen die in 11 angekommenen Wagen. Der Test vergleicht die Sitznummer, die Identität, die Gesundheit, den Helm und die Entwaffnung jedes übernommenen Insassen mit der Übergabe.

Alle 0,1 Sekunden prüft der Fahrer die freie Sicht zur Fahrzeughülle. Die Tabellen zählen Fahrzeuge bis 240 m, beim Panzer bis 192 m, deren Zielpunkt im Blickfeld bei 16∶9 liegt. Die Breite ist eine Schätzung aus Entfernung, Winkel und Fahrzeugabmessungen in Prozent der Bildschirmbreite. Sie berücksichtigt den Zoom. Teilverdeckungen und abgeschnittene Bildränder können die tatsächlich sichtbare Fläche verkleinern. Die Lücke misst den längsten Zeitraum ohne solches Fahrzeug und ohne freie Sicht auf einen Kopf im horizontalen Blickwinkel bis 102 m. Auch während einer Lücke sind Motoren, Schüsse und Meldungen möglich. Die Messung des gesamten Schwenkbereichs in `tests/swiss-fahrt-vergleich.mjs` kann längere Sichtfenster liefern.

## 03 · Feindliche Übernahme

| Erste Fahrt | Zweite Fahrt | Sekunden bis zum Bericht | Engster Abstand 1 / 2 in m | Längste Lücke 1 / 2 in s |
| --- | --- | ---: | ---: | ---: |
| Tunnel | Landstrasse | 297,07 | 4,96 / 4,67 | 17,2 / 5,2 |
| Tunnel | Obstgarten | 294,47 | 4,96 / 12,46 | 17,2 / 19,2 |
| Ufer | Landstrasse | 300,09 | 3,97 / 4,73 | 9,6 / 5,1 |
| Ufer | Obstgarten | 297,49 | 3,97 / 12,45 | 9,6 / 19,2 |

Die Abstände beziehen sich auf die Fahrzeugmitten, auch seitlich oder hinter dem Fahrer. Die separate Messung mit 120 Hz ergibt für die Einmündung von `R1` weiterhin 4,90 m am Tunnel und 279,53 m am Ufer. Am Ufer kommt nun der andere Begleitwagen `verfolger` bis auf 3,97 m heran. Über die Fahrt summieren sich 21,9 s mit weniger als 6 m Längsversatz, unter 10 m Abstand und beiden Geschwindigkeiten über 15 m/s. Die Dauer hängt von der eigenen Linie und Geschwindigkeit ab.

| Abschnitt | Fahrweg in m | Fahrzeit in s | Beobachtetes Fahrzeug | Sicht in s | Grösste Breite in % |
| --- | ---: | ---: | --- | ---: | ---: |
| Tunnel | 2819,84 | 99,20 | Kolonne | 65,4 | 24,28 |
| Ufer | 2878,53 | 101,19 | Begleitwagen | 49,0 | 25,52 |
| Landstrasse | 1811,76 | 64,91 | Vorhut | 44,8–44,9 | 16,59–16,79 |
| Obstgarten | 1735,35 | 62,31 | Vorhut | 30,2 | 12,46–12,68 |

Der erste Wagen kommt nach 7,2 s ins Bild. Der Tunnelwagen bremst auf der Innenkurve ab und fährt am Rasthof aussen herum. Nach 2621,97 m steigen seine beiden Insassen aus. Die Vorhut kreuzt am Milchhof die Fahrbahn und folgt dem Dorfplatz. Die Abkürzung führt durch die 13 m breite Kurve zwischen Mosterei und Obstreihe. Bei der Vergleichsfahrt war die Vorhut auf diesem Ast zuvor ausser Sicht. Jetzt bleibt die längste Lücke von 19,2 s zwischen den Baumreihen. Reifenspuren und die beleuchtete Einfahrt weisen zum Waldrand.

Der Wegzähler misst zwischen zwei Sichtkontakten höchstens 505,68 m am Tunnel, 282,24 m am Ufer, 152,88 m auf der Landstrasse und 564,48 m im Obstgarten.

Die Kurven und Fahrspuren stehen in `swiss-plan.js` unter `case 3`. `dienstSchritt` in `swiss-dienst.js` gibt die Abfahrt frei. `swiss-konvoi.js` regelt das Tempo der Wagen und die Bremslichter. `autobahn` in `swiss-kulisse-orte.js` zeichnet Gehwege, Spuren und Leuchten. `automodell` in `swiss-cockpit-modelle.js` und `stand` und `spiegel` in `swiss-richtstand.js` verbinden Lenkrad, Hände, Bremslicht und den Blick zurück. Die Spiegelkamera aktualisiert ihr eigenes Bild höchstens zwölfmal je Sekunde.

## 11 · Stahlgewitter

Bei einem Solltempo von 11,5 m/s war der Schützenpanzer nach 13,6 s im Bild. Im Ausgangsstand lag der erste Kontakt im Schwenkbereich bei 26,8 s. Der Schützenpanzer legt vom Werkring bis zur Deckung Ost 169,46 m zurück. Ohne eigenes Feuer und ohne Geleit war er in der direkten Fahrt 29,1 s im Blickfeld und erreichte 16,69 % Bildbreite. Der Gegenpanzer war 5,9 s im Blickfeld und erreichte 16,18 %. Beide gaben jeweils fünf Salven ab. Auf dem Ostring sah der Fahrer den Schützenpanzer 21,3 s mit höchstens 2,15 % Bildbreite. Der Gegenpanzer blieb dort in allen zwölf Geleitfahrten am Westtor. Die Posten 26, 27 und 28 waren an den Containern, an der Brückenkurve und an der Verladung 6,8 s, 8,3 s und 8,6 s im Blickfeld. Alle drei reagierten auch ohne Geleit.

Die Gruppe `sicht` wiederholt die beiden Fahrten ohne Geleit und ohne Bordfeuer. Die längste Strecke ohne Sichtkontakt mass auf dem Weg durch die Unterführung 318,96 m und auf dem Ostring 228,85 m.

Die folgenden Werte stammen von Normal. Jede Zeile umfasst die Durchfahrt ohne Schuss, mit MG sowie mit Kanone und MG, in dieser Reihenfolge. Die letzte Spalte nennt die Zahl der nach dem Ausstieg abgegebenen Schüsse. Alle Fahrten endeten am Ausfalltor.

| Route | Geleit | Längste Lücke in s | Engster Abstand in m | Restzustand von 630 | Schüsse zu Fuss |
| --- | --- | --- | --- | --- | --- |
| Unterführung | keines | 30,3 / 26,8 / 28,3 | 17,19 / 8,35 / 8,22 | 279,28 / 536 / 536 | 21 / 21 / 21 |
| Unterführung | escort | 26,0 / 23,4 / 24,9 | 9,06 / 8,35 / 8,22 | 151,68 / 411 / 411 | 31 / 31 / 31 |
| Unterführung | R3 | 21,6 / 19,1 / 20,6 | 12,22 / 8,35 / 8,22 | 173,04 / 436 / 436 | 31 / 31 / 31 |
| Unterführung | beide | 21,6 / 19,1 / 20,6 | 9,06 / 8,35 / 8,22 | 197,26 / 411 / 411 | 34 / 37 / 37 |
| Ostring | keines | 19,9 / 19,9 / 19,9 | 77,32 / 36,66 / 11,09 | 497,92 / 585,92 / 585,92 | 24 / 24 / 24 |
| Ostring | escort | 19,9 / 19,9 / 19,9 | 12,24 / 12,24 / 11,09 | 441,68 / 529,68 / 529,68 | 27 / 27 / 27 |
| Ostring | R3 | 18,5 / 18,5 / 18,5 | 8,55 / 8,55 / 8,55 | 497,92 / 585,92 / 585,92 | 24 / 24 / 24 |
| Ostring | beide | 18,5 / 18,5 / 18,5 | 8,55 / 8,55 / 8,55 | 440,90 / 528,90 / 528,90 | 30 / 30 / 30 |

Die direkte Fahrt dauerte ohne Feuer 114,41 s und mit Gegenwehr 110,52 s. Der Testfahrer schoss 91-mal mit dem MG oder zweimal mit der Kanone und 18-mal mit dem MG. Auf dem Ostring brauchte er jeweils 117,82 s und schoss bei Gegenwehr 39-mal mit dem MG oder einmal mit der Kanone und dreimal mit dem MG. `swiss10/escort` fuhr 152,00 m über die Nebenstrasse und setzte drei Personen ab. `swiss10/R3` fuhr 716,22 m über den Ostring und setzte zwei Personen ab. `swiss11/R3` ist eine eigene Reserve vom Fahrzeuglift.

### Langsamfahrt, schneller Durchbruch und Rückzug

Auf allen drei Schwierigkeitsgraden gelangen die Fahrten mit beiden Waffen bei 8,4 und 13,4 m/s Solltempo. Bei langsamer Fahrt kam das erste Fahrzeug erst nach 36,3 s ins Blickfeld. Bei schneller Fahrt waren es 11,9 s. Die maximale Lücke ohne Sichtkontakt stieg bei langsamer Fahrt auf 37,2 s. Die schnelle Fahrt über den Ostring auf Leicht endete mit allen 630 Punkten. Der Test verlangt keinen Mindestschaden.

Der Testfahrer setzte ohne eigenes Feuer 8,27 s rückwärts hinter den Pfeiler. Alle drei Male brach die Erfassung ab und der Gegenpanzer wurde beim Vorrücken wieder sichtbar. Der Restzustand betrug 188,14 auf Leicht, 185,28 auf Normal und 116,28 auf Schwer. Über den Waschplatz gelang die Fahrt auf Normal in 115,09 s. Diese Umfahrung bleibt der ruhigste Weg mit 51,8 s ohne sichtbaren Kontakt.

### Werk, Turm und Bedienung

- `swiss-plan.js` und `swiss-dienstplan.js` enthalten die Wege im Werk und die Auslöser. `swiss-postenorte.js`, `swiss-schichtorte.js` und `schicht` in `swiss-schicht.js` verteilen die Posten und regeln die Ablösung an der Bahnquerung. `swiss-strassenraum.js` enthält den massiven Portalfuss. `swiss-kulisse-ende.js` zeichnet die Prüfspur. `swiss-fundplan.js` hält den Ausstieg am Glasdach frei.
- `fahrwerk`, `durchfahrt` und `kettenweg` in `swiss-strassenantrieb.js` prüfen Boden und Fahrzeugkanten. Nur die tatsächlich gefahrene Strecke und Drehung bewegen die beiden Ketten. `panzer` in `swiss-werkpanzer.js` setzt die Seitenwege in geschlossene Umläufe, Rollendrehung und Staub um. `fahrklang` in `swiss-fuhrpark.js` steuert beide Tonspuren, Diesel und Reifengeräusch. `swiss-kulisse-ton.js` wechselt in der Röhre den Hallraum.
- `panzerBlick` und `panzerSchuss` verwenden dasselbe Lager. `schiessen` in `swiss-fahrt.js` prüft das Stück bis zur Mündung. `bordziel` in `swiss-bordabwehr.js` verwirft die Erfassung, sobald ein Hindernis die Sicht versperrt. `swiss-cockpit.js` und `richtskala` in `swiss-richtstand.js` zeichnen die Turmrichtung, den Steuerwunsch und den Ladefortschritt.

## Einzelprüfungen und Speicherstände

`node tests/swiss-fahrt-takte.mjs` verwendet gezielt aufgestellte Szenen. Bei 30, 60 und 120 Eingabeabfragen pro Sekunde fuhr der Wagen in sechs Sekunden jeweils 103,1232 m und der Panzer in sieben Sekunden 55,4053 m. Beim separaten Rangieren ergaben sich jeweils 23,9542 m Gesamtweg, 5,2889 m Bremsweg und 0,175 s Halt beim Richtungswechsel. Nach dem Drehen im Stand zeigten die Kettenzähler links 17,6696 m und rechts 15,3455 m. Die Wanne drehte um 0,8638 rad. Die abschliessende Turmrichtung lag bei 1,9768 rad. Auch nach Laden in der Kurve blieben Position, Turm und beide Kettenwege gleich.

Das MG traf den Beton trotz freier Optik. Ein Wrack auf der linken Seite liess den Ausstieg rechts frei. Der blockierte Lift fuhr nach Freigabe mit derselben Besatzung an. Die Autoprobe deckt Rückblick, Bremsen bis zum Halt, Rückwärtsfahrt mit 9 m/s und die Begrenzung auf 21,7 m/s bei einem Fünftel Restzustand ab. Am Tunnel fuhr die Kolonne während des Spielerhalts weiter. `pruefeAntrieb` in `tests/swiss-fahrt.mjs` prüft zusätzlich den Wiedereinstieg im Notbetrieb nach Totalschaden des abgestellten zweiten Wagens.

Fehlende historische Fahrwerksdaten werden beim ersten Bedarf aus dem Wegzähler aufgebaut. Die reine Prüfung lässt Flotte und Konvoi unverändert. Zehn Kontrollpunkte und 38 Fahrtstände aus `caef2ae` liessen sich laden, darunter neun in der Obstkurve. Bei allen sechs geprüften Werkständen aus `f999369` blieben die Positionen und Heimorte der fünf betroffenen Posten erhalten. `node tests/swiss-dienst-runden.mjs 11` bestätigte zwei vollständige Rundgänge je Streife. `node tests/swiss-strassen.mjs`, `node tests/swiss-dienst-posten.mjs` und `node tests/swiss-fundorte.mjs` prüften Strassen, Besetzung und Vorräte missionsübergreifend.
