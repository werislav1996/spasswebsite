# Last Boarding · Waffen und mobile Darstellung

Die Änderungen basieren auf `ac20615` von `main`. Sie liegen auf `codex/last-boarding-mobile-weapon-fixes`. Der Pull Request richtet sich gegen `main`. Die Freigabe für einen Merge steht aus.

[Vorher und nachher](waffen-fix/vergleich.jpg) · [Alle 29 Waffen](waffen-fix/waffe.jpg) · [Schuss in Zeitlupe](waffen-fix/schuss.webm) · [Nachladen in Zeitlupe](waffen-fix/nachladen.webm) · [Gefecht in Terminal B](waffen-fix/gefecht.webm)

## Aufgaben und Ergebnisse

- [x] 1. Schüsse von Grafikautomatik und Bewegungsreduktion entkoppeln. Kampagne, Training und Werkstatt abgleichen.
- [x] 2. Waffen und Effekte separat einstellen. Bestehende Profile, Aufsätze und Tonwerte erhalten.
- [x] 3. Mündungsfeuer am Lauf oder Dämpfer, Licht und Rauch mit verschiedenen Visieren prüfen.
- [x] 4. Alle 29 Handhabungsprofile prüfen. Zielrichtung, Feuerraten und Schaden erhalten.
- [x] 5. Verschluss, Repetiermechanik, Abzug, Finger und Leerstand überprüfen.
- [x] 6. Magazinwechsel, einzelne Patronen, Gurt, Handkontakte und Übergänge prüfen.
- [x] 7. Hülsen, Rauch, materialabhängige Treffer und ausgerichtete Einschussmarken umsetzen.
- [x] 8. WebGL-Bilder und Pixelwerte aller Waffen, Grafikstufen, Taktungen, Eingabe- und Schutzoptionen prüfen.
- [x] 9. Vergleiche, Galerie, Zeitlupen und Gefecht aufnehmen und visuell begutachten.
- [x] 10. Bestehende Prüfungen, Ressourcenverbrauch und Skriptversionen kontrollieren. Grenzen und Nachweise für die Freigabe dokumentieren.

## Was beim Spielen auffiel

Das alte Spiel zeigte auch auf dem Smartphone bereits eine Flamme. Auf Touch-Geräten fehlte unterhalb von Ultra aber das örtliche Licht. Eine flächige Färbung liess Details auf Handschuh und Gehäuse verschwinden. Ausserdem verwarfen die reduzierte Bewegung und einzelne Grafikpfade ganze Schussereignisse. Im Training endete der Strahl nach der Punktewertung. Die Werkstatt hatte eine eigene kurze Schussdarstellung.

