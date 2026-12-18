# The Longest Morning · Prüfung vom 18. Dezember 2026

Dieser Bericht hält den Stand `54852d8` nach der Überarbeitung der ersten fünf Kapitel fest. Für die anschliessende Arbeit an den Kapiteln 6 bis 12 gilt der [Prüfbericht zum Hinterland](INLAND.md).

Grundlage ist `werislav1996/spasswebsite`, `main` bei `5de3bbc`. Alle Vergleiche beziehen sich auf dieses Spiel. Die Kapitelzählung beginnt in der Oberfläche bei 1, im Programm bei 0.

## Was sich an der Rampe verändert hat

| Vorher | Jetzt |
| --- | --- |
| ![Alte Landungsrampe](previews/03-rampe.jpg) | ![Kreuzfeuer und vier Scharten über dem Strand](previews/morning/04-kreuzfeuer.jpg) |
| ![Bisherige MG-Ansicht](previews/04-mg42.jpg) | ![Bedienung des montierten MGs](previews/morning/20-mg-feuer.jpg) |
| ![Frühere Touchbelegung](previews/12-mobil.jpg) | ![Aktuelle Touchbelegung](previews/morning/26-mobil.jpg) |

Die frühere Rampe öffnete sich auf ein flaches Vorfeld. Die Schützen standen zum Teil jenseits der Darstellungsgrenze. Auf der niedrigsten Stufe konnte die KI schiessen, obwohl kein einziger Gegner im geprüften Bereich innerhalb der Zeichenweite lag. Jetzt stehen vier besetzte Scharten auf eigenen Höhen. Die Kamera zeigt beim Öffnen der Rampe ihre Feuerstösse. Die Scharten haben je einen MG-Schützen und zwei weitere Verteidiger. Dazu kommen drei Linien mit je sieben Infanteristen. Die vorderen Schützen kämpfen sofort, die hinteren Linien greifen beim Vorrücken ein.

Zwei Wege führen über die Sandsäcke durch Mulden und Trichter an Wracks und Beton vorbei. Der Spieler muss tatsächlich aus der Schusslinie kommen. Für den weiteren Vormarsch zählen der Gefechtskontakt, die Position der Kameraden, die Schützen des gewählten Sektors und die Verteidiger am Durchgang. Die Abschüsse der Kameraden zählen mit. Evans kümmert sich um Miller und Reed. Baker ist die einzige persönliche Rettungsentscheidung am Strand. Die Funk- und Drahtarbeiten laufen vor Ort, ein freier Kamerad kann einspringen.

Der Trupp folgt dem Hohlweg zum Laufgraben, öffnet den Bunker und gelangt über den Kartenraum zur Stellung. Vom Beobachtungsschlitz ist der Strand zu sehen. Die Lafette auf der anderen Seite deckt den Angriff aus dem Hinterland. Die fünf Angriffsphasen beginnen nach der Übernahme. Verstärkungen, Transporter, unterbrochene Verbindung, Nachschub, Panzer und Entsatz bestimmen den Verlauf. Ältere laufende Verteidigungen behalten ihren früheren Ablauf.

## A · Sichtbarkeit und Feuer

In der Ausgangsfassung ergab eine Momentaufnahme beim Kapitelstart 13 Gegner innerhalb von 152 m. Mit freier Sichtlinie und dem jeweiligen alten Entfernungsgrenzwert blieben auf Stufe 0 bis 3 jeweils **0, 3, 12 und 13** übrig. Nach vier Sekunden hatten auf jeder Stufe zwölf Gegner geschossen. Martin hatte noch 100 Gesundheit.

Im neuen Test beginnt die Messung bei 67,8 Sekunden der Überfahrt. Neun Bilder im Abstand von 0,4 Sekunden erfassen die in der Kamera gezeichneten Figuren mit freier Sichtlinie. Die Spalten für Figuren und Mündungsfeuer zählen unterschiedliche Schützen über dieses Zeitfenster. Ein einzelnes Bild kann weniger zeigen. Die beiden Messmethoden unterscheiden sich, deshalb lässt sich aus den Zahlen kein prozentualer Sichtbarkeitsgewinn ableiten.

