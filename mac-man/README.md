# Mac Man vs Ted · Spätschicht

[Spiel öffnen](index.html) · [Tunnelvergleich in Zeitlupe](tunnelvergleich.webp) · [Alle sechs Eingabefolgen](../tests/mac-man-routes.json)

**Klassik und Drive-in** bleiben über die Kartentaste und den gelben Startknopf erreichbar. Eine Richtungstaste startet die gewählte Karte direkt. Für die **Spätschicht** im selben Startbild die Schicht und bei Bedarf die Katzenroute wählen. Die erste Schicht ist sofort offen. Ein Sieg schaltet die nächste frei. Abgeschlossene Schichten lassen sich einzeln wiederholen.

**Endlos** beginnt auf deiner gewählten Karte. Auf Brett zwei spielst du die jeweils andere Karte, also Drive-in nach Klassik oder Klassik nach Drive-in. Es folgen Markthalle, Kühlhaus und Nachtschalter als reine Sammellabyrinthe. Die Schichtaufträge und verschlossenen Tore bleiben in der Spätschicht. Nach dem fünften Brett beginnt die Reihenfolge von vorn. Punkte und übrige Leben bleiben erhalten.

Lenke mit den Pfeiltasten, WASD, dem Joystick oder durch Wischen auf der Karte. Eine frühe Eingabe bleibt bis zur nächsten passenden Kreuzung gespeichert. Der zweite, mintfarbene Pfeil zeigt den nächsten erreichbaren Abzweig. Die Gegenrichtung kehrt Martin sofort um. P oder Leertaste pausiert, M schaltet den Ton um, F wechselt ins Vollbild. Alle Aufträge lösen beim Betreten des Feldes aus.

| Schicht | Auftrag | Freiwilliger Bonus |
| --- | --- | --- |
| 1 · Markthalle | Eine Tüte an einem der drei Stände abholen und zum Tresen am Start zurückbringen. Alle drei liefern. Bei einem Treffer geht die getragene Tüte an ihren Stand zurück. | **Makelloser Bon** für drei Lieferungen ohne Paketverlust. |
| 2 · Kühlhaus | Auf die runde Platte N links oder S rechts fahren und durch das passende Tor oben oder unten. Nach beiden Bestätigungen oben rechts abholen. Der Quertunnel verbindet die beiden Aussengänge. | **Wartungsbonus** für vier Mega-Burger vor der Abholung. |
| 3 · Nachtschalter | W durch den Quertunnel, O durch den Längstunnel tragen. Erst die Ankunft am anderen Ende stempelt die Tüte. Jede einzeln zur Ablage in der Mitte bringen. Zum Schluss den Bon unten holen. | **Nachtzuschlag** für zwei Stempel während des Fressmodus. |

Jede Schicht beginnt mit drei Leben und 60 Sekunden. Die Reihenfolge ist frei. Fehlende Boni verhindern keinen Sieg. Nach einer Niederlage startet «Noch einmal» dieselbe Schicht mit derselben Route und demselben Startwert. Ein neuer Einstieg über «Spätschicht» wählt zufällig A oder B vor. Die Taste «Katzenroute» wechselt die Eröffnung. Das Labyrinth bleibt gleich.

## Ergebnisse und Technik

- `macman.top3` und `macman.best.v1` führen die gemeinsame Arcade-Wertung. `macman.sound.v1` behält die Lautschaltereinstellung. `macman.shifts.v1` speichert pro stabiler Schicht-ID die schnellste erfolgreiche Zeit in Sekunden, die zugehörigen Leben und den bisher erreichten Bonus. Bei Zeitgleichheit gewinnt die höhere Lebenszahl. Ohne beschreibbaren Browserspeicher bleiben die Werte bis zum Neuladen verfügbar. Ein Wechsel zwischen Dateizugriff und HTTP kann einen anderen Speicherbereich öffnen.
- Alle Karten, Bilder, Bewegungen und Klänge laufen lokal in [index.html](index.html). Die vorhandene Pixelschrift liegt unter [assets/fonts](../assets/fonts/Jersey10-Regular.ttf). Bei einer allein kopierten HTML-Datei greift die Ersatzschrift. Das Spiel benötigt weder Anmeldung noch Netzverbindung.
- `MacManEngine.create({shiftId, variant, seed})` wählt `markthalle`, `kuehlhaus` oder `nachtschalter`. Ohne Schicht-ID gilt weiterhin `mapIndex` für die beiden Sammelrunden. `buildMap` erzeugt die drei festen Raster. `STATIONS` enthält die Aufgabenpositionen, `state.task` den Fortschritt. `collect` wertet Burger, `arrive` zusätzlich das Erreichen eines Auftragsfeldes. Die letzte gültige Ankunft hat im selben Simulationsschritt Vorrang vor dem Zeitablauf.
- `move` merkt sich den tatsächlichen Abfahrtsort unabhängig von der Umkehr auf der Kante. `withTunnel` zeichnet die gleiche Pose an beiden offenen Rändern. Kollisionsradius und Trefferwertung bleiben bei einem Körper mit 0,61 Feldern. Die [Aufnahme](tunnelvergleich.webp) zeigt den linken und rechten Drive-in-Rand bei y = 5 im alten und neuen Chrome-Canvas. 34 Bilder, fünffache Zeitlupe, mit Standzeit an den Enden.
- `activate` sperrt Neueintritte sofort. Die Lamellen warnen mindestens 0,45 Sekunden. `closeGate` wartet auch auf bereits einfahrende Figuren und auf das Verlassen der reservierten Kante. Die Bewegung und `distancesFrom` verwenden dasselbe Wegenetz. Die pro Karte und Ziel zwischengespeicherten Distanzfelder verfallen beim Umschalten. Burger bleiben vom Torzustand getrennt. Bestätigte Platten lösen keinen weiteren Wechsel aus.
- In der Spätschicht berücksichtigt der Abfänger bis zu drei legale Schritte und zeigt seine geplante Richtung vor der Kreuzung. Am Nachtschalter zielt er mit gestempelter Tüte bei einem Viertel seiner regulären Zielentscheidungen auf die Ablage. Der Chaot nutzt in den Schichten und im Drive-in die Weglänge einschliesslich Tunnel. Seine zufällige Richtungswahl bleibt davon getrennt.

