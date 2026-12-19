# Diana’s Road Rage · Fahrphysik und Abnahme

Geprüft am 19. Dezember 2026 im lokalen Checkout `spasswebsite`. Der Ausgangsstand des Spielordners entspricht dem lokal vorhandenen Commit `07cd94772b83` mit `game.js` bei `50ecf2d41a53` und `routes.js` bei `16e20a0bd06f`. Die Streckendaten, Preise, Bonuswerte und das Speicherformat blieben erhalten.

## Was man beim Fahren sieht

- Beim Bremsen bis zum Stillstand bewegt der Lenker weiterhin Hände und Schultern. Die seitliche Führung wächst bis 16 m/s kontinuierlich. Das Motorrad richtet sich nach der gefahrenen Linie auf.
- Gelbe Pfeile führen zur weissen Absprungkante. Ab 10 m/s (36 km/h) zählt eine Vorwärtsfahrt mit Bodenkontakt und höchstens 0,51 Spuren seitlichem Abstand zur Mitte. Diese Breite lässt etwas Spielraum am Rand. Ein verpasster Sprung lässt sich neben oder hinter der Kante nicht nachholen.
- Kurz vor der Kante federt Diana ein. Ein laufender Wheelie geht in den Sprung über. Abheben bringt wie bisher +14, im Duell bleibt die persönliche Sprungstatistik unverändert. Eine gehaltene Wheelie-Taste löst beim Aufsetzen nichts aus.
- Die Reifen lösen sich vom Schatten. In der Luft bleiben der Querimpuls und die Radbewegung erhalten, Lenkung und Bremswirkung sind begrenzt. Beim Aufsetzen federt das Motorrad einmal ein. Die Aufprallgeschwindigkeit relativ zur Strasse bestimmt Federweg, Erholung und Lautstärke. Bei einem gleichzeitigen Unfall haben Unfallton und Unfallvibration Vorrang.

## Messungen

Jede Zeile verwendet eine frische Sitzung mit isoliertem Speicher und den echten Spielskripten. Zürich, Zeitrennen, Startmotorrad ohne Upgrades, gezielt gesetzte Startposition und Geschwindigkeit. Die Hilfsfunktionen in [dianas-road-rage-physics.mjs](../tests/dianas-road-rage-physics.mjs) schalten für die Einzelversuche den unbeteiligten Verkehr aus. Die Strassenberechnung und der 120-Hz-Schritt laufen weiter.

| Versuch | Vorher | Nachher |
| --- | --- | --- |
| Bellevue, ab x = −0,5 bei z = 120, Bremse und rechts 60 Ticks | x = 1,492, z = 120 | x = −0,500, z = 120 |
| Bremse auf der Kante bei z = 165 | 2,55 m, 1 Sprung, +14 | 0 m, 0 Sprünge, kein Ton oder Bonus |
| Start bei z = 160 mit 20 m/s, Höhe / Weite / Dauer | 2,55 m / 35,11 m / 1,158 s | 1,18 m / 16,06 m / 0,692 s |
| Start bei z = 160 mit 50 m/s, Höhe / Weite / Dauer | 2,55 m / 49,01 m / 1,158 s | 3,03 m / 52,37 m / 1,100 s |
| W nach 34 Ticks, Messung nach weiteren 34, Start direkt auf der Kante mit 20 oder 50 m/s | Wheelie-Hub 1, Wut 22 | Wheelie-Hub 0, Wut 14 |
| 15 hinter 25 m/s, Abstand nach einem Tick 2,082 m | 1 Schaden, Auffahrunfall | 0 Schaden |
| 25 hinter 15 m/s, Abstand nach einem Tick 1,916 m | 1 Schaden, Auffahrunfall | 1 Schaden, Auffahrunfall |
| Auto von rechts, beide 24 m/s, Querabstand nach 90 Ticks | 0,083 Spuren | 0,743 Spuren, genau ein Streifer rechts |
| Eine Spur bei 32 m/s auf trockener Strasse, alle fünf Motorräder in Garagenreihenfolge | 34 / 32 / 34 / 36 / 33 Ticks | 34 / 32 / 34 / 36 / 33 Ticks |

Weite und Dauer beginnen jeweils am Ende des ersten gezählten Sprungticks und enden am ersten Bodentick. Der alte Auslöser buchte schon bei z = 162,258 bzw. 162,471. Jetzt liegen die ersten Messpunkte bei z = 165,073 bzw. 165,290. Die angegebenen Geschwindigkeiten gelten beim Start des Versuchs.

## Regeln und Toleranzen