| Stufe | Aktiv bis 152 m | Im Bild und freie Sicht | MG-Posten | Gegner mit sichtbarem Feuer | Antwortende Kameraden im Bild | Einschläge | Treffer Gegner / US |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 19 | 18 | 4 | 9 | 2 | 79 | 14 / 7 |
| 1 | 19 | 18 | 4 | 7 | 1 | 79 | 15 / 8 |
| 2 | 19 | 18 | 4 | 7 | 1 | 87 | 18 / 9 |
| 3 | 19 | 18 | 4 | 7 | 1 | 87 | 18 / 9 |

Messlauf in Chrome, 1024 × 576, Startwert 44. Die beiden letzten Spalten sind Simulationszähler. Treffer bezeichnen die schiessende Seite. Einschläge können ausserhalb des Bildes liegen. Je nach Grafikstufe und vorherigem Aufbau der Szene verbrauchen Effekte unterschiedlich viele Zufallszahlen. Im vollständigen Browsertest bei 960 × 540 waren auf jeder Stufe 18 Gegner und alle vier MG-Posten erkennbar. Sieben verschiedene Gegner und ein Kamerad zeigten Mündungsfeuer im Bild. Die Stufen 0 bis 3 ergaben 75, 79, 87 und 87 Einschläge sowie 21/8, 15/8, 18/9 und 18/9 Treffer.

## B und C · Normaler Schwierigkeitsgrad

**Offener Lauf**. 20 Startwerte von 1 bis 20, Sprint geradeaus ab der Rampe, kein Schuss, keine Deckung. Im Ausgangsstand erreichten alle 20 die Messlinie bei z = −87 mit 48 bis 92 Gesundheit. Der alte Auftrag stand dort noch bei Schritt 1. Die Messlinie prüft die Durchquerung des Strands, der vollständige Missionsabschluss ist eine eigene Bedingung.

Mit dem neuen Gefecht fielen alle 20 vor dem Kieswall nach 6,4 bis 11,6 Sekunden bei z = −15 bis −47. **0 von 20 überlebten**. Die Ausfallquote liegt über dem Ziel von 80 %. Die Teststeuerung gibt nur Bewegung und Sprint vor. Schüsse, Ziele, Hindernisse, Verwundungen und Tod laufen durch das Spiel.

**Vorrücken mit Deckung**. Acht Läufe ab der Rampe bis zum Entsatz, jeder mit einem Leben, ohne Versetzen von Figuren oder Änderungen an Trefferpunkten. Der Pilot navigiert mit der normalen Kollision, stellt die Blickrichtung ein, sucht Deckung, zielt, feuert, lädt nach und bedient das MG. **8 von 8 erreichten die Ablösung**. Evans und Cole führten ihre Arbeiten aus. Mason öffnete den Draht auf der Westroute, Baker nach seiner Rettung auf der Ostroute.

| Startwert | Route | Schaden | Ziele | Pause in s | Schüsse | Eigene / verbündete Abschüsse | Dauer in s |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | West, ohne Baker | 131 | 15 | 13 | 465 | 129 / 29 | 380 |
| 2 | Ost, mit Baker | 144 | 17 | 20 | 470 | 128 / 30 | 374 |
| 3 | West, ohne Baker | 198 | 13 | 22 | 466 | 133 / 25 | 372 |
| 4 | Ost, mit Baker | 175 | 17 | 26 | 462 | 125 / 33 | 383 |
| 5 | West, ohne Baker | 140 | 18 | 12 | 485 | 132 / 26 | 374 |
| 6 | Ost, mit Baker | 156 | 15 | 17 | 485 | 131 / 27 | 380 |
| 7 | West, ohne Baker | 162 | 16 | 17 | 461 | 130 / 28 | 370 |
| 8 | Ost, mit Baker | 77 | 17 | 19 | 482 | 131 / 27 | 379 |

Schaden summiert die zwischen Eingabeschritten beobachteten Gesundheitsverluste. Heilung kann Verlust innerhalb eines Schritts verdecken. Die Spalte „Ziele“ enthält die höchste beobachtete Zahl lebender Gegner in freier Sicht bis 145 m, auch seitlich ausserhalb des Blickwinkels. „Pause“ bezeichnet die längste beobachtete Zeit ohne ein solches Ziel bei der Zielsuche. Diese Näherung umfasst auch Laufwege und Nachladezeiten. Die Tabelle umfasst die gesamte Operation ab der Rampe einschliesslich des Gegenangriffs. Der offene Läufer kam nur bis zum ersten Feuerfeld. Er verlor in jedem Lauf 100 Gesundheit. Bei einer Abtastung alle 0,1 Sekunden waren maximal 17 bis 21 Ziele in Sichtlinie, in jeder Stichprobe mindestens eines. Er feuerte nie und erzielte keinen Abschuss. Die Kameraden schalteten je Lauf ein bis zwei Gegner aus.

