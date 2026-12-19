# Getting Over Ted · Prüfung vom 19. Dezember 2026

[Spiel starten](index.html) · [Spielprofil](../GAME_REFERENCES.md#spiel-getting-over-ted) · [Qualitätscheckliste](../QUALITY_CHECKLIST.md)

Geprüft wurde der lokale Arbeitsstand von `getting-over-ted` unter Windows. Die Ausgangsdateien entsprachen den Git-Blobs `c776cad0a108` für `game.js` und `fed92d4f19a5` für `model.js`. Node 24.15.0 und Chrome 159.0.8154.108 liefen lokal. Die Browserprüfungen verwendeten Playwright mit isoliertem Profil und HTTP unter `/spasswebsite/`.

## Eingaben und Ruhepose

**M1, P2, T2 · Ausgangsstand fehlgeschlagen, Wiederholung bestanden.** Dieselben Fingerwege ergaben vor der Änderung je nach Melderate unterschiedliche Landungen. Nach 29 Sekunden Ruhe blieb die Pfote bei zwei Melderaten eingezogen. Der Diagnoseblock und die integrierten Tests verwenden 390 × 844 CSS-Pixel, Empfindlichkeit 1,14 und eingeschaltete Präzision.

| Meldungen pro Sekunde | Landung und maximale Höhe vorher | Landung und maximale Höhe nachher | Ruhezeit vorher | Ruhezeit nachher |
| ---: | --- | --- | ---: | ---: |
| 30 | `cartons` · 3,207 m | `cartons` · 3,195 m | 0,017 s | 0,017 s |
| 60 | `manuals` · 3,217 m | `cartons` · 3,195 m | 29,417 s | 0,017 s |
| 120 | `cartons` · 3,195 m | `cartons` · 3,195 m | 29,417 s | 0,017 s |

- **Sprung** · In Modellkoordinaten der Fingergeste über 20 Schritte um (−0,79 / −0,27) ziehen, 12 Schritte halten, dann über 8 Schritte um (−0,8 / 2,25) wischen. Griff am Boden in Schritt 39, Lösen in 67, Ankunft in 122. Nach 280 Schritten liegt der gespeicherte Kartonmittelpunkt bei (0,595271 / 3,518914). Die maximale Höhe bezieht sich auf den Kartonboden.
- **Feinkorrektur** · 0,1 Einheiten nach rechts in 400 ms. Alle drei Fälle enden bei `tx = 0,8599` und `tuck = 0`. Im Chrome-Bildvergleich mit 120 Meldungen/s wacht Ted bei der dritten kleinen Verschiebung auf. Die alte Fassung schläft nach dem ganzen Zug noch. Auch 35 Sekunden Leerlauf, Sensorzittern, langsame Umkehr, Laden und Hängen am Ring sind abgedeckt.
- **Zeitachse** · Der Test `replay` in [der Hauptsuite](../tests/getting-over-ted.test.cjs) ruft die registrierten DOM-Handler und die Animationsschleife aus `game.js` auf. Die Renderfrequenz variiert unabhängig zwischen 30, 60 und 120 Bildern/s. Die Messpunkte kommen einzeln oder in Paketen bis 33,33 ms, mit und ohne wiederholten Endpunkt. Ein weiterer Lauf beginnt zwischen zwei Physikschritten.
- **Grenzen** · Bekannte Segmente werden beim Eintreffen verarbeitet. Der Renderloop lässt bei aufliegendem Finger bis 40 ms für eine noch unbekannte Bewegung offen. Bleibt die Meldung aus, läuft die Simulation beim nächsten Bild weiter. Nach mehr als 45 ms Abstand wird keine Bewegung über die Pause verteilt. Bereits simulierte Zeit wird nie nachgespielt. Mehr als 120 ms hinter der Simulation eintreffende Punkte aktualisieren nur die Fingerposition. Bei verspäteter Zustellung über das 40-ms-Fenster hinaus ist dieselbe Flugbahn nicht garantiert.

### Gemessene Verzögerung

**T3 · Eingabemessung bestanden.** In sechs zeitgesteuerten Chrome-Abwürfen über beide Ausrichtungen brauchten 140 `pointermove`-Aufrufe vom Versand bis zur Rückkehr im Median 0,1 ms, im 95. Perzentil 0,6 ms und maximal 2,8 ms. Das Ziel änderte sich beim ersten Bericht. Die Feder reagierte beim nächsten Physikschritt, der bei 30 und 60 Meldungen/s bereits im ersten Paket lag.

Ein zweiter Versuch nutzte die laufende Browseruhr, den normalen Renderloop und je 18 über Chrome DevTools Protocol gesendete Touchbewegungen. Gemessen wurde bis zum Ende des ersten Zeichenaufrufs mit veränderter Pfotenposition. Die erste Messung hatte bei hoher Zustellverzögerung eine Bewegung verloren. Nach Trennung des Zeitfensters für verspätete Punkte vom Renderfenster änderten alle 36 Bewegungen das Ziel. Werte in Millisekunden, je ein Lauf pro Stand und Ausrichtung.

| Emulierte Ansicht | Ab Handlerbeginn vorher, Median | Ab Handlerbeginn nachher, Median / Maximum | Ab Browser-Zeitstempel nachher, Median |
| --- | ---: | ---: | ---: |
| 390 × 844 | 5,5 | 5,6 / 22,4 | 52,2 |
| 844 × 390 | 5,5 | 5,9 / 21,3 | 51,8 |

Die Zeit ab Browser-Zeitstempel umfasst auch die Zustellung. Die Stichprobe misst weder den physischen Touchsensor noch die Bildschirmausgabe. Sie erlaubt keine Aussage zu allen Mobilgeräten.

## Umwege und Spielstände

**M2, M4, M7–M9, T4, T5 · Bestanden für die geprüften Fälle.** Die bestehenden Aufstiegsfolgen erreichten in allen drei Modi das Bett mit allen acht Aufgaben. Die Umwegläufe erreichten jede der sieben Zwischenflächen in Reihenfolge. Die Zahlen sind reproduzierte Testläufe, keine Sollzeiten für Spieler.

| Modus | Über den Dächern · Schritte / Zeit | Über den Grat · Schritte / Zeit |
| --- | ---: | ---: |
| Eine Pfote reicht | 1870 / 15,583 s | 1524 / 12,700 s |
| Kuschelkater | 1697 / 14,142 s | 1516 / 12,633 s |
| Neun Leben waren gestern | 1870 / 15,583 s | 1694 / 14,117 s |

- Die Uhr beginnt beim Verlassen von `antenna` oder `saddle`. Erneutes Aufsetzen auf derselben Fläche zählt einmal. Erst die Ankunft des Kartons auf `dish` oder `snow` löst `split` aus. Tram, ausgelassener Mast, Eisrinne, Sturz und Netz ergeben keine Zeit. Ein Gratlauf mit bereits gesammelter Gräte gelingt ebenfalls.
- `getting-over-ted.v2` speichert den laufenden Versuch optional als `passage` mit Route, Startschritt und erreichtem Index. `history[mode].splits` enthält Bestzeiten in ganzen Schritten. Am Ziel wird der Versuch vor dem Speichern entfernt. Getestet sind frühere V1- und V2-Daten, ungültige Versuche, Wiederaufnahme, Fokusverlust direkt am Ziel, fünf simulierte Pausenminuten und identische, langsamere oder schnellere Wiederholungen. Bestehende Gipfelrekorde, Abzeichen, Kartons und Gräten bleiben erhalten.
- Im Browser wurden gespeicherte Zustände acht Schritte vor beiden Ankünften geladen. In beiden Ausrichtungen erschien die Zeit unten im Hinweisfeld, blieb im Rekordmenü erhalten und erschien nach dem Neuladen kein zweites Mal. Die vollständigen Umwege liefen in Node.

## Darstellung, Ton und Bedienung

**A1–A5, A7, A8, P1–P5, T1, T2, T7 · Bestanden für folgende Abläufe.** Desktop-Chrome mit 1366 × 768 sowie Fenster mit 390 × 844 und 844 × 390 für Maus und Tastatur. Mobile Touchansichten separat emuliert, jeweils mit Gerätepixelfaktor 1.

- Direktstart, Start über die Spielhalle und Rückweg, Anleitung, Mausoption, Pause, Weiterspielen, Menü, Neuladen und Neustart. Ein erster Kataloglauf erreichte den Pausendialog nicht. Beim Nachtest nach abgeschlossenem Laden funktionierten Einstieg, Pause und Rückweg. Die abschliessenden Läufe zeigten keine JavaScript- oder HTTP-Fehler.
- Maus mit und ohne Taste, rechte Taste zum Neuansetzen, Umschalt, alle vier WASD-Richtungen, P, Escape und Fokusverlust. 16 Pixel Mausweg ergaben im Hochformat 0,27641 Einheiten und mit Umschalt 0,10780. Im Querformat waren es 0,27407 und 0,10689. Die sechs zeitgesteuerten Abwürfe im Browser trafen dieselben Schritte wie die Modelltests.
- 22 Szenen mit echten Browser-Handlern, emuliertem Touchstart, zeitgestempelten synthetischen Pointerbewegungen und gesteuerten Bildern. Die lokalen `probe`-Einstiege setzen die Figur an die jeweilige Teststelle. Geprüft wurden Holz, Karton, Abrutschen am Metallregal, Abfangen beim Fallen, Schlaf, Ring bis `landing`, Eis bis `lip` und Bremsen. Karton, Abrutschen und Bremsen liefen zusätzlich mit reduzierter Bewegung.
- In 876 ausgewerteten Bildern einschliesslich 266 Griffbildern blieb die projizierte Arbeitspfote weniger als 0,01 CSS-Pixel vom Modellpunkt entfernt. Im Griff galt das auch gegenüber der Kante zuzüglich Pfotenradius, bei Zoom 0,698 bis 1 und beim Seitenwechsel rechts–links–rechts. Auf Eis betrug der Abstand zur Bremskontur einschliesslich Pfotenradius weniger als 0,44 CSS-Pixel. Kein fester Eisgriff.
- Die Schulter übernimmt die Last in 75 ms. Rückfederung ab dem Lösen, Stauchung nach Aufprallgeschwindigkeit, zuerst belastete Ecke und bleibende Knicke wurden mit Posen- und Modelltests geprüft. Die Web-Audio-Zielwerte für das Gleiten erreichten 0,210 und beim Bremsen 0,493. Der Krallenkanal blieb auf Eis stumm. Mehrere Physikschritte lösten die getesteten Kontakttöne nur einmal aus.

## Umfang und Nachprüfung

**A9, D1–D4, T8 · Bestanden.** 85 Haupttests vor der Änderung. Im Ziel-Checkout nach der Änderung 107 Haupttests und 20 weitere Tests für Posen und Ton, alle bestanden. Die Befehle laufen ab Repository-Wurzel.

```sh
node --test tests/getting-over-ted.test.cjs
node --test tests/getting-over-ted-audio.test.cjs tests/getting-over-ted-pose.test.cjs
git diff --check -- GAME_REFERENCES.md getting-over-ted tests/getting-over-ted.test.cjs
```

| Geänderte Dateien | Zuständigkeit |
| --- | --- |
| [game.js](game.js), [index.html](index.html) | Eingabe und Zeitachse, Hilfe, Zielhinweis, Profil, Rekordmenü und aktualisierte Skriptadressen |
| [model.js](model.js) | Bewegungsreferenz, Kontaktinformationen, Zeitversuche und gespeicherter Fortschritt |
| [pose.js](pose.js), [ted.js](ted.js) | Gelenke, Krallen, Abstützen, Karton und Ruhepose |
| [world.js](world.js), [sound.js](sound.js) | Kontaktmarken, Gleitspur und Klang |
| [Haupttests](../tests/getting-over-ted.test.cjs), [Spielprofil](../GAME_REFERENCES.md#spiel-getting-over-ted), dieses Protokoll | Regressionstests, Bedienung und Nachweise |

Die Karte in `ascent.js`, die gemeinsam verwendeten Assets und die Kraft-, Reibungs- und Kollisionsparameter blieben unverändert. Der Vergleich erfolgte gegen die vorhandenen Arbeitsdateien. Bereits geänderte Dateien im Checkout wurden erhalten.

**Nicht geprüft** · Physische Mobilgeräte, Safari und Firefox, manuelle Hörprobe, durchgehende manuelle Gipfelrunde, sämtliche Menükombinationen, Vollbild und Drehung während einer Geste, blockierter Browserspeicher, Speicherverbrauch und Langzeit-Bildraten. Die Automatisierung prüft die beschriebenen Einzelabläufe. Eine veröffentlichte Version wurde nicht geprüft.

**Nicht zutreffend** · Gegner-, Boss- und Mehrspielerprüfungen. Das Spiel hat keine solchen Systeme.
