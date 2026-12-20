# THE LAST CAN · Balance und Messprotokoll

Stand 18. Dezember 2026. Die acht Serien enthalten **3’264 Simulationen** mit 1’776 verschiedenen Startwerten. Die Wiederholungen machen die Auswirkungen kombinierter Regel- und Kartenänderungen sichtbar. Die Einzelläufe mit verschiedenen Schwierigkeitsstufen und der Endloslauf zählen separat.

## Nachtrag vom 20. Dezember 2026

Der [Vergleich zu den Treffern und den beiden Wellen](reports/treffer.md) verwendet drei neue Reihen mit denselben 384 Startwerten. Die mittlere Reihe enthält bereits die korrigierten Treffer und noch den früheren Aufmarsch. So lässt sich der Einfluss der beiden Gruppen gesondert prüfen. Die folgenden Serien bleiben historische Messungen.

## Direkter Vergleich nach der Überarbeitung

In [Serie 7](reports/serie-7.json) gewannen die automatischen Spieler auf Normal **269 von 384** Partien (70,1 %). [Serie 4](reports/serie-4.json) kam auf **241 von 384** (62,8 %). Weder Zeitlimit noch Testschutz entschieden eine Partie. Die [384 Vergleichspaare](reports/vergleich-4-7.json) stimmen jeweils bei Startwert, Figur, Karte, Schwierigkeit und Strategie überein. 200 Siege und 74 Niederlagen blieben bestehen. 69 frühere Niederlagen wurden Siege und 41 frühere Siege wurden Niederlagen.

| Strategie | Siege vorher | Siege jetzt | Mittlere Welle jetzt |
| --- | ---: | ---: | ---: |
| Angriff | 10/48 | 22/48 | 43,42 |
| Verteidigung | 46/48 | 41/48 | 47,81 |
| Festung | 42/48 | 41/48 | 47,44 |
| Drohnen | 41/48 | 37/48 | 46,08 |
| Ressourcen | 16/48 | 23/48 | 39,75 |
| Präzision | 27/48 | 35/48 | 42,42 |
| Zufall | 26/48 | 34/48 | 44,60 |
| Ausgewogen | 33/48 | 36/48 | 44,06 |

Der Abstand zwischen stärkster und schwächster Strategie sank von 75,0 auf 39,6 Prozentpunkte. Verteidigung und Festung haben weiter einen Vorteil. Ein automatischer Angreifer läuft absichtlich auf Gegner zu und weicht angekündigten Flächen nur begrenzt aus. Die Laufwege und Kaufentscheidungen der Testspieler blieben unverändert. Der Vergleich bewertet alle Änderungen zusammen. Der Beitrag einer einzelnen Regel und die Gewinnchance menschlicher Spieler lassen sich daraus nicht ablesen.

| Figur | Siege von 96 | Mittlere Welle | Karte | Siege von 64 | Mittlere Welle |
| --- | ---: | ---: | --- | ---: | ---: |
| Martin | 68 | 45,25 | Das Mittelland | 54 | 49,02 |
| Diana | 61 | 41,82 | Zürich Zero | 46 | 44,39 |
| Lara | 80 | 47,05 | Operation Gotthard | 45 | 44,17 |
| General Ted | 60 | 43,67 | Industriegebiet 13 | 56 | 48,38 |
| | | | Black Forest | 40 | 45,44 |
| | | | Area 51½ | 28 | 35,30 |

Die Figur und die Karte sind getrennte Auswertungen. Lara bleibt die stärkste Figur in dieser Stichprobe. Die letzte Karte ist weiterhin die riskanteste. Häufigste Verlustursachen waren Belagerungsgranaten (21), Strom (20) und Präzisionsschüsse (16). Die mittlere Bosszeit beträgt 16,58 s und die mittlere Dauer über Siege und Niederlagen 1’521,20 s. Von 3’845’061 verdientem Schrott plus Startbestand blieben 18,74 % übrig. Bau, Ausbau und Reparaturen brachten 33,88 direkte Schadenspunkte je ausgegebener Einheit.

### Warum die Regeln geändert wurden