| Abschnitt | Gemessene Simulationszeit | Angestrebte erste Spielrunde |
| --- | ---: | ---: |
| Überfahrt bis zur Übergabe | rund 68 s | 60–90 s |
| Rampe bis hinter den Draht | 79–91 s | 8–12 min |
| Aufstieg und Bunker | 29–33 s | 5–8 min |
| MG-Auftrag bis zur Ablösung | 261–267 s | 4–7 min |

Der Pilot kennt die Wege und schwenkt ohne menschliche Reaktionszeit auf sichtbare Ziele. Er erledigt Strand und Aufstieg deutlich schneller als die Richtwerte. Die tatsächliche Dauer beim ersten Spielen durch Menschen bleibt offen. Es gibt keine zusätzliche Zeitsperre am Strand oder im Bunker.

## D · Geometrie und Deckung

Der Test richtet die vier besetzten MGs rechnerisch von ihrem Drehpunkt auf dieselbe Zielhöhe aus. Er prüft die Strecke zur Mündung, den ersten Schnitt mit einem Hindernis, die Materialart und die Sichtprüfung. Die Zahlen geben freie Bahnen bis zum Ziel an. Ein Trefferwurf oder eine Streuung würde das Ergebnis hier verfälschen.

| Position | Freie Bahnen |
| --- | ---: |
| Stehend auf freier Fläche | 4 von 4 |
| Stehend hinter den westlichen Sandsäcken | 4 von 4 |
| Geduckt an der West- und Ostdeckung | je 0 von 4 |
| Stehend im Trichter | 4 von 4 |
| Liegend im selben Trichter | 0 von 4 |
| Hinter Beton, Wrack und Kieswall | je 0 von 4 |
| Zwei benachbarte Bahnen am Stahligel | 1 von 2 |

Am Stahligel blockiert der Stahlträger. Die 48 cm daneben verlaufende Bahn bleibt frei. Beide Wege sind mit der normalen Wegsuche begehbar. Die Sichtprüfung vom Beobachtungsschlitz zum Landungsboot ist frei.

## E · Ablauf und Spielstände

- Die Kampagne erreichte auf Leicht in beiden Wegvarianten den Abschlussbericht. Je Variante wurden 62 spielbare Zielzustände, alle zwölf Tagebuchkapitel, 64 gespeicherte Zielzustände einschliesslich Filmzielen und neun Verteidigungsphasen geprüft. Der Hauptweg erzeugte 80 Speicherereignisse, die Alternativen bei Funk und Licht 81. Der Test liest die tatsächlich geschriebenen Daten und simuliert nach dem Wiederherstellen weiter.
- Für die Kampfkontrollpunkte der Eröffnung löst ein separater Test nach Ende des Startschutzes den Tod aus, prüft den Todesbildschirm, Wiederholen, Ziel und Zähler. Die Überfahrt wird bis zur Freigabe und mit Überspringen geprüft. Die absichtlichen Ausfälle und die vorbereiteten Zustände gehören ausschliesslich zu den Funktionsprüfungen.
- Elf nachgestellte ältere Speicherstände verteilen sich auf drei Plätze. Sechs weitere Fälle prüfen ältere Verteidigungen. Die Schlüssel `overlord.campaign.v1`, `.2` und `.3` bleiben erhalten. Ein Stand ohne `beach` wird vor dem Aufstieg am Boot, an der ersten Deckung oder am Kieswall neu aufgebaut. Positionen einzelner Strandgegner können sich dadurch ändern. Ausrüstung, Rettungen, Entscheidungen und spätere Kapitel bleiben erhalten. Es wurden keine privaten Spielstände verwendet.
- Beim ersten Gegencheck stand am Direktstart „Durch das Feuer“ noch eine feindliche Linie direkt im Rücken. Der Direkteinstieg berücksichtigt jetzt den gesicherten Abschnitt. In 14 zusätzlichen Versuchen mit Startwerten 1–14, Martin in Bauchlage und gleichzeitigen Ausfällen von Cole, Mason und Baker übernahm Owen den Funk. Ted öffnete 13-mal den Durchgang, Davis einmal. In der laufenden Kampagne wird beim Wechsel zum Kieswall keine neue Besatzung erzeugt.
- Schiessstand, Letzter Posten, 19 Modelle, drei Schlussvarianten, vier Ausgänge der Wegwahl, Vorräte, Tagebuch und Belohnungen wurden ebenfalls geprüft.

