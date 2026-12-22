# Swissman · Türen, Treppen und Verfolgung

## Was eine Wache weiss

`swiss-verfolgung.js` kopiert bei einer Sichtprobe, einem verwertbaren Schall oder einer Meldung Position samt Höhe, Zeit und Art in `e.spur`. Die jüngste Sichtung, die Richtung aus zwei aufeinanderfolgenden Sichtproben und der zuletzt beobachtete Türdurchgang bleiben getrennt von Schall und Meldungen erhalten. Der Anmarsch liest den gespeicherten Hinweis. Die nächste Sichtprobe kann das Ziel ersetzen. Andere Wachen, die denselben Ort gehört haben, sichern ihre Position, wenn in der Nähe bereits eine besser geeignete Streife unterwegs ist. Der Vergleich priorisiert mobile Rollen und die Entfernung. Scharfschützen, Pflichtreserve und Kommandant behalten Sonderaufgaben.

`swiss-wege.js` verwendet für Fusswege die vorhandenen Kanten mit 3D-Länge und Bodenprobe. Wasser-, Luft- und Seilwege entfallen. Die feste Auswahl liegt einmal je Karte im Speicher. Standflächen, Fahrzeuge, Sperren und Türstellungen stammen aus der laufenden Partie. Ein dynamischer Anmarsch prüft die Erreichbarkeit des nächsten Anschlusses. Vorbereitete Dienstwege behalten ihre festen Halteplätze, insbesondere beim Ausstieg neben Fahrzeugen. Ein Zugang mit geschlossenem Blatt kostet bei der Wegwahl zusätzlich 0,59 Sekunden bei 2,72 m/s. Der Kompass und die Fahrzeugsteuerung behalten den bisherigen Kartengraphen.

Die erste gehfähige Wache reserviert den Durchgang kurz, wendet sich der Tür zu und bedient sie aus höchstens 1,17 m Entfernung. Nach 0,22 Sekunden startet die normale Öffnung über `oeffnen`. Ab mehr als 90 % Öffnung kann sie weitergehen, sofern der reale Körper in `move` durchpasst. Die Tür reagiert weiterhin auf Personen im Schliessbereich. Nachfolger warten, Gegenverkehr weicht seitlich aus. Eine ausgefallene Person verliert die Reservierung. Der Dienst verbraucht den einmaligen Sturmeffekt in der Villa nicht.

`erreicht` prüft 3D-Abstand, Höhenunterschied und den freien Weg, bei grossen Ankunftsradien zusätzlich den Zielraum. Die Anmarschfrist berücksichtigt Restweg und Türzeiten und ist auf 240 Sekunden begrenzt. Wenn der verbleibende Weg 5,4 Sekunden lang nicht kürzer wird, sichert die Wache den letzten Zugang. Erst am plausiblen Ort beginnt die lokale Suche mit 6, 10 oder 15 Sekunden. Danach bleibt die Wache auf dem Rückweg noch 2,3 Sekunden besonders aufmerksam. Für einen ausdrücklich gesicherten Zugang läuft die gleiche Beobachtungsdauer ohne Rundgang.

Die Prüfung in `validSwissDienst` umfasst unter anderem Türnummer und Türposition auf der Route, Klinke, Durchlass, Hinweisart und Quelle, Fortschritt und Suchzeit. Ältere Zustände ohne `e.spur` sind zulässig. Für ältere laufende Nachforschungen bildet die Wache den ersten Hinweis aus ihrem bereits gespeicherten Ziel.

## Zürcher Spieltest

Ausgeführt unter Windows mit Node 24.15.0. `node tests/swiss-verfolgung.mjs zuerich` verwendet `step` mit 120 Hz. `tests/swiss-verfolgung-lauf.mjs` exportiert dasselbe Eingabeskript für den Browser. Beim Aufbau steht die reguläre Streife 2 im Blickfeld. Die übrigen Wachen sind für diesen Versuch aus der Simulation genommen. Ab der ersten Sichtprobe erhält der Spieler ausschliesslich Eingaben. Er schliesst die beiden zuvor offenen Türen per Interaktion und feuert während der Flucht zwei Schüsse ab. Die Schüsse geben der Wache auch nach dem Sichtverlust eine akustische Spur. Beim Abstieg im Haupttreppenhaus wird an der ersten bewegten Tür und auf dem Zwischenpodest bei 10 m gespeichert und über `lesen` geladen. Die Türprotokolle werden auf Doppelaktionen geprüft.

