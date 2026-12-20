# THE LAST CAN · Treffer und Flanken

20. Dezember 2026 · `the-last-can` · Ausgangsstand `42b1350` von `werislav1996/spasswebsite`. Geprüft unter Windows mit Node 24.15.0 und Chrome 159.0.8154.108. Die vier Git-Blobs stimmen mit dem Auftrag überein. Der Stand enthält bereits 19 Anlagen einschliesslich Bergungsstation und 86 passive Gegenstände. Beide Erweiterungen bleiben erhalten.

## Beide Diagnosen

Die beiden Blöcke liefen je einzeln mit `node --input-type=module` im Repository-Stamm, vor und nach der Korrektur. Startwert 1729, Martin, Standardpistole, ein Schritt von 1/30 s. Die Zahlen geben abgezogene Lebenspunkte an.

| Krabbler | Reihenfolge | Vorher vorne / hinten | Jetzt vorne / hinten |
| ---: | --- | ---: | ---: |
| 2 | normal | 9 / 0 | 9 / 0 |
| 2 | umgekehrt | 0 / 9 | 9 / 0 |
| 18 | normal | 9 / 0 | 9 / 0 |
| 18 | umgekehrt | 0 / 9 | 9 / 0 |

| Abstand | Front vorher | Front jetzt | Rücken vorher | Rücken jetzt |
| ---: | ---: | ---: | ---: | ---: |
| 49 | 31 | 8,68 | 8,68 | 31 |
| 50 | 8,68 | 8,68 | 31 | 31 |

[Kontakttests](../tests/contacts.test.js) · Die acht Diagnosefälle waren vor dem Eingriff automatisiert. Vier davon schlugen wie erwartet fehl. Jetzt bestehen alle acht sowie die Prüfungen für Gegenrichtung, Gittergrenze, schräge Bahn, unterschiedliche Radien, Tangente, Gleichstand, Start im Kreis, Nullweg und Restflugzeit. Der grösste reguläre Bossradius beträgt 42, einzelne Beine und Flügel haben Radius 17. Neben der bisherigen Reserve von 62 berücksichtigt die Vorauswahl grössere Radien aus dem räumlichen Index. Getestet wurde auch ein künstlich vergrösserter Boss mit Radius 86.

## Bildfolgen aus dem Spiel

[Chrome-Test](../tests/contacts.py) · Mit `python tests/contacts.py` im Spielordner erzeugen. Die Ausschnitte zeigen echte Simulationsschritte mit eingeblendeter Spielzeit. Der isolierte Vergleich hält die Blickrichtung des Schildträgers kurz fest. Für die Bilder beträgt der Abstand 140, damit ein Geschoss im Anflug sichtbar ist. Die Schadenszahl im Spiel ist auf ganze Punkte gerundet.

**Front** · Die Platte federt ein und der Funke prallt nach links ab.

![Anflug, Plattenkontakt und Rückkehr](../previews/front.png)

**Rücken** · Die Platte bleibt rechts, der Schlag trifft links das Chassis.

![Anflug, Rumpftreffer und Rückkehr](../previews/ruecken.png)

**Westbrücke** · Welle 13 mit deaktivierter Automatik. Die Krabbler folgen dem Schildträger.

![Schildträger und zwei Krabbler an der Westbrücke](../previews/bruecke.png)

## Kampagnen

Drei Reihen mit je 384 identischen Startwerten ab 20 261 218, Normal und gleichem Forschungsstand. Die Steuerung und die Baupläne von [simulate.js](../tools/simulate.js) blieben gleich. Die mittlere Reihe hat alle neuen Kampfregeln und verwendet die bisherige `waves.js` aus `42b1350`. Die letzte Reihe enthält zusätzlich die beiden neuen Aufstellungen. Jeweils `node tools/simulate.js 384 20261218 50 1` und paarweise `node tools/compare.js vorher.json nachher.json`. [Summen und alle Vergleichspaare](treffer-vergleich.json) enthalten Welle und Sieg je Startwert. Die drei Reihen umfassen zusammen 1’152 Durchgänge.