- `mission.js` und `flightbook.js` trennen die gewählte Effektstärke von Grafikdetail und Lautstärke. Das [Flugbuch](waffen-fix/optionen.jpg) speichert die Wahl unter `ted.boarding.profile.2`. Der Test lädt unter anderem ein altes Profil mit einer Lautstärke von 37 %, einem vorhandenen Waffensatz, einer Medaille und fehlerhaften Effektwerten. Nach dem Speichern und Neustart bleiben die zulässigen Werte erhalten.
- „Normal“ ist voreingestellt. Die Bewegung von Waffe und Kamera steht anfangs auf 100 % und 70 %. Der Blitzschutz unterdrückt Schusslicht und Flamme. Die Bewegungseinstellung des Systems begrenzt darüber hinaus die Animation und verhindert Kamerastösse. Mechanik, zurückhaltender Rauch und Trefferanzeige bleiben erkennbar. „Aus“ schaltet die optionalen Waffeneffekte ab. Die Bedienung, das Nachladen und die Munitionsanzeige bleiben aktiv.
- Auf Performance hellt der Materialshader den Nahbereich der Waffe auf. Ab Ausgewogen kann ein Punktlicht auch beleuchtbare Objekte in der Nähe treffen. Bei dauernder Last reduziert die Automatik zuerst Wetter, Umgebungsdetails, Reflexionen und Renderauflösung. Erst im zweiten langsamen Messfenster wechselt sie die Geometriestufe. Schatten sind ausschliesslich im manuell gewählten Ultra aktiv. Ein manuelles Profil bleibt auch bei langsamen Bildern erhalten.
- `effects96.js` hält neue Impulse bis zum ersten Bild vor. Kern, Gasstrahlen, Funken und Nachglut sitzen am Modellanker. Beim Dämpfer wandert der Anker ans verlängerte Laufende. Rauch löst sich in Weltkoordinaten. Ausgeworfene Hülsen rotieren und prallen an der Szene ab. Begrenzte, wiederverwendete Objekte halten die Anzahl der Hülsen, Rauchwolken und Splitter klein.
- `gear.js`, `view.js` und `foundry.js` nutzen die bisherigen Werte für Gewicht, Zieltempo und Rückstoss. Eigene Atem-, Rauch-, Griff- und Nachladeparameter ergänzen jedes Modell. Ein zusätzlicher Kamerastoss beim eigenen Schuss entfällt. Pistolen, Repetierer, Pump- und Unterhebelmechaniken bewegen ihre eigenen Teile. Bei ATLAS B7, FELIX MAX und MOGGI 4 stimmen Hand, Deckel, Zuführung und Tonmarken überein. Bei Röhrenmagazinen bestimmt die fehlende Munition die Anzahl der Ladebewegungen.
- `training.js`, `contacts.js`, `fixtures.js` und `scenery94.js` liefern Auftreffpunkt und Oberflächennormale. Metall, mineralische Flächen, Holz, Glas und Kunststoff erhalten unterschiedliche Reaktionen. Zielmarken folgen den beweglichen Taschen. Die Werkstatt verwendet dieselbe Schussmechanik und dieselben Emitter wie der Einsatz.

## Bildprüfung und Korrekturen

![Dieselbe TED-AR mit gleicher Kamera, Ausrüstung und Beleuchtung vor und nach der Änderung](waffen-fix/vergleich.jpg)

Die Vergleichsaufnahmen stammen aus der Trainingsszene. Der Vorher-Lauf holt die Dateien direkt aus dem Git-Archiv von `ac20615`. Die Nahaufnahmen der Treffer entstanden separat an der gelben Linie. Die Aufnahme des Gefechts folgt der Kampagne vom Alarm bis zum Kontrollpunkt nach der Evakuierung.

| Aufnahme | Was zu sehen ist |
| --- | --- |
| [Ruhehaltung](waffen-fix/waffe.jpg) · [Hüftfeuer](waffen-fix/feuer.jpg) · [Leeres Nachladen](waffen-fix/laden.jpg) | Alle 29 Modelle in derselben Perspektive |
| [Grafikstufen](waffen-fix/stufen.jpg) · [Visierungen](waffen-fix/visierung.jpg) | Schuss und Nachlauf in fünf Profilen sowie offene Visierung, Rotpunkt, Holo, ACOG und Zielfernrohr |
| [Hochformat](waffen-fix/touch-390.jpg) · [Querformat](waffen-fix/touch-844.jpg) | Vorher und nachher mit eingeblendeten Touch-Tasten |
| [Werkstatt](waffen-fix/werkstatt.png) · [Reduzierte Bewegung](waffen-fix/werkstatt-ruhig.png) | Genau der erste gerenderte Schuss im transparenten Vorschaufenster |
| [Treffer auf 3 m](waffen-fix/treffer.jpg) · [Messdaten](waffen-fix/treffer.json) | Einzelbilder bei 16, 100, 220 und 620 ms |
| [Schuss](waffen-fix/schuss.webm) · [Nachladen](waffen-fix/nachladen.webm) | 408 und 367 Bilder. 96 bzw. 36 Simulationsschritte je Sekunde bei 24 Bildern pro Sekunde Wiedergabe |
| [Kampagnenbild](waffen-fix/gefecht.jpg) · [Gefecht](waffen-fix/gefecht.webm) | 442 aufeinanderfolgende Bilder bei 30 Bildern pro Sekunde. Neun Schüsse bis zur Räumung der Halle |