- In Serie 4 fiel bei 37 der 38 Niederlagen im Angriff die Figur. In [Serie 5](reports/serie-5.json) schützten Bewegung und Bergung im Feld erstmals vor diesem Risiko. Die Versorgung der Figur aus mehreren Generatoren wurde begrenzt. 114 Siege gegenüber 122 bei den gleichen ersten 192 Startwerten zeigten, dass diese Anpassung allein nicht ausreichte.
- [Serie 6](reports/serie-6.json) enthält die neuen Laufwege und die geänderte Wirkung von Frost und Belagerung. Der Eisbrecher warnt 1,25 s vor der Fläche. Die Fläche bleibt 2,75 s und verursacht bei Folgekontakten 26 % des Grundschadens. Belagerungsgranaten treffen die Figur mit Faktor 0,77 und Mauern und Tore mit 1,45. Die Wirkung auf den Kern bleibt gleich. Diana erhält im Feuerrausch 25 Prozentpunkte Schutz. Die Reichweiten- und Kritboni von Lara stehen in der [Anleitung](README.md).
- In Serie 7 steigt der Schutz bei einer Laufgeschwindigkeit ab 70 von 0 % bei 145 m Kernabstand linear auf 38 % bei 245 m. Am Rand und vor Hindernissen gilt nur tatsächliche Bewegung. Schrott ab 180 m heilt bei Verletzungen bis zu dreimal pro Welle 7 LP vor Boni mit vier Sekunden Abstand. Der Welleneinzug ist ausgenommen. Area 51½ warnt weiterhin 1,7 s vor einem Stromfeld, jetzt mit Radius 70 und Grundschaden 8. Die [Angebotsgarantie](ARSENAL.md) bevorzugt eine Karte mit wirksamem Seltenheitsbonus.
- [Vergleichswerkzeug](tools/compare.js) für zwei vollständige JSON-Ausgaben verwenden. Der Aufruf `node tools/compare.js vorher.json nachher.json` verlangt dieselbe Konfiguration und genau eine Zeile je Startwert in beiden Ausgaben. Die Archivserien enthalten nur die Summen. Die Vergleichsdatei enthält pro Paar die erreichte Welle sowie den Sieg als 1 oder die Niederlage als 0.

## Kontrolle mit neuen Startwerten

Zum Abschluss des Balancing-Vergleichs wurden in [Serie 8](reports/serie-8.json) auf Normal 768 weitere Einsätze ab Startwert 83 610 947 gespielt. Diese Startwerte kamen in den vorherigen Serien nicht vor. Die Spieler gewannen **553 von 768** Partien (72,0 %). Die erste Stufe kam im Mittel nach 21,22 s, die erste Evolution bei 704 Läufen im Mittel in Welle 20,16. Eine gewonnene Partie dauerte im Mittel 28 min 35 s.

| Strategie | Siege von 96 | Mittlere Welle |
| --- | ---: | ---: |
| Angriff | 50 | 44,01 |
| Verteidigung | 86 | 47,53 |
| Festung | 81 | 46,53 |
| Drohnen | 83 | 47,01 |
| Ressourcen | 44 | 39,19 |
| Präzision | 69 | 43,70 |
| Zufall | 67 | 45,22 |
| Ausgewogen | 73 | 44,24 |

Der Abstand zwischen Verteidigung und Angriff lag in dieser unabhängigen Stichprobe bei 37,5 Prozentpunkten. Die beiden letzten Serien verwendeten dieselben Spielregeln und ergaben vor der anschliessenden Korrektur des Ausweichwegs zusammen 822 Siege in 1’152 Partien. Die Wiederholungen aus den früheren Ständen zählen dabei nicht mit.

## Nachtest der Wege im Black Forest

Von den 768 Einsätzen in Serie 8 erreichte einer das Zeitlimit von 5’000 s. Bei Startwert 83 740 257 steckte in Welle 19 ein Belagerer in einer Schleife fest. Sein Ausweichziel verkürzte die Luftlinie, erhöhte aber die begehbare Reststrecke von 580 auf 920 m. [Die Wegprüfung](director.js) sucht in diesem Fall während des Schlussangriffs nach einem freien Ziel mit kürzerem Laufweg. Der Abstand zur Figur und die sichtbare Vorwarnung bleiben erhalten. Der [Regressionstest](tests/terrain.test.js) kontrolliert sowohl das Ziel als auch den anschliessenden Angriff.

Nach der Korrektur liefen **alle 192 Waldpartien ohne Zeitüberschreitung** durch. Von den 64 Waldpartien der Serie 7 gewannen wieder 40. Bei vier änderte sich die Spieldauer. Von den 128 Waldpartien der Serie 8 gewannen 87 statt 85. Bei drei änderte sich die Dauer. Der zuvor blockierte Einsatz schaffte Welle 19 in 39,37 s und gewann nach 1’801,80 s. [Alle 192 Einzelwerte](reports/wald.json) lassen sich mit [forest.js](tools/forest.js) erneut erzeugen.

