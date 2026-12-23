# Schattenried, Thun und geschlossene Panzer

Prüfgrundlage vom 23. Dezember 2026 ist der Arbeitsstand auf `a550161c706fd8f183865c44d24324eeb6b47d14`. Die unveränderte Kopie dieses Commits lieferte die Vergleichsdaten. Alle Pfade gelten ab `fehldruck/`.

## Kapitel 11 · Schwarzer Himmel · swiss10

- In `swiss-schattenried-feld.js` verbindet `feldwege` die Entwässerung über zwei kurze Wartungstreppen und den 1,08 m hohen Wehrsteg mit dem Waldrand. Der obere Zaunweg und beide Hangarzugänge bleiben benutzbar. In `swiss-schattenried-bild.js` zeigen `wehr`, `hangar` und `hof` Durchlass, Zaunsockel, Torrahmen und Betriebsflächen.
- `swiss-schattenried-bau.js` schneidet in `flaechen` das Vorfeld an den Hallen, Wendeplätzen und Bestandsplatten zu. Der 14 cm hohe Dienstweg vor H1 lässt die Ausfahrt frei. Haltelinie, Rollweg und Anschluss zur Ausweichspur tragen den Verkehr über dieselbe Fläche. `swiss-belaege.js` liest in `deckhaut` bei `ortsbelag` Stil und Farbe der einzelnen Platte.
- Hinter der Nordhalle verbinden Plangalerie und Warenannahme den Bürohof mit Reprografie, Druckvorstufe und Hofgasse. Das Galeriedach hält auch Sichtstrahlen aus dem AC-130 ab. Die Hofleuchte steht neben dem Durchgang. Die benannten Räume, Fundstellen, Geleit- und Flugaufträge bleiben erhalten.
- Der Plan enthält weiterhin 23 Räume und jetzt 185 statt 181 Wege. Der Geometrietest prüfte 107 Ortsplatten, 72 Blickrichtungen am Dienstweg, an der Haltelinie und im Bürohof sowie zwölf Laufstrecken in beiden Richtungen. Alle 16 Sprung- und Rückschrittproben bei 30 und 120 Hz bestanden. Der Flugtest prüfte auch die Bodencrew. Der alte Umlauf mit 25 Punkten und der neuere Kurs mit 47 Punkten besitzen eigene Prüfungen.

## Kapitel 12 · Stahlgewitter · swiss11

- `swiss-thun-ufer.js` verbindet über `uferplan` und `uferbild` die bestehende Treppe am Hallensockel, Personalgang und Montage mit dem ersten Fahrziel. Portal, Leitstreifen und Schiebetore sind aus beiden Richtungen lesbar. Die Spundwand führt den Kai unter der Werkplatte weiter. Die Alternative über Umkleide und Werkzeug bleibt offen.
- `swiss-plan.js` (Fall 11), `swiss-anbauten.js` und `swiss-thun-ring.js` (`werkverkehr`, `ringbild`) ersetzen zwei diagonale Strassen. Der Ostring folgt der Versandhalle und einer Ladebucht. Die Messstrecke biegt über eine Prüfgerade und die breite Wendeplatte zum Waschplatz ab. Beide Zufahrten sind 16 m breit, die Viertelbögen haben 40 m Radius. Das bestehende Waschbecken und seine Entwässerung bleiben erhalten. `swiss-ortskanten.js` und `swiss-thun-werk.js` führen die Rohrtrasse samt Stützen an der Fahrbahn vorbei. In `swiss-gefechtsraum.js` steht der Container «Zolllager 42» nach der ersten Breitenprobe 4,5 m weiter nördlich am selben Hof.
- Requisite, Malersaal und Fundus haben einen gedeckten Zugang zur Laderampe. Die Torachsen in `werkverkehr` lassen das Sanitätsregal frei. Die Strahlprobe trifft über Farbgang, Rollengang und Warenausgabe das Kulissendach.
- Der Plan enthält 34 Räume und 108 statt 76 Wege. 30 Ortsplatten bestanden die Überlappungsprüfung. In Abständen von höchstens 25 cm wurden Fahrbahnmitte und beide Ränder geprüft. Alle 8835 Punkte haben Boden und sind frei. Die Fussprobe über die Bahnquerung, an beiden Glasdachrändern und zurück durch die Hallen umfasst 120 Blickrichtungen.
- Das reguläre Kettenfahrwerk durchfuhr die Ostringzufahrt vorwärts und rückwärts über 392,2 bzw. 390,4 m und die Waschplatzzufahrt über 327,4 bzw. 325,2 m. Die Turmrichtungen waren gegensätzlich. Der Referenzstand verlor im Tunnelknick kurz den Motorhall. `swiss-strassenantrieb.js` berücksichtigt in `strassenprofil` die gemeinsame Deckenplatte `thunerDecke`. Die vier Tunnelspuren blieben im Nachtest ohne Unterbruch.