Bei FÉLIN F1 und TATZE-21 war der bewegte Verschluss in der ersten Aufnahme verdeckt. Der Auswurf der PAW-90 lag hinter dem Ärmel. Bei MIAU-7 und GATE-16 verschwand zu viel vom Gasstrahl hinter der offenen Visierung. Diese Fälle wurden im Modell und beim Auswurf korrigiert und erneut gerendert. Die Hochformatprüfung führte ausserdem zu einer Korrektur der Magazinposition von KATER 12 und FELIX MAX.

## Prüfergebnisse

[WebGL-Messwerte je Waffe und Testfall](waffen-fix/messwerte.json) · [Bildrate und Speicher](waffen-fix/leistung.json)

Die visuelle Prüfung zeichnet das vollständige WebGL-Bild. Dann rendert sie dieselbe Pose ohne die jeweils untersuchte Objektgruppe erneut. Ab sieben Stufen Unterschied in einem RGB-Kanal zählt ein Pixel. Für den Verschluss wird nur das bewegliche Teil in seine Ruhestellung zurückgesetzt. Ein Kreis mit Radius 0,9 % der Bildhöhe prüft die Visiermitte. Der isolierte Kadenztest darf den Renderer weiterhin auslassen.

| Bereich | Ergebnis |
| --- | --- |
| Node | 179 von 179 Prüfungen in 26 Testdateien bestanden |
| Waffenzustände | 29 Modelle in Ruhe, im Hüftanschlag, gezielt, bei schnellen Schüssen, beim letzten Schuss, leerem und taktischem Nachladen, Wechsel und mit Dämpfer |
| Bildmatrix | 140 Kombinationen mit der TED-AR. Sieben Fenstergrössen × fünf Grafikprofile × vier Taktungen. Mindestens 4 175 geänderte Flammenpixel, kein Flammenpixel im geprüften Zentrum |
| Einzelwaffen | Bei 844 × 390 auf Qualität mindestens 1 226 geänderte Pixel im Hüftanschlag, 390 gezielt und 162 gedämpft. Mindestens 109 Pixel Verschlussbewegung sowie in den untersuchten Zeitfenstern mindestens 84 Hülsenpixel und 293 Rauchpixel |
| Training | Auf 3 m bei allen 29 Modellen nach 100 ms 11 bis 153 Pixel Trefferpartikel. Nach 620 ms bleiben 23 bis 232 Pixel Markierungen, die Partikel sind verschwunden |
| Kadenz und Zielrichtung | Je 2 768 Schüsse aus 116 Magazinen bei 30, 60 und 120 Hz. Je 116 Visierkombinationen bei drei Fenstergrössen. 36 Eingabefolgen in der Kampagne |
| Kampagne und Ton | Vier vollständige Durchläufe mit Varianten von Café und Lounge. Weitere Prüfungen für Ballistik, Körperhaltung, Umgebung, Werkstatt, Training, Schussklänge und Raumklang bestanden |
| Eingaben | Touch, Maus und Tastatur, simulierter Controller, Profilwechsel, Kamera bei 0 und 100 %, Blitzschutz und reduzierte Bewegung. Tabwechsel während des Schusses, Fortsetzen und zweimaliges Drehen ohne hängen gebliebenen Abzug |
| Ressourcen | Chrome 159, Radeon 740M, 844 × 390 mit Touch-Emulation auf Ausgewogen. Nach vier Sekunden Aufwärmen 720 gerenderte Bilder in 12,016 s, 59,9 FPS und 16,9 ms am 95. Perzentil. Geometrien 243 → 243, Texturen 122 → 122, Shaderprogramme 46 → 47, JavaScript-Heap 89 → 90 MiB |

