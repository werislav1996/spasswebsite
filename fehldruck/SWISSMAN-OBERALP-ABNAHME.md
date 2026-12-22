# Weisser Tod · Oberalp und Haslital

## Integration als Kapitel 10 nach Adlerauge und Réduit

Für die Veröffentlichung vom 22. Dezember 2026 wurde die Karte mit dem aktuellen Stand von `main` nach [PR #28](https://github.com/werislav1996/spasswebsite/pull/28) zusammengeführt. Der Integrationsbranch `codex/swissman-oberalp-live-2212` basiert auf `53cec77d064575ce2ae42a0ce6a0586975fc4f34`. Er enthält die Änderungen der neun bisherigen Kapitel aus PR #20 bis #28. In der Importliste von `swiss-plan.js` bleiben die beiden Adlerauge-Imports erhalten. `oberalpPlan` ergänzt sie. Der gemeinsame Kampagnen-, Menü- und Speichercode blieb unverändert.

- **Bestehende Kapitel** wurden gegen den Stand von PR #28 verglichen. Bei gleicher Zufallsfolge stimmten für alle zwölf übrigen Karten der erzeugte Plan, Startzustand, Ziele, Ereignisse und Zustand nach 720 Spieltakten überein. Der Vergleich umfasste die sichtbaren Kapitel 1–9 sowie 11–13.
- **Kampagne** · `node fehldruck/tests/swiss-folge.mjs` durchlief alle 13 Kapitel samt Speicherung, Freischaltungen und Übergängen. Auf 08 Adlerauge folgten 09 Réduit, 10 Weisser Tod und 11 Schwarzer Himmel. Intern blieb es bei `swiss13 → swiss08 → swiss09 → swiss10`. Die Zeit in Weisser Tod betrug in diesem Lauf 352,96 s. Lauf F bestätigte den Start am Waldrand bei −218 / −114.
- **Alte Stände** · Alle sechs Oberalp- und vier Réduit-Stände liessen sich laden. Ein frisches Chrome-Profil mit der alten Freigabe 9 und dem alten Dorfplatzstand zeigte «Fortsetzen / 10 Weisser Tod · Dorfplatz». Die Kapitel 1–10 waren freigegeben, 11 gesperrt. Der Klick öffnete `swiss09` mit 38 registrierten Posten und den acht neuen Treppenläufen.
- **Spielwege** · `oberalp-wege.mjs F,A` und `oberalp-wege.mjs B,C,D,E` erreichten mit allen sechs Varianten auf Normal das Missionsende. Auch `swiss-weg.mjs 9 0,1 easy,hard` bestand für beide Hauptwege auf beiden zusätzlichen Schwierigkeitsstufen.
- **Weitere Prüfungen** · `swiss-adlerauge-speicher`, `swiss-welt`, `swiss-sicht`, `swiss-fundorte`, `swiss-beute`, `reduit-stand`, `oberalp-gondel`, `oberalp-dach`, `oberalp-flug` und `oberalp-fundwaffen` liefen im integrierten Stand erfolgreich. Der Waffenbefund im ursprünglichen Bericht gilt weiterhin.

## Ursprüngliche Abnahme vor der Integration

Die folgenden Angaben zu Branch, lokalen Commits, Bildern und damaliger Nummerierung beziehen sich auf den isolierten Entwicklungsstand. Die dort als ausstehend bezeichneten Kombinationstests mit Adlerauge sind oben nachgetragen.

**Lokale Abnahme vom 22. Dezember 2026 · Tag II, 14.30 Uhr · Auftrag 10**

Der Lauf vom Dorfplatz bis zum Bericht am Flugplatzrand gelingt auf beiden Hauptwegen und in allen sechs Varianten auf Normal. Die zwei optionalen Waffen konnten wegen der gemeinsamen Bestandsprüfung nicht als speicherbare Funde eingebaut werden. Die beiden Helikopter lassen sich aus der Gondel im Bild nicht verlässlich trennen. Auf dem Dach sieht man beide in den bestehenden unterschiedlichen Lackierungen. Die Gegenproben stehen in den Abschnitten zu den Funden, zur Gondel und zum Flug.

[Direkt zu den Spielsequenzen und 34 Bildpaaren](#aufnahmen-aus-dem-spiel) · [Läufe A bis F](#sechs-vollständige-fahrten-und-zielwechsel) · [Flugfenster](#zeitfenster-am-seitengeschütz) · [Offener Waffenbefund](#offener-punkt-bei-den-waffen)

| Übergabe | Geprüfter Stand |
|---|---|
| Repository und Zweig | `werislav1996/spasswebsite` · `codex/swissman-level-10-oberalp` |
| Ausgangscommit | `cb77710a01386aa3c1e36181f097d101f5c81c5d` · bei der Einrichtung Spitze von `origin/main` |
| Eigener Worktree | `%TEMP%\spasswebsite-oberalp-10` · unabhängige Testkopie und Rohprotokolle unter `%TEMP%\spasswebsite-oberalp-10-vorher` |
| Karte und Tests | `8cc25b8725a03b90f20350601c7c6b88cfd6ffc3` |
| Bericht und Aufnahmen | Separater Folgecommit, abrufbar mit `git log -1 --format=%H -- fehldruck/SWISSMAN-OBERALP-ABNAHME.md` |
| Browser | Eigene temporäre Chrome-Profile, nur Loopback. Port 8226 für Eingaben und Film, 8246 für Bildvergleiche während der Aufnahme. Die Testserver schliessen nach dem Lauf. |
| Identität | `swiss09`, `m.n === 9`, `case 9`, Weisser Tod. Im geprüften Atlas sichtbar als 09. Keine Umnummerierung. |

Geprüft wurden vorab Status, Branch, HEAD, Worktrees und die Namens-, Fall- und Fahrzeuganker im tatsächlichen Atlas und Plan. Der bestehende Hauptcheckout blieb mit seinen lokalen Änderungen erhalten. Keine fremden Zweige, Migrationen, Pushes oder Deployments. Alle Pfade unten sind relativ zu `fehldruck/`, die Befehle laufen vom Repository-Stamm.

## Ortsbau und Zuständigkeiten

| Datei | Suchanker und Eingriff |
|---|---|
| `swiss-plan.js` | Ein benannter Import und `case 9`. Die neuen Kanten für Verleih, Gasthaus und beide Treppen entstehen in `oberalpPlan(m,b)`. Nach `Z('Dorfplatz','Flugplatzrand'…)` wird der Blick am Platz eingerichtet. |
| `swiss-kulisse-ende.js` | Import und Rumpf von `oberland(k,m,c,bewegt,stadt)` mit Aufruf von `oberalpBild`. |
| `swiss-kulisse-ton.js` | Der einzelne Zweig `if(n===9)` steuert Seil, Antrieb, Tropfen und Lüftung an. |
| `swiss-fundplan.js` | Nur die Zeile der beiden Depots Talstation und Empfang verwendet `m.oberalpFunde`. |
| `swiss-oberalp.js` | `ausschnitt`, `platte`, `aufstieg`, `oberalpPlan`, `oberalpBild`. Tragflächen, Türen, Sichtfenster, Kollisionen und Aufrufe. |
| `swiss-oberalp-dorf.js` | Platz, Häuser, Anlieferung, Haltestelle, Werkhof, Talstation. |
| `swiss-oberalp-berg.js` | `passmulde`, `passflanke`, `passhang`, `sonnrain`, `wagen`, `hotel`, `treppen`, `heliport`. |
| `swiss-oberalp-flug.js` | Grat, Sattel, Kettenspuren, Talboden, Aare und Anflug. |
| `swiss-oberalp-funde.js` | Ortsgebundene Auflagen und Fächer für bestehende IDs. |
| `tests/oberalp-*.mjs`, `previews/oberalp-10/` | Nur örtliche Prüfläufe, Vergleichsbilder und Filmsequenzen. |

Der [Oberalppass zwischen Andermatt und Sedrun](https://www.andermatt-sedrun-disentis.ch/andermatt/de/stories/oberalp-pass) gibt Leuchtturm und Winterbahn vor. Vorbild für die schmale Mulde ist der [Oberalpsee auf der Urner Seite](https://www.urikon.ch/UR_Geo/GEO_Seen_einzeln_01.aspx?GEW_ID=110). Passhöhe 2’046 m und örtliche Spielhöhen beziehen sich auf verschiedene Nullpunkte. Das fiktive Dorf, die Bahn Sonnrain und das Hotel liegen am selben Hang. Nur der Flug verdichtet den Weg ins Berner Oberland.

Alle folgenden Ortswerte sind x / z / y in Spielmetern. Der See liegt einmal bei 193 / 173 / 45, der Turm mit weisser Galerie bei 164 / 132 / 46. Die Winterbahn verläuft hinter dem See bei z 230, die Schranke steht bei 142 / 121. Der schwarze Wagen steht auf der oberen Betriebszufahrt bei 407,25 / 12,3 / 136. Die Position liegt neben dem Perron und ausserhalb beider Rotorkreise. Für die Talsohle gibt es eine einzige Flusslinie. Die Landepiste bei 2150 / 60 / 21 gehört R3. Die Landung des Spielers liegt 730 m weiter in x.

## Bestand, Wege und Grenzen der Sichtprüfung

Die zwei Fahrten im Ausgangsstand liefen mit regulären Eingaben auf Normal in **345,99 und 342,92 s**. Vor den Änderungen entstanden sechs über `lauf.schreibe` und `lesen` geprüfte Kontrollstände und weitere Bildzustände. Die Vergleichsserie benutzt dieselben Positionen und Blickwinkel. Der neue tatsächliche Start ist zusätzlich separat abgebildet.

Die fehlenden Dorfstandflächen, der Eintritt in den alten Perronsockel und die überdeckten Deckrechtecke sind gemessene Befunde. Das alte Hoteldach überspannte laut `oberland` auch den Bereich der Terrasse. Die alte Rampe wurde durch eine seitliche Mulde und den Ausschnitt am Berg ergänzt. Die Sockel der neuen Häuser und die Treppenkanten wurden im Bild kontrolliert. Die Sichtprüfung erfolgte stichprobenartig. Eine vollständige Einzelprüfung aller alten Hütten, Unterseiten sowie Nebel- und Bloomwerte steht aus. Die Fundproben ergaben **keinen nachgewiesenen unzugänglichen Altbestand**. Ein Hinweis auf eine mögliche Fuge allein gilt hier nicht als reproduzierter Fehler.

## Dorf, Bus und Talstation

In `swiss-oberalp-dorf.js` ergänzen `dorfPlan` und `platzbelag` den Boden zwischen den alten Inseln. `oberalpDorf` baut die Winterfassaden, den Wetterschutz mit Haltekante, Anlieferung, Werkhof und Seilführung. Die Zone bei x −152,4 und z 55,2 liefert über `dachraum` den Klangraum `street`. Sie sperrt keinen Schritt. Sichtbare Pfetten und Skiständer haben eigene Körper. Der Knoten Skischuhweg führt westlich am Hindernis vorbei.

Die Käserei unterbricht die alte Sicht vom Platzmittelpunkt. Der Platzanker bleibt bei −164 / 60 / 0. Vom neuen Start bei −164 / 69 / 0 erreichen beide Sichtstrahlen die Fenster bei x 393,94, y 139,1 und z ±4,5. Die 12 Sekunden Orientierung blieben ohne Entdeckung oder Schaden. Die Strahlen prüfen die Spielgeometrie. Die Lesbarkeit in der Ferne ist zusätzlich von der Sichtweite abhängig.

`node fehldruck/tests/oberalp-dorf.mjs ..\spasswebsite-oberalp-10-vorher\fehldruck` lief erfolgreich. Das letzte Argument bezeichnet den getrennt gesicherten Ausgangsstand.

| Raster 0,5 m, Radius 0,32 m | Frei | Belegt mit Kontakt | Ohne Boden |
|---|---:|---:|---:|
| Bestand | 18 657 | 936 | 48 227 |
| Umbau | 62 436 | 5 384 | 0 |

Die 67 820 Proben umfassen Platz und Hof, Bus und Post, Zufahrt, Werkhof, Vorplatz und Talperron. Mit `move` und `gang` wurden 1 409,6 m in beiden Richtungen zurückgelegt, darunter drei Querungen der Busspur. Bei R1 blieben 335 Prüfungen der Fahrzeughülle gegen die festen Körper und des Bodens an allen vier Ecken frei von Fehlern. R1 hielt 11,17 s nach Ruf bei −163 / 113 / 0. Alle drei stiegen aus und erreichten ihren Dienstort, die Reserve meldete nach 70,17 s Ankunft.

B/7 bleibt im Dienstplan an der Talstation. In den ersten 12 s reichte die Runde von x −38 bis −43,69. Der direkte Weg aus der Ecke trifft die Bank. Bei einem getrennten Testbefehl mit `combat.js` und `order` umging die Wache die Bank und erreichte nach 14,47 s den Skikeller.

Alle sechs Schrägsprünge mit `step` bei 120 Hz erreichten 0,67 m und landeten auf y 0. Das Protokoll enthält die vollständigen Vektoren. Hier stehen x/z in Metern nach Lösen der Eingabe und die Änderung beim ersten Rückwärtsschritt.

| Kontakt | Landung x/z | Δx/Δz |
|---|---|---|
| skistand | −153,050 / 56,629 | −0,008 / +0,028 |
| tresen | −114,499 / 15,696 | −0,015 / +0,025 |
| spind | −118,447 / 20,062 | +0,023 / −0,018 |
| tischreihe | −83,112 / 81,971 | −0,017 / +0,023 |
| Seilportal | −3,660 / 3,368 | −0,028 / +0,004 |
| fahrzeug an der Kabinentür | +0,064 / 2,032 | −0,013 / +0,025 |

### Sichtgeometrie der Seilbahn

`node fehldruck/tests/oberalp-seilraum.mjs` und der Vergleich mit dem Zusatzargument `..\spasswebsite-oberalp-10-vorher\fehldruck` liefen erfolgreich. Der Test prüft Hüllquader des gerenderten Modells gegen die Dreiecke von `buildSwiss` und `modell`. Die Bergfahrt lieferte 6 090 Positionen mit höchstens 6,95 cm Abstand in x. An der bergseitigen Bodenkante zwischen x 16 und 389 ergaben 16 110 Lotproben mindestens 5,0475 m Hangabstand.

Im Bestand schnitt der Fahrgastraum den Bergperronsockel ab x 392,2383, das Deck ab 393,2108 und den oberen Block ab 395,5032. Alle drei Kontakte entfallen. Am Talhalt sitzt die Unterkante der Bodenschürze 3,25 cm im Boden, die Trittfläche liegt 7,05 cm darüber.

**Offene Darstellungsfehler im gemeinsamen Modell.** In beiden Ständen berührt die Hülle des Laufwerks die Standarddächer aus `swiss-arbeitsbild.js`, Funktion `winter`, bis x 0,4255 und ab 401,5951. Bei `swiss-cockpit-modelle.js`, Funktion `tragseil`, schneidet die Haltestange die horizontalen Talportalriegel zwischen x 2,3716 und 5,0753. Der Test protokolliert diese Befunde und die Rollenberührungen getrennt. Die gemeinsamen Dach- und Riegelmodelle liegen ausserhalb der freigegebenen Ortsdateien. Der Fahrgastraum bleibt frei.

### Tonsteuerung vor dem Raummischer

`node fehldruck/tests/oberalp-ton.mjs` bestand. `swissSound` schaltet `liftCable`, `liftDrive` und `vaultVent` bei 65 / 92,5 / 22,5 m ab. Die Bezugsdistanzen betragen 26 / 37 / 9 m, die Quellpegel 0,31 / 0,32 / 0,063. Die Lüftung erreicht die Terrasse, im Flug ist sie aus. Der Trockenraum löst `drip` aus. `swissRoom` liefert für Dorfplatz und Terrasse `street`, für Stube und Bar `office` mit 18 % Aussenwind. Der Platz verwendet `wet` als Ersatz für Schnee, die Stube `wood`.
Je 3 133 Proben bei 60 Hz zeigen auf Hin- und Rückfahrt je eine `fahrKette` mit 0,13 und getrennte Stationsquellen. Nach Ausstieg fiel die Kette auf null. Vor dem isolierten Helieinstieg war der Rotor still. In den ersten 15 s erreichten `fahrRotor` und `offeneKabine` 0,443 und 0,217. Geprüft sind Schlüssel und Ansteuerung. Abhörpegel, Lautsprecher, Abschirmung und Verständlichkeit unter Feuer bleiben ungemessen.

## Gondel, Bergstation und Hotel

`R('gondel','Talperron|Bergperron',3,'cable')` übergibt die **Wegbreite**. `oberalp-gondel.mjs` prüft `w === 3` und die Länge von 424,382 m aus 402 m waagrechter und 136 m senkrechter Distanz. Für diese isolierte Probe ruht die Gegner-KI. Nur der Beginn an der Tür und die getrennten Leerfahrten haben gesetzte Startpositionen. Die sechs Gesamtläufe verwenden die reguläre KI.

- Bei 120 Hz betrug die tatsächliche Fahrt in beiden Richtungen 49,717 s. Der Ausstieg war erst 0,458 s nach dem Halt bei einer Türöffnung ab 0,96 möglich. Mit den Sitzwechseln vergingen 52,24 s. Alle vier Kombinationen der Innengrenzen ±1,06 m und −0,94 / +1,20 m waren erreichbar. Die Fussposition blieb 7,5 cm über dem Fahrzeugbezugspunkt.
- Leerruf zum Berg und zurück je 50,658 s. Während der Bewegung war die Tür geschlossen. Martin blieb unverändert auf dem Perron. Sitz, Abschnitt und `passed.gondel` wechselten beim Ruf nicht. Beim regulären Ausstieg lagen die Füsse bei z 2,34 und y 136 oder 0.
- Ein Fehler der gemeinsamen Anzeige bleibt reproduzierbar. `swiss-einsatz.js → aufgabe` zeigt mit Sitz `gondel` auch bei Talfahrt «Bergstation». Die Ausgabe «Rückfahrt, gemeinsamer Zieltext» in `oberalp-gondel.mjs` belegt das. Route und Freigabe des Kamerahelis bleiben korrekt.
- Die Mitte der Kabine zeigt den Turm neben dem Türholm. Kurz vor dem Halt sieht man durch das Seitenfenster den schwarzen Wagen. Beim Nordfenster an x 402,449 / z −1,06 / y 137,572 sind die beiden Sichtstrahlen zu den Rotorköpfen durch das Oberlicht frei. Aus dieser fast längs zu den Standplätzen gerichteten Perspektive liegen die Ziele im Bild nur wenige Pixel auseinander. Rahmen, Dach und Glas schwächen den Kontrast. **Die getrennte optische Erkennung beider Köpfe aus der Gondel ist offen.** Auch der Empfang wird erst beim Weg durch die Station eindeutig sichtbar. Es gibt keine Ersatzfahrzeuge.

Am Berg wurde die massive Westhälfte des Perrons durch zwei seitliche Podeste ersetzt. In der Mitte bleibt der Fahrraum offen. Der Betriebsraum erreicht das Perron im Norden. Der gedeckte Rundgang mit Trockenraum und Bergrettung ist frei zugänglich. Der Glasgang überspannt zwischen den Sockeln eine bis y 129,3 eingeschnittene Mulde. Zwei Widerlager tragen die Verbindung. Vier Glasproben in `oberalp-dach.mjs` ergaben Durchsicht für die Sichtprüfung, einen `sglass`-Treffer für den Schuss und eine gesperrte Standprobe an der Scheibe. Die beiden Tore und die Achse durch die Brücke blieben für alle drei Prüfungen frei.

### Vom Empfang zum Dach

`K(4,469,-3.75,136,…)` setzt die Hotelkoordinaten um x +469 und z −3,75 um. Die drei Gruppen liegen folglich bei 481 / 1,95, 489,7 / 5,4 und 503,05 / 18,45. Die sechs Türen ad, cf, dg, gh, fi, hi und Durchgänge ab, bc, be, de, ef, eh bleiben im Detailplan. Die Abkürzung vom Empfang zur Dachtreppe, der Weg über Garderobe und Frühstück und der Bogen über Bar, Flur und Suite sind geprüft. Das Dach folgt den Innenräumen. Raum h bleibt nach oben offen. `Hoteltreppe` und `Hotelsuite` bleiben Aliasse. Die bestehende Einrichtung wird vor Ort unter anderem durch Schmutzmatte, Schlüsselbrett, Mappen, Gläser, Pendelleuchten, Teppichläufer, Schirme und offenen Koffer ergänzt.

Die beiden Aufstiege gewinnen je viermal 2 m mit 4,18 m Lauflänge pro Abschnitt. Die drei inneren Podeste sind je 4,18 m tief, die äusseren je 2,84 m. Die gezeichneten 13 Auftritte pro Lauf folgen der regulären geneigten Standfläche mit höchstens einer halben Steigung Unterschied. Eine erste Fassung verlängerte die waagrechte Fläche am Austritt zu weit über die oberste Stufe. Beim Rückweg blieb die Höhe bei 144 m. Nach Zuschnitt des Anschlusses erreichen beide Abstiege 136 m. 1 560 Höhenproben über Mitte und Seiten ergeben mindestens **2,82 m** unter dem modellierten Treppendach. Die 21 Landungen mit `step` und der erste freie Schritt nach Lösen der Eingabe gelangen.

| 25-cm-Raster | Frei | Kontakt | Offener Fahrraum |
|---|---:|---:|---:|
| Bergperron | 2 993 | 255 | 336 |
| Terrasse | 1 911 | 489 | 0 |
| Dachgarten | 7 100 | 964 | 0 |
| Helideck | 21 518 | 1 442 | 0 |
| Kameraplatz | 5 386 | 694 | 0 |

Die alte Decküberschneidung beträgt 11,5 × 19 m. Die Westplatte endet jetzt bei x 569. Die Kamerabucht und zwei ergänzende Randstreifen tragen die Ostseite. Über die ganze geprüfte Deckfläche liefert das Raster je genau ein Raumdeck. Es gibt keine zusätzliche durchgehende Standfläche auf y 144 über den Hotelzimmern.

`oberalp-dach.mjs` protokolliert für jede Landung den kompletten Vektor, Scheitelpunkt, Kontakt und ersten Schritt. Beispiele für die obere Anlage in x / y / z und Δx / Δz folgen hier.

| Eingabe seitlich / vor | Landung und Standhöhe | Kontakt | Erster Schritt |
|---|---|---|---|
| −0,77 / 1 | 496,393 / 137,958 / −7,842 | Treppenhaus Wange | +0,018 / +0,023 |
| +0,77 / 1 | 483,893 / 143,578 / 47,117 | Freitreppe Wange | +0,018 / −0,023 |
| +0,47 / 1 | 482,962 / 136 / 21,990 | Terrasseneck frei | +0,014 / −0,025 |
| +0,47 / 1 | 398,348 / 136 / 3,528 | Seilportal | −0,028 / −0,008 |
| +0,47 / 1 | 405,638 / 136 / 3,002 | Seilportal am Ausstieg | 0 / −0,027 |
| +0,47 / 1 | 485 / 136 / −3,338 | Tresen | 0 / +0,029 |
| +0,47 / 1 | 489,043 / 136 / 16,278 | Tisch | −0,006 / +0,028 |

## Sechs vollständige Fahrten und Zielwechsel

`node fehldruck/tests/oberalp-wege.mjs A,B,C,D,E,F` steuert den bestehenden Testspieler mit Analogachsen, Blick, Feuer und Benutzen bei 120 Hz. Die angeforderten Zwischenhalte müssen in Reihenfolge erreicht werden. Es gibt in diesen Läufen keine Positionskorrektur, keine unverwundbare Figur und keine deaktivierten Gegner. Die Zahlen sind Simulationszeit dieser Eingabefolgen. Menschliche Spielzeiten können abweichen.

| Lauf auf Normal | Weg und Besonderheit | Abschluss | Einstieg Heli | HP + Schutz am Deck | Pistole · MP5, Magazin + Reserve |
|---|---|---:|---:|---:|---|
| A | Direkt über Verleih, Empfang, innen, sofort einsteigen | 5:47,85 | 189,69 s | 100 + 23 | 12 + 36 · 28 + 30 |
| B | Posthalt, Gasthaus, Garderobe, Frühstück, Terrasse, Suchflug | 6:00,39 | 202,23 s | 100 + 10 | 12 + 60 · 30 + 30 |
| C | Hinterhof, Verleih, Pistenwerk, Bergrettung, Trockenraum, Empfang, innen | 6:52,44 | 254,28 s | 100 + 13 | 12 + 60 · 3 + 30 |
| D | Hinterhof, Gasthaus, Bar, Zimmerflur, Suite, Terrasse | 6:34,81 | 236,65 s | 100 + 12 | 12 + 60 · 30 + 30 |
| E | Gasthaus, zurück zum Platz, Verleih, dreimal Gondel, Bar, Flur, innen, 8 s warten | 8:29,46 | 351,30 s | 99 + 10 | 12 + 60 · 16 + 30 |
| F | Posthalt, Gasthaus, Laden, Betriebsraum, Trockenraum, Empfang, innen auf und ab, aussen zum Dachgarten | 6:41,47 | 243,32 s | 100 + 10 | 12 + 60 · 30 + 30 |

Das SG550 stand in allen sechs Fällen bei 0 + 0. Jeder Endstand erreichte `report` bei x 2881,01 / z 1,70 / y 0 mit abgeschlossener Gondel- und Helifahrt. Die Gondel beanspruchte je 52,23 s und der Heli 158,16 s einschliesslich Ein- und Ausstieg. Während der Gondelfahrt kann Martin die Kabine begehen, im Flug kann er das Geschütz richten und auslösen. Als Zeit ohne freie Ortssteuerung bei den **Sitzübergängen** ergaben sich zusammen 4,13 s, bei E 8,27 s. Diese Messung summiert die Wechselzustände und den jeweiligen Aktionstakt. Dazu meldeten die Abschnittszähler in A bis F 0,48 / 0,02 / 0,02 / 0,02 / 8,52 / 0,50 s Ruhe einschliesslich des freiwilligen Wartens.

- In A begann Abschnitt 2 bei 38,30 s, Abschnitt 3 noch in der Gondel bei 114,32 s, Abschnitt 4 bei 134,01 s, Abschnitt 5 erst nach Einstieg bei 190,72 s und Abschnitt 6 im Flug bei 254,02 s. Die Anzeige wechselte vom Wegziel am Dorf über Talperron und «Bergstation» zum Kameraplatz, dann zu «Bordgeschütz · Transport verfolgen» und schliesslich zum Flugplatzrand.
- B schaltete die Leitung 6,37 s nach Beginn des Sitzwechsels bei x 628,06 aus. R3 ging auf Suchflug und kam bei +41,37 s ins Sichtfenster. In C kam Raupe 1 bei +103,12 s ins Bild. Lauf D erfasste Raupe 2 bei +57,75 s und die Reservepiste bei +65,05 s auf rund 610 m. Diese Werte gehören zu den jeweiligen vollständigen Läufen. Die gesonderte, engere Fenstermessung unten beginnt beim Zustand `fahrt`.
- E blieb auf dem Dach von 343,29 bis 351,29 s in Abschnitt 4 mit unverändertem Ziel Kameraplatz und weiterhin nutzbarem Einstieg. F lud nach dem Ausstieg am Berg bei 122,22 s mit `lauf.weiter()`. Auch nach dem vollständigen Rückweg ins Hotel blieb der Heli erreichbar.

### Besatzungen und Reserven

Beibehalten sind 6 + 4 + 4 + 7 + 4 + 6 reguläre Posten und 3 + 2 + 2 Reserven. In jedem Lauf blieben alle 38 Postenkennungen und die Eindeutigkeit der Konvois erhalten. Die Besatzungen sind dabei bereits enthalten. Die Tests kontrollieren Statusübergänge und Identitäten. Sie können die optische Lage eines jeden KI-Schritts im Türbereich nicht garantieren.

| Beobachtung | Skibus R1 | Betriebsraum R2 | Landepiste R3 |
|---|---|---|---|
| A | 17,2 s gerufen, 89,4 s vor Ort | 114,3 s gerufen, 122,5 s ausgefallen | 190,8 s gerufen, 285,6 s ausgefallen |
| B | 10,0 s gerufen, 84,2 s vor Ort | 40,5 s gerufen, 70,5 s vor Ort, 127,4 s ausgefallen | 203,3 s gerufen, 271,5 s ausgefallen |
| E | 10,0 s gerufen, 38,9 s ausgefallen | 157,6 s gerufen, 187,8 s vor Ort, 269,9 s ausgefallen | 352,39 s gerufen, 447,29 s ausgefallen |

### Alte Spielstände

`oberalp-bestand.mjs` spielte beide Altwege mit der gesicherten Version. Laden über die unveränderte Validierung gelang am Platz, vor der Talgondel, nach dem Ausstieg am Berg, im Hotel, vor dem Heli und im laufenden Flug. Die ersten fünf Stände waren zu Fuss in den Abschnitten 1, 2, 3, 4, 4, der sechste auf dem Heli-Sitz in Abschnitt 5. Die Vergleiche von `oberalp-gondel.mjs` umfassen `passed`, Sitz, kompletten Fahrzustand, Reserven, Konvoi, Vorratsverbrauch, Waffenplätze, Gesundheit, Schutz und Abschnitt. Standflächen wurden bei Fusspositionen separat geprüft. Auch das erneute Laden 40 s nach Flugbeginn wurde für beide Kurven getestet. Eine abgeschlossene Fahrt blieb abgeschlossen.

## Versorgung und optionale Waffen

`swiss-fundplan.js` ruft für den Eintrag mit Talstation und Empfang das lokale Positionsverzeichnis `m.oberalpFunde` ab. `swiss-oberalp-funde.js` baut in `oberalpAblagen(m)` die zugehörigen Möbel, Auflagen und Rückwände. Depotlogik, IDs, Arten, Ränge und Budgets blieben gegenüber `cb77710` gleich.

| Profil | Funde vorher → nachher | HP | Schutz | Patronen | enthaltene Ränge |
|---|---:|---:|---:|---:|---|
| Easy | 21 → 21 | 355 | 144 | 605 | 0–5 |
| Normal | 18 → 18 | 290 | 120 | 390 | 0–4 |
| Hard | 15 → 15 | 140 | 76 | 236 | 0–3 |

Die Fund-ID beginnt jeweils mit `swiss09/`. Rang 0 bezeichnet die zwei Depots mit je drei Beständen. Die Seiten geben freie Standpunkte mit erfolgreicher Reichweiten- und Sichtprobe in 1,32 m Abstand an. N entspricht −z, E entspricht +x, S entspricht +z und W entspricht −x. Die Ergebnisse stimmen für alle Profile überein, in denen der jeweilige Fund vorkommt.

| ID nach `swiss09/` | Art | Rang | Zugang | Ablage | Seiten vorher → nachher |
|---|---|---:|---|---|---|
| `Talstation/hp` | set | 0 | beide Talwege | Aufsichtsschrank | NESW → S |
| `Talstation/armor` | ersatz | 0 | beide Talwege | Personalbank | NESW → NES |
| `Talstation/ammo` | mittel | 0 | beide Talwege | Wachtisch | NESW → NSW |
| `Empfang/hp` | koffer | 0 | Empfang | Gepäckbank | NESW → ES |
| `Empfang/armor` | weste | 0 | Empfang | Gepäckbank | NESW → S |
| `Empfang/ammo` | gross | 0 | Empfang | Gepäckwagen | NESW → S |
| `Skiverleih/hp` | verband | 1 | Verleih und Hof | Erste-Hilfe-Fach | NESW → W |
| `Gasthaus/hp` | verband | 2 | Gasthaus und Hof | Serviceablage beim Tresen | NESW → S |
| `Hotelbar/hp` | set | 3 | Bar | Serviceablage | NESW → S |
| `Bergrettung/hp` | station | 4 | Rundgang | Instrumentenwagen | NESW → NSW |
| `Bergstation/hp` | verband | 5 | beide Bergwege | Erste-Hilfe-Fach | NESW → S |
| `Bergstation/armor` | platte | 1 | beide Bergwege | Materialspind | NESW → S |
| `Hotelbar/armor` | platte | 2 | Bar | Materialspind | NESW → W |
| `Dachtreppe/armor` | ersatz | 3 | innen | Materialspind | NESW → S |
| `Garderobe/armor` | weste | 4 | Frühstück | Materialspind | NESW → E |
| `Skiverleih/armor` | platte | 5 | Verleih und Hof | Materialspind | NESW → E |
| `Gasthaus/ammo` | klein | 1 | Gasthaus und Hof | Wachtasche | NESW → ESW |
| `Dachgarten/ammo` | klein | 2 | aussen | Gerätekiste mit Vordach | NESW → NEW |
| `Dachtreppe/ammo` | mittel | 3 | innen | Werkbank | NESW → ESW |
| `Skikeller/ammo` | mittel | 4 | Verleih und Hof | Werkbank | NESW → ES |
| `Bergstation/ammo` | klein | 5 | beide Bergwege | Werkbank | NESW → NSW |

Bei allen 54 Einzelprüfungen gelang der Weg vom Raumanker zur Vorderseite und zurück mit der regulären Kollisionsprüfung. Die Standprobe auf der Auflage gelang. Von der Vorderseite liess sich der Vorrat fokussieren und entnehmen. Die Gegenproben an der Rückwand, unter dem Boden und im Gondelsitz blieben ohne Zugriff. Auf beiden Dorfwegen gibt es in jedem Profil einen Verband, auf beiden Dachwegen Munition.

Der Altvergleich entnahm in jeder Schwierigkeit Vorräte an allen damaligen Fundorten und lud den resultierenden gültigen Stand in der neuen Karte. Restmengen und Waffen blieben gleich. Nach vollständigem Verbrauch der Talstationsmunition, Speichern, Tod und Wiederaufnahme liess sich dieselbe Munition kein zweites Mal nehmen.

### Offener Punkt bei den Waffen

Im Pistenwerk und Trockenraum gibt es **keine zusätzlichen spielbaren Waffen**. Der reguläre Startbestand belegt die drei Plätze mit Pistole, MP5 und SG550. Der isolierte Test prüft die Walze 12 (`pump`, 5 + 15) und die Mini-Uzi (`uzi`, 32 + 96) mit temporären Testobjekten. Auch nach Weggehen und Rückkehr blieb die Waffe liegen. Bei einem eigens freigemachten Platz nahm Martin sie mit der Taste F auf. Bei voller Belegung zeigte das Spiel zuerst den Tausch gegen die MP5 an und führte ihn erst auf Tastendruck aus.

Bereits ein zusätzliches Objekt in `s.items` vor der Aufnahme führt bei `lesen()` zu `null` und bei `schreibe()` zu `false`. Nach dem Tod blieb der letzte gültige Stand erhalten. `swiss-einsatz.js` (`vorbereiten`) und `pickups.js` (`update`) binden lose Fundwaffen nur für Zürich ein. `save.js` (`pruefeSwissBestand`, `inventory`) verlangt für diese Mission null freie Fundobjekte und den bisherigen Gesamtbestand. Die gemeinsamen Funktionen blieben unverändert. Lauf C belegt die Umwege zu beiden Räumen. Den Tausch und die Speichergrenze belegt ausschliesslich der isolierte Test.

### Ausgeführte Prüfungen vom Repository-Stamm

Die folgenden Aufrufe endeten jeweils mit Status 0. Der erste Befehl verwendet die vor dem Umbau gesicherte Kopie. Ohne Pfad prüft er den neuen Bestand allein.

```powershell
node fehldruck/tests/oberalp-funde.mjs ..\spasswebsite-oberalp-10-vorher\fehldruck
node fehldruck/tests/oberalp-fundwaffen.mjs
node fehldruck/tests/oberalp-wege.mjs F,A
node fehldruck/tests/oberalp-wege.mjs D,C
node fehldruck/tests/oberalp-wege.mjs E,B
```

## Flug über die beiden Gebirgsschultern bis Schattenried

Als Vorbild für die Abfolge enger Flanken und offener Wiesen diente die [Haslital-Route von Schweiz Tourismus](https://www.myswitzerland.com/de/erlebnisse/route/haslital-route/). Der schräge Riegel am Talrand nimmt das Motiv des [Einschnitts zwischen Meiringen und Innertkirchen](https://haslital.swiss/de/map/detail/aareschlucht-44f3a0f8-8bc5-430e-bb18-6ea861911a48.html) auf. Die Distanzen, der Verlauf der Aare, die Höfe und der Flugplatz sind für das Spiel frei angeordnet. Der Heli bleibt über offenem Gelände. Die Talsohle trägt gedämpfte Winterfarben, die Hallen stehen im Schatten. Die letzte Abdunklung erfolgt mit dem Kapitelwechsel.

- `swiss-oberalp-flug.js` baut in `gelaende`, `kamm` und `pisten` den Sattel, die beiden Spuren und die offene Raupenhalle. `haslital` verwendet die gemeinsame Linie `aare` für Wasser, Kies, Dämme, Äcker, Hofwege und Strassenbrücke. `schattenried` trennt Reservefläche und Endlandung. Die Nummer hängt an der Hallenfront.
- `swiss-oberalp.js → oberalpPlan` ruft `oberalpGrat` auf. Vier unveränderte `sflug`-Hüllen tragen je 41 abgestufte Rippen in `b.innen`. `space.js → wall` nutzt diese vorhandene Detailprüfung. Die sichtbaren Felsflächen werden aus denselben Grenzen berechnet.
- Die gemeinsame runde Wegkappe ragte an der abfallenden Spur im ersten Entwurf bei 74,14 s um 22,9 cm über die erste Kettenprobe. `e.nurWeg` unterdrückt für diese Pisten den gemeinsamen Belag. Der Ortsbau zeichnet das Gefälle mit schmalem Abschluss. Strecken, Wegdecken für Treffer, Gegnerbewegung, Sitz, Tempo, Waffen und Ausstieg bleiben unverändert.

### Messverfahren und Flugraum

`node fehldruck/tests/oberalp-flug.mjs` startet isoliert an der Heli-Einstiegstür auf Normal mit aktiver KI. Einstieg, 120-Hz-Takte, Schwenken, Landung und Ausstieg laufen über `step`. Nach 40 s wird jeder Flug durch `lesen` wieder aufgenommen, Fahrt und Konvoi werden mit dem gespeicherten Zustand verglichen. Für die alte Kurve wird am Start ein früheres Datenformat ohne `tief` und `lafette` erzeugt und regulär validiert. Ein historischer Originalstand aus der Zeit vor der Umrüstung lag für diesen Versuch nicht vor. Es gibt keine zusätzliche Profilwahl.

| Probe | Tiefflug | Alte Kurve |
| --- | ---: | ---: |
| Fahrt ab Zustand `fahrt` bis `halt` | 156,10 s · 3311,77 m | 179,14 s · 3811,78 m |
| Geometrieproben im Flug, jeweils alle 50 ms | 84 294 | 96 741 |
| Erkannte Durchdringungen | 0 | 0 |
| Kleinste Höhe über der Kulisse an Rumpf / Kufen | 5,19 / 4,46 m | 7,15 / 6,53 m |
| Hauptrotor / Heckrotor | 7,76 / 7,10 m | 9,80 / 8,78 m |
| Sitzkamera / Mündung | 6,16 / 6,47 m | 8,54 / 7,99 m |
| Kleinster horizontaler Abstand der Raupenmitten | 274,75 m | 254,01 m |
| Grösster Betrag der Höhendifferenz an den beiden Kettenmitten | 0,19 m | 0,20 m |

Die Mindesthöhen gelten ab 15 m Flugstrecke bis 18 m vor der Landung. Die Kontaktprüfung umfasst auch Abheben und Aufsetzen. Pro Takt der Messung prüfen 27 vertikale Strahlen die tatsächlichen Three.js-Dreiecke unter den mit Roll- und Nickwinkel transformierten Kontrollpunkten. Die Messung benutzt den Szenengraphen mit Canvas-Ersatz unter Node. Sie kann Kontakte zwischen Stichproben oder an anderen Modellteilen übersehen. Auf der Mittellinie der Aare blieben 963 Proben im Abstand von 2 m ausserhalb der Brücke frei. 492 Strahlen auf die Stirnseiten und die Oberkante der Felsrippen trafen die sichtbare Fläche und die Schussgeometrie mit weniger als 1 cm Unterschied.

### Zeitfenster am Seitengeschütz

Abtastung alle 0,1 s ab Beginn der Fahrt. Zeiten in Sekunden einschliesslich des ersten und letzten erkannten Takts, Einzelwerte entsprechen 0,1 s. Gemessen wurde aus `fahrtBlick` bei 16:9 mit aktuellen Schwenkgrenzen, vertikalem Sichtfeld, Rollwinkel, Sicht auf den Fahrzeugrumpf, Eigenverdeckung am tatsächlichen Helimodell, Landschaft und freier Linie von der Mündung. 282 m ist die Vergleichsgrenze aus `tests/swiss-fahrer.mjs`. Die Fenster hängen von der Blickführung ab und garantieren keinen Treffer gegen ein bewegtes Ziel.

| Flug | Ziel | Im Bild und erreichbar | Summe |
| --- | --- | --- | ---: |
| Regulär | Leitung | 4,4–25,8 / 32,6–68,0 / 68,2–69,3 | 58,2 |
| Regulär | Raupe 2 | 56,7–58,9 / 69,2–91,7 | 24,9 |
| Regulär | Raupe 1 | 101,5–112,8 | 11,4 |
| Regulär | R3 | 92,2–107,6 / 113,2–154,9 / 155,1–156,0 | 58,3 |
| Früher Abschuss | Leitung | 4,4–5,3 | 1,0 |
| Früher Abschuss | Raupe 2 | 57,3–91,7 | 34,5 |
| Früher Abschuss | Raupe 1 | 101,5–112,8 | 11,4 |
| Früher Abschuss | R3 | 40,2–46,4 / 52,6–53,4 / 76,4–80,7 / 91,9–102,9 / 110,2–154,9 / 155,1–156,0 | 68,5 |
| Altflug | Leitung | 6,2–13,9 / 21,8–28,2 / 36,3–75,5 / 173,3–173,8 / 174,0 | 54,3 |
| Altflug | Raupe 2 | 85,2–99,1 | 14,0 |
| Altflug | Raupe 1 | 115,1–137,8 / 138,7–140,5 / 165,2–174,0 / 177,1–179,1 | 35,7 |
| Altflug | R3 | 137,5–145,9 / 167,5 | 8,6 |

Der Grat verdeckte die Leitung im Tiefflug für 6,7 s, im Altflug für 3,6 s. Weitere Lücken ergaben sich aus Entfernung, Anschlag und Blickwechsel. Die eigene Kabine verdeckte Leitung und R3 vereinzelt für einen Takt. Die zusätzliche Kulisse sperrte im geprüften Blickverlauf keines der verbleibenden Fenster. Bei frühem Abschuss vor x 910 meldete `suchkegel` die Suchlampe bei 15,2–18,6 / 23,2–30,1 / 39,6 s. Diese 10,6 s folgen den separaten Regeln des Suchlichts. `node fehldruck/tests/swiss-heliflug.mjs --kurz` bestätigte zusätzlich einen tatsächlichen Treffer im Suchflug aus 924 m Entfernung.

`node fehldruck/tests/oberalp-flugbilder.mjs <Bildstände>` erzeugt validierte Zustände ohne Schuss für den Grat bei 19 / 29 / 35 s, beide Raupen bei 85,1 / 108,9 s und R3 bei 138 s. Eine zweite Eingabefolge hält den hinteren Anschlag mit 31°-Bordoptik für den Rückblick bei 25,5 s. Direkt nach dem Start begrenzt der eigene Türrahmen den Blick aufs Dach.

### Rotorkreise auf dem Sonnrain

`node fehldruck/tests/oberalp-rotoren.mjs` hat beide Originalmodelle aus `swiss-cockpit-modelle.js → heli` über die ersten zehn Sekunden ab Eingang an der Kameratür in 1 201 Zuständen mit 120 Hz vermessen. Die Hauptrotoren haben einschliesslich der Blattspitzen je 5,859 m Radius und 11,718 m Durchmesser. Zwischen den umschliessenden Rotorkugeln lagen zu Beginn 7,303 m. Der kleinste freie Abstand betrug 4,125 m nach 3,617 s. Die tiefsten gemessenen Rotorpunkte lagen bei beiden Maschinen mindestens 3,44 m über der Ebene y 144. Gegenüber den Kollisionskörpern von Windmast, Deckrand und Gepäckwagen blieben konservativ mindestens 3,27 m beim Kameraheli und 6,54 m bei der Leitung. Die Probe untersucht die Hauptrotoren und die genannten Einbauten.

**Abweichung beim Grundlack.** Das instanzierte untere Rumpfblech des Kamerahelis ist elfenbeinfarben (`#fffcec`), das der Leitung dunkelbraun (`#342f2c`). Die gemeinsame Modellfunktion legt diese Farben fahrzeugabhängig fest. Die gewünschte Angleichung bleibt offen, da der Auftrag Änderungen am gemeinsamen Helikoptermodell ausschliesst.

## Abnahme im Browser und Regressionen

### Eingaben und Bildzeiten

Windows, Chrome 159.0.8154.108 über Playwright. ANGLE meldete AMD Radeon 740M Graphics, Direct3D 11 und Treiber 32.0.22042.8003. Das Desktopfenster hatte 1280 × 720 Pixel, der emulierte Touch-Bildschirm 844 × 390. Alle drei Varianten stiegen in beide Fahrzeuge ein, bewegten Martin in der Gondel, wechselten am Geschütz die Munition, schwenkten, zoomten und lösten je mindestens einen Schuss aus. Pause hielt die Spielzeit an, nach Rückkehr lief sie weiter.

| Eingabe | Nachweis | Grenzen |
|---|---|---|
| Maus und Tastatur | Playwright-Tasten und Mausereignisse in Chrome, F, B, rechte und linke Maustaste | Automatisiert, keine manuelle Spielrunde |
| Touch | Touchscreen im Browserkontext, Wischen und Antippen der Spieltasten | Kein physisches Mobilgerät |
| Controller | Virtuelles Gamepad aus `tests/bedienung7.py`, Analogachsen, Tasten und Trigger | Kein Hardware-Pad. Pause und Rückkehr hier über Escape. |

Der Browserlauf setzt je einen Teststand an der Einstiegstür auf. Der Einstieg selbst läuft über die Bedienung. Die sechs vollständigen Wege wurden separat mit dem Testspieler geprüft.

Die feste Bildserie verwendete pro Perspektive vier Aufwärmbilder und 30 Intervalle mit `render` und `requestAnimationFrame`. Median, 95. Perzentil und Maximum stehen in Millisekunden. Gemessen ist die Wiederholung der Szene am gespeicherten Zeitpunkt. Die Messung enthält Browser- und Wartezeit. Sie erlaubt keine Aussage über eine garantierte Bildrate während des gesamten Gefechts.

| Perspektive | Vorher, Median / P95 / Max | Nachher, Median / P95 / Max | Zeichenaufrufe vorher → nachher |
|---|---|---|---:|
| Gondelmitte | 16,6 / 18,7 / 18,8 | 16,6 / 25,0 / 38,0 | 53 → 67 |
| Glasgang | 16,7 / 19,7 / 20,1 | 17,8 / 30,3 / 66,9 | 495 → 485 |
| Abflug | 16,7 / 22,4 / 23,6 | 16,6 / 21,8 / 23,0 | 304 → 289 |
| Talkehre | 16,7 / 21,1 / 30,3 | 16,6 / 18,3 / 18,9 | 130 → 199 |

Auffällig war ein langes Einzelbild beim Glasgang. Im selben Zeitraum liefen weitere Tests und eine Videoaufzeichnung. Der Anteil der Karte an dieser Spitze ist damit ungeklärt. Eine zweite Messung nach Abschluss der anderen Läufe ergab am Glasgang höchstens **17,6 ms**. Der Aussetzer liess sich dabei nicht wiederholen. Beim Abflug gab es einmal 33,6 ms.

| Wiederholung ohne Film | Vorher, Median / P95 / Max | Nachher, Median / P95 / Max |
|---|---:|---:|
| Gondelmitte | 16,6 / 16,9 / 17,0 | 16,7 / 17,0 / 17,5 |
| Glasgang | 16,7 / 16,9 / 16,9 | 16,6 / 17,3 / 17,6 |
| Abflug | 16,7 / 17,1 / 21,2 | 16,7 / 19,3 / 33,6 |
| Talkehre | 16,7 / 19,2 / 22,0 | 16,7 / 16,8 / 16,9 |

Die Südflanke und das Fluggelände teilen sich ein statisches Dreiecksnetz. Bei der letzten Änderung der Ostflanke am Helideck zeigte der Flugtest zunächst Kontakte mit einer zu hohen Felsgruppe. Nach Absenken der Gruppe bestätigte die erneute Prüfung beide Profile ohne Durchdringung.

### Reproduktion

Der gesicherte Ordner `$alt` enthält die unveränderte Spieldateistruktur des Ausgangscommits. Für eine unabhängige Wiederholung kann er auf eine eigene Kopie von `fehldruck/` dieses Commits zeigen. `$bilder` liegt ausserhalb der versionierten Dateien. Die JSON-Zustände enthalten nur den isolierten Testlauf. Die Browserprüfung braucht lokales Chrome, Playwright für Node oder dessen Python-Paket und für die Filmaufnahme FFmpeg mit MJPEG und VP8. Die Instrumentierung des lokalen Servers wird ausschliesslich bei der Antwort auf `main.js` eingefügt.

```powershell
$alt = "$env:TEMP\spasswebsite-oberalp-10-vorher\fehldruck"
$bilder = "$env:TEMP\spasswebsite-oberalp-10-vorher\bilder"
node fehldruck/tests/oberalp-bestand.mjs $alt $bilder
node fehldruck/tests/oberalp-dorf.mjs $alt
node fehldruck/tests/oberalp-seilraum.mjs $alt
node fehldruck/tests/oberalp-seilraum.mjs
node fehldruck/tests/oberalp-gondel.mjs $bilder
node fehldruck/tests/oberalp-dach.mjs $bilder
node fehldruck/tests/oberalp-ton.mjs
node fehldruck/tests/oberalp-funde.mjs $alt
node fehldruck/tests/oberalp-fundwaffen.mjs
node fehldruck/tests/oberalp-wege.mjs A,B,C,D,E,F
node fehldruck/tests/oberalp-wege.mjs F
node fehldruck/tests/oberalp-flug.mjs
node fehldruck/tests/oberalp-rotoren.mjs
node fehldruck/tests/oberalp-flugbilder.mjs $bilder
$env:OBERALP_PORT = '8226'
node fehldruck/tests/oberalp-bild.mjs bedienung fehldruck $bilder
$env:OBERALP_FFMPEG = "$env:LOCALAPPDATA\ms-playwright\ffmpeg-1011\ffmpeg-win64.exe"
node fehldruck/tests/oberalp-bild.mjs film fehldruck $bilder
node fehldruck/tests/oberalp-bild.mjs film fehldruck $bilder blick-grat
$env:OBERALP_PORT = '8246'
node fehldruck/tests/oberalp-bild.mjs vor $alt $bilder
node fehldruck/tests/oberalp-bild.mjs nach fehldruck $bilder
node fehldruck/tests/oberalp-bild.mjs vor $alt $bilder see bruecke abflug kehre
node fehldruck/tests/oberalp-bild.mjs nach fehldruck $bilder see bruecke abflug kehre
```

Die lokalen Tests sind bestanden. Bei `oberalp-fundwaffen` bedeutet Erfolg, dass die Ablehnung der beiden zusätzlichen Waffen reproduziert wurde. `oberalp-seilraum` protokolliert gemeinsame Modellkontakte getrennt von den Prüfungen des Fahrgastraums. `oberalp-rotoren` protokolliert die tatsächlichen Farben.

### Unveränderte globale Prüfungen

Alle folgenden Aufrufe endeten mit Exitcode 0. Der Runner gab für das Argument 9 durchgehend `swiss09` aus. Die örtlichen Tests prüfen zusätzlich den Namen und `n`. Es wurden weder globale Erwartungen geändert noch fremde Berichte geschrieben.

```powershell
node fehldruck/tests/swiss-weg.mjs 9 0,1 easy,normal,hard
node fehldruck/tests/swiss-welt.mjs
node fehldruck/tests/swiss-sicht.mjs
node fehldruck/tests/swiss-dienst-wege.mjs
node fehldruck/tests/swiss-verfolgung.mjs
node fehldruck/tests/swiss-fundorte.mjs
node fehldruck/tests/swiss-beute.mjs
node fehldruck/tests/swiss-fahrt.mjs
node fehldruck/tests/swiss-bord.mjs
node fehldruck/tests/swiss-heliflug.mjs
node fehldruck/tests/swiss-neuversuch.mjs
node fehldruck/tests/swiss-umbau.mjs
node fehldruck/tests/swiss-folge.mjs
git diff --check
git diff --cached --check
git status --short
```

| Standardweg im letzten Sechserlauf | Easy | Normal | Hard |
|---|---:|---:|---:|
| 0 · Verleih, Bar und Dachgarten | 351,03 s | 352,96 s | 352,02 s |
| 1 · Gasthaus und Innenweg | 352,89 s | 354,97 s | 353,01 s |

Die Standardwege verwenden andere Zwischenhalte als A und B. Die Dienstprüfung meldete erste Ankünfte von R1 / R2 / R3 nach 70,2 / 22,1 / 147,6 s. Die globale Flugprüfung erreichte die Landung auch ohne eigenen Schuss auf Easy und Hard. Die isolierten lokalen Tests ergänzen diese Ergebnisse um die tatsächlichen Kontakt- und Sichtproben.

## Kampagne und spätere Integration

`swiss-folge.mjs` durchlief die zwölf vorhandenen Kapitel einschliesslich **08 Réduit → 09 Weisser Tod → 10 Schwarzer Himmel**. Lauf F prüfte zusätzlich nach dem Bericht beide fortgesetzten Startpfade. `weiter()` und `naechste()` ergaben `swiss10`. Der geladene Spielstand begann am Waldrand bei −218 / −114 / 0 im ersten Abschnitt. Die Atlaszeit ist Tag II, 21.15 Uhr.

**Ausstehend mit Adlerauge** sind 09 → 10 → 11, die Freischaltungen, die Anzeige eines alten `swiss09`-Stands als Kapitel 10 und der erneute Nachweis des Nachtstarts am Waldrand im gemeinsamen Stand. Der hier geprüfte Atlas enthält Adlerauge noch nicht.

- Mit 08 die Atlasreihenfolge, IDs, Menütexte, Freischaltungen und Speicherstände prüfen. Die Identitäten `swiss08 → swiss09 → swiss10` müssen erhalten bleiben. Der Start des isolierten Testspielers mit Kapitel 9 bezieht sich auf den hier dokumentierten Stand.
- Mit 09 die Nachbarschaft der Fälle 8 und 9 in `swiss-plan.js` und `swiss-anbauten.js`, die Fundzeilen und Kabinentüren kontrollieren. `swiss-anbauten.js` blieb unverändert. Die beiden neuen Imports in Plan und Kulisse mit den anderen Kartenimports abgleichen.
- Mit 06 die gemeinsamen Heli-, Geschütz-, Sicht- und Speicherprüfungen wiederholen. `tiefflug`, Fahrt, Konvoi, Geschütz und globale Modelle sind unverändert. Die gemeinsame Tonmischung blieb unangetastet. Bei der Übernahme den einzelnen Tonzweig für 9 und die angrenzenden Einträge der Karten 8 und 10 im Fundplan vergleichen.

## Aufnahmen aus dem Spiel

**[Landung an der inneren Treppenwange · 2 s](previews/oberalp-10/film/sprung.webm)** · **[Bewegung in der Kabine · 4 s](previews/oberalp-10/film/see.webm)** · **[Seitensitz vor, am und hinter dem Grat · 17,33 s](previews/oberalp-10/film/blick-grat.webm)**

Die drei stummen VP8-WebM-Dateien zeigen zusammenhängende Spieltakte mit HUD, ohne Schnitte. Die Dateien wurden mit 60, 120 und 520 Bildern bei 1280 × 720 Pixeln dekodiert. Chrome zeichnet alle vier Physikschritte ein Bild auf. 30 Bilder entsprechen einer Sekunde Spielzeit. Die Aufnahmedauer auf dem Testrechner liegt darüber. Die erste Sequenz beginnt an der Treppenwange mit ruhender KI, die zweite in einem echten Fahrzustand, die dritte im Seitensitz nach dem Einstieg. Beim Sprung wurde die erste Landung nach 53 Takten gemessen. Beim Grat wechseln Verdeckung und erneute Sicht ohne Kamerasprung.

### Neuer Einstieg am Dorfplatz

![Neuer Start in Spielansicht](previews/oberalp-10/nach/neustart.jpg)

Die Bergstation liegt im schmalen Sichtfenster rechts der Käserei. Ihre Fenster sind aus der Startdistanz klein. Die Holzbeige im Vordergrund und der Kabinenrahmen beim Halt verdecken Teile der Sicht. Beim Rückblick aus dem Heli sind die Dachflächen und Stege zu erkennen. Den Wagen kann man in dieser Entfernung und bei dem Nebel nicht sicher identifizieren. Am ersten Grat bleibt die abgestufte Form der schussfesten Felsrippen sichtbar. In der letzten Anflugphase bleibt Tageslicht, die Nacht beginnt in «Schwarzer Himmel».

### Vergleich aus denselben Perspektiven

Die Bilder ohne Anzeige verwenden definierte Baukameras. Bilder mit Anzeige stammen aus dem Spiel, bei der Kabine teils mit gezielt eingestellter Blickrichtung. Der alte Platzstand und der neue Einstieg sind getrennt ausgewiesen. Für die zwei Fenster am Halt und die Bordoptik wurden identische, in echten Fahrten gewonnene Zustände in beiden Versionen dargestellt. Diese zusätzlichen Vergleichsbilder sind keine Behauptung über einen regulären Ladevorgang in der älteren Version. Alle 34 Kamerapositionen und Blickfelder stimmen paarweise überein. Beim Bild in der Gratmitte weicht der Nickwinkel um 0,011° ab. Die anderen 33 Rotationen stimmen vollständig überein.

| Blick | Vorher · cb77710 | Nachher · 8cc25b8 |
|---|---|---|
| Gesicherter Start am alten Blickpunkt | ![Gesicherter Start am alten Blickpunkt vor dem Umbau](previews/oberalp-10/vor/start.jpg) | ![Gesicherter Start am alten Blickpunkt nach dem Umbau](previews/oberalp-10/nach/start.jpg) |
| Dorfplatz | ![Dorfplatz vor dem Umbau](previews/oberalp-10/vor/platz.jpg) | ![Dorfplatz nach dem Umbau](previews/oberalp-10/nach/platz.jpg) |
| Hinterhof | ![Hinterhof vor dem Umbau](previews/oberalp-10/vor/hof.jpg) | ![Hinterhof nach dem Umbau](previews/oberalp-10/nach/hof.jpg) |
| Buskehre | ![Buskehre vor dem Umbau](previews/oberalp-10/vor/bus.jpg) | ![Buskehre nach dem Umbau](previews/oberalp-10/nach/bus.jpg) |
| Gasthauszugang | ![Gasthauszugang vor dem Umbau](previews/oberalp-10/vor/gasthaus.jpg) | ![Gasthauszugang nach dem Umbau](previews/oberalp-10/nach/gasthaus.jpg) |
| Skiverleih | ![Skiverleih vor dem Umbau](previews/oberalp-10/vor/verleih.jpg) | ![Skiverleih nach dem Umbau](previews/oberalp-10/nach/verleih.jpg) |
| Talperron | ![Talperron vor dem Umbau](previews/oberalp-10/vor/tal.jpg) | ![Talperron nach dem Umbau](previews/oberalp-10/nach/tal.jpg) |
| Rückblick im ersten Viertel | ![Rückblick im ersten Viertel vor dem Umbau](previews/oberalp-10/vor/viertel.jpg) | ![Rückblick im ersten Viertel nach dem Umbau](previews/oberalp-10/nach/viertel.jpg) |
| See, Leuchtturm und Bahn | ![See, Leuchtturm und Bahn vor dem Umbau](previews/oberalp-10/vor/see.jpg) | ![See, Leuchtturm und Bahn nach dem Umbau](previews/oberalp-10/nach/see.jpg) |
| Zufahrt zur Bergstation | ![Zufahrt zur Bergstation vor dem Umbau](previews/oberalp-10/vor/anreise.jpg) | ![Zufahrt zur Bergstation nach dem Umbau](previews/oberalp-10/nach/anreise.jpg) |
| Einfahrt auf Höhe der Schachtkante | ![Einfahrt auf Höhe der Schachtkante vor dem Umbau](previews/oberalp-10/vor/rotoren.jpg) | ![Einfahrt auf Höhe der Schachtkante nach dem Umbau](previews/oberalp-10/nach/rotoren.jpg) |
| Blickachse auf die Rotoren | ![Blickachse auf die Rotoren vor dem Umbau](previews/oberalp-10/vor/nordfenster.jpg) | ![Blickachse auf die Rotoren nach dem Umbau](previews/oberalp-10/nach/nordfenster.jpg) |
| Wagen vor dem Halt | ![Wagen vor dem Halt vor dem Umbau](previews/oberalp-10/vor/wagen.jpg) | ![Wagen vor dem Halt nach dem Umbau](previews/oberalp-10/nach/wagen.jpg) |
| Bergperron | ![Bergperron vor dem Umbau](previews/oberalp-10/vor/berg.jpg) | ![Bergperron nach dem Umbau](previews/oberalp-10/nach/berg.jpg) |
| Glasbrücke | ![Glasbrücke vor dem Umbau](previews/oberalp-10/vor/bruecke.jpg) | ![Glasbrücke nach dem Umbau](previews/oberalp-10/nach/bruecke.jpg) |
| Empfang aus dem Glasgang | ![Empfang aus dem Glasgang vor dem Umbau](previews/oberalp-10/vor/glasgang.jpg) | ![Empfang aus dem Glasgang nach dem Umbau](previews/oberalp-10/nach/glasgang.jpg) |
| Hotelbar | ![Hotelbar vor dem Umbau](previews/oberalp-10/vor/bar.jpg) | ![Hotelbar nach dem Umbau](previews/oberalp-10/nach/bar.jpg) |
| Suite | ![Suite vor dem Umbau](previews/oberalp-10/vor/suite.jpg) | ![Suite nach dem Umbau](previews/oberalp-10/nach/suite.jpg) |
| Terrasse und See | ![Terrasse und See vor dem Umbau](previews/oberalp-10/vor/terrasse.jpg) | ![Terrasse und See nach dem Umbau](previews/oberalp-10/nach/terrasse.jpg) |
| Innere Treppenwendung | ![Innere Treppenwendung vor dem Umbau](previews/oberalp-10/vor/innen.jpg) | ![Innere Treppenwendung nach dem Umbau](previews/oberalp-10/nach/innen.jpg) |
| Äussere Treppenwendung | ![Äussere Treppenwendung vor dem Umbau](previews/oberalp-10/vor/aussen.jpg) | ![Äussere Treppenwendung nach dem Umbau](previews/oberalp-10/nach/aussen.jpg) |
| Dachgarten | ![Dachgarten vor dem Umbau](previews/oberalp-10/vor/garten.jpg) | ![Dachgarten nach dem Umbau](previews/oberalp-10/nach/garten.jpg) |
| Helideck und Kameraplatz | ![Helideck und Kameraplatz vor dem Umbau](previews/oberalp-10/vor/deck.jpg) | ![Helideck und Kameraplatz nach dem Umbau](previews/oberalp-10/nach/deck.jpg) |
| Abflug | ![Abflug vor dem Umbau](previews/oberalp-10/vor/abflug.jpg) | ![Abflug nach dem Umbau](previews/oberalp-10/nach/abflug.jpg) |
| Rückblick aus der Bordoptik | ![Rückblick aus der Bordoptik vor dem Umbau](previews/oberalp-10/vor/dach.jpg) | ![Rückblick aus der Bordoptik nach dem Umbau](previews/oberalp-10/nach/dach.jpg) |
| Vor dem Grat · 19 s | ![Vor dem Grat · 19 s vor dem Umbau](previews/oberalp-10/vor/grat.jpg) | ![Vor dem Grat · 19 s nach dem Umbau](previews/oberalp-10/nach/grat.jpg) |
| Verdeckung · 29 s | ![Verdeckung · 29 s vor dem Umbau](previews/oberalp-10/vor/gratmitte.jpg) | ![Verdeckung · 29 s nach dem Umbau](previews/oberalp-10/nach/gratmitte.jpg) |
| Wieder frei · 35 s | ![Wieder frei · 35 s vor dem Umbau](previews/oberalp-10/vor/gratende.jpg) | ![Wieder frei · 35 s nach dem Umbau](previews/oberalp-10/nach/gratende.jpg) |
| Raupe 2 am Bogen | ![Raupe 2 am Bogen vor dem Umbau](previews/oberalp-10/vor/raupe2.jpg) | ![Raupe 2 am Bogen nach dem Umbau](previews/oberalp-10/nach/raupe2.jpg) |
| Raupe 1 vor dem Fluss | ![Raupe 1 vor dem Fluss vor dem Umbau](previews/oberalp-10/vor/raupe1.jpg) | ![Raupe 1 vor dem Fluss nach dem Umbau](previews/oberalp-10/nach/raupe1.jpg) |
| Tiefe Talkehre | ![Tiefe Talkehre vor dem Umbau](previews/oberalp-10/vor/kehre.jpg) | ![Tiefe Talkehre nach dem Umbau](previews/oberalp-10/nach/kehre.jpg) |
| Aare und Brücke | ![Aare und Brücke vor dem Umbau](previews/oberalp-10/vor/aare.jpg) | ![Aare und Brücke nach dem Umbau](previews/oberalp-10/nach/aare.jpg) |
| R3 im Anflug | ![R3 im Anflug vor dem Umbau](previews/oberalp-10/vor/r3.jpg) | ![R3 im Anflug nach dem Umbau](previews/oberalp-10/nach/r3.jpg) |
| Hangar und Flugplatzrand | ![Hangar und Flugplatzrand vor dem Umbau](previews/oberalp-10/vor/anflug.jpg) | ![Hangar und Flugplatzrand nach dem Umbau](previews/oberalp-10/nach/anflug.jpg) |