## F · Vier montierte Waffen

Ein gemeinsamer Bezugspunkt verbindet das Weltmodell mit Kamera, Händen, Mündung und Schussbahn. Gier- und Höhenachse drehen die Baugruppen. Die Grundplatte bleibt am Bauwerk oder am Jeep. Beim Bedienen verschwindet das separate Handwaffenmodell. Beim Absteigen bleiben die Stellung, Ausrichtung, Wärme und Munition erhalten. Der Jeep gibt den Ausstieg erst am Halt frei.

| Waffe | Kapazität | Schüsse bis zur Hitzesperre im Test | Entfernung zum Testziel |
| --- | ---: | ---: | ---: |
| MG 42 im Bunker | 100 | 62 | 7,53 m |
| Flak 38 | 20 | 19 | 10,02 m |
| M1919A4 an der Brücke | 100 | 74 | 11,66 m |
| M2 auf dem Jeep | 100 | 68 | 11,03 m |

Die Messfolge enthält vor dem Dauerfeuer einen Schuss, Speichern, Tod, Wiederherstellung und Nachladen. Die Schusszahl bis zur Sperre hängt von der vorherigen Wärme und den Feuerpausen ab. Weitere Prüfungen vergleichen das sichtbare Modell vor, während und nach der Benutzung, Hände und Griffe, Schwenken, Verschluss, Mündungsfeuer, Treffer und verdeckte Schussbahnen. Owen kann das Bunker-MG übernehmen und wieder abgeben.

## G · Eingabe und Anzeige

Chrome mit Touch-Emulation bestand die Prüfungen bei **667 × 375, 844 × 390, 932 × 430, 1024 × 768 und 390 × 844** CSS-Pixeln. Geprüft wurden Bedienflächen und Untertitel, ein Haltungs- und ein Kontextknopf, die 400-ms-Geste, Ducken, Aufstehen, Hinlegen, automatischer Sprint, gleichzeitiges Laufen, Blick und Feuer, die reduzierten Geschützknöpfe, Abbruch und Orientierungswechsel. Separate Desktop-Prüfungen decken Maus, Tastatur, Haltung, Nahkampf und gesperrte Aktionen an der Lafette ab.

## Leistung und Grenzen

Chrome 159.0.8154.108 ohne sichtbares Browserfenster, ANGLE auf AMD Radeon 740M mit D3D11. Die Messung beginnt an der spielbaren Rampe auf Normal, ohne Zeitraffung. Der Test zählt echte Renderbilder über `requestAnimationFrame` nach fünf Aufwärmbildern. Er summiert die Zeichenaufrufe der Welt und der Waffe.

| Profil | Bilder / Messzeit | FPS | Bildzeit Median / P95 | Zeichenaufrufe im Median | Dreiecke im Median |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop 1280 × 720, Stufe 1 | 237 / 4616 ms | 51,34 | 16,5 / 32,5 ms | 403 | 818 385 |
| Touch 844 × 390, Stufe 0, Zeichenfläche 649 × 300 | 265 / 4603 ms | 57,57 | 16,3 / 27,0 ms | 355 | 843 229 |

Die ersten fünf Bilder brauchten zusammen 4452 bzw. 1608 ms. Die kurzen Messungen zeigen gelegentlich längere Einzelbilder und belegen keine stabilen 60 FPS. Das Touchprofil lief auf derselben PC-Grafik. Echte Smartphones, Safari und Firefox, langfristiger Speicherverbrauch und die veröffentlichte GitHub-Pages-Fassung wurden nicht getestet. Das Spiel nutzt weiterhin das lokale Three.js r180. Die Offline-Versionen von Spiel und Ted-Vorschau wurden mit esbuild 0.25.5 neu gebündelt. Der lokale Dateistart und die Modulversion über HTTP wurden in Chrome geöffnet.