### Vollständige Eingabeläufe

`tests/level-schlusslauf.mjs` verwendet `newGame`, normale Schwierigkeit, aktive Wachen, die reguläre Eingabeschleife und den Bericht als Endbedingung. Bei jedem registrierten Kontrollpunkt wurde eine Kopie mit `lesen` geprüft. Die Spielzeit und die vom Spiel gemeldeten Meter stammen aus diesen Läufen.

| Lauf | Route | Sekunden | Meter | Lesbare Kontrollpunkte |
| --- | --- | ---: | ---: | ---: |
| 10a | Wehrsteg, Entwässerung, Leiterhaus, Fernstation, Nordhalle | 456,92 | 713,8 | 5 |
| 10b | Zaunweg, Rollweg, Südhof, Fernstation, Plangalerie | 544,09 | 993,3 | 5 |
| 11a | Uferweg, Reifentreppe, Personalgang, Unterführung | 236,32 | 1645,1 | 5 |
| 11b | Umkleide, Werkzeug, Montage, Ostring | 248,41 | 1806,9 | 5 |
| 11c | Waschplatz, Innenhof, Requisite, Malersaal, Fundus | 256,97 | 1779,7 | 5 |

Die fünf Eingabeläufe erfolgten während des Umbaus. Für die anschliessend verschobene Leuchte und den Container wurden die betroffenen Bereiche separat nachgemessen. `tests/thun-glas.mjs` erreichte den Bericht auch ohne Beleg über Malersaal und Fundus in 247,99 s. Die örtlichen Lauf- und Blickproben setzen den Startpunkt und lassen die Wachen ruhen.

### Laden vor dem Umbau

`swiss-lauf.js` ruft `swiss-werkstand.js` vor dem ersten Eintrag von `ortsplan` auf. `werkstand` hebt die alten Standorte am Wehrsteg auf den neuen Boden. Es korrigiert blockierte Hofpositionen und stellt unbrauchbare Stände auf den beiden früheren Strassen oder im Hallengang auf eine freie Stelle der entsprechenden Verbindung. Es prüft bei einer Wanne zusätzlich die vier Eckpunkte. Ein intakter Originalstand bleibt erhalten.

Ein durch Eingaben im Referenzspiel erzeugter Ostringstand wechselte beim Laden von (450,07 / 6 / −131,78) nach (374 / 6 / −131,78). Zehn weitere gesetzte Proben umfassten Steg und Treppen, drei Hofhindernisse, beide früheren Fahrbahnen, den Container und einen gültigen Stand auf der Messstrecke. Phase, abgeschlossene Fahrten, Geleit und Lebenspunkte blieben gleich, der zweite Ladevorgang liess die Position unverändert.

## #07 · Insassen und Fussgänger

Die generische Sitzpose liess an geschlossenen Fahrzeugen das Personenmodell aktiv. Unabhängig davon blendet die allgemeine Fahrwerksprobe die gerade selbst gefahrene Wanne aus. Beide Fälle werden getrennt behandelt.