Die Fenstergrössen waren 390 × 844, 844 × 390, 360 × 800, 800 × 360, 768 × 1024, 1366 × 768 und 1920 × 1080. Die Bildmatrix prüft Eingabetakte von 20, 30, 60 und 120 Hz einschliesslich des echten Bildbegrenzers. Der separate Leistungslauf zählt Bilder auf der Browseruhr ohne Aufnahmen oder Pixelauslesung. Beim erstmaligen Durchlaufen des gesamten Arsenals lädt der Renderer weitere Modelle und Materialien. Start- und Endwerte stehen separat in den Messdaten.

## Grenzen

- Ein Smartphone und ein physischer Controller waren nicht verfügbar. Die Messwerte stammen vom Windows-Rechner. Sie erlauben keine Aussage zu Erwärmung, Akkuverbrauch oder längerem Betrieb auf Android und iOS. Der Fokuswechsel erfolgte zwischen echten Chrome-Tabs. Der Browser meldete dabei Fokusverlust und Rückkehr. Ein vollständiges Beenden der App durch das Betriebssystem ist damit nicht abgedeckt.
- Die Matrix und die Einzelwaffenprüfungen ergänzen einander. Sie bilden nicht jede Kombination aus sämtlichen Waffen, Aufsätzen, Auflösungen und Zeitpunkten ab. Bei 1920 × 1080 schlug in einem früheren Durchlauf die gemeinsame Prüfung von Mündungsnähe und Visiermitte einmal fehl. Der genaue Auslöser blieb offen. Alle 20 isolierten Fälle und der vollständige Wiederholungslauf bestanden mit unveränderten Grenzwerten. Die Fehlermeldung gibt jetzt beide Messwerte aus.
- Bei Objekten ohne Materialangabe schliesst die Kollisionsabfrage aus Farbe und Form auf den Werkstoff. Auf grössere Entfernung kann das Mündungsfeuer die ersten Trefferpartikel kurz verdecken. Der Abzug liegt bei einigen Modellen in der Inspektionspose teilweise hinter dem Gehäuse. Bei WESTERN 87 ist die einzelne Patrone nur während der tatsächlichen Zuführung zu sehen.
- Die Videos sind stumm. Der Kampagnenlauf steuert die Blickrichtung automatisch und überspringt Zwischensequenzen. Alle drei Dateien wurden nach der Kompression vollständig dekodiert. Die Sichtkontrolle erfolgte an ausgewählten Einzelbildern und Sequenzen. Die Audioprüfungen liefen separat.

## Reproduzieren

Benötigt werden Node.js, Python mit Playwright, NumPy und OpenCV mit WebM-Unterstützung, ein lokales Chrome und das Playwright-Firefox-Paket. Die folgenden Befehle laufen vom Stamm des Repositories in PowerShell. Die Ausgabe liegt ausserhalb des Spiels. Die Testhilfen werden nur in die lokal ausgelieferte Antwort eingebettet.

```powershell
$env:BOARDING_SHOTS = Join-Path $env:TEMP 'boarding-abnahme'
$tests = Get-ChildItem tests -Filter 'last-boarding*.test.cjs' | Select-Object -ExpandProperty FullName
node --test --test-concurrency=2 $tests
python -B -X utf8 tests/last-boarding-visual.py --out $env:BOARDING_SHOTS --baseline
python -B -X utf8 tests/last-boarding-visual.py --out $env:BOARDING_SHOTS --arsenal --matrix --inputs --gallery --targets --video
python -B -X utf8 tests/last-boarding-engagement.py
python -B -X utf8 tests/last-boarding-fire.py --arsenal-sparks
python -B -X utf8 tests/last-boarding-fire-audio.py --chrome
foreach ($name in 'ultra','arsenal','cadence','sights','aim-controls','browser','ballistics','body','immersion','soundscape','scenes') {
  python -B -X utf8 "tests/last-boarding-$name.py"
}
```

Die geänderten Skripte und das Stylesheet tragen in `index.html` den Versionsparameter `v=21.1`. Der Pull Request enthält nur Last Boarding und die zugehörigen Prüfungen.