Der Schwerpunkt liegt auf der Eröffnung. Ab der Batterie profitieren die bestehenden Einsätze von den gemeinsamen Änderungen an Material, Figuren, Licht, Geschützen, Bedienung und Gefechten. Ihre ursprünglichen Karten und Aufträge bleiben weitgehend erhalten. Die Modelle sind stilisiert. Rauch und Spritzwasser verwenden begrenzte Partikelpools. Gebäude haben vordefinierte Schäden. Die bisherigen Stimmen bleiben lokal eingebettet. Neue Zeilen ohne passenden Sprachclip erscheinen als Untertitel. Die Prüfungen belegen die beschriebenen Wege und Zustände. Sie decken nicht jede Kombination aus Schwierigkeit, Spielweise und altem Browserprofil ab.
## Bildkontrolle

Die 54 Aufnahmen stammen aus der WebGL-Ausgabe in Chrome. Sie umfassen die 30 Motive sowie zeitlich aufeinanderfolgende Bilder. Für Detailansichten nutzen die Skripte Kopien von Spielzuständen, richten die Kamera aus oder rufen ein Kapitel direkt auf. Bild 09 zeigt zwei Schüsse aus Martins Garand am Spülsaum. Der Test prüft, dass die Treffer Wasser und Erde erreichen. Diese Aufnahmen sind getrennt von den durchgehenden Piloten.

Beim Vergleich mit den bisherigen Bildern fielen zu breite Leuchtspuren in Kameranähe, fehlende Gebrauchsspuren auf grossen Flächen und die Handstellung an den Waffen auf. Nach der Überarbeitung endet die sichtbare Spur vor der Kamera. Die Trefferprüfung läuft bis zum tatsächlichen Einschlag. Die Aufnahmen zeigen ausserdem, wie sich das Gewebe auf Uniform und Sandsäcken, Holz, lackierter Stahl und abgenutzte Kanten unter der Beleuchtung unterscheiden. Bei grosser Entfernung sind die Schützen vor allem am Mündungsfeuer zu erkennen.

| Motiv | Bilder in zeitlicher oder thematischer Reihenfolge |
| --- | --- |
| Boot und Rampe | [01 ueberfahrt](previews/morning/01-ueberfahrt.jpg) · [boot 02 ted](previews/morning/boot-02-ted.jpg) · [boot 03 einschlag](previews/morning/boot-03-einschlag.jpg) · [02 kueste](previews/morning/02-kueste.jpg) · [rampe 01 riegel](previews/morning/rampe-01-riegel.jpg) · [03 rampe](previews/morning/03-rampe.jpg) |
| Landung | [04 kreuzfeuer](previews/morning/04-kreuzfeuer.jpg) · [landung 02 ted](previews/morning/landung-02-ted.jpg) · [landung 03 ausstieg](previews/morning/landung-03-ausstieg.jpg) · [05 wasserlinie](previews/morning/05-wasserlinie.jpg) |
| Feuerstösse | [feuer 01](previews/morning/feuer-01.jpg) · [feuer 02](previews/morning/feuer-02.jpg) · [feuer 03](previews/morning/feuer-03.jpg) · [08 kasematten](previews/morning/08-kasematten.jpg) · [09 einschlaege](previews/morning/09-einschlaege.jpg) |
| Trupp und Gegenfeuer | [07 kameraden](previews/morning/07-kameraden.jpg) · [trupp 01](previews/morning/trupp-01.jpg) · [trupp 02](previews/morning/trupp-02.jpg) · [trupp 03](previews/morning/trupp-03.jpg) |
| Haltungswechsel | [06 deckung](previews/morning/06-deckung.jpg) · [deckung 01](previews/morning/deckung-01.jpg) · [deckung 02](previews/morning/deckung-02.jpg) · [deckung 03](previews/morning/deckung-03.jpg) |
| Vormarsch | [10 wrack](previews/morning/10-wrack.jpg) · [11 kieswall](previews/morning/11-kieswall.jpg) · [12 evans](previews/morning/12-evans.jpg) · [13 bresche](previews/morning/13-bresche.jpg) · [draht 02](previews/morning/draht-02.jpg) · [draht 03](previews/morning/draht-03.jpg) |
| Bunker | [14 anstieg](previews/morning/14-anstieg.jpg) · [15 graben](previews/morning/15-graben.jpg) · [16 kartenraum](previews/morning/16-kartenraum.jpg) · [17 rueckblick](previews/morning/17-rueckblick.jpg) |
| Übernahme und Bedienung | [18 mg vorher](previews/morning/18-mg-vorher.jpg) · [18a waffe senken](previews/morning/18a-waffe-senken.jpg) · [18b griffe](previews/morning/18b-griffe.jpg) · [19 mg bedient](previews/morning/19-mg-bedient.jpg) |
| Schuss und Übergabe | [20 mg feuer](previews/morning/20-mg-feuer.jpg) · [20a verschluss](previews/morning/20a-verschluss.jpg) · [20b huelse](previews/morning/20b-huelse.jpg) · [20c visier](previews/morning/20c-visier.jpg) · [21 mg verlassen](previews/morning/21-mg-verlassen.jpg) · [22 gegenangriff](previews/morning/22-gegenangriff.jpg) |
| Weitere Geschütze | [23 flak](previews/morning/23-flak.jpg) · [24 jeep](previews/morning/24-jeep.jpg) · [25 bruecke](previews/morning/25-bruecke.jpg) |
| Touch | [26 mobil](previews/morning/26-mobil.jpg) · [touch sprint feuer](previews/morning/touch-sprint-feuer.jpg) · [touch deckung](previews/morning/touch-deckung.jpg) · [27 mobil mg](previews/morning/27-mobil-mg.jpg) · [touch hochformat](previews/morning/touch-hochformat.jpg) |
| Oberflächen | [28 uniform](previews/morning/28-uniform.jpg) · [29 fahrzeug](previews/morning/29-fahrzeug.jpg) · [30 waffe](previews/morning/30-waffe.jpg) |