Der Nachtest ist separat ausgewiesen. Er verändert die archivierten Summen der Serien 7 und 8 nicht. Die übrigen fünf Karten wurden nach der Wegkorrektur mit den Mechaniktests geprüft. Ihre vollständigen Vergleichsserien wurden danach nicht erneut gespielt.

## Ziele und Ergebnisse im direkten Vergleich

| Messgrösse | Ziel | Messergebnis |
| --- | --- | --- |
| Erste Gegner | wenige Sekunden | 2,53 s in allen acht Zusatzläufen |
| Erste Ausrüstungswahl | 15–25 s | 21,37 s im Mittel in Serie 7 |
| Erste Bauentscheidung | innerhalb einer Minute | Bau sofort erlaubt, der Bot baut vor dem ersten Zeitschritt |
| Erste fünf Minuten | regelmässige Wahl | Zwei Mittelland-Läufe ohne Forschung erreichten Stufe 12 |
| Waffenpartner | vor Welle 15 | In den acht Zusatzläufen in Welle 1 oder 2. Die Strategie priorisiert passende Partner. |
| Erste Evolution | Welle 15–25 | Welle 19,57 nach 630,53 s bei den 346 von 384 Läufen mit Evolution |
| Dauer einer erfolgreichen Partie | 25–35 Minuten | 28 min 37 s im Mittel in Serie 7, inklusive automatischer Bauphasen |
| Finale und Fortsetzung | 50 und 51+ | Martin besiegte den Endboss und fiel in Welle 70. Ted schloss in einem gesonderten Lauf Welle 100 ab. |

## Reproduzieren

Im Spielordner ausführen. Getestet mit Node 24.15.0. Die Simulation benötigt keinen Browser. Der erste Befehl gibt eine ausführliche JSON-Datei mit allen Einzelwerten auf der Standardausgabe aus. Die zweite Serie verwendet bisher ungenutzte Startwerte. Die weiteren Befehle prüfen die Waldwege, zusätzliche Kampagnen und die Rechenlast.

```sh
node tools/simulate.js 384 20261218 50 1
node tools/simulate.js 768 83610947 50 1
node tools/forest.js
node tools/campaign.js
node tools/endless.js
node tools/stress-sim.js
```

[simulate.js](tools/simulate.js) ruft `create`, `tick`, `decide`, `choose` und die regulären Bauaktionen auf. Die Schritte dauern 1/30 s. Alle neun Schritte wechselt die Eingabe nach Strategie. Auswahlen kosten keine Simulationszeit. Die Serie verwendet Normal, 170 Startschrott mit Anschub, die Knoten 0, 10, 20, 30, 40 bis 47 und 50, keine Unverwundbarkeit und keine laufenden Geschenke. Der Laufindex i legt den Startwert 20261218 + 193 × i, die Karte i modulo 6 und die Figur ⌊i/6⌋ modulo 4 fest. Die Strategie rotiert nach jedem Block aus 24 Läufen um einen Platz. Die Zeitgrenze für die reguläre Kampagne beträgt 5’000 Simulationssekunden.

Die gespeicherten Auswertungen enthalten Häufigkeiten der Angebote, Summen für Schaden und Schrott, Todesursachen, Dauer, Kern-LP am Ende jeder abgeschlossenen Welle und Teilgruppen. Die Kennungen `w0` bis `w23` sowie `b0` bis `b17` folgen der Reihenfolge im [Arsenal](ARSENAL.md). Fehlende Schadenseinträge bedeuten null zugeordneten Direktschaden. Die alten Auswertungen sind Momentaufnahmen früherer Regelstände. Die Serien 7 und 8 entstanden direkt vor der Korrektur des Ausweichwegs. Der anschliessende Nachtest ist getrennt ausgewiesen. Für die Archivdateien wurden die Einzelzeilen weggelassen und in Serie 1 verlorene Umlaute und Trennpunkte der Textfelder wiederhergestellt.

| Serie | Läufe | Siege | Zeitlimit | Erste Stufe in s | Erste Evolution in s | Mittlere Siegdauer in s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [1](reports/serie-1.json) | 48 | 14 | 10 | 20,14 | 670,39 | 1’746,69 |
| [2](reports/serie-2.json) | 96 | 61 | 1 | 20,02 | 638,52 | 1’706,29 |
| [3](reports/serie-3.json) | 1’008 | 643 | 0 | 20,45 | 622,56 | 1’706,45 |
| [4](reports/serie-4.json) | 384 | 241 | 0 | 20,56 | 619,55 | 1’710,98 |
| [5](reports/serie-5.json) | 192 | 114 | 0 | 20,36 | 637,72 | 1’712,81 |
| [6](reports/serie-6.json) | 384 | 263 | 0 | 21,38 | 635,03 | 1’716,65 |
| [7](reports/serie-7.json) | 384 | 269 | 0 | 21,37 | 630,53 | 1’716,73 |
| [8](reports/serie-8.json) | 768 | 553 | 1 | 21,22 | 650,72 | 1’714,58 |