| Weg | Tür-IDs in Laufrichtung | Leicht | Normal | Schwer |
|---|---|---:|---:|---:|
| Küche, Diele, Stockflur, Treppenhaus abwärts | 7, 8 | 22,02 s | 21,93 s | 21,70 s |
| Diele, Garderobe, Hofstiege abwärts | 4, 6 | 17,05 s | 16,94 s | 16,85 s |
| Haupttreppe aufwärts, Stockflur, Diele | 8, 7 | 16,62 s | 16,53 s | 16,44 s |
| Hofstiege aufwärts, Garderobe, Diele | 6, 4 | 16,07 s | 15,89 s | 15,71 s |

Die Zeiten messen bis zur Wiederentdeckung auf der Zieletage nach beiden Türöffnungen. In allen zwölf Fällen wurden die Höhen von 12 über 10, 8 und 6 bis 4 m bzw. in Gegenrichtung durchlaufen. Beim Abstieg auf Normal begann die Wache Tür 7 nach 3,61 s und Tür 8 nach 5,83 s zu öffnen. Die Abstände lagen bei 1,16 und 1,15 m. Mit gesetzter Umgebungsvariable `WEG=1` erscheinen zusätzlich Hinweise, Räume und Wegfortschritt im Laufprotokoll.

Im verdeckten Vergleich entfallen die Schüsse. Der Spieler bleibt nach beiden Türen geduckt auf einer von zwei unterschiedlichen Seiten im Treppenhaus. Je Stufe stimmen die Stichproben der Wachenposition, Blickrichtung, Zustände, Wegpunkte und Hinweise bis zur Rückkehrentscheidung überein. Die gemessenen Suchfenster waren 2,85–8,85 s, 4,43–14,43 s und 4,16–19,17 s. Die Abweichung von einer Hundertstelsekunde entsteht durch den Welttakt und gerundete Ausgaben.

## Einzelwege und Sperren

`node tests/swiss-verfolgung.mjs wege` prüft isolierte Anmärsche mit 30 Hz. Jeder Aufbau löst einmal ein Explosionsgeräusch am Ziel über `notice` aus. Die anschliessenden Wege und Türbewegungen laufen in der KI. Die Tabelle zeigt die Zeit bis zum Suchbeginn auf Normal, in Zürich auf Leicht. Diese Prüfungen decken einzelne Wege ab. Für die vollständigen Missionsläufe gibt es eigene Tests.

| Mission | Beobachteter Weg | Anmarsch |
|---|---|---:|
| 01 | Hausflur 12 direkt über Hausflur 4, 29,05 m Fussweg | 9,93 s |
| 02 | Abflughalle zur Galerie Nord, zusätzlich genau unter der Galerie gestartet | 21,00 / 22,27 s |
| 03 | Gastraum zum Lieferhof, danach mit blockierter Tür 4 über die Küche | 7,50 / 8,40 s |
| 04 | Haupttreppe zur Galerie, Diensttreppe bis ins Dachgeschoss | 13,80 / 17,00 s |
| 05 | Kaistiege zum Schiffskai | 17,10 s |
| 06 | Werkbank zum Hallensteg | 14,27 s |
| 07 | Alte Strasse über die Läufe zum Brückenansatz | 11,63 s |
| 08 | Schichtzimmer zur Regie, Filmarchiv zum Bergportal, Servicetreppe zum Schachtende | 40,27 / 37,37 / 20,40 s |
| 09 | Hotelbar zum Dachabsatz | 19,93 s |
| 10 | Ruheraum über Türen 0 und 4 zur Fernstation | 5,70 s |
| 11 | Umkleide über Türen 4 und 5 zur Montage | 16,37 s |
| 12 | Bühne zum Rang, Passage zur Hoftreppe | 15,43 / 35,67 s |

`node tests/swiss-dienst-wege.mjs` ergänzt die Reserven- und Fahrzeugtests. In Zürich passierten die Wachen 11, 2 und 5 die Tür 8 bei 1,47, 2,50 und 4,10 s. Der Spieler schloss sie vor Wache 5 mit `tuerGriff`. Im zweiten Versuch fiel der erste Öffner an der Klinke aus. Wache 2 übernahm, Wache 5 folgte hinkend. Die Durchgangszeiten lagen bei 1,77 und 3,60 s. Eine gesperrte oder verriegelte Tür 9 ohne Alternative blieb zu. Die Sperrmerkmale wurden im Testaufbau gesetzt. In Mission 10 verriegelt zusätzlich die aktive Fernsteuerung die drei vorhandenen Zugänge der Fernstation. Nach dem Aufstehen sind sie wieder bedienbar.

Im Réduit blieb eine im blockierten Lastenlift gestartete Wache auf dessen Etage. Der Graph führt zum oberen Ausgang über das Bergportal, das im separaten Versuch über die Treppe erreicht wurde. Die fehlenden Fussverbindungen über den See und an der Seilbahn werden am Graphen geprüft. Diese beiden Negativproben simulieren keine Fahrzeugfahrt.