## Geänderte Dateien und Wiederholung

Alle Spielpfade liegen in `operation-overlord/`. Die [README](README.md) führt die einzelnen Funktionen, die Bedienung und beide Buildbefehle auf.

| Bereich | Dateien |
| --- | --- |
| Kampagne, Überfahrt, Aufgaben, KI und Verteidigung | `campaign.js`, `crossing.js`, `beach.js`, `missions.js`, `squad.js`, `staging.js`, `defence.js`, `game.js` |
| Küste, Gelände, Kollision und Karte | `coast.js`, `terrain.js`, `world.js`, `map.js` |
| Waffen und Mechanik | `weapons.js`, `weapon-models.js`, `mount-frame.js` |
| Figuren und Fahrzeuge | `cast.js`, `ted-model.js`, `vehicle-models.js`, `uniform-fabric.js`, `vehicle-paint.js` |
| Darstellung, Detailstufen, Effekte und Ton | `renderer.js`, `field-lod.js`, `field-materials.js`, `effects.js`, `weather.js`, `audio.js` |
| Bedienung und Menü | `index.html`, `style.css`, `hud.js`, `controls.js`, `touch.js`, `fieldbook.js`, `dossier.js` |
| Offline, Dokumentation und Bilder | `game.local.js`, `ted-preview.local.js`, `README.md`, `MORNING.md`, `previews/morning/*.jpg` |

Die geänderten Tests liegen unter `tests/`. `operation-overlord.browser.py` lädt die Module `operation-overlord-cinematic.js`, `operation-overlord-route.js`, `operation-overlord-cover.js`, `operation-overlord-landing.js`, `operation-overlord-mounts.js` und das bestehende `operation-overlord-v2.js`. Die übrigen Test- und Aufnahmeskripte stehen im folgenden Aufruf. Python, Playwright und Chrome müssen lokal verfügbar sein. Die ersten vier Befehle prüfen das Spiel. Die letzten drei erzeugen die Aufnahmen neu.

~~~powershell
python tests/operation-overlord.browser.py
python tests/operation-overlord-pilots.py
python tests/operation-overlord-touch.py
python tests/operation-overlord-performance.py

python tests/operation-overlord-scenes.py
python tests/operation-overlord-mount-shots.py
$env:OVERLORD_SHOTS = 'operation-overlord/previews/morning'
python tests/operation-overlord-touch.py
Remove-Item Env:OVERLORD_SHOTS
~~~