### Frühere Änderungen bis Serie 4

1. Einige Fernkämpfer beschossen reparierte Aussenposten endlos. Tarnung und Deckung konnten die Suche nach dem letzten Gegner verlängern. Die letzten Angreifer geben ihre Tarnung auf und rücken sechs Sekunden nach Ende des Aufmarschfensters vor. Das Scharfschützengewehr ging von 112 Schaden, 0,75 Salven/s und 565 Reichweite auf 98, 0,70 und 485 zurück. Der entsprechende Turm ging von 102, 0,52 und 512 auf 92, 0,48 und 450. Die kurze Reichweite von Maschinenpistole, Flammenwerfer und Kreissäge wurde angehoben.
2. Bei Startwert 20 270 096 blieb ein Elite-Belagerer im Black Forest in Welle 19 zwischen Bäumen hängen. Die Wegsuche vergleicht jetzt die beste erreichte Entfernung zum Kern. Die Lawine hat auf Normal 2,8 statt 2,5 s Vorwarnung, Breite 70 statt 76 und 13 statt 17 Schaden. Die späteren Lebenskurven nutzen die unten aufgeführten Stützpunkte.
3. Lara gewann 196 von 252 Partien. Martin erreichte 159, Diana 141 und Ted 147 Siege. Laras Markierung verursacht jetzt 105 + 9 × Welle statt 125 + 12 × Welle. Die Abklingzeiten betragen 16, 17, 19 und 20 s. Die Maschinenpistole kommt auf 10 Schaden und 345 Reichweite. Das Gewehr liegt bei 95, 0,70 und 460, der Turm bei 92, 0,43 und 425. Das Begleitschiff verwirft besiegte und verdeckte Ziele.
4. Derselbe Ausschnitt aus 384 Startwerten fiel von 251 auf 241 Siege. Die Figuren veränderten sich von 64/55/71/61 auf 62/53/70/56 Siege bei je 96 Versuchen. Der Abstand zwischen Lara und Diana blieb mit 17 Siegen bestehen. Die Anpassung hat die Unterschiede der Klassen nicht ausgeglichen.

### Archiv der Ausgangslage in Serie 4

| Figur | Siege aus 96 | Mittlere erreichte Welle |
| --- | ---: | ---: |
| Martin | 62 | 42,69 |
| Diana | 53 | 38,63 |
| Lara | 70 | 43,65 |
| General Ted | 56 | 40,40 |

| Karte | Siege aus 64 | Mittlere erreichte Welle |
| --- | ---: | ---: |
| Das Mittelland | 57 | 49,48 |
| Zürich Zero | 43 | 43,86 |
| Operation Gotthard | 29 | 34,94 |
| Industriegebiet 13 | 52 | 47,47 |
| Black Forest | 34 | 42,53 |
| Area 51½ | 26 | 29,75 |

| Steuerstrategie | Siege aus 48 | Mittlere erreichte Welle |
| --- | ---: | ---: |
| Angriff | 10 | 32,04 |
| Verteidigung | 46 | 49,23 |
| Festung | 42 | 46,23 |
| Drohnen | 41 | 46,83 |
| Ressourcen | 16 | 33,85 |
| Präzision | 27 | 39,06 |
| Zufall | 26 | 42,38 |
| Ausgewogen | 33 | 41,08 |

Über alle 384 Läufe betrug die mittlere Dauer 1’402,98 s, die mittlere erreichte Welle 41,34 und die gemessene Bosszeit 16,52 s. Die drei häufigsten Verlustursachen waren direkte Belagerertreffer auf die Figur (32), Strom (30) und Frost des Eisbrechers (26). Die 3’460’808 verdienten Schrotteinheiten ergeben zusammen mit dem Startbestand die Bezugsgrösse für 18,03 % ungenutzten Schrott. Gebäude verursachten 33,10 direkte Schadenspunkte pro ausgegebener Schrotteinheit für Bauen, Ausbau und Reparatur. Ereigniskosten zählen separat.

