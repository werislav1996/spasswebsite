# Grand Ted Auto · Martin City – Fahrprüfung vom 19. Dezember 2026

[Spiel starten](../martin-city.html) · [Steuerung und Hafenrennen](NACHTSCHICHT.md) · [Wandkontakt, 3,7 s](pruefung/wandkontakt.webm) · [Seering bei Rot, 9,5 s](pruefung/seering.webm)

Die beiden stummen Chrome-Aufnahmen zeigen die laufende Simulation mit Verkehr bei 1152 × 648. Die Wandfahrt ist am Kontakt in halber Geschwindigkeit zu sehen. Der Rennclip zeigt die drei Kurven und das Ziel in vier Ausschnitten. Die Richtungseingaben stammen aus einem Skript. Für die Aufnahme des knappen Duells folgte der Testfahrer zunächst mit seitlichem Abstand Dianas Linie und beschleunigte auf der Zielgeraden.

## Zürisee 84 am MINI MART

Messung mit den drei Diagnoseblöcken aus dem Auftrag, vor und nach der Änderung im lokalen Repository. Ausgangsdateien waren `driving.js` mit Blob `a1c27d9ee988` und `calls.js` mit Blob `f86310643764`. Für jede Zeile startet `park-3` rechts von `b80_80` mit Tempo 300. Danach folgen 15 Schritte zu 1/60 s mit vollem Richtungseingang. Tempo in Welteinheiten/s, Strecke entlang der Wand in Welteinheiten.

| Winkel zur Wand | Tempo vorher | Tempo nachher | Strecke vorher | Strecke nachher | Schaden vorher | Schaden nachher |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0° | 319,604 | 319,604 | 77,976 | 77,976 | 0 | 0 |
| 1° | 120,306 | 298,923 | 47,365 | 75,329 | 0 | 0 |
| 10° | 108,862 | 292,971 | 44,299 | 73,945 | 0 | 0 |
| 30° | 56,608 | 258,329 | 27,403 | 65,043 | 3 | 3 |
| 45° | 30,113 | 213,394 | 15,781 | 53,405 | 6 | 6 |

Bei 1° bleiben 93,5 % des parallelen Tempos und 96,6 % der Strecke. Bei 90° blieb der Wagen im Nachtest 100 Schritte stehen, ohne zweiten Schadensimpuls. Ein zusätzlicher Fünfsekundentest an einer langen geraden Testwand mit trockenem und nassem Asphalt ergab bei 1°, 10°, 30°, 45°, 60°, 80°, 89° und 90° jeweils weniger Tempo und Strecke als bei paralleler Fahrt.

Beim ersten Umbau zog eine kleine Restgeschwindigkeit den Lara GT nach einem fast frontalen Aufprall in die Garagendurchfahrt. Der Test «Kiosk 24 to Pier 9» schlug dadurch fehl. Nach der Korrektur bestanden alle drei Fahrzeugvarianten. Unter einer Welteinheit/s oder zwei Prozent des Aufpralltempos normal zur Wand wird der Rest als Stillstand behandelt. Bei anhaltendem Kontakt zählt für den Antrieb nur der Anteil entlang der Fassade.

## Polizeisperre und Referenzrunde

Bei der Aktivierung der echten Vier-Sterne-Sperre fuhr der Zürisee von +23 aus dem Balken heraus. Nach zwei Schritten lag das Tempo vorher bei 54,9 mit 5 Schaden und nachher bei 219,5 ohne Schaden. Aus −48 war der Wagen nach zwei Schritten noch vor dem Balken. Bei der Anfahrt aus −70 ergaben sich nach 37 Schritten folgende Werte.

| Seitlicher Versatz | 0 | 42 | 44 | 50 | 76 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Schaden vorher | 6 | 8 | 0 | 0 | 0 |
| Schaden nachher | 6 | 6 | 5 | 2 | 0 |

Bei einer Vorgabe von 22 s drehte Dianas Wagen früher dreimal um 90° in einem Schritt. Die grösste gemessene Drehung auf der ganzen neuen Runde beträgt 1,602° bei 60 Hz. Die ersten Eintritte in die Kontrollbereiche lagen bei 5,15 / 10,62 / 16,73 / 22,00 s. Der Rand des Zielkreises zählt für beide Wagen bei 128 Einheiten Abstand. Die vorgegebene Zeit bleibt vom Ruf abhängig. Dianas Referenzfahrzeug gehört nicht zum Verkehr.

## Geänderte Dateien und Suchanker

