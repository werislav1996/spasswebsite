# SWISSMAN 03 · Feindliche Übernahme

**Historischer Prüfstand.** Seit dem 23. Dezember gilt für Mission 03 die [Abnahme der Verfolgungsfahrt](SWISSMAN-MITTELLAND-VERFOLGUNG.md) mit neuen Strassen, Dachstationen, Besatzungen und erneuter Tunnelprobe.

**Einzelabnahme Mittelland · Tag II, 00.20 Uhr · 22. Dezember 2026**

Alle vier Kombinationen erreichen mit regulären Eingaben den Bericht mit sechs Abschnitten. Sowohl «Weiter» als auch der direkte Kapitelwechsel starten danach am Waldtor in 04. Ein enger Bremsversuch unmittelbar vor dem schwarzen Wagen kann die beiden Autos in der Röhre verkeilen. Die Reproduktion und die Grenzen der Abnahme stehen unten.

## Arbeitsstand und Verfahren

- Repository `werislav1996/spasswebsite`, eigener Worktree `spasswebsite-mittelland-03`, Branch `codex/swissman-level-03-mittelland`. Ausgangscommit **`7df27531db8c9d82750d2200b7fd6476bebbcb37`** (PR #19).
- Vor dem Schreiben wurden `git status --short`, `git branch --show-current`, `git rev-parse HEAD` und `git worktree list` geprüft. Der örtliche Hauptcheckout auf `eae0a05` enthielt fremde Änderungen. Der gemeinsame Ausgangspunkt von Zürich und Kloten entsprach dem lokalen `origin/main` und dem Referenzcommit. Der neue Worktree war sauber. Kein Branchwechsel in einem fremden Verzeichnis, kein Reset, Merge, Rebase oder Push.
- Abnahme ab `fehldruck/` mit Node 24.15.0. Die bestehende Gruppe `node tests/swiss-panzer.mjs auto` schreibt auf die Konsole. Sie lief vor dem Umbau und danach. Die vier Basisspiele für Fotos und die Altstände wurden zusätzlich mit dem unveränderten Code aus einem separaten Git-Archiv des Ausgangscommits wiederholt. Protokolle, Archiv und Taktdateien liegen ausserhalb des Repos. Chrome nutzte eigene temporäre Profile und ausschliesslich `127.0.0.1:8219`.
- Die Fahrten nutzen `spielen`, `steuern` und `step` mit 120 Hz. Keine Zuweisung von Spielerpositionen, Missionsflags oder Unverwundbarkeit für Durchläufe. Orts-, Standflächen- und Bildproben sind getrennt ausgewiesen. Es gab keinen manuellen Komplettdurchlauf durch einen Menschen.

## Vier Kombinationen auf Normal

Je Zelle mit zwei Streckenwerten steht der Flughafenwagen vor dem Werkstattwagen. Alle Zeiten sind Sekunden aktiver Spielzeit. Die Differenz bezieht sich auf den gesamten Durchlauf des Eingabespielers. Sie ist keine Zeitvorgabe.

| Erste und zweite Fahrt | Gesamt vorher | Gesamt nachher | Differenz | Fahrt 1 / 2, beide Stände | Längste Sichtpause 1 / 2, beide Stände | Abschluss nachher |
|---|---:|---:|---:|---:|---:|---|
| Tunnel · Landstrasse | 297,07 | 298,93 | +1,86 | 99,20 / 64,91 | 17,2 / 5,2 | 1–6, Bericht, 04 |
| Tunnel · Obstgarten | 294,47 | 296,33 | +1,86 | 99,20 / 62,31 | 17,2 / 19,2 | 1–6, Bericht, 04 |
| Ufer · Landstrasse | 300,09 | 299,67 | −0,42 | 101,19 / 64,91 | 9,6 / 5,1 | 1–6, Bericht, 04 |
| Ufer · Obstgarten | 297,49 | 297,07 | −0,42 | 101,19 / 62,31 | 9,6 / 19,2 | 1–6, Bericht, 04 |

Die Basis erreichte ebenfalls viermal Phase 1–6 und den Bericht. Die Fahrzeiten blieben gleich. Die Zeitdifferenz fällt im Fussabschnitt an. Gemäss `swiss-panzer.mjs` zählt Sichtkontakt mit einem der relevanten Wagen im freien Kamerabild bis 240 m, abgetastet alle 0,1 s einschliesslich der Lücken am Anfang und Ende. Diese Messung beschreibt die Sichtprüfung des Spiels. Sie erfasst keine rein gezeichneten Bäume oder den persönlichen Eindruck der Lesbarkeit. Die grösste Blindstrecke beträgt auf dem Obstweg 564,48 m.

**Beide Wagen und Ausstiege.** Vorher und nachher verblieben in allen vier Normalfahrten 332,44 von 340 und 340 von 340 Trefferpunkten. Die Positionen von Martin nach dem Aussteigen blieben auf zwei Dezimalstellen gleich. In Kartenkoordinaten (x, y, z) waren es beim Tunnelweg (2715,85 / 0 / −1,65), beim Uferweg (2715,84 / 0 / −1,65) und am Waldweg immer (4729,84 / 4 / 62,70). Der Nachtest prüft beide Wagen als abgestellt, den freien Sitz und den Abschluss jeder Abschnittszeile.

| Phasenbeginn nach Umbau | Parkrampe | Tunnelportal | Rasthof | Servicehalle | Werkhof | Waldrand |
|---|---:|---:|---:|---:|---:|---:|
| Tunnel, beide Folgewege | 0 | 43,82 | 97,51 | 123,88 | 189,28 | 240,62 |
| Ufer, beide Folgewege | 0 | 31,34 | 99,51 | 126,13 | 189,95 | 241,36 |

Die zweite Phase behält auf dem Uferweg den internen Namen «Tunnelportal». Der reguläre Wechsel wird in `mittelland-fahrt.mjs` mit `lauf().ziel`, `naechste` und einem erneuten `weiter` geprüft. Beide Starts von `swiss04` müssen innerhalb von 1 cm des Waldtor-Ankers liegen.

## Strecke und Orientierung

1. **Parkrampe und erste Wahl.** Hinter dem Wagen liegen die letzten beleuchteten Tore. Auf die A51-Tafel Zürich-Nord und Luzern folgt die grün-blaue Vorankündigung. Links steigt die A4 über Lärmschutz und Viadukt an, rechts führt die Uferstrasse bergab. Gubrist, Limmattal und Westumfahrung sind in einer Folge aus verdichteten Spuren, Wänden und offener Brücke zusammengezogen. Die [Nordumfahrung des ASTRA](https://www.astra.admin.ch/de/a1-ausbau-nordumfahrung-zuerich-de) dient als räumliche Referenz.
2. **Ein Haupttunnel.** Die Höhen der Anschlüsse betragen am Viadukt 12 m, am Portal 10 m und an der Galerie 7 m. Der Portalname Islisberg orientiert sich an der [A4 im Knonauer Amt](https://www.zh.ch/de/news-uebersicht/medienmitteilungen/2009/09/243.html). Decke, Randstreifen und Leuchten folgen beiden Gefällen. Die Helligkeitsstaffelung entsteht durch die Anordnung der Leuchten. Die Einfädelspur von R1 mündet auf die vorhandene Viaduktdecke. Der kurze letzte Anschluss bleibt im Weggraphen, damit keine zweite Strasse mit Pfosten auf der Spur entsteht.
3. **Uferweg.** Auf der rechten Seite liegt ein fiktiver Weiher mit Damm, Schilf und niedriger, dem Knick folgender Sicherung. Auf der Hangseite wechseln Feldzufahrten und kurze Mauern. Die schmaler gezeichnete Fahrbahn und die Kehrung nutzen die bestehenden Achsen. Die Geschwindigkeit bleibt frei wählbar. Beide Zufahrten treffen bei `Uferstrasse` auf Höhe 0 zusammen.
4. **Rasthof und Gewerbe.** Der auf zwei Kernen ruhende Querbau über dem Vorplatz orientiert sich an der [Balkenraststätte im Knonauer Amt](https://www.baublatt.ch/baupraxis/wanderziel-autobahnraststaette-am-rand-vom-asphaltband-34518). Die Werkstatt ist fiktiv. Der bestehende Reisebus R2 bleibt stehen. Innenlicht, Gepäckklappe und kurz auslaufender Wischer folgen diesem Fahrzeug. Es gibt keine weitere Konvoispur.
5. **Zweite Wahl.** Der Sprung über Cham und Rütihof ist im Wegweiser zur [A4 Richtung Küssnacht](https://www.astra.admin.ch/de/a4-ruetihof-kuessnacht) verdichtet. Auf der direkten Strecke folgen Milchannahme, Merlischachen, Gasthof, Brunnen und Bushalt. Der zweite Ast führt zwischen Baumreihen an der Mosterei und der Verladerampe vorbei. Beide treffen ohne Höhensprung an der Feldkurve auf 4 m zusammen. Der grosse See öffnet sich erst hier im Raum [Küssnacht–Merlischachen–Meggen](https://www.luzern.com/de/tour/kuessnacht-luzern). Die acht Eckpunkte beider Wasserflächen liegen links der Fahrtrichtung auf beiden geprüften Abschnitten. Hinter dem Waldweg nehmen Laternen und Mauerpfeiler das Waldtor auf. Die Villa selbst bleibt unverändert.

Die öffentlichen Quellen dienen der geografischen Reihenfolge und den Formen. Die verkürzte Strecke hat keine realen Kilometerangaben. Alle Modelle nutzen die vorhandenen Erzeuger des Spiels.

## Wege zu Fuss, Fahrzeuge und Abweichungen

**Rasthof.** Die elf Atlasflächen `a` bis `k` und die acht Türpaare bleiben bestehen. `Tankstelle` verweist auf die Parkfelder, `Rasthof` auf den Windfang und `Reisebus` auf die Busbucht. In den beiden regulären Guides wurden folgende Wege gespielt.

| Weg | Verbindungen im Erdgeschoss | Weiter zum Werkhof |
|---|---|---|
| Direkt | Parkfelder – Windfang – Gastraum offen (`ab bf`), Tür zum Lieferflur (`fj`), offen zum Lieferhof (`jk`) | Hebebühnen, Servicehalle, Waschplatz, Anlieferung, Tor |
| Seitlich | Parkfelder – Busbucht offen (`ae`), Türen zum Gastraum und zur Küche (`ef fg`), offen zum Lieferhof (`gk`) | Reifendienst, Werkgrube, Waschplatz, Anlieferung, Tor |

Am Windfang kennt der Atlas offene Durchgänge und eine Tür zum Café (`bc`). Ein gegeneinander öffnendes Türpaar ist hier nicht angelegt. Café–WC, Küche–Lieferflur sowie der Abstecher über Leergut ins Schichtbüro behalten ihre Türen. Der Bus steht neben dem Zugang. Querbau und Vordach machen keine weitere Etage zur Pflicht.

**Werkstatt.** In der 47 × 33 × 8 m grossen Halle liegt eine 24 m lange Galerie auf 3,60 m Höhe. Beide Treppen wurden hin und zurück begangen. An 94 Stellen wurden Boden, Stehhöhe und die Deckenunterseite geprüft. Der Brückenkran läuft bei z = 7,50 und damit 3,10 m neben der Brüstung. Gerade und schräge Sprünge an Torzarge, Werkbank, Reifen, Treppe, Geländerende und Längsseite erlaubten nach der Landung wieder mindestens 32 cm Bewegung. Vier weitere gerade und schräge Sprünge an beiden Rändern der Werkgrube waren frei. Insgesamt wurden 16 Sprünge geprüft. Zusätzliche Querwege führten über die Parkfelder zur Busbucht, durch den Werkhof und quer zum Waschplatz. Beim ersten Versuch führte die Testlinie am Parkplatz direkt durch die vorhandene Requisite bei (2727,80 / 0 / −3,21). Auf dem freien Streifen bei z = −2,12 gelang die Querung. Die Werkgrube hat einen begehbaren Rost. Der Waschplatz nutzt bündige Rinnen und gerichtete Glanzstreifen. Eine einzelne Arbeitsleuchte markiert den Werkstattwagen bei der offenen Bucht.

**Fahrzeugtests.** Der Testfahrer betätigt auch in den Sonderfällen nur die normalen Eingaben.

- Drei Parkwinkel (−0,21 / 0 / +0,21 rad) am Rasthof. Martin stieg jeweils links aus, ging hinter dem Auto herum und stieg rechts wieder ein. Die schrägen Haltepositionen lagen bei x = 2713,94 und z = ±2,52. Es wurde kein rechter Ausstieg erzwungen.
- Falscher Ast bis (409,76 / 3,80 / −40,39), rückwärts bis (344,77 / 3,41 / −45,22), weiter in Phase 1, anschliessend durch den Tunnel. Regulärer Ausstieg nach 2954,85 m.
- Acht seitliche Fahrten mit 21 m/s Solltempo und ±2,40 m Zielversatz auf den vier Ästen. Der reale Versatz schwankt beim Lenken. Kein registrierter Stoss. Die mittigen Fahrten enthält die Hauptmatrix.
- Der statische Test tastet alle vier Fahrzeugecken im Abstand von höchstens 0,50 m ab. Auf der ersten Fahrt wurden 22 628 Eckpunkte für die Hauptstrecke, 23 088 am Ufer, 1672 für R1, 19 532 für den Verfolger und 21 064 für die Kolonne geprüft. Auf der zweiten Fahrt waren es 41 756 einschliesslich Vorhut und letztem Kolonnenabschnitt. Kein Ausfall der Aufstandsfläche. Die zusätzliche geometrische Hüllprüfung erfasst die neu gesetzten Bauteile, keine vollständige Pixelprüfung aller Blickwinkel. `swiss-strassen.mjs` meldete für 03 bei 76 764 Proben keinen Blockadekandidaten.
- Umfahrung zu Fuss über Aussenring und Nordtor. Phase 3 begann bei x = 2695,90, Phase 4 bei (2865,02 / 0 / −66,83), Phase 5 erst bei (2999,83 / 0 / −33,49). Alle sechs Zeilen wurden gefüllt, danach 04. Der Phasensprung beim Betreten der alten Umfahrung tritt im Nachtest nicht mehr auf.
- **Langsam und ausser Sicht.** Leicht, Ufer und Obstgarten, Solltempo 18 m/s. Halt an der Steigung bei (232,14 / 1,54 / −20,35), aussteigen, warten, einsteigen, 5,24 m zurücksetzen und erneut anfahren. Der schwarze Wagen war während der ersten Fahrt insgesamt 113,78 s mehr als 414 m voraus. Er erreichte (3286 / 1,94 / −46), die Besatzung stieg aus. 399,96 s bis zum Bericht, dann 04. Das ist die reguläre Variante des Entkommens. `weiter` ist bei `kolonne` in 03 falsch. `swiss-konvoi.js` setzt daher beim Streckenende kein `escaped`. Dieses Flag wurde nicht künstlich ausgelöst.
- **Früh gestoppt.** Normal, 35 m/s beim Überholen, Bremsen ab x = 1392. Martin hielt bei (1426,76 / 9,35 / 142,71). Der schwarze Wagen hielt nach 589,90 m bei (1422,48 / 9,36 / 140,71). Beide Insassen stiegen aus. Nach Wiedereinstieg, zweiter Fahrt und Waldweg gab es weiterhin genau dasselbe Kolonnenobjekt am selben Streckenmeter. 298,64 s, dann 04.

### Offener gemeinsamer Fehler für die Bewegungs- und Fahrzeugprüfung

`node tests/mittelland-fahrt-kanten.mjs blockade` ist eine Reproduktion. Ein Exitcode 0 bedeutet hier nur, dass die Beobachtung ausgegeben wurde. Derselbe Test wurde zusätzlich über die Standardeingabe von Node im Verzeichnis `tests/` des unveränderten Basisarchivs ausgeführt. Die Positionen, der Abstand und der Fahrweg von 0 m stimmen auf beiden Ständen überein.

1. Auf Normal mit 35 m/s in die Röhre fahren, die Kolonne überholen und ab x = 1366 auf die um 3,85 m in z versetzte Linie `42 + (x − 1200) × 149 / 350 + 3,85` steuern. Bereits ab x = 1372 bremsen. Zwei Sekunden stehen bleiben.
2. Der Flughafenwagen steht bei (1406,24 / 9,41 / 133,67), der schwarze Wagen bei (1403,04 / 9,42 / 132,44). Beide Fahrzeuge sind 4,70 m lang, der Mittenabstand beträgt nur 3,423 m. Nach je drei Sekunden Gas und Rückwärtsgang ist der Fahrweg unverändert, Modus `play`.
3. Suchanker für die gemeinsame Prüfung sind `swiss-fuhrpark.js::fuhrparkSperre` (besetzter Wagen ausgenommen), `swiss-konvoi.js::besetzt`, `gehindert` und `frei` (Nähe zur Wagenmitte und Standproben) sowie `swiss-strassenantrieb.js::durchfahrt` (Hülle und Ecken gegen den anderen Wagen). Die unterschiedlichen Prüfungen erklären die beobachtete Überlappung plausibel. Die beteiligten Körper sind `car1` und `swiss03/kolonne`, fern der Tunnelwand. Es wurde keine globale Kollisionsregel geändert. Das spätere Bremsmanöver oben und alle regulären Fahrten bleiben möglich.

**Sichtbare Kante am Tunnelausgang.** Im Rückblick bleibt der runde, waagrechte Abschluss am Punkt Galerie auf dem Gefälle sichtbar. Bei x = 1899,5 und z = 174,2 liefert `untergrund` noch 7 m, bei x = 1900 und z = 174 bereits 6,792 m. Auch dieser Übergang stammt aus der Basis. Die gemeinsame Darstellung sitzt in `swiss-kulisse.js::umfeld` bei der Schleife über `m.points`, die gerundete Aufstandsfläche in `swiss-karte.js::abschnitt` und `untergrund`. In mittiger, seitlicher und schneller Fahrt entstand dort keine Blockade. Für einen durchgehend geneigten Abschluss müssten Darstellung und Bodenberechnung zusammen geprüft werden.

## Vorräte, Speicherstände und Schwierigkeit

`mittelland-bestand.mjs` vergleicht alle Fundschlüssel, Arten, Ränge und Einzelmengen mit der Basis. Die Summen gelten für die normale Startausrüstung ohne Sonderregeln. Munitionsmengen hängen beim ersten Anbruch auch von der geführten Waffe ab.

| Stufe | Fundstellen | Heilung | Rüstung | Schuss | Erreichbarkeit und verbleibende Fahrzeugpunkte |
|---|---:|---:|---:|---:|---|
| Leicht | 21 | 355 | 144 | 605 | Langsamfahrt bis 04 · 334,96 / 340 |
| Normal | 18 | 290 | 120 | 390 | Vier Wege bis 04 · 332,44 / 340 |
| Schwer | 15 | 140 | 76 | 236 | Seitenweg bis 04 in 296,47 s · 328,24 / 335,80 |

- Der Verbandsfund liegt seitlich im Windfang. Weitere Ablagen verteilen sich unter anderem auf Gastraum, Küche, Büro, Lieferhof, Reifendienst, Werkgrube, Waschplatz, Ersatzteillager und Werkhof. Die drei Fächer der Servicehalle stehen bei x = 2816,64 auf 0,105 m Höhe, die Transportauflage im Lieferhof auf 0,14 m. Die gemeinsame Fundprobe prüfte Standfläche, Modellunterkante, greifbare Sichtlinie, Fokus und Entnahme an 675 Stellen über 36 Pläne. Diese punktuelle Prüfung setzt Testpositionen. Sie dient ausschliesslich der Objektprüfung.
- Aus einer erspielten Situation wurden in der Halle 120 Schuss manuell entnommen. Nach Laden und erneutem Greifen bei voller Reserve blieben 30. Im Werkhof wurden automatisch 30 aufgenommen, auch nach Laden ohne Verdopplung. Bei Posten 10 wurde die SG 550 gegen die Pumpgun getauscht, geladen, zurückgetauscht und erneut geladen. Waffen, Herkunft und Patronensumme aus Inventar und Bodenfund blieben erhalten.
- **Keine neu erzeugten Zusatzwaffen.** Für Büro und Ersatzteillager gibt es Munitionsfunde nach Schwierigkeitsstufe. `swiss-einsatz.js::vorbereiten` leert `s.items`. `m.guns` beschreibt die Startausrüstung. `beute.js::take` erwartet für `loot` eine vorhandene Gegnerablage, sonst einen Eintrag in `s.items`. `swiss-fundplan.js` bietet nur `hp`, `armor` und `ammo`. Für freie Waffenkoffer fehlt ein ortsgebundener, speicherbarer Waffenfund mit eigenem Schlüssel, Modell, Fokus und Tauschzustand. Die globale Logik blieb unverändert.
- **Alt und neu.** Je sieben Zustände wurden über den regulären Schreiber und getrennte Speicherprofile eingelesen, validiert, wieder gespeichert und fortgesetzt. Die fünf echten Speicherereignisse sind Phase 2, Phase 3, Landung `car1`, Phase 4 und Phase 5. Der letzte reguläre Punkt vor dem Wechsel liegt jetzt bei (2904,04 / 0 / 87,90). Unmittelbar vor dem Einsteigen und nach dem Anfahren gibt es keinen zusätzlichen automatischen Kontrollpunkt. Dafür wurden zwei ausdrücklich vom Test gespeicherte Momentaufnahmen bei x = 2999,46 und 3004,60 verwendet.
- Vergleich von Flotte, Schäden, Insassen, Türen, Waffen, Entnahmen, Phase und eindeutigen Fahrzeug-IDs. Auch die 7,56 Schadenspunkte und die alten Entnahmesummen 30 bzw. 39 blieben erhalten. Am geladenen Rasthof führte Untätigkeit nach 10,39 s und 33 gegnerischen Feuerereignissen zum Tod. Mit beiden Standgenerationen gelangen Wiederholen ab der Landung und Fortsetzen nach dem Wechsel bis zum Waldtor. Kein zusätzlicher Wagen, verschwundener Insasse oder zurückgesetzter Vorrat in diesen Proben.

## Eingaben, Bildzeiten und Ton

Im separaten Chrome-Profil wurden auf der Steigung mit dem Flughafenwagen Bremsen bis zum Stillstand, Rückblick ein und aus, Blickneigung, Anfahren und Lenken, erneutes Bremsen, Aussteigen, Wechsel von Waffenplatz 1 auf 2 und Wiedereinsteigen geprüft. Alle drei Eingabearten endeten in `car1`, Zustand `fahrt`. Playwright bediente Tastatur und Maus. Touch wurde über Chrome DevTools mit 844 × 390 emuliert, das Standard-Gamepad über `navigator.getGamepads` mit der vorhandenen Testbelegung. Ein physisches Telefon und ein physischer Controller wurden nicht geprüft.

| Eingabe | Lenkwert | Fahrweg der kurzen Lenkprobe | Änderung Blickneigung in rad |
|---|---:|---:|---:|
| Tastatur und Maus | 0,920 | 0,31 m | 0,0756 |
| Gamepad, emuliert | 0,102 | 1,29 m | 0,0449 |
| Touch, emuliert | 0,416 | 1,53 m | 0,0874 |

Die Dauer der Eingabegesten unterscheidet sich. Die Werte belegen eine Reaktion und erlauben keinen Vergleich der Empfindlichkeit.

**Bildzeiten.** Chrome 159.0.8154.108, ANGLE/D3D11, AMD Radeon 740M. Die folgende Bewegungsprobe lief mit HUD in der normalen Spielschleife. W beschleunigte den Wagen von rund 29 auf 35 m/s. D bewegte Martin vor dem Restaurant und am Waschplatz seitlich. Erfasst wurden die Zeitabstände zwischen Browserbildern. Es handelt sich um kurze Messungen auf diesem Rechner.

| Ort | Bilder | Median in ms | 95. Perzentil in ms | Weg in m |
|---|---:|---:|---:|---:|
| Durch das Portal | 80 | 16,2 | 32,6 | 49,87 |
| Aus der Röhre | 83 | 16,3 | 22,6 | 49,27 |
| Vor Windfang und Verglasung | 24 | 29,1 | 31,7 | 2,47 |
| Waschplatz | 28 | 23,6 | 28,4 | 2,36 |
| Mosterei in Richtung Obstgarten | 89 | 16,1 | 23,7 | 50,78 |

Bei parallel laufenden Tests lag der Median vor dem Restaurant in einer früheren Probe bei 44,7 ms und das 95. Perzentil bei 76,9 ms. Ohne diese Paralleltests wurden bei der ersten Wiederholung 24,9 und 30,0 ms gemessen. Der Fussabschnitt und einzelne lange Frames an der Einfahrt verdienen auf schwächeren Geräten einen eigenen Test. Es gibt keine Zusage für eine feste Bildrate.

**Gleiche Kameras bei angehaltener Simulation.** Jeweils drei Aufwärmbilder, danach 30 Renderaufrufe mit `requestAnimationFrame`. Die Zeiten der Basismessung schwankten stark mit der Rechnerlast. Aus diesen Zahlen lässt sich kein Geschwindigkeitsgewinn ableiten. Die rechte Spalte nennt die von Three.js gezählten Zeichenaufrufe des letzten Bildes.

| Motiv | Vorher Median / P95 in ms | Nachher Median / P95 in ms | Zeichenaufrufe vorher / nachher |
|---|---:|---:|---:|
| Portal | 20,3 / 56,8 | 16,7 / 16,9 | 146 / 152 |
| Röhre | 32,2 / 85,3 | 16,6 / 17,5 | 356 / 364 |
| Rasthofzufahrt | 52,0 / 107,2 | 16,6 / 16,9 | 631 / 650 |
| Windfang | 24,7 / 89,0 | 16,7 / 16,8 | 483 / 494 |
| Waschplatz | 20,7 / 56,5 | 16,7 / 17,0 | 250 / 261 |
| Mosterei | 17,7 / 35,1 | 16,7 / 16,9 | 91 / 106 |
| Portal, mobiles HUD | 16,7 / 17,1 | 16,7 / 16,9 | 150 / 158 |
| Mosterei, mobiles HUD | 16,7 / 16,9 | 16,6 / 20,8 | 95 / 108 |

**Raumklang.** Die Messung griff die Parameter von `swissRoom` und `swissSound` aus den gespielten Szenen ab. Vor, in und nach dem Tunnel bei x ≈ 1180 / 1360 / 1940 war der Kanal `cabin / tube / cabin` mit `fahrHall` 0 / 0,1833 / 0. Am Ufer blieb er dreimal `cabin` ohne Hall. Gastraum und Servicehalle lieferten `office` bzw. `rotary` mit einmal Regen bei 0,129 × 0,18. Am Waschplatz war es `street`, Regen 0,129 und genau eine aktive `waterJet`-Quelle am Waschplatz mit Pegel 0,56. Kein neuer Audiokanal oder Sprechertext. Die Prüfung umfasste keine Hörprobe.

## 32 Bildpaare

Die Aufnahmen vergleichen die beiden Versionen mit demselben erspielten Basistakt pro Motiv. Die Kamera der Fahrersicht hat 74° Sichtfeld. Auf dem Desktop sind die HTML-Anzeigen für die Bilder ausgeblendet (1280 × 720). «Mobil» zeigt den emulierten Touch-HUD in Fahrerperspektive. «Aussen» bezeichnet eine zusätzliche fest definierte Kamera mit 62° für die räumliche Prüfung. Der Rückblick am Portal ist eine solche Ansicht. Die Kameradaten wurden für alle Paare abgeglichen. Die Vergleichstakte bilden die Kulisse ab. Für Fortschritt, Gegner und Fundmengen gelten die getrennten Spieltests.

Die Wegwahl lässt sich ohne HUD zuerst an den Zielen auf der Schilderbrücke, danach an Pfeilen und Fahrbahnverlauf ablesen. Vor der ersten Teilung stehen A4/Luzern links und Uferstrasse rechts, vor der zweiten A4/Küssnacht links und Mosterei rechts. Die Bilder am Entscheidungspunkt ergänzen die jeweilige Vorankündigung.

| Motiv | Kamera | Basis | Überarbeitung |
|---|---|---|---|
| Parkrampe mit A51 und Spiegel | Fahrer | [Vorher](previews/mittelland-03/vor/rampe.jpg) | [Nachher](previews/mittelland-03/nach/rampe.jpg) |
| Erste Vorankündigung ohne HUD | Fahrer | [Vorher](previews/mittelland-03/vor/zubringer.jpg) | [Nachher](previews/mittelland-03/nach/zubringer.jpg) |
| Gabel am Zubringer ohne HUD | Fahrer | [Vorher](previews/mittelland-03/vor/gabel.jpg) | [Nachher](previews/mittelland-03/nach/gabel.jpg) |
| Viadukt | Fahrer | [Vorher](previews/mittelland-03/vor/viadukt.jpg) | [Nachher](previews/mittelland-03/nach/viadukt.jpg) |
| Portal auf Fahrerhöhe | Fahrer | [Vorher](previews/mittelland-03/vor/portal.jpg) | [Nachher](previews/mittelland-03/nach/portal.jpg) |
| Leuchten und Reflektoren | Fahrer | [Vorher](previews/mittelland-03/vor/roehre.jpg) | [Nachher](previews/mittelland-03/nach/roehre.jpg) |
| Ausfahrt der Röhre | Fahrer | [Vorher](previews/mittelland-03/vor/ausgang.jpg) | [Nachher](previews/mittelland-03/nach/ausgang.jpg) |
| Rückansicht des Portals | Aussen | [Vorher](previews/mittelland-03/vor/rueckblick.jpg) | [Nachher](previews/mittelland-03/nach/rueckblick.jpg) |
| Uferkurve und Seemauer | Aussen | [Vorher](previews/mittelland-03/vor/ufer.jpg) | [Nachher](previews/mittelland-03/nach/ufer.jpg) |
| Rasthofzufahrt | Fahrer | [Vorher](previews/mittelland-03/vor/einfahrt.jpg) | [Nachher](previews/mittelland-03/nach/einfahrt.jpg) |
| Busbucht und Glasfront | Aussen | [Vorher](previews/mittelland-03/vor/busbucht.jpg) | [Nachher](previews/mittelland-03/nach/busbucht.jpg) |
| Windfang | Aussen | [Vorher](previews/mittelland-03/vor/windfang.jpg) | [Nachher](previews/mittelland-03/nach/windfang.jpg) |
| Gastraum, Küche und Lieferflur | Aussen | [Vorher](previews/mittelland-03/vor/gastraum.jpg) | [Nachher](previews/mittelland-03/nach/gastraum.jpg) |
| Werkstattgalerie von unten | Aussen | [Vorher](previews/mittelland-03/vor/galerie.jpg) | [Nachher](previews/mittelland-03/nach/galerie.jpg) |
| Werkstattgalerie von oben | Aussen | [Vorher](previews/mittelland-03/vor/galerie-oben.jpg) | [Nachher](previews/mittelland-03/nach/galerie-oben.jpg) |
| Werkgrube | Aussen | [Vorher](previews/mittelland-03/vor/werkgrube.jpg) | [Nachher](previews/mittelland-03/nach/werkgrube.jpg) |
| Waschplatz | Aussen | [Vorher](previews/mittelland-03/vor/waschplatz.jpg) | [Nachher](previews/mittelland-03/nach/waschplatz.jpg) |
| Servicebucht und Werkstattwagen | Aussen | [Vorher](previews/mittelland-03/vor/werkhof.jpg) | [Nachher](previews/mittelland-03/nach/werkhof.jpg) |
| Werkhofausfahrt, zweite Vorankündigung ohne HUD | Fahrer | [Vorher](previews/mittelland-03/vor/ausfahrt.jpg) | [Nachher](previews/mittelland-03/nach/ausfahrt.jpg) |
| Zweite Wegwahl ohne HUD | Fahrer | [Vorher](previews/mittelland-03/vor/teilung.jpg) | [Nachher](previews/mittelland-03/nach/teilung.jpg) |
| Mosterei | Fahrer | [Vorher](previews/mittelland-03/vor/mosterei.jpg) | [Nachher](previews/mittelland-03/nach/mosterei.jpg) |
| Dorfplatz | Fahrer | [Vorher](previews/mittelland-03/vor/dorf.jpg) | [Nachher](previews/mittelland-03/nach/dorf.jpg) |
| Blick nach links zum See | Aussen | [Vorher](previews/mittelland-03/vor/see.jpg) | [Nachher](previews/mittelland-03/nach/see.jpg) |
| Waldweg | Fahrer | [Vorher](previews/mittelland-03/vor/waldweg.jpg) | [Nachher](previews/mittelland-03/nach/waldweg.jpg) |
| Tunnel und Landstrasse | Fahrer | [Vorher](previews/mittelland-03/vor/tunnel-land.jpg) | [Nachher](previews/mittelland-03/nach/tunnel-land.jpg) |
| Tunnel und Obstgarten | Fahrer | [Vorher](previews/mittelland-03/vor/tunnel-obst.jpg) | [Nachher](previews/mittelland-03/nach/tunnel-obst.jpg) |
| Ufer und Landstrasse | Fahrer | [Vorher](previews/mittelland-03/vor/ufer-land.jpg) | [Nachher](previews/mittelland-03/nach/ufer-land.jpg) |
| Ufer und Obstgarten | Fahrer | [Vorher](previews/mittelland-03/vor/ufer-obst.jpg) | [Nachher](previews/mittelland-03/nach/ufer-obst.jpg) |
| Zubringer | Mobil | [Vorher](previews/mittelland-03/vor/zubringer-mobil.jpg) | [Nachher](previews/mittelland-03/nach/zubringer-mobil.jpg) |
| Portal | Mobil | [Vorher](previews/mittelland-03/vor/portal-mobil.jpg) | [Nachher](previews/mittelland-03/nach/portal-mobil.jpg) |
| Ausfahrt Süd | Mobil | [Vorher](previews/mittelland-03/vor/ausfahrt-mobil.jpg) | [Nachher](previews/mittelland-03/nach/ausfahrt-mobil.jpg) |
| Mosterei | Mobil | [Vorher](previews/mittelland-03/vor/mosterei-mobil.jpg) | [Nachher](previews/mittelland-03/nach/mosterei-mobil.jpg) |

## Reproduktion der Prüfungen

Die folgenden Befehle laufen in `fehldruck/`. `BASIS` bezeichnet das unveränderte Verzeichnis `fehldruck` aus einem separaten Archiv von `7df27531`, `TAKTE` ein eigenes temporäres Verzeichnis. Bei der Bildprobe werden Chrome und Playwright benötigt. Das Skript kann die vorhandene Playwright-Installation von Node oder die mit Python gelieferte Treiberbibliothek verwenden. Nur die lokale HTTP-Antwort enthält die Kamerainstrumentierung. Der Server wird nach jeder Probe geschlossen.

```text
node tests/swiss-panzer.mjs auto
node tests/mittelland-fahrt.mjs matrix
node tests/mittelland-fahrt.mjs alle
node tests/mittelland-fahrt.mjs alt BASIS
node tests/mittelland-fahrt-kanten.mjs parken
node tests/mittelland-fahrt-kanten.mjs seiten
node tests/mittelland-fahrt-kanten.mjs umkehr
node tests/mittelland-fahrt-kanten.mjs blockade
node tests/mittelland-bestand.mjs BASIS
node tests/mittelland-strasse.mjs
node tests/mittelland-see.mjs
node tests/mittelland-hof.mjs
node tests/swiss-fundorte.mjs
node tests/swiss-strassen.mjs
node tests/swiss-geometrie.mjs
node tests/swiss-beute.mjs
node tests/mittelland-bild.mjs takte BASIS TAKTE
node tests/mittelland-bild.mjs vor BASIS TAKTE
node tests/mittelland-bild.mjs nach BASIS TAKTE
node tests/mittelland-bild.mjs bewegung BASIS TAKTE
node tests/mittelland-bild.mjs bedienung BASIS TAKTE
```

Die gemeinsame Gruppe `auto` ist auch im Ausgangsverzeichnis auszuführen. Die Zusatzprüfungen für Geometrie, Fundorte, Strassen und Beute liefen ohne Fehler. Der Blockadeversuch ist oben separat bewertet. Die Belegung der Autos und die vorhandenen Insassen blieben erhalten. Bei regulärer Fahrt, an der Werkstattgalerie, an den Grubenrändern und beim Parken konnte kein weiterer Hänger reproduziert werden. Die Versuche decken Stichproben der Fahrbahn und der freien Flächen ab. Sie garantieren keine Kollisionsfreiheit für jeden Winkel, jedes Gefecht oder beliebige alte Spielstände.

## Dateigrenzen

Die neuen Bau- und Bildfunktionen sind in `swiss-mittelland.js`, `swiss-mittelland-zubringer.js`, `swiss-mittelland-hof.js` und `swiss-mittelland-see.js` gekapselt. Die Prüfscripte liegen unter `tests/mittelland-*.mjs`, die 64 JPEG-Dateien unter `previews/mittelland-03/`. Die Zeilen unten beziehen sich auf die Basis, bei Einfügungen ist der Anker genannt.

| Gemeinsame Datei | Geänderter Bereich |
|---|---|
| `swiss-plan.js` | Eine Importzeile nach Zeile 2. Nur in Fall 3 bei 139 die Graphverbindung Einfädelspur–Tunnelportal, bei 148 die Phasenzuordnung von Aussenring und Nordtor, nach 173 die Anbindung zwischen `m.routes.ufer` und `m.routes.obst`. Die Grenze von Fall 2 zu 3 und alle Routenknoten bleiben erhalten. |
| `swiss-strassenraum.js` | Nur Fall 3 nach Zeile 93, Aufruf mit `feld`, `mast`, `auto` und `verteiler`. |
| `swiss-atlas.js` | Nur Zeile 437, `swiss03.result`. Der zweite Wagen ist laut `swiss-fahrt.js` ein Werkstattwagen. Der Abschlusssatz lautet «Martin stellt den Wagen am Waldweg ab.» |
| `swiss-kulisse-orte.js` | Nur `autobahn`, Zeilen 128, 164–165, 179–190, 195–200 und 220–227. Modelle anbinden, Leitplanken an Einmündungen und Seemauer kürzen, konkurrierende Bäume und Tafeln herausnehmen. |
| `swiss-strassendetails.js` | Nur `autobahn`, Zeilen 95, 98, 116–121. Frühere A2-Kilometertafeln und dadurch ungenutzte Bindungen entfernt. |
| `swiss-kulisse.js` | Nur nach 164 in `wegweiser` die Ausnahme für Strassenschilder von 03. Raum- und Türbeschriftungen bleiben bestehen. |
| `swiss-ortsbau.js` | Nur 200 in `rast`, die beiden Starttafeln bei x = 54. |

**Separater Fund-Diff.** In `swiss-fundplan.js` endet der dritte Orte-Eintrag bei Zeile 17 mit einem optionalen Nachschlagen in `m.hofFunde`. In `bauen → setze` bei Zeile 81 werden nur die von diesem Eintrag gelieferten Felder `raum, x, y, z, phase` übernommen. Der bisherige Raumname bleibt Teil von `id`, denn `swiss-versorgung.js::pruefeVorrat` prüft jede gespeicherte ID. Die Einträge 01 und 02, Depot- und Mengenberechnung, Ränge und Schwierigkeitsfilter sind unverändert. Die vier zusätzlichen Kulissenstellen und die minimale Fundanbindung wurden für 03 separat freigegeben.

`git status --short`, `git diff --check` und der vollständige Vergleich mit dem Ausgangscommit einschliesslich der neuen Dateien wurden geprüft. Keine Änderungen an gemeinsamer Physik, Eingabe, Beute, Speichersystem, Dienstplan, anderen Missionen, Adlerauge, gemeinsamen Tests oder deren Berichten.

## Gemeinsame Abnahme vor der Veröffentlichung · 22. Dezember 2026

Die Einzelmessung oben dokumentiert die Arbeit ab PR #19. Der Veröffentlichungsbranch `codex/swissman-mittelland-live-2212` setzt auf `f2ab73764d7ad19960dda040fabae4bbe2a9fa9b` mit [Zürich aus PR #20](https://github.com/werislav1996/spasswebsite/pull/20) und [Kloten aus PR #21](https://github.com/werislav1996/spasswebsite/pull/21) auf. Die hinzugefügten und entfernten Zeilen in allen acht gemeinsamen Dateien wurden mit dem isolierten 03-Commit `2b2219c` verglichen. Sie stimmen überein. An der gemeinsamen Importstelle in `swiss-plan.js` bleiben Kloten und Mittelland eingebunden. Zürich nutzt weiterhin `m.ablagen`, Kloten `m.klotenFunde` und Mittelland `m.hofFunde`. Der 03-Aufruf in der Fundliste liegt jetzt in `depotsUndExtras → setze`.

**Durchgehende Kampagne auf Normal.** `node tests/mittelland-kampagne.mjs` lief ab einem leeren Profil mit TV, NEI, Waffenaufnahme und Lieferhof (242,60 s). Aus dem erreichten Kapitelstand wurden beide Wege durch Kloten bis zur Fahrzeughalle gespielt. Die Kombinationen in der Tabelle beginnen jeweils mit dem regulär freigeschalteten Flughafenwagen. Jeder Lauf führte über beide Autos und alle sechs Abschnitte bis zum Waldtor in 04. Sowohl der direkte Wechsel als auch das erneute Fortsetzen aus dem Speicher wurden geprüft.

| Kloten | Fahrt 1 | Fahrt 2 | Zeit für 03 | Ziel |
|---|---|---|---:|---|
| Abflug · 310,02 s | Tunnel | Landstrasse | 296,33 s | 04 Waldtor |
| Abflug · 310,02 s | Tunnel | Obstgarten | 293,73 s | 04 Waldtor |
| Ankunft · 252,67 s | Ufer | Landstrasse | 300,50 s | 04 Waldtor |
| Ankunft · 252,67 s | Ufer | Obstgarten | 297,90 s | 04 Waldtor |

Die separat wiederholte Gruppe `node tests/swiss-panzer.mjs auto` bestätigte diese vier Zeiten. Gegenüber der Einzelabnahme änderten sich die Gesamtzeiten um −2,60 s auf den Tunnelwegen und +0,83 s auf den Uferwegen. Die längsten Sichtpausen und Fahrzeugpunkte blieben gleich.

- `node tests/swiss-auftakt.mjs`, `node tests/swiss-zuerich-treppen.mjs --rundweg` und `node tests/kloten-uebergang.mjs` bestanden. Die Zürcher Prüfung meldete bei 1800 Sprüngen keine Blockade. Der Rückweg vom Spielhof gelang unentdeckt.
- `node tests/kloten-terminal.mjs` prüfte 336 Sprungfälle an 14 Treppen und beide Galeriedurchlässe. `node tests/mittelland-hof.mjs` bestätigte beide Treppen, die 16 Sprünge, Querwege, Teilentnahmen, den Waffentausch und die Raumklangparameter.
- `mittelland-strasse.mjs`, `mittelland-see.mjs`, `mittelland-bestand.mjs` gegen die Basis von PR #19 und `swiss-fundorte.mjs` bestanden. Der enge Bremsversuch und die Höhenkante am Tunnelausgang sind unverändert reproduzierbar. Die früheren Bildpaare, Bedien- und Schwierigkeitsmessungen gehören zur Einzelabnahme.