Am häufigsten summierte sich direkter Schaden beim Scharfschützenturm (30,40 Mio.), Maschinengewehrturm (15,66 Mio.) und Teslaturm (11,62 Mio.). Das Fernrohr deckt für 112 Schrott und einen Strom eine lange Linie. Der Maschinengewehrturm kostet 78 und arbeitet ohne Netz. Tesla bindet drei Energieeinheiten und springt zwischen nahen Zielen. Eisgeschütze verlängern die Zeit, in der Nachbartürme schiessen können. Radar, Werkstatt, Mauern und Strom sind am Schaden anderer Bauten beteiligt, erhalten dafür keine eigenen Trefferpunkte. Auch die Schutzdrohne gewinnt vor allem beim Abfangen. Summen hängen von den Bauplänen, Startwaffen und der Nutzungsdauer ab. Sie eignen sich allein nicht als Rangliste.

Der Angriffsspieler läuft auf Gegner zu, die Ressourcenstrategie verlässt für Beute den geschützten Bereich. Die defensive Strategie hat kurze Wege und repariert früh. Die Steuerungen weichen markierten Bodenflächen nur begrenzt aus. Als Nächstes sind gezielte menschliche Tests zu offensiver Bewegung, Laras Reichweite und den Stromfeldern in Area 51½ sinnvoll. Die Daten belegen Verhalten der automatisierten Spieler. Sie sagen wenig über den Spielspass oder die menschliche Siegwahrscheinlichkeit aus.

## Formeln und Grenzen

- [Einsatz](engine.js) · 100 Grund-LP, 850 Kern-LP und Tempo 190. Für Stufe L kostet der nächste Aufstieg gerundet 22 + 6 × (L−1) + 0,065 × (L−1)² EP. Am Wellenende gibt es 42 + min(22, Welle) + Bergungsbonus Schrott und sechs Heilung. Auf Entspannt steigt die normale Gegnerbeute um Faktor 1,3.
- [Wellen](waves.js) · Das Budget ist gerundet (Tabellenbudget + min(180, 2,8 × Endloswellen)) × Schwierigkeitsfaktor × (1 + 0,025 × Kartenindex). Elite kostet das 1,65-Fache. Die Grund-LP folgen zwischen Welle 1, 10, 20, 30, 40 und 50 den Faktoren 1 / 2,25 / 4,65 / 7,6 / 10,6 / 15,5. Bosse verwenden 1’250 / 2’980 / 5’650 / 9’800 / 16’200 mal Typ- und Schwierigkeitsfaktor. Die [Gegnertabelle](threats.js) legt die fünf Budget-, Schadens-, Reaktions- und Elitestufen fest.
- [Waffen und Bauten](ARSENAL.md) · Dort stehen Schadensformeln, Treffergrenzen, Feuerraten, Rüstung, Reichweiten, Baukosten und die Basischancen 50 / 28 / 15 / 6 / 1 %. Schrott- und Forschungsanlagen liefern je Welle höchstens drei Pakete. Verkauf bringt 70 % der tatsächlich investierten Summe, abgerundet.
- [Profil](progress.js) · Der Dosenfaktor beträgt 0,8 / 1 / 1,4 / 1,9 / 2,6 mal (1 + 0,12 × Kartenindex). Jede abgeschlossene Welle und jeder besiegte Boss bringen Dosen. Erfolge werden einmalig gebucht. Charakterwerte und Forschungskosten stehen in der [Anleitung](README.md).

## Zusätzliche Nachweise

[Acht Kampagnen in Serie 7](reports/kampagnen-7.json) verwenden das Mittelland. «Neu» setzt die Knotenliste leer. Der Simulator prüft keine Kaufvoraussetzungen der Figuren. «Voll» setzt alle 60 Knoten. Bei Niederlagen vor fünf Minuten bleibt die Fünf-Minuten-Stufe leer. Martin scheiterte mit voller Forschung auf Schwer in Welle 3 und auf Geschäftsleitung in Welle 7, gewann auf Albtraum und schloss auf Entspannt Welle 100 ab. Ted gewann auf Geschäftsleitung in 1’723,43 s. Im [separaten Endloslauf](reports/endlos-7.json) schaffte Ted 100 Wellen mit 20 Bossen und sechs verlorenen Gebäuden in 3’560,10 s. Einzelfälle belegen das Erreichen dieser Spielzustände. Sie erlauben keine Rangfolge der Schwierigkeitsstufen.

Frühere Einzelmessungen sind als [Kampagnen der Serie 4](reports/kampagnen.json), [Endloslauf der Serie 4](reports/endlos.json), [Kampagnen der Serie 6](reports/kampagnen-6.json) und [Endloslauf der Serie 6](reports/endlos-6.json) abgelegt. Die [Lastmessungen](PLAN.md) laufen getrennt von den Spielserien.
