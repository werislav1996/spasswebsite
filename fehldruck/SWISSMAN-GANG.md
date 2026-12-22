# SWISSMAN · Gegnerbewegung in den zwölf Missionen

[Sieben Vergleichsfilme](previews/gang/index.html) · [Stopps und Kontakte](SWISSMAN-GANG-MESSUNG.md) · [Treppen und bewegte Böden](SWISSMAN-GANG-BODEN.md) · [Kameras und Bildzeiten](SWISSMAN-GANG-BILD.md)

Am deutlichsten ist der Unterschied beim [ersten Zürcher Türgriff](previews/gang/index.html#tuer). Mit «Zu Takt 405» und «+1 Takt» sieht man in beiden Fassungen dieselben 8,33 ms. Die Wache steht bereits am Ziel. Auf `main` vom 22. Dezember 2026 (`7df2753`, nach PR 19) versetzt sich eine Sohle um 42,47 cm. Jetzt bewegt sie sich um 2,54 cm. In den folgenden 48 Takten sind es höchstens 1,76 cm pro Takt. Die Hand folgt dem Griff am bewegten Türblatt.

Bei 17’280 Starttakten ohne Eingabe auf Normal wurden 43 aufrechte Patrouillenstopps und ein geduckter Halt gemessen. Die Zahl der Sprünge über 20 cm sinkt von 31 auf 0. Über alle 44 Halte sinkt das 95. Perzentil von 38,06 auf 1,91 cm, der grösste Einzelwert von 38,71 auf 1,99 cm. Damit sind die drei Stoppgrenzen erfüllt. Der Halt an der Klinke, der Gegenverkehr und die späteren Suchläufe sind eigene Stichproben.

Die Gangberechnung folgt der von der KI zurückgelegten Strecke. In der Küche weicht die Wache immer noch 1,141 m zurück. Jetzt trägt ein Fuss das Gewicht, während der andere in die neue Richtung greift. Der Vergleich der aufgezeichneten Simulationswege, Haltezeitpunkte und Verfolgungsereignisse mit der Referenz ist unverändert. Die Änderungen betreffen weder die Eingabebelegung noch Grundrisse, Besetzung oder Verteilung von Fundstücken.

## Wo die Bewegung entsteht

| Datei und Suchanker | Aufgabe |
| --- | --- |
| [mission.js](mission.js) · `step`, `tick` | Vor der Bewegung die Ausgangslage erfassen, nach der KI in Weltzeit die Schritte abschliessen. Das gilt auch für den Fahrzeugzweig. Beim Einfrieren der Welt verstreicht keine Gangzeit. |
| [combat.js](combat.js) · `order`, `ai`, `entscheidungen`, `rememberGuards` | Nach der Kollision die tatsächliche Richtung und den Haltepunkt übergeben. Direkte Aufrufe der KI durchlaufen denselben Ablauf. Geschosse behalten eine Kopie der Gelenkdaten vom Anfang ihres Bewegungsabschnitts. |
| [assignments.js](assignments.js) · `towerEvents` | Das seitliche Räumen des Aufzugs geht genau einmal in die Schritt- und Tonberechnung ein. |
| [gang.js](gang.js) · `gangStart`, `gangSchritt`, `schrittMass`, `takt`, `plan`, `flug`, `abrollen`, `becken` | Die tatsächliche Verschiebung wird im mitdrehenden Becken in Vor- und Seitenrichtung zerlegt. Jeder Schuh hat einen eigenen Kontakt, eine Schwungbahn und eine Orientierung. Bei der Wende kann das freie Bein neu zielen. Tempo, Richtung, Ducken, Suche, Ausrüstung, Verletzung und Figur beeinflussen den Schritt. |
| [gang-boden.js](gang-boden.js) · `tritt`, `auflage`, `stufe`, `versatz` | Begehbare Etage, sichtbare Stufenkante und Freiraum prüfen. Bei Tram, Steg und Frachter die Fahrt von der Eigenbewegung trennen. Pro Schwung wird das Ziel höchstens dreimal geplant, zusätzlich bei Abbruch oder Richtungswechsel. |
| [gang-gelenke.js](gang-gelenke.js) · `tragend`, `gangPose`, `gelenk`, `bein`, `gangTreffer` | Zwei feste Beinlängen von 39 und 35 cm, begrenzte Kniebeugung und unabhängiger Knöchel. Beckenhöhe und Beinstellung stehen auch ohne WebGL zur Verfügung. |
| [dienst-haltung.js](dienst-haltung.js) · `nachlauf`, `followTurn`, `stance` | Ein gemeinsames Verfahren für den Schulterverzug. Bei Fussgängern speichert die Welt den Nachlauf. Atmung und Blick behalten den individuellen Rhythmus. |
| [dienst-modelle.js](dienst-modelle.js) · `fatigues`, `seams` und [actors.js](actors.js) · `person`, `bakeUniform`, `gehpose`, `pose` | Stiefel und Sohle sitzen am neuen Gelenk. Hüftpunkt und Jacke folgen dem Lastwechsel. Die Stützhand folgt der Langwaffe oder der aktuellen Geste. Die sitzende Figur dreht sich beim Verlassen des Fahrzeugs und geht vor dem ersten Schritt in den Stand über. |
| [main.js](main.js) · `render` und [actors.js](actors.js) · `cast`, `assign`, `select`, `update` | Nur in der normalen Kampagnenansicht kann die Darstellung ausserhalb des Sichtkegels entfallen. Für Lampen und abgelöste Teile gelten Ausnahmen. Beim Wechsel der Detailstufe entfallen Ziernähte, die Gelenke bleiben identisch. Jede Wache behält ihren Zustand unabhängig vom zugeordneten Modell. |
| [impact-pose.js](impact-pose.js) · `koerper` und [impact-modell.js](impact-modell.js) · `loseTeile`, `grundpose`, `trefferPose` | Das Trefferbild verwendet dieselben Knie und Knöchel. Kopf und Rumpf folgen der Neigung und dem Absenken. Radien, Sehpunkt und Schussursprung bleiben erhalten. Sturz und liegende Posen behalten Vorrang. Ein abgelöster Unterschenkel behält den Schuh. |
| [save.js](save.js) · `pruefeSwissBestand`, `enemy` und [gang-gelenke.js](gang-gelenke.js) · `gangGueltig` | Vollständige neue Schritte prüfen. Alte Kontrollpunkte ohne `e.gang` erhalten beim Start eine passende Auflage. Zeit- und Positionssprünge oder eine neue Besetzung lösen einen neuen Stand aus. |

`aufsetzen` erzeugt den Schrittschall am Schuh. Die Grenzen von 17 m für den Ton und 9 m für «TAPP» bei verdeckter Sicht bleiben erhalten. Die Schritte erzeugen keine zusätzlichen KI-Schallmeldungen. Der grössere Vorarbeiter ausserhalb der Kampagne behält seine eigene Animation und die bisherige Tonfolge über `chefSchritt`.

## Weitere Vergleichsproben

[gang-richtungen.mjs](tests/gang-richtungen.mjs) nutzt den Übungshof mit festem Ziel und `order` sowie die Zürcher Eingabefolge mit `step`. Ein Takt dauert 1/120 s. Der grösste horizontale Sohlenversatz beim Halten umfasst beim Tempoprofil auch den Nachlauf. Die Angabe für Knie und Knöchel ist die räumliche Abweichung zwischen sichtbarem Gelenk und Trefferposition.

| Probe | Umfang | Referenz | Geändert |
| --- | --- | ---: | ---: |
| Halt in acht Richtungen bei 1,65 m/s | je 140 Takte und 65 Nachlauftakte | 50,89 cm | 0,06–5,17 cm |
| Grösste Abweichung Knie oder Knöchel | 8 × 129 Takte, beide Beine | 53,04 cm | unter 0,01 mm |
| Drehen um ±90° und ±180° im Stand | 4 × 228 Takte | 1,20 cm maximale Sohlenhöhe | 6,20 cm, geräuschloses Umsetzen |
| Weiter gegen die Hofmauer laufen | 120 Takte | 0 cm, 0 Töne | 0 cm, 0 Töne |
| Langsamer Halt, 0,72 m/s | 108 + 82 Takte | 23,68 cm | 0,29 cm |
| Sprint, 4,20 m/s | 108 + 82 Takte | 0 cm beim Halt, 51,28 cm maximale Bewegung | 0,56 cm beim Halt, 8,38 cm maximale Bewegung |
| Gehen, Laufen, Ducken, Halt | 108 + 82 Takte | 27,33 cm | 0,26 cm |
| Schild / Hinken | je 108 + 82 Takte | 29,42 / 16,68 cm | 1,59 / 0,57 cm |
| Übergabe in den Sturz, vier Gelenke | 1 Treffer in der Bewegung | 0,04 mm | 2,55 mm |
| Frontaler Prüfstrahl auf die sichtbare Kopfmitte | 658 Strahlen ohne Raumgeometrie | 658 Kopftreffer | 658 Kopftreffer |
| Abstand Kopfgelenk zur Mitte der Trefferzone, Mittel / Maximum | 658 Posen | 3,66 / 5,82 cm | 4,77 / 6,36 cm |
| Grösster Abstand Hüftpunkt zur Trefferposition | 658 Posen | 10,12 cm | 3,20 cm |
| Handgelenk bis zur Türklinke in Takt 432 | 1 Zeitpunkt bei drei Bildraten | 67,84 cm | 0,23 cm |
| Grösste Matrixabweichung gegenüber 30 Hz bei 60 / 120 Hz | je 138 gemeinsame Posen | 0,0292 / 0,0446 | 0 / 0 |
| Schrittgeräusche der Zürcher Szene einschliesslich Spieler | je 552 Takte bei drei Bildraten | jeweils 14 | jeweils 27 |
| Fokus, fortgeschrittene / eingefrorene Welttakte | je 144 Takte | 57 / 87 | 57 / 87 |

Jeder gemessene Gegnerschritt im Übungshof fiel auf einen frischen Kontakt desselben Schuhs. Bei mehr als 17 m Abstand blieb die Probe stumm. Acht Wachen mit derselben Geschwindigkeit ergaben acht unterschiedliche Sollzeiten von 271 bis 300 ms. Beim erneuten Zeichnen, in der Ferne und in Pause blieben die gemessenen Matrizen stabil. Nach 32 Takten ausserhalb des Blickfelds stimmten die Füsse bei der Rückkehr mit der vollständigen Darstellung überein. Ein gespeicherter Schwung verlief nach dem Laden 178 weitere Takte gleich. Der Test prüft auch Missionswechsel, Zeitsprung und drei absichtlich beschädigte Kontrollpunkte.

[gang-sonderposen.mjs](tests/gang-sonderposen.mjs) prüft dieselben Wachen auf der Referenz und im aktuellen Spiel.

| Sonderpose | Stichprobe | Vorher | Nachher |
| --- | --- | ---: | ---: |
| Grösster Sohlenversatz beim Aussteigen aus dem Van in Zürich | 96 Takte | 68,92 cm | 3,65 cm |
| Letzter Ausstiegstakt zum Stand | 1 Übergang | 3,92 cm | 0,94 cm |
| Grösster Sohlenversatz beim Aufwachen in Mission 04 | 154 Takte | 43,59 cm | 2,83 cm |
| Aufgabe in der Bibliothek, Höhe rechts / links | nach 94 Takten | −8,66 / −8,66 cm | 0 / +9,99 cm |

Die Wache weicht bei der Aufgabe 67,42 cm aus und hält beide Arme oben. Am Ende trägt der rechte Fuss das Gewicht. In Mission 10 prüft der Test nach dem Einsteigen ins Flugzeug die Folge 54° → 53° → 15° → 54°. Beide Schuhe wechseln ins Wärmebild und zurück. Die gemessene Position bleibt bis auf 0,01 mm erhalten. Die Probe prüft Material und Gelenkpositionen.

## Prüfungen und Grenzen

Die folgenden Befehle laufen ab `fehldruck/`. Für den Referenzvergleich von Richtungen und Sonderposen die jeweiligen Testdateien auch in den Ordner `tests/` der unveränderten Fassung legen und dort mit `--referenz` starten. Die Videoanleitung und die Befehle für den automatischen Vergleich der Bewegungsprotokolle stehen in den verlinkten Einzelberichten.

```powershell
node tests/swiss-gegnerbewegung.mjs
node tests/swiss-gang-boden.mjs
node tests/gang-richtungen.mjs
node tests/gang-sonderposen.mjs
node tests/swiss-verfolgung.mjs
node tests/swiss-dienst-runden.mjs
node tests/swiss-dienst-wege.mjs
node tests/swiss-dienst-rollen.mjs
node tests/swiss-schall.mjs
node tests/impact-modell.mjs
node tests/dienst-wege.mjs
node tests/fokus.mjs
node tests/swiss-fahrt.mjs
python -B tests/swiss-ki-browser.py --shots vergleich/ki
```

Die obigen Prüfungen sind bestanden. Die Browserprobe lief unter Chrome mit 34 Vergleichsbildern in einem separaten lokalen Ausgabeordner. Zusätzlich bestanden `swiss-folge`, `swiss-dienst-villa`, `impact-serie`, `impact-bestand`, `fokusflug`, `flugbahn` und `trefferbuch` aus `tests/`. `node tests/swiss-umbau.mjs --referenz <Pfad-zum-alten-fehldruck>` las 67 alte Kontrollpunkte aus allen zwölf Missionen. Die Kampagnentests verwenden die vorhandenen Testläufe. Keine Erwartung eines bestehenden Tests wurde geändert.

**Verbleibende Grenzen**

- In der Patrouillenwende sind die Schuhe im Seitenbild kurz übereinander zu sehen. Die Sohlenmitten liegen in Takt 368 horizontal 17,0 cm, beim weiten Schritt in Takt 388 dann 93,4 cm auseinander.
- Das strenge Kontaktkriterium ist erfüllt. Die breitere Probe in Bodennähe schliesst auch Abrollen und Schwung ein. Bei ihr blieben 86 von 4’402 Phasen mit mehr als 2 cm Bewegung. Die Treppenmessung deckt die Sohlenmitte ab. Sie garantiert keine Kollisionsfreiheit jedes einzelnen Schuhrands.
- Das 95. Perzentil der Bildabstände stieg am Prüfgerät bei Desktop von 16,9 und bei Touch von 17,0 auf jeweils 33,4 ms. Der Median blieb bei 16,7 ms. Die Sichtkegelprüfung hat in der kurzen Messreihe keine Verbesserung dieses Perzentils gezeigt.
- Von den angeforderten Testbefehlen ist keiner technisch offen. Touch lief emuliert auf demselben Windows-Rechner. Eine Messung an einem physischen Mobilgerät und ein thermischer Dauertest fehlen.