- `swiss-fahrzeugrahmen.js` prüft in `inDeckung` Fahrzeugkennung, Sitzliste, Fahrzeugart, offene Tür und die lokale Körperposition. `dienst.js` nutzt das Ergebnis in `deployed` für Ziel- und Trefferauswahl. `actors.js` nimmt in `cast` auch Licht, Schatten, beide separat verwalteten Beutewaffen und die Wärmemarkierung aus der Ansicht. Die Fahrzeugbesatzung bleibt für Fahrt, Bordwaffe, Schaden und Spielstand zugeordnet.
- Erst jenseits der seitlichen Wanne mit 36 cm Körperabstand wird dieselbe Figur während des Ausstiegs sichtbar und treffbar. `swiss-konvoi.js` führt in `konvoiSchritt` auch in älteren Werkständen einen bereits ausserhalb begonnenen letzten Schritt nach Zerstörung zu Ende. Die V6-Regel für die Luftmission bleibt bestehen.
- `space.js` prüft in `move` für freie Wachen auch `eigeneWanne` aus `swiss-fuhrpark.js`. Das gemessene Spiel bis zur gedrehten Seitenwand betrug bei eigener und gegnerischer Wanne 0,325 m. Ein freier Posten hinter der Wanne blieb von seiner Seite treffbar. In Gegenrichtung traf derselbe Strahl das Fahrzeug.
- `tests/level-panzerbesatzung.mjs` protokolliert Kennung, Figur, Sitz, Welt- und Fahrzeugkoordinaten sowie die Ausstiegsphase für neun Fahrzeuge und 24 Sitze. Geprüft wurden in swiss06 der Radpanzer, in swiss10 beide Panzer und beide Schützenpanzer, in swiss11 Schützenpanzer und Gegenpanzer sowie in swiss13 beide APC. Beispielsweise sitzt Figur 60 in `swiss10/panzer1` auf Platz 0 bei (−114,854 / 0,87 / 107,963), lokal (−0,78 / 0,87 / −1,887).
- Die regulären Einsätze behalten diese Besatzungen im Wagen. Für die Zwischenstände wurde deshalb `ausladen` gezielt gestartet. Laden bei rund 10, 64 und 95 Prozent, Zerstörung und Ausstiegsende wurden für beide Typen geprüft. Fünf Kamerarichtungen, verschiedene Sichtwinkel, Wärmebild, Höhen- und Richtungswechsel und gedrehte Türme wurden am Three-Szenengraph und mit Trefferstrahlen geprüft. Im getrennten Adlerauge-Talversuch fuhren beide APC über 200 m und wieder aus dem Einsatz. Der kleinste Fussgängerabstand betrug 6,499 m. Diese Probe setzte die Bediener zeitweise ausser Gefecht und simulierte M82-Treffer an den Sperren.

### WebGL-Nahaufnahmen in Schattenried

Chromium 153.0.8010.12 zeichnete sechs Bilder mit je 768 × 432 Pixeln auf. Die Kamera zielt in jeder Aufnahme per geprüftem Sichtstrahl auf das Fahrzeug. Der [Panzer am Vorfeld](previews/level-panzer/01-panzer.jpg) steht auf seiner Startposition. Der [Schützenpanzer vor W1](previews/level-panzer/02-apc.jpg) hat mit der regulären Konvoisteuerung 29,02 m zurückgelegt. Die beiden geschlossenen Wagen zeigen keine Insassen.

Für die Vergleichspaare wurde bei `swiss10/panzer2` der Ausstieg über `ausladen` gestartet und der Zwischenstand mit `lesen` geladen. Der Blick bleibt innerhalb jedes Paars gleich. Bei 64 Prozent ist Figur 63 auf Platz 0 noch verdeckt (lokal −1,852 m quer), bei 95 Prozent steht sie an der Aussenseite (−2,371 m). Die beiden anderen zugeordneten Figuren bleiben in beiden Ansichten vollständig verborgen.