| Kennzahl | Ausgangsstand | Neue Treffer | Mit beiden Aufstellungen |
| --- | ---: | ---: | ---: |
| Siege | 301 | 267 | 267 |
| Siegquote | 78,4 % | 69,5 % | 69,5 % |
| Mittlere Welle | 45,82 | 44,69 | 44,80 |
| Erste Wahl in s | 21,37 | 21,36 | 21,36 |
| Erste Evolution in Welle | 19,18 | 19,51 | 19,31 |
| Läufe mit Evolution | 340 | 341 | 339 |
| Mittlere Siegdauer in s | 1’715,81 | 1’715,83 | 1’716,67 |
| Zeitüberschreitungen | 0 | 0 | 0 |

Die Korrekturen an Flugbahn, Kontakt, Deckung und Schadensseite verändern das Ergebnis deutlich. 67 frühere Siege wurden Niederlagen, 33 frühere Niederlagen wurden Siege. Welcher Teil wie viel beiträgt, lässt sich aus diesem Vergleich nicht ableiten. Der grösste Rückgang lag im Black Forest mit 47 auf 32 Siege aus 64. Waffenwerte und Schwierigkeitsgrade blieben unverändert.

Die Aufstellungen änderten anschliessend je acht Ergebnisse in beide Richtungen. Im Mittelland sank die Zahl der Siege von 56 auf 55 und im Industriegebiet stieg sie von 56 auf 57. Für die anderen vier Karten waren sämtliche 256 vollständigen Einzelzeilen zwischen der mittleren und der letzten Reihe identisch.

| Bauweise, je 48 Läufe | Siege ursprünglich | Vor Gruppenwechsel | Danach | Mittlere Welle danach |
| --- | ---: | ---: | ---: | ---: |
| Angriff | 34 | 26 | 27 | 45,65 |
| Verteidigung | 44 | 42 | 43 | 48,10 |
| Festung | 46 | 42 | 42 | 47,10 |
| Drohnen | 43 | 39 | 37 | 46,19 |
| Ressourcen | 22 | 23 | 21 | 39,71 |
| Präzision | 35 | 34 | 34 | 42,23 |
| Zufall | 34 | 25 | 26 | 43,19 |
| Balance | 43 | 36 | 37 | 46,23 |

Die acht zusätzlichen Läufe mit `node tools/campaign.js` erreichten vor und nach den Gruppenänderungen in Skriptreihenfolge 72/81, 50/50, 50/50, 100/100, 5/5, 1/1, 48/50 und 50/50 **abgeschlossene** Wellen. Die beiden neuen Profile auf Normal erreichten nach fünf Minuten Stufe 12 und 14. Auf Schwer und Albtraum verlor Martin in diesen Einzelläufen schon vor den geänderten Wellen. Die Ergebnisse gelten für diese automatischen Steuerungen. Eine Aussage zur menschlichen Siegchance erfordert Spieltests mit Personen.

## Prüfprotokoll