| Datei | Suchanker und Aufgabe |
| --- | --- |
| [driving.js](driving.js) | `wallContact`, `step`, `recoil`, `samplePosition`, `wheelMotion` – Bewegung, Folgekontakte, Lastwechsel und Radweg |
| [layout.js](layout.js), [game.js](game.js) | `blocker`, `get barrier`, `damage` – Gebäudeidentität, Zugriff auf den Balken und Aufprallstärke. `moveBody` bleibt unverändert. |
| [pursuit.js](pursuit.js), [view.js](view.js) | `barrierContact`, `MC.Pursuit.barrier`, `suspension` – überstrichene Fahrzeugkapsel, gemeinsame Balkenmasse und Karosseriebewegung über den Rädern |
| [audio.js](audio.js) | `Sound.event`, `roadLevel`, `scrape`, `collision`, `skid` – kurze, bei Sprache abgesenkte Effekte |
| [calls.js](calls.js) | `@MC:SEERING`, `referenceLap`, `ghost`, `split`, `case 3` – Kurven, Startmodell, Kontrollpunkte und Zahlung |
| [NACHTSCHICHT.md](NACHTSCHICHT.md), dieses Protokoll | «Seering bei Rot», Messwerte, Prüfungen und beide WebM-Aufnahmen |

## Nachweise und Grenzen

Die Kennungen folgen der [Qualitätscheckliste](../QUALITY_CHECKLIST.md). Getestet unter Windows mit Node 24.15.0 und Chrome 159.0.8154.108 in isolierten Profilen. Der Einstieg war `martin-city.html`, die Katalog-ID ist `martin-city`.

| Prüfung | Status | Nachweis |
| --- | --- | --- |
| M1, M3, M4, M7–M9, T8 | Bestanden | `node --test tests/martin-city.test.cjs` ergab vorab 14/14 und danach 16/16. [Zwei reguläre Fahrten](../tests/martin-city.test.cjs) prüfen den Weg vom Start zu Fuss zum Zürisee und weiter zum MINI MART sowie die Fahrt mit dem übernommenen Nachtbus ins Busfeld. «Millimeterarbeit» zahlte einmal 820 CHF. Die gesamte Martin-City-Auswahl aus 16 Testdateien bestand mit 222/222. |
| M1, P3, P4 | Bestanden | [Fahrphysik](../tests/martin-driving.test.cjs), [Sperren](../tests/martin-barriers.test.cjs) und [Räder](../tests/martin-voices.test.cjs) prüfen unter anderem Gegenlenken, Westhof-Ecke, zweites Haus, Gespanne, Wechsel, Totalschaden, beide Balkenenden, freie Spur, Ausfahrt und Stand beim Schliessen. Pegel, Hüllkurven und Prioritäten wurden über die Audioaufrufe geprüft. |
| M4, M7, M8 | Bestanden | [Seering](../tests/martin-seering.test.cjs) prüft Fahrbahn, Gebäude, Anhänger, Modell, Reihenfolge, Gleichstand, Zeitlimit, Wiederholung und einmalige Zahlung in Story und freier Fahrt. Einzelne Tests setzen die Position für Grenzfälle gezielt. In Chrome blieben nach Telefonabbruch, Zeitüberschreitung und Ausstieg am vorbereiteten Start die Storyphase und der bisherige Zähler erhalten. |
| A4–A6, A8, T1, T2, T7 | Bestanden | `python -X utf8 tests/martin-drive.browser.py` prüft [die echte Browser-Schleife](../tests/martin-drive.browser.py) unter `/spasswebsite/`. Bei 1366 × 768 und vorgegebenen 30, 60 und 120 Bildern/s war der Zustand bei festem 60-Hz-Spielschritt identisch. Emulierte Zweifingerbedienung bei 390 × 844 und 844 × 390, Bremsen, Loslassen, Pause, Fokusverlust, Rückkehr, Radio und Stummschalten bestanden. Keine gemeldeten Seiten- oder HTTP-Fehler. |
| M3, M4, P5 | Bestanden | In Chrome führte die freie Fahrt ab dem ersten Einstieg über das Telefon und den Kai zum Sieg in 9,9 s. Nach Neuladen blieben ein Abschluss und die Auszahlung von 1300 CHF erhalten. Im gefilmten Lauf betrug die Zeit 20,7 s. Eine separate Verfolgung ab vier Sternen mit reduzierter Bewegung lief über Warnzeit und Ablauf der Sperre bis zur Eskalation auf fünf Sterne. |
| T4, T5 | Bestanden | In den Testprofilen blieben `mc.harbour.v1`, `mc.harbour.v1.free` sowie die jeweiligen Sicherungen `.before44` und `.beforeCity20` getrennt und die Sicherungen beim erneuten Schreiben bytegleich. [Migrationstest](../tests/martin-living-migration.py) mit vier frisch aus Revision `7677bb4` erzeugten Ständen für Story, Telefon, Nachtschicht und Altstadt bestanden. Persönliche Spielstände wurden nicht geöffnet. |
| T1–T3, P4 | Nicht geprüft | Physische Mobilgeräte, reale Displayfrequenzen, Eingabelatenz, Langzeitleistung und Lautsprecherklang. Die Browserprüfungen verwenden kontrollierte Bildzeiten und emulierten Touch. |