## Gemessene Läufe vom 19. Dezember 2026

Grundlage war der lokale Spiel-Blob `0e8b660d38a6`. Die Zeitangaben sind verstrichene Simulationszeit bis zum Sieg, gemessen mit aktiven Katzen. Variante A hat den Startwert 13, Variante B den Startwert 29. Die Eingaben ändern nur die Richtung.

| Schicht | Route und Reihenfolge | Zeit | Restleben | Mega-Burger | Bonus |
| --- | --- | ---: | ---: | ---: | --- |
| Markthalle | A · Ost, West, Mitte | 26,583 s | 3 | 3 | ja |
| Markthalle | B · West, Ost verloren, Mitte, Ost nachgeliefert | 44,292 s | 2 | 4 | nein |
| Kühlhaus | A · Nord, Süd, Quertunnel und alle Mega-Burger | 14,383 s | 3 | 4 | ja |
| Kühlhaus | B · Süd, Nord, direkt zur Abholung | 10,225 s | 3 | 1 | nein |
| Nachtschalter | A · Ost, West, beide Stempel mit Schutz | 15,183 s | 3 | 2 | ja |
| Nachtschalter | B · West, Ost, erster Stempel ohne Schutz | 12,992 s | 3 | 1 | nein |

Die riskante Markthallenroute wartet mit dem Ostpaket auf den Treffer. Die erste Quittung blieb erhalten. Selbst dieser Lauf liess über 15 Sekunden Reserve. Die 60 Sekunden bleiben deshalb für alle drei Schichten bestehen. Die Folgen messen die Machbarkeit bei präzisen Eingaben. Die Schwierigkeit für ungeübte Personen auf echten Handys bleibt offen.

**Je eine Siegerfolge für Route A.** Die Zahl ist der absolute Zeitpunkt ab Start in Dreissigstelsekunden. `r0 u41` bedeutet nach rechts starten und bei 41/30 Sekunden nach oben lenken. `l` steht für links, `r` für rechts, `u` für oben und `d` für unten. Der [Routentest](../tests/mac-man-routes.test.cjs) liest alle Zeitpunkte aus der [JSON-Datei](../tests/mac-man-routes.json).

**Markthalle**

```text
r0 u41 d131 l216 u303 d393 r478 l524 u565 r630 d663 r674 l688 d696 l740 d756 r767
```

**Kühlhaus**

```text
l0 u8 l19 u30 l52 u63 r106 d128 r139 u161 r172 d194 l237 d248 u262 l270 d281 l292 u314 l325 u347 l379 u407
```

**Nachtschalter**

```text
u0 r8 u25 r46 l60 d68 r79 l110 d135 l145 d162 u187 l229 r259 d267 l278 u305 l338 d371 l393 d420
```

### Abgleich mit der Burgerjagd

Mit dem Startwert 2 gewannen die beiden vorhandenen Eingabefolgen vor und nach der Anpassung jeweils mit drei Leben und vier Mega-Burgern. Klassik erreichte 2 560 Punkte in 50,545 Sekunden, Drive-in 2 170 Punkte in 50,000 Sekunden.

Bei einem Zwischenstand mit vorgezogener, verbindlicher Planung und neuer Vorausschau verlor Klassik nach 30,629 und Drive-in nach 43,108 Sekunden. Nur der neue Näherungstest des Chaoten liess in Klassik noch sechs Burger und ein Leben übrig. Deshalb behalten beide Rekordkarten die bisherige Zielprojektion und den Entscheidungszeitpunkt des Abfängers. In Klassik bleibt auch die frühere Nähebewertung erhalten. Der Drive-in-Nähetest zählt den Weg von (0,5) bis (17,5) korrekt als zwei Schritte. Die beiden Vergleichsläufe belegen keine Gleichheit aller denkbaren Zufallsverläufe.

