# Waffen-Upgrade im Bergkino Rex

Ausgangsbasis `ac20615a3bc215889270a9673967c6e9dbf7724d` auf main. Vergleich mit [PR #8](https://github.com/werislav1996/spasswebsite/pull/8) bei `ade99442bb8eee062f9562540b432a101633afe4`. Eigener Branch `codex/zombies-weapon-overhaul-v2`. Kein Merge des alten Vorschlags.

[PR #10](https://github.com/werislav1996/spasswebsite/pull/10) enthält zusätzlich den zwischenzeitlich veröffentlichten main-Stand `79d954044bf4c2d50df8dcaca8e96fc0b0ba923a`. Dessen Änderungen betrafen ausschliesslich Last Boarding und seine Tests. Der Git-Baum von `ted-zombies` ist auf beiden main-Ständen identisch (`c26ade1`). Auch im V2-Branch blieb er beim Nachziehen von main identisch (`5e32169` vor und nach dem Abgleich). Die Node-Suite bestand danach erneut mit 167 von 167 Tests. Die Browserberichte gelten für denselben unveränderten Spielcode.

## Aufgaben und Abnahme

- [x] 1. Beide Quellstände, gemeinsame Basis und Tests abgleichen. Unveränderten Ausgangsstand separat auschecken, Kamera und Spieluhr festlegen, WebGL-Bilder vor dem Umbau sichern.
- [x] 2. 48 Rückstossfolgen, Masse, Anlegezeit, Dämpfung, Stufen, Richtungsübergabe vor dem Impuls, Gegensteuern, Visier, Wechsel, Sprint, Trägheit und Lexikon verbinden. ShotMotion und Feuerfreigabe erhalten.
- [x] 3. Colt in eigener Pose führen. Rotationen entkoppeln, Griff, Finger und Ärmel binden, leeres und taktisches Laden mit getrennten Magazinen, Schlitten und loadMarks synchronisieren. Hoch- und Querformat vermessen.
- [x] 4. Alle Modelle prüfen. P90, M4A1, AK-47 und MG4 individuell führen. Schacht, Gurt, Deckel, Repetition, Pistolen, Schrot je Patrone und Spezialzellen prüfen.
- [x] 5. Kurze bewegte Spuren und reale Schrotstrahlen, Mündung zwischen Kameras, Nahschutz, Weltkontakte, einheitliche Popcorn- und Burgerflüge, 18 Spezialwirkungen prüfen.
- [x] 6. Blitzkern, Flammen, Reflex, Rauch, Auswurf, Hülsenflug und Aufprall mit begrenzten Pools und reduzierter Bewegung ausarbeiten.
- [x] 7. Treffer nach Material, Zonen und Seite, Fenster, Durchschüsse, spätere Treffer, Seriennummer und Audio an der Spieluhr sichern.
- [x] 8. Schiessstand über Menü und URL mit 48 × 4 Varianten, Reserve, Zielbewegung, Distanzen, Vergleich, Streuung, Zeitlupe, Touch und Messanzeigen vom Spielstand trennen.
- [x] 9. Auto und Ultra, Hoch- und Querformat, Visierung, Touch-Abstände, Wechsel, Speicher und Bildzeiten prüfen.
- [x] 10. Node-Suiten beider Generationen, Schüsse, Laden, Kontakte, Arsenal, Posen und kompakte Ansichten ausführen. Colt mit mindestens 40 Posen je Ablauf, Projektilfälle, acht Formate, 20/30/60/120 Hz, Bewegung, Fokuswechsel und Eingaben prüfen.
- [x] 11. Aktive WebGL-Ausgabe mit zwölf Colt-Phasen, Zeitlupen, Spuren, beiden Würfen, 48 Rückstössen, vier Ladegriffen, Hüfte/Visier, Gefecht, Schiessstand, Auto und Ultra aufnehmen und sichten. Abweichungen korrigieren und erneut prüfen.
- [x] 12. Anleitung, ARSENAL, WAFFENTEST, Berichte und Cache-Versionen aktualisieren, Diff und Branch prüfen, neuen PR mit Nachweisen und Grenzen gegen main öffnen. Beide PRs offen lassen.


## Funktionsvergleich vor dem Port

Der gemeinsame Vorfahr ist `be1f894`. Gegen ihn ändert der alte PR sieben JS-Dateien. Der direkte Vergleich der Spitzen umfasst auch die zwischenzeitlich auf main ausgelieferten Arbeiten. Zur Reproduktion ab Repo-Stamm dienen `git diff be1f894 ade9944 -- ted-zombies` und `git diff ade9944 ac20615 -- ted-zombies`.

| Bereich | Beibehalten auf main | Gezielter Port und Konflikt |
|---|---|---|
| game.js, handling.js | Match.fire mit serial, at, Hand, Kontaktpunkten, Durchschlägen, Fenster- und Höhenlogik. reloadPlan, loadMarks und exakte Patronenzahl. | Recoil vor dem nächsten Schuss abtasten. Den alten fire/trace-Pfad, die fünf pauschalen Ladetöne und die alte Gegnerlogik verwerfen. RangeMatch separat an die heutige Simulation anbinden. |
| armory.js, arsenal.js | 48 Katalog-IDs, vier Profile, Modellzeichnungen, Hitze, Bewegungsanschläge, ShotMotion für einzelne Impulse. | Zeitprofile, Griff- und Auswurfpunkte aus dem PR nutzen. Keine zweite Kamerakurve oder ältere Katalogdaten einspielen. |
| theater.js | Handkamera, Trefferzonen, begrenzte Splitter, Pumpen, Hebel, Magazin und separate Verschlussgruppe, Gegner und Auto/Ultra. | Ärmel, Kontakt mit dem Magazin, kurze Spuren und Hülsen portieren. Die alte Rig-Drehung, nachträgliche Flugkorrektur und generische Wechselpose lösen die gemeldeten Probleme in keiner Fassung. |
| audio.js | blast, actionAt, loadSound, räumliche Stimmen, Prioritäten und gemeinsame Ereignisuhr. | Akzente, Material- und Hülsenklang ergänzen. Keine doppelte Auslösung von Schuss und Ladegeräusch. |
| main.js, archive.js, index.html | Touch, Qualität, Audio, Spielstand, Lexikon, Serien-Deduplizierung, Teilschritte. | Testschalter, Beschreibung und Visierprojektion in aktuelle Oberfläche einfügen. Neue Skripte vor ihren Verbrauchern laden. |
| Tests | reload, impacts, motion, sound, entry, castings, Arsenal und Browserprüfungen verbleiben. | handling, recoil und beide PR-Browserprüfungen an die heutigen Kontakte und Uhren anbinden. Colt, Projektilflug und Testmodus separat prüfen. |

**Ausgangsbilder** vom unveränderten Checkout `ac20615` mit Chrome 159 und WebGL 2.0. Mit `REX_SOURCE` auf dessen Stamm und `REX_OUT` auf einen leeren Bilderordner zeigt `python -B ted-zombies/tests/vergleich.browser.py` 110 Aufnahmen mit fester Zufallsfolge, Zeit und Figur. Je 15 Phasen bei 390 × 844 und 844 × 390, je sieben Ladegriffe für vier Modelle und je 13 Bilder für M4A1, SPAS-12, Popcorn und Burger. Bei Phase 0,46 liegt das Magazin der Colt im Hochformat ausserhalb des Bilds. Im Querformat ist die Manschette quer im Bild und das Magazin am unteren Rand angeschnitten.

## Stand der Umsetzung am 21. Dezember 2026

Der Port verwendet den Katalog und die Spiellogik von `ac20615`. `arsenal.js`, Karten, Wellen, Gegnerwerte, Preise, Reserven, Schadenswerte und Verbesserungsstufen blieben in dieser Änderung unberührt. Die Handhabung und der Kollisionsweg ändern die Treffchancen. Ein neuer Nachweis identischer Gewinnraten liegt nicht vor. Die geänderten Spielskripte und das Stylesheet haben den Cache-Stand `rex265`.

### Schuss, Kamera und Rückstoss

`feel` in [handling.js](handling.js) enthält die Folgen aller 48 Modelle. Anlegezeit, Ausschlag, Seitenbogen, Rückkehr, Stufe, Hitze und Visierdämpfung wirken auf derselben Spieluhr. Die Spielerbewegung bleibt separat. [Match.fire](game.js) ermittelt vor jedem Schuss `sightYaw` und `sightPitch` aus Eingabe und älteren Impulsen. Erst nach dem Treffer- oder Wurfentscheid startet `Recoil.add` den neuen Impuls. Im normalen Modus folgt die Weltkamera dieser Achse. Bei ruhiger Kamera bewegen sich Visier und Fadenkreuz entsprechend der Projektion. [ShotMotion.sample](armory.js) bewegt Gehäuse, Verschluss und Hand je Schuss und Seite. Die vorhandene Feuersperre beim Ziehen bleibt massgebend.

Bei Schüssen aus Sprint, Inspektion oder gleich nach einem Modellwechsel berechnet `Theater.shotMuzzle` die schussbereite Pose vor dem Impuls. `Match.cover`, `inOpening` und `frameStop` prüfen den Weg bis zur Mündung und die nahe Deckung. Ein Fensterpfosten kann deshalb den Lauf verdecken, obwohl der Blick frei ist. Die zusätzliche Geometrieprüfung löst keinen zweiten Treffer aus.

### Colt und weitere Mechanik

Die alte Pose addierte die generische Kippbewegung, den Modellversatz und eine weitere Drehung der Griffhand. Beim Colt setzt [coltPose](theater.js) die Haltung eigenständig. Die rechte Hand bleibt am Griff und streckt den Zeigefinger beim Wechsel. Die linke Hand führt das frische Magazin. Das leere Magazin darf unten aus dem Bild fallen. Beim taktischen Wechsel wird es mit der Hand herausgeführt. Die Übergabe unterhalb des Bilds und die sichtbare Einführung verwenden getrennte Gruppen.

| Modellphase | Bewegung und Auslösung |
|---|---|
| 0–22 % | Anheben, linke Hand lösen, Griff und Entriegelung bei 6 und 22 % |
| 22–38 % | Leeres Magazin fällt oder teilweise gefülltes Magazin wird entnommen |
| 38–64 % | Frisches Magazin von unten an den Schacht führen, ab etwa 47 % einsetzen und bei 64 % einrasten |
| 64–91 % | Nach leerem Wechsel Schlitten bei 75 % freigeben und bis 91 % schliessen. Taktisch bleibt er vorn |
| 91–100 % | Stützhand zurückführen. Die normale Simulation schreibt Munition einmal am Ende gut |

Die Prozente beziehen sich auf `reloadPhase`. `reloadPlan` rechnet die Marken in absolute Spielzeiten um. Die normale Colt-Ladezeit bleibt bei 1,15 s. Die Finger und Ärmel sind stilisierte Gelenkmodelle. Die Tests vermessen Handanker, Manschettenwinkel, Abstände, Schlitten, Schacht, Magazin und projizierte Modellgrenzen. Sie erfassen keine vollständigen Kollisionen aller Fingerflächen.

`feedPose` hebt das P90-Magazin aus der oberen Aufnahme, zieht das M4A1-Magazin gerade heraus, kippt den AK-Haken aus und führt die MG4-Hand zwischen Deckel und Behälter. `frameFeed` hält die Zuführung bei engen Bildausschnitten im Bild. Nach Sichtung wurden insbesondere MG4, M4A1 und hinten sitzende Magazine neu positioniert und nochmals gerendert. Die Flinten verwenden weiterhin die tatsächliche Patronenzahl. Die leere Hülse der Modelle 19, 41 und 44 wartet beim letzten Schuss auf das reale Verschlussereignis.

### Flug und Rückmeldung

* Normale Schüsse treffen sofort. Ab 3 m erscheint bei einem Einzelschuss oder jedem vierten Schuss ab Serienbeginn ein bewegter Ausschnitt der Weltbahn. Er beginnt mit 13 % Länge, wird kürzer und verblasst in 29, 36 oder 40 ms. `PelletFan` verwendet drei bis fünf der tatsächlich berechneten Schrotstrahlen für 39 ms.
* Der Popper prüft auch Gegner zwischen Auge und Mündung. `tickCorn` besitzt die Flugposition und löst die Explosion aus. Die Burgerkanone verwendet einen Bogen von 0,32 s. `tickMagic` aktiviert die Ablenkung nach der Landung und hält den bisherigen Explosionszeitpunkt ein. Dieselbe Position dient jeweils für Kollision und Darstellung. Die Lexikonkopie der Burgerkanone ist auch unmittelbar nach einem Schuss vollständig.
* Die 18 Kinowaffen kombinieren ihre bisherigen Fähigkeiten mit eigenen Farben, Formen und Kontaktmotiven. Projektor, Neonfalter und Katzenstrahl dürfen sichtbare Lichtstrahlen bilden. Die Donnerglocke und der Katzenstrahl zeigen den direkten Kontakt oder die Wirkung am Zauberort. Der Impuls um den Spieler bekommt keine Wandmarke. Die Echos von M21 und Schattenkuss folgen dem Kontakt auf dem Gegner ohne neuen Strahl vom Spieler.
* Der Laufblitz, die Reflexe, der Serienrauch, Hülsen und Materialspuren verwenden begrenzte Listen. Bis zu 20 Hülsen und acht normale Leuchtspuren werden wiederverwendet. [audio.js](audio.js) bindet die Schuss- und Ladegeräusche an die Ereigniszeit, unterscheidet Holz, Metall, Glas, Putz, Beton, Schnee und Eis und priorisiert Warnungen vor dem Hülsenklang.
* [Waffentest und Bedienung](WAFFENTEST.md) beschreiben den Menüeintrag und `?waffentest`. Die Auswertung in [range.js](range.js) verwendet die ursprüngliche Schussnummer auch bei späteren Treffern. Die Anzeige in [range-ui.js](range-ui.js) kann den Rückstoss, einen gespeicherten Vergleich, Kontakte, Mündung, Streuung und Zeitlupe zeigen. Messreihen bleiben im Arbeitsspeicher.

## Sichtprüfung

Die Bilder stammen aus aktiven WebGL-Szenen in Chrome. Der unveränderte Stand ist `ac20615`. Für die Bildtafeln wurden beide Serien nach dem Umbau erneut mit fortlaufender Spieluhr aufgenommen, damit auch die Munitionsanzeige zwischen den Posen aktualisiert wird. Die Vergleichsbilder zeigen den vollständigen Bildausschnitt. Die Filme sind stumm und verwenden gesteuerte Eingaben und Bildzeiten. Die Bildraten der Filme sind Wiedergaberaten.

| Nr. | Nachweis | Sichtbefund |
|---|---|---|
| 1 | [Colt hochkant](abnahme/v2/colt-hoch.jpg) | Bei 46 und 52 % ist das frische Magazin rechts im Vergleichsbild sichtbar |
| 2 | [Colt quer](abnahme/v2/colt-quer.jpg) · [15 Phasen](abnahme/v2/colt-serie.jpg) | Rechter Arm kommt von unten, der Magazinschacht bleibt frei |
| 3 | Leer [vorher](abnahme/v2/colt-leer-main.webm) und [nachher](abnahme/v2/colt-leer.webm) · Taktisch [vorher](abnahme/v2/colt-taktisch-main.webm) und [nachher](abnahme/v2/colt-taktisch.webm) | 0,25-fache Geschwindigkeit, Schlitten nur nach leerem Wechsel freigeben |
| 4 | [Vergleichsfilm](abnahme/v2/flugvergleich.webm) · [Colt](abnahme/v2/flug-18.jpg) · [M4A1](abnahme/v2/flug-23.jpg) · [Schrot](abnahme/v2/flug-19.jpg) | Ab 0 s, 16-fache Verlangsamung. Keine durchgehende Leuchtlinie bei den Klassikern |
| 5 | [Popcorn](abnahme/v2/flug-1.jpg) · [Film ab 6,72 s](abnahme/v2/flugvergleich.webm) | Maiskugel und Wolke an der simulierten Position |
| 6 | [Burger](abnahme/v2/flug-16.jpg) · [Film ab 11,92 s](abnahme/v2/flugvergleich.webm) | Einzelner Burger, Bogen und Landung, verkürzte Wartezeit im Film |
| 7 | 48 Waffen [vorher](abnahme/v2/rueckstoss-main.webm) und [nachher](abnahme/v2/rueckstoss.webm) · [Standbild](abnahme/v2/rueckstoss.jpg) | Zwölf Vierergruppen. Auf main vier stationär platzierte Gegner, in V2 Schiessstand mit gleicher Schussfolge |
| 8 | [Vier Ladegriffe](abnahme/v2/ladegriffe.jpg) · [Phasen](abnahme/v2/ladephasen.jpg) · [Film](abnahme/v2/ladegriffe.webm) | Oberes Magazin, gerader Schacht, Haken und Gurtkasten sichtbar |
| 9 | [Hüftfeuer und Visier](abnahme/v2/huefte-visier.jpg) | M4A1 beim Anlegen im Gefecht |
| 10 | Gefecht [vorher](abnahme/v2/gefecht-main.webm) und [nachher](abnahme/v2/gefecht.webm) · [Zähler](abnahme/v2/gefecht.json) | Sechs platzierte Zombies mit laufender Angriffslogik im Solospiel. 30 Schüsse, 24 Treffer, sechs Abschüsse |
| 11 | [Waffentest](abnahme/v2/schiessstand.webm) · [Messblatt](abnahme/v2/schiessstand-vergleich.jpg) · [Touch](abnahme/v2/teststand-hoch.png) | Neuer Modus. Im alten Menü gab es keinen entsprechenden Eintrag |
| 12 | [Auto und Ultra](abnahme/v2/mobil.jpg) | Touch-Tasten und Einführweg bei 390 × 844 im Vergleich. Beide Profile in acht Formaten gerendert |

Alle [elf Filme](abnahme/v2/filme.json) wurden vollständig dekodiert und anhand von Einzelbildern visuell geprüft. Die 4’081 Bilder wurden dabei nicht einzeln von Hand bewertet. Flugvergleich und Schiessstand stammen vom integrierten Zwischenstand `604513c`. Die übrigen V2-Filme zeigen die nachfolgende Überarbeitung der Hände und des Bildausschnitts. Für die später korrigierten Nahkontakte, den Fensterpfosten und Echos gibt es gesonderte WebGL-Prüfungen im abschliessenden Stand.

## Prüfbericht

Der letzte vollständige Lauf der Logik- und Browserprüfungen verwendet den Spielcode von `a8b5873`. Die folgenden Änderungen betreffen Aufnahmehilfen, Nachweise und Dokumentation. Ausgeführt unter Windows mit Node und Python Playwright. Die Chrome-Prüfungen verwendeten Version 159.0.8154.108 mit WebGL 2. Die Ergebnisse anderer Engines beziehen sich auf die jeweils genannten Prüfungen.

| Prüfung | Beobachtung |
|---|---|
| [Node-Protokoll](abnahme/v2/node.txt) | 167 bestanden, 0 fehlgeschlagen, 0 übersprungen. Einschliesslich beider Testgenerationen, Karten, Gegner, Eintritt, Audio, Nachladen, Treffer, vier Stufen und Gegensteuern. 20, 30, 60 und 120 Hz sind simulierte Zeitschritte |
| [Schüsse](abnahme/v2/shots.json) · [Treffer](abnahme/v2/impacts.json) | 192 Varianten, drei nachgeholte Schüsse im selben Bild, spätere Kontakte, Touch und gerenderte Einschläge einschliesslich der Poolprüfung |
| `reload.browser.py` | Patronenzahlen 1, 3, 6, 2, 14 und 9, neun Magazinabläufe, sechs Repetierprüfungen. Der bestehende Test folgt beim Colt jetzt der jeweils sichtbaren Magazingruppe und prüft zusätzlich deren Existenz. Keine frühere Testdatei entfernt |
| [Colt](abnahme/v2/colt.json) | 9’792 Messungen. Pro Format und Bewegungseinstellung sieben Abläufe mit je 81 Posen und ein Abbruch nach 45 Posen. Manuell leer, taktisch, automatisch, nach Anlegen, nach Sprint, während Bewegung, mit Kino-Fizz und Stufe 3 sowie Platzwechsel. Maximal 21,52° seitlich, bei reduzierter Bewegung 20,05°. Manschettenwinkel bis 57,36°, Versatz des rechten Griffankers 0. Die äusserste rechte Ecke des frischen Magazins liegt während der geprüften Einführung bei höchstens 68,53 % der Breite, die tiefste Ecke bei 87,08 % der Höhe |
| WebGL-Bildprüfung des Colt | Bei halber Modellphase wird das Magazin im selben Bild eingeblendet, ausgeblendet und erneut eingeblendet. Pro Format ändern sich 831 bis 6’840 Pixel. Beim Wiederholen der sichtbaren Pose gab es in diesem Lauf keine Pixel über der Differenzschwelle. Dieser Vergleich prüft die Sichtbarkeit im gerenderten Bild. Der Versionsvergleich ist separat oben verlinkt |
| [Projektilprüfung](abnahme/v2/projectiles.json) und `cover.browser.py` | 26 klassische Einzelspuren, vier Schrotfächer und alle 18 Spezialmodelle. Mündungsprojektion vor dem Impuls auf weniger als 0,001 CSS-Pixel genau. Zehn Übergänge aus Sprint und Inspektion. 0,5 / 1 / 3 / 5 / 10 / 20 m, Hindernisse, Fensterpfosten, Bewegung, schnelle Drehung, obere Ebene, Durchschüsse, zeitversetzte Echos und beide Würfe mit zusätzlichen Logiktests. Drei letzte Hülsen am Verschlusszeitpunkt |
| [Zuführungen](abnahme/v2/feeds.json) und `arsenal.poses.py` | 51 Schritte je Variante bei 360 × 800 und 568 × 320. Bei sichtbaren klassischen Magazinmodellen zählen die acht Ecken, bei Spezialzuführungen der Anker. Zusätzlich 2’592 Projektionen an den vier Ladegriffen in acht Formaten sowie 90 Visierpositionen in Ruhe |
| `arsenal.handling.py` und `arsenal.recoil.py` | Alle Modelle am Schiessstand gefeuert. 120 Messungen des klassischen Visiers unter Feuer mit und ohne ruhige Kamera, maximaler Fehler unter 0,001 CSS-Pixel |
| [Arsenal](abnahme/v2/browser.json), `attack.browser.py`, `range.browser.py` | 192 Varianten, Kampfszene, Ausweichen, Maus, Tastatur, emulierte Touch-Eingaben, Rotation, Fokusverlust und Fortsetzung. Im Waffentest blieben die verglichenen Speicherdaten gleich. Der Schiessstand wurde auch in Firefox geprüft |
| `arsenal.compact.py` und `arsenal.display.py` | Chrome, Firefox und WebKit. Vier kleine Querformate je Engine, kleinster Abstand zwischen Feuertaste und Munitionsanzeige 10,8 CSS-Pixel. Je zwei Ausgabepfade mit fünf Bildern je Engine |
| [Ressourcen](abnahme/v2/waffenwechsel-chrome.json) | Drei Durchgänge mit je 192 Varianten und Wechsel zwischen Auto und Ultra. Jeweils 429 Geometrien, 264 Texturen, 73 Programme. Höchstens 35 aktive Effekte, fünf Hülsen gleichzeitig in diesem Test. Nach dem Auslaufen gingen die Objekte in ihre Pools zurück. Diese Zähler umfassen weder den gesamten JavaScript-Heap noch den Prozessspeicher |

Verwendete Bildschirmgrössen in CSS-Pixeln waren 390 × 844, 844 × 390, 360 × 800, 800 × 360, 568 × 320, 768 × 1024, 1366 × 768 und 1920 × 1080. Die Posenprüfung unterscheidet normale und reduzierte Bewegung. Die mobile Bildserie verwendet Auto und Ultra. Die Zeit-, Auflösungs- und Eingabetests sind getrennte Messreihen. Es wurde keine vollständige Kreuzkombination aller Einstellungen auf allen Browsern ausgeführt.

### Bildzeiten und Grenzen

[Sechs Minuten Dauerfeuer](abnahme/v2/dauerlast-chrome.json) mit der normalen Browseruhr, aktiviertem Web Audio, 16 stationären Gegnern, Stufe 3 und automatischer Qualität bei 960 × 540 auf einer AMD Radeon 740M. Zwei Durchläufe mit je 60 Sekunden pro Waffe. In den sechs Blöcken lag der Median bei 16,7 ms, die mittlere Bildrate je Block bei 36,57 bis 51,84 FPS und das 95. Perzentil bei 33,4 bis 66,6 ms. Der längste Bildabstand betrug 649,9 ms. Nach jedem Block liefen alle erfassten Effekte aus. Dieser Lauf begann vor den letzten Nahkontaktkorrekturen, während auf dem Rechner weitere Prüfungen stattfanden.

Zum [Kurzvergleich beider Versionen](abnahme/v2/bildzeiten.json) lief dasselbe Skript nacheinander mit zwölf Sekunden je Waffe, dann in umgekehrter Reihenfolge. In der Reihenfolge MG4 / Neonfalter / Frostlicht ergaben sich diese mittleren FPS.

| Reihenfolge | MG4 | Neonfalter | Frostlicht |
|---|---:|---:|---:|
| 1 · main | 59,50 | 59,92 | 60,00 |
| 2 · V2 | 59,34 | 30,13 | 17,87 |
| 3 · V2 | 14,90 | 20,19 | 14,90 |
| 4 · main | 29,54 | 15,31 | 17,70 |

Die Schwankungen auf demselben Rechner sind erheblich. Der längste Bildabstand in den kurzen V2-Läufen lag bei 1,25 s. Eine stabile Bildrate von 60 FPS und eine ruckelfreie Erstverwendung sind nicht belegt. Der Anteil der Spieländerung an den Ausreissern ist unter diesen Bedingungen nicht isoliert. Der Schiessstand und die Filme mit fester Uhr eignen sich nicht zur Leistungsmessung.

Es gab keine Prüfung auf physischen Android- oder iOS-Geräten. Mobile 30 FPS, Erwärmung, Stromverbrauch, App-Wechsel über das jeweilige Betriebssystem und Hörvergleich über Gerätelautsprecher bleiben offen. Der Browser prüfte Fokusverlust und Wiedereinstieg. Audiosignale wurden über ihre Ereigniszeit, Syntheseparameter und die laufende AudioContext-Uhr geprüft.

### Wiederholen

Vom Repository-Stamm mit installiertem Playwright und passendem Browser ausführen. `REX_BROWSER=chrome` und ein eigener Ordner in `REX_OUT` halten die erzeugten Messberichte getrennt von älteren Abnahmen. Die Skripte starten einen lokalen Server. Die Layout- und Ausgabetests verwenden zusätzlich Firefox und WebKit.

```sh
node --test tests/ted-zombies.test.cjs ted-zombies/tests/*.test.cjs
python -B ted-zombies/tests/shots.browser.py
python -B ted-zombies/tests/reload.browser.py
python -B ted-zombies/tests/impacts.browser.py
python -B ted-zombies/tests/colt.browser.py
python -B ted-zombies/tests/projectiles.browser.py
python -B ted-zombies/tests/cover.browser.py
python -B ted-zombies/tests/feeds.browser.py
python -B ted-zombies/tests/arsenal.browser.py
python -B ted-zombies/tests/arsenal.poses.py
python -B ted-zombies/tests/arsenal.compact.py
python -B ted-zombies/tests/arsenal.display.py
python -B ted-zombies/tests/arsenal.handling.py
python -B ted-zombies/tests/arsenal.recoil.py
python -B ted-zombies/tests/arsenal.memory.py
python -B ted-zombies/tests/range.browser.py
python -B ted-zombies/tests/attack.browser.py
python -B ted-zombies/tests/arsenal.soak.py
```

* Für die Bildserien je einmal `python -B ted-zombies/tests/vergleich.browser.py` mit `REX_SOURCE` am unveränderten Repository-Stamm von `ac20615` und anschliessend ohne diese Variable am aktuellen Stand aufrufen. Verschiedene Ausgabeordner verwenden. Dasselbe Vorgehen für `film.browser.py`, mit `REX_FFMPEG` als Pfad zum VP8-fähigen Encoder.
* Für `bildtafeln.py` die beiden Vergleichsordner als `REX_OLD` und `REX_NEW`, die beiden Filmordner als `REX_FILM_OLD` und `REX_FILM_NEW` übergeben. Die Tafeln zeigen Browseraufnahmen mit Überschriften.
* `flugfilm.browser.py` benötigt zusätzlich NumPy, OpenCV und `REX_BASE` am alten Repository-Stamm. Der veröffentlichte Flugvergleich wurde für die Ablage komprimiert. Die V2-Filme aus `arsenal.recoil.py`, `arsenal.handling.py` und `range.browser.py` entstehen mit `REX_FFMPEG`. Der Handlingfilm heisst im Ausgabeordner `waffentest.webm`, in der Abnahme `ladegriffe.webm`. Für den historischen Rückstossfilm wurde die Szene an die fehlende RangeMatch-Klasse auf main angepasst. Die [alten Messwerte](abnahme/v2/rueckstoss-main.json) dokumentieren die Kamera getrennt von der damaligen Schussachse.
* Der Kurzlauf von `arsenal.soak.py` verwendet `REX_SECONDS=12` und `REX_CYCLES=1`. Der sechsminütige Lauf verwendet die Standardwerte. Die angeführten Leistungswerte stammen aus der realen Browseruhr.