| Bereich | Status | Nachweis |
| --- | --- | --- |
| M1–M3, M9 · Flugbahn und Verteidigung | Bestanden | Gewehr trifft drei Ziele, Armbrust zwei mit Rückstoss. Bumerang, Rakete, Eis, Deckung, Steilfeuer, Flächen, Schild und Folgeschäden in [contacts.test.js](../tests/contacts.test.js). |
| M2–M4 · Wege | Bestanden | [Aufstellungen](../tests/formations.test.js) prüfen beide Zugänge, Ausweichpunkte, Zeitversatz, Flanke, Schuss über das südliche Förderband in der Dampfpause und Kernangriff mit und ohne Mauer. In 6’000 verglichenen Plänen über Wellen 1–100, sechs Karten, fünf Schwierigkeiten und zwei Startwerte blieben 5’980 gleich. Bei den 20 gezielten Varianten stimmen Kosten, Typen, Elite und Zufallsstand nach dem Aufmarsch überein. |
| M6–M8 · Bosse und Fortsetzung | Bestanden | `node tools/endless.js` erreichte mit General Ted, Festung, Entspannt und voller Forschung beim ersten Startwert 20 264 692 Welle 100 nach 3’549,73 s, 20 Bossen und drei verlorenen Gebäuden. Die Node-Tests decken die zehn Bosse, Stromzuteilung, Rettung am Fluss und Wiederbelebung ab. |
| A1, A4–A8, T1–T2 · Bedienung | Bestanden | `python tests/browser.py`, `field.py`, `contacts.py` und `catalog.py` aus dem Testordner unter Chrome. Katalog und Direktstart unter /spasswebsite/, Bau, Pause, Fokusverlust, Fortsetzen, Sieg, Niederlage, Welle 51, Tastatur und Mehrfingerbedienung. Mit Maus bei 1366 × 768 sowie emuliertem Touch bei 844 × 390 und 390 × 844 traf die Automatik das nähere linke Ziel und manuelles Zielen das rechte. Loslassen und Touch-Abbruch lösten die Richtung. |
| P2–P4 · Rückmeldung | Bestanden | [Waffen](../tests/actors.test.js) und [Trefferklänge](../tests/feedback.test.js) prüfen Ladeende, Waffenwechsel, Schildkante, Effekte und Tonbegrenzung. 1’000 Treffer ergeben höchstens 280 Effekte, je einen Klang pro Trefferart im selben Augenblick und denselben Zufallsstand mit und ohne Ausgabe. `python tests/audio.py firefox` erzeugte zwölf Musikzustände, 38 Klänge und 24 Waffen im OfflineAudioContext. Unter Windows-WebKit bestand der lautlose Ersatzbetrieb. |
| T4–T5 · Spielstand | Bestanden | `python tests/profile.py` prüft Import, Export, Rückfrage, Zurücksetzen, Forschung und einmalige Siegesbuchung. Sieben im Ausgangsstand erzeugte v2-Stände mit fliegenden Geschossen liefen nach dem Laden unter den neuen Regeln deterministisch weiter. [Speichertests](../tests/storage.test.js) erfassen alle 19 Gebäude und 24 Evolutionen. Es gibt keine neuen Pflichtfelder. |
| T8 · Automatisierte Tests | Bestanden | `npm test` im Spielordner ergab 149/149. Der Ausgangsstand hatte eine veraltete Erwartung von 84 statt 86 passiven Gegenständen. Weitere 23 lokal vorhandene Prüfungen zu Bauplänen, Angeboten und Bergung bestanden separat in einer Testkopie. |
| T1–T3, P3–P4 · Hardware und Langzeiteindruck | Nicht geprüft | Keine realen Touchgeräte, keine Hörprobe über Lautsprecher und kein menschlicher Kampagnendurchlauf. Keine Messung der Eingabelatenz oder des Langzeit-Speicherverlaufs. Die zusätzliche historische 768er-Reihe wurde nicht wiederholt. |
| M5, M10 · Mehrspieler und Rätsel | Nicht zutreffend | Das Spiel ist ein Einzelspieler-Titel. Es wurden keine Rätsel eingeführt. |

## Lastmessung

`node tools/stress-sim.js 300` auf einem AMD Ryzen 7 7445HS nach Abschluss der Vergleichsreihen. Je 60 Schritte zum Aufwärmen und 300 Messungen, sechs Türme und sechs Evolutionen. Kein Schritt der Vergleichsmessung überschritt 33,3 ms.

| Gegner | Mittel vorher / nachher in ms | 95. Perzentil vorher / nachher in ms |
| ---: | ---: | ---: |
| 100 | 0,352 / 0,352 | 0,853 / 0,754 |
| 250 | 0,525 / 0,550 | 1,153 / 1,187 |
| 500 | 0,870 / 0,862 | 1,585 / 1,775 |
| 1’000 | 1,540 / 1,574 | 2,545 / 3,143 |

Bei 1’000 Gegnern lag der grösste Stichprobenwert des JavaScript-Heaps bei 27,17 beziehungsweise 28,07 MiB. Im separaten Chrome-Vergleich mit der Szene aus [performance.py](../tests/performance.py), 1366 × 768, je drei wechselweise ausgeführten Messungen zu 120 Bildern und ohne parallele Kampagnen sank der Median von 55,39 auf 51,43 Bilder/s. Das mittlere der drei 95. Perzentile stieg von 33,3 auf 33,4 ms. Die Einzelmessungen schwankten zwischen 49,32 und 55,81 Bildern/s. Eine Zusatzmessung mit erzwungenem Auslesen der Bildpunkte unter paralleler Last wurde wegen langer Laufzeit abgebrochen.