| Ansicht | 64 Prozent | 95 Prozent |
| --- | --- | --- |
| Seitenansicht | ![Wanne ohne sichtbare Person](previews/level-panzer/03-innen.jpg) | ![Figur 63 vor der Kette](previews/level-panzer/04-aussen.jpg) |
| Wärmebild | ![Motor und Panzer ohne Personensilhouette](previews/level-panzer/05-waerme-innen.jpg) | ![Eine helle Figur ausserhalb der Wanne](previews/level-panzer/06-waerme-aussen.jpg) |

Die Serie verwendet die Spielwelt, das Fahrzeugmodell, die Figuren und die originalen Wärmeshader aus dem Spiel. Die Nahkamera und der Optikmodus sind für den Vergleich vorgegeben. Sie bilden keine reguläre AC-130-Flugbahn oder Cockpitanzeige ab. Der Pixelvergleich vor der JPEG-Kodierung zählte 4780 bzw. 6448 geänderte Pixel über der Schwellensumme von 96 RGB-Stufen. Der Test prüft zusätzlich die Sichtbarkeit der einzelnen Figuren und ihrer Anbauteile. Alle sechs Ansichten wurden nach dem Rendern einzeln kontrolliert.

## Historische Flugprofile am Vierwaldstättersee

Die historische Profilprüfung wählte bereits auf der Referenz versehentlich für beide Varianten den vorrangigen Pave-Kurs. `vorPave` in `tests/vierwaldstaettersee-profil.mjs` rekonstruiert den früheren Stammdienst im RAM. Die drei mit dem Referenzintegrator gemessenen Kurse bestanden einschliesslich Wiederaufnahme nach 60 s. Der Tiefflug erreichte 2900,80 m in 142,8 s, der Altflug 4600,49 m in 224,517 s und Pave Low 4529,39 m in 252 s. Die Bodenprobe lieferte vor und nach dem Umbau 220 Strecken, 671 Sprünge und mindestens 6,40 m lichte Höhe. Der zusätzliche Besatzungstest lud bei 60, 84 und 130 s sowie nach dem Ausstieg und an der Fähre. Ohne Beschuss blieb das Boot intakt, nach drei Schüssen wurde es zum Wrack. Die Fähre setzte in beiden Fällen ab. Diese Testanpassung ändert keine Spielroute.

## Wiederholen

```powershell
node tests/level-schlusslauf.mjs 10a 10b 11a 11b 11c
node tests/level-werkwege.mjs
node tests/level-werkstand.mjs ..\..\fehldruck-level-referenz\fehldruck --fahrt
node tests/schattenried-bau.mjs
node tests/swiss-v6-flug.mjs
node tests/thun-werk.mjs --hall
node tests/thun-rangieren.mjs --hall
node tests/thun-glas.mjs
node tests/level-panzerbesatzung.mjs
python -B tests/level-panzerbild.py
node tests/b14-panzer.mjs
node tests/b15-panzerbild.mjs
node tests/vierwaldstaettersee-profil.mjs --pruefen
node tests/vierwaldstaettersee-boden.mjs
node tests/vierwaldstaettersee-spielstand.mjs --besatzung
```

Der Vergleichspfad muss auf die entpackte Referenz zeigen. Ohne Argumente prüft `level-werkstand.mjs` nur gesetzte Fälle. Die alten Flugformate im Profiltest sind rekonstruierte Daten. Der optionale Git-Test mit dem historischen Commit `caef2ae6` und der Langtest mit externem Thuner `tor.json` wurden hier nicht ausgeführt. Die lokalen Node-Prüfungen messen weder gerätespezifische Tonwiedergabe noch WebGL-Pixel oder physische Touch-Eingaben. Die gemeinsamen Vorher-Nachher-Aufnahmen und Geräteprüfungen sind getrennt im Hauptbericht ausgewiesen.