- [game.js](game.js) berechnet in `crossRamps` die seitliche Position an der Kante. `advanceFlight` integriert die vertikale Bewegung in Weltkoordinaten. `raceRoad.sample` aus [routes.js](routes.js) liefert Strassenhöhe und Steigung. Die Suche innerhalb des Schritts bestimmt den ersten Kontakt beim Sinken. Über 68 m/s verkürzt sich die Flugdauer bei ähnlicher Scheitelhöhe. Damit bleibt die nächste Ereignisfolge auch mit Turbo erreichbar.
- `sweptContact` benutzt die Bewegung beider Fahrzeuge und 3,68 m pro Spur. Die erste belastete Fläche bestimmt Richtung und Stärke des Treffers. Bei bestehender Überlappung bleibt eine Trennung schadlos. Pro Fahrzeug gilt ein Abstand von zusätzlich 0,12 Spuren quer oder 1 m längs zum Freigeben des Kontakts. Die bisherige Schutzzeit bleibt wirksam. Eine seitliche Korrektur beträgt höchstens 0,055 Spuren pro Schritt. [traffic.js](traffic.js) bricht einen kollidierenden Spurwechsel ab und prüft die Rückfahrt in die freie Ausgangsspur.
- `roofHeight` lässt an Zierteilen, Spiegeln und Helmen rund 30 cm Spielraum. Gemessen wird die Höhe der Reifen über der Fahrbahn beim Eintritt und beim Sinken, solange sich die Grundflächen überdecken. Die Schwellen betragen 1,32 m für Sportwagen, 1,50 m für normale Autos, 1,80 m für Kühe, 2,15 m für Verkehrsmotorräder, 2,50 m für Traktoren, 2,80 m für Rivalen und 2,85 m für grosse Nutzfahrzeuge. Die Sonderregeln für Snacks und weiche Streckenhindernisse bleiben in [roadshow.js](roadshow.js).
- [visual.js](visual.js) und [world.js](world.js) lesen `ridePose` jeweils für den dargestellten Fahrer. [duel.js](duel.js) ordnet auch einen Stunt zwischen zwei Simulationsschritten der richtigen Aufnahme zu. Der Puffer behält bis zu 92 Bilder. Absprung, Landung, Schadenswechsel und Stuntstart erhalten eigene Zeitpunkte. Alte 5-Hz-Geister behalten ihre Positionsdaten. Replay spielt keine Ereignisse erneut ab.

## Wiederholen

Aus dem Projektverzeichnis mit lokalem Node, Python, Playwright und Chrome ausführen. Für die normalen Regressionstests braucht es keine alte Kopie.

```powershell
node --test --test-isolation=none dianas-road-rage/road.test.cjs tests/dianas-road-rage-physics.mjs tests/runner-road.test.cjs tests/atmosphere.test.cjs
python -X utf8 dianas-road-rage/road.browser.py
python -X utf8 tests/dianas-road-rage-browser.py
```

Der Vergleichslauf benutzte eine vor der Bearbeitung gesicherte Kopie. Wer den Ausgangsstand aus dem lokalen Git-Objekt wiederherstellen möchte, kann ihn ohne Checkout-Wechsel in einen neuen temporären Ordner entpacken.

```powershell
$ordner = Join-Path $env:TEMP ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $ordner
git archive --format=zip --output="$ordner\vorher.zip" 07cd94772b83 dianas-road-rage
Expand-Archive -LiteralPath "$ordner\vorher.zip" -DestinationPath $ordner
$alt = Join-Path $ordner 'dianas-road-rage'
node tests/dianas-road-rage-physics.mjs --measure $alt
node tests/dianas-road-rage-physics.mjs --measure
python -X utf8 tests/dianas-road-rage-browser.py --before $alt --output "$env:TEMP\Dianas-Road-Rage-Fahrvergleich.html"
```

Der [Browsertest](../tests/dianas-road-rage-browser.py) erstellt auf Wunsch eine eigenständige HTML-Datei mit Standlenkung, Sprung samt Landung und Streifer in Retro Arcade und 3D. Jede Aufnahme zeigt das Spiel-Canvas ohne HTML-Anzeigen bei 504 × 420. Zwischen zwei Bildern liegen sechs Simulationstakte. Beide Seiten lassen sich an demselben Tick anhalten.

## Prüfergebnisse und Grenzen

| Bereich | Status | Ergebnis |
| --- | --- | --- |
| M1–M3, M10, T8 · Node 24.15.0 | Bestanden | 48 Tests, davon 28 neue Physiktests und 14 bestehende Spieltests. Die übrigen sechs prüfen auch gemeinsam genutzte Funktionen. Alle 29 Rampen der acht Strecken bei Standardtempo und mit Volltuning plus Turbo geprüft. Grösste Weite ab Kante bei Volltuning 81,85 m. Beide Gotthard-Zweige bis zum Ziel gefahren. |
| A4–A6, M10 · Simulierte Kurzläufe | Bestanden | Karriere, Schnellrennen, Zeitrennen, Bossrennen, Verfolgung, Endlos und Duell mit Countdown, Lenken, Bremsen, Pause und Neustart. Bei 30, 60 und 120 Bildern/s erreichte der kontrollierte Zeitlauf ab t = 1 und z = 155 jeweils nach 4387 Schritten t = 37,558 s, x = 0,0901, z = 1600,341 m, zwei Sprünge und einen Treffer rechts. |
| P2–P5, T1–T2 · Chrome 159.0.8154.108 | Bestanden | Headless mit SwiftShader, Tastatur bei 1366 × 768 und emulierte Touch-Eingaben bei 390 × 844 und 844 × 390. Fingerverlust, gleichzeitiges Bremsen und Pausieren, Fokusverlust, Neustart, Retro, Sparmodus, 3D, beide Duellperspektiven und reduzierte Bewegung. Der zweite Browsertest prüft zusätzlich 1280 × 720 und 360 × 800. |
| T4–T5 · Daten und Wiedergabe | Bestanden | V1-Migration, klassische und neue V2-Geister, isolierte Wiederholung, erneutes Laden und unveränderter Speicher. Web Audio war aktiv, während die Prüfung auf neue Tonaufrufe im Replay lief. |
| P3, T1–T3 · Geräte | Nicht geprüft | Keine physischen Smartphones, Gamepads, reale Vibrationsstärke, Hörprobe über Lautsprecher oder Leistungsmessung auf mobiler Hardware. Die Bildratenprüfung vergleicht den Simulationsverlauf bei vorgegebenen Zeitstempeln. |