## Prüfprotokoll

Aus dem Stamm von `spasswebsite` unter Windows mit Node 24.15.0, Python 3.10.11, Playwright 1.63.0 und lokal installiertem Chrome 159.0.8154.108 ausgeführt.

```powershell
node --test --test-isolation=none tests/mac-man*.test.cjs
python tests/mac-man.browser.py
python -u tests/mac-man-shift.browser.py --all-fps
git diff --check origin/main -- mac-man/index.html
```

| Bereich der [Qualitätskontrolle](../QUALITY_CHECKLIST.md) | Ergebnis | Nachweis und Grenzen |
| --- | --- | --- |
| M1–M5, M7–M9, T8 | Bestanden | 24 Node-Tests. Die Karten haben 175/187/176 erreichbare Felder und 171/183/172 Burger vor dem Eintragen der Stationen. Bei je einem geschlossenen Tor bleiben 186 Felder und 182 Burger im statischen Grundriss. Die isolierte Wegprüfung mit ruhenden Katzen ergab 136 Schritte in allen sechs Reihenfolgen, 64/56 im Kühlhaus und 71 in beiden Richtungen am Nachtschalter. |
| M1, M3, M7, M8 | Bestanden | [Grenzfälle](../tests/mac-man-engine.test.cjs) prüfen frühe Kurven, doppelte Umkehr beidseits der Naht, Kontakt mit und ohne Fressmodus, Schutz, Rollen, belegte Tore, erneutes Betreten einer bestätigten Platte, falsche und abgebrochene Tunnel, genau eine Quittung sowie Ankunft am Zeitlimit und einen Takt zu spät. Nur die Randproben setzen Figuren an Tunnelpositionen. |
| A2–A6, P1–P5, T1, T2, T4–T6 | Bestanden im geprüften Umfang | [Bestandstest](../tests/mac-man.browser.py) mit 1366 × 768, 360 × 800 und 844 × 390. [Schichttest](../tests/mac-man-shift.browser.py) mit 1366 × 768, 360 × 800 und 568 × 320 sowie Drehung auf 800 × 360 und 320 × 568. Tastatur, emulierter Touch-Joystick samt Abbruch, Wischen, Pause, Neustart, Niederlage, Schichtwahl, reduzierte Bewegung, Stummschaltung, Audioquellen, alte und beschädigte Daten sowie Schreibfehler. Die Pixelprobe erfasst Martin und alle Katzen an allen sechs Drive-in-Öffnungen. |
| M1, T8 | Bestanden nach Korrektur | Bei den ersten Browserläufen verschob eine Rundungsdifferenz beim Ende einer Katzenpause den Verlauf. Die Renderuhr sammelt jetzt Bruchteile von 120-Hz-Schritten. Sechs Siege bei jeweils 30, 60 und 120 vorgegebenen Renderbildern pro Sekunde ergaben in Chrome dieselben Zeiten und Leben. Node verglich zusätzlich Positionen, Punkte und Ereignisse. Im kurzen Hochformat ragte anfangs der Joystick aus dem Bild. Der Wiederholungstest prüft Spielfeld, Auftrag und Joystick nach der Drehung. |
| A1, A7, A8, T7 | Bestanden im geprüften Umfang | Direkter Dateistart offline. Über einen lokalen HTTP-Server unter `/spasswebsite/mac-man/` Start, Neuladen, Pixelschrift, Pause und Fortsetzen in Chrome, Firefox 155.0 und WebKit 26.6. Kataloglink, Zurück und Vollbild in Chrome. Keine Änderungen am Katalog. |
| A4, A5 | Bestanden mit simuliertem Signal | Im kopflosen Chrome blieb das Dokument beim Öffnen eines zweiten Tabs sichtbar. Der Test setzte deshalb `document.hidden` vorübergehend und löste `visibilitychange` aus. Die Runde pausierte. |
| A4, P3, T1–T3 | Nicht geprüft | Nativer Hintergrundwechsel auf einem Mobilgerät, physische Android- und iOS-Geräte, hörbarer Klangmix über Lautsprecher, Dauermessung von Speicherverbrauch und erreichbarer Bildrate. Die vorgegebenen Bildraten sind Testtakte und keine Hardwaremessung. |
| M6, M10 | Nicht zutreffend | Dieses Einzelspiel hat keine Bosskämpfe und keinen Mehrspielermodus. |
| A9, D1–D4 | Bestanden im geprüften Umfang | Spielprofil, Anker und Links mit dem Checkout abgeglichen. Der eingebettete Bildblock und die zwei vorhandenen Tests blieben unverändert. Es entstanden keine neuen gemeinsam genutzten Figuren oder Medien. |
