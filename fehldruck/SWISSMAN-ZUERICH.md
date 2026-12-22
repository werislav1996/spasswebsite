# Der erste Schuss · Zürich, 22.15 Uhr

[47 Spielbilder und neun Vorher-nachher-Vergleiche](previews/zuerich-2212/index.html) · [Treppen und Landungen](SWISSMAN-ZUERICH-TREPPEN.md) · [Wege und alte Stände](SWISSMAN-ZUERICH-WEGE.md) · [Fundstellen und Mengen](SWISSMAN-ZUERICH-FUNDE.md) · [Frühere Fassung](SWISSMAN-ZUERICH-ARCHIV.md)

**Spielweg.** Während der TV-Meldung kannst du dich bewegen. Geh vom Wohnbereich durch die Diele in den Schlafraum. Nach Martins «NEI!» wird der offene Koffer rechts auf dem Ostregal benutzbar. Ziele auf den Koffer und drücke **F**, tippe auf **Nehmen** oder drücke **A** am Standard-Gamepad. Danach führt der direkte Weg über Stockflur und Haupttreppe. Durch die Garderobe kommst du auf die linke Hofstiege. Beide Wege führen in denselben Hof und lassen sich später wechseln.

## Befund vor dem Umbau

Basis war der saubere lokale Stand `e0ca0ff` auf `7df2753` aus PR 19. Die dort vorhandenen Gegneranimationen blieben erhalten. Ziel der Änderung ist ausschliesslich `swiss01`. Vor der Arbeit erreichten beide automatischen Eingabeläufe auf Normal den Lieferhof. Am Hauptweg waren es 755,9 m in 233,27 s, über die Hoftreppe 760,4 m in 234,12 s. Der erste für den Testspieler sichtbare Gegner erschien bei 2,81 bzw. 29,51 s. Der Sichtwert misst den Blick des Spielers. Den gegnerischen Alarm erfasst das Spiel getrennt.

| Bereich | Beobachtung am Ausgangsstand | Änderung |
| --- | --- | --- |
| Linke Hoftreppe | Im Sprint auf dem oberen Lauf landeten die Füsse im Quergeländer. Der Rückweg blieb bei 0 m. Zur Fassade fehlten oben 1,415 m, weiter unten 1,465 m. | Die Freiraumprüfung reicht im Sprung bis zum möglichen Landeboden. Holm und Pfosten schliessen an die Fassade an. |
| Haupttreppe | Gleicher Stillstand an der Fensterbrüstung. Die obere Etage als falscher Landeboden liess sich dort nicht belegen. | Durchgehende Unterseiten, angepasste Podeste und Fenster. Nach 24 Rückwärtstakten kam Martin in beiden Problemfällen 0,69 m frei. |
| Hof | Sichtbare Stellen neben dem Weg, etwa x = 12, z = 43, lieferten keinen Boden. | Zusammenhängende Belagfelder, sichtbare Grundstücksränder und diagonale Wege zwischen den Einbauten. |
| Tramquerung | Die Gleise waren passierbar. Von der Einkaufshalle fehlte bei x = 18, z = 154 der direkte Bodenanschluss. | Der gedeckte Aufstieg trifft das Trottoir vor der Linie 4. Die beiden Querungen sind abgesenkt. |
| Gewerbezugang | Hinter dem Trottoir stieg der Weg von +4 auf +10 m. Am Drucksaal traf ein 11 m breiter Weg auf 3,6 m Öffnung. | Hofdurchfahrt und Werkhof bleiben auf +4 m. Das Ladetor misst 8 × 4,65 m, die Personaltür ist 1,6 m breit. |

An Hocker und Tisch war der Sprungfehler reproduzierbar. An der Garagenkiste blieb der Rückweg schon vorher frei. Der vermutete Sprung der Bodenhöhe auf der Mittellinie der alten Marktgasse liess sich ebenfalls nicht bestätigen. Die detaillierten [Messwerte und Blickwinkel](SWISSMAN-ZUERICH-TREPPEN.md) trennen die durchgespielten Fälle von der Matrix mit 1’800 Sprungbahnen.

## Stimme und Koffer

Die bereitgestellte Aufnahme ist als [swiss-nei.wav](audio/swiss-nei.wav) im Spiel enthalten. Der verwendete Ausschnitt reicht von 0,94 bis 1,84 s. Er ist mono, 32 kHz, PCM mit 16 Bit, mit kurzen Randblenden und angepasstem Pegel. Es fehlt keine Sprachdatei. Das Spiel benötigt die private M4A-Datei nach dem Export nicht mehr.

Die vorhandene Meldung startet bei 0,18 s und dauert 65’964 Samples bei 16 kHz. Dann folgen direkt 28’800 Samples bei 32 kHz mit Martins Antwort. In der Chrome-Probe lag der Rufbeginn genau am Ende des ersten WebAudio-Puffers. Untertitel und Bedienfreigabe folgen der Spielzeit, auch bei ausgeschaltetem Ton, fehlender Datei oder abgelehnter Wiedergabe. Beim Laden spielt nur die noch ausstehende Passage. Eine Rückkehr zum Fernseher startet die Sequenz nicht erneut.

Das vorhandene Regal ist 39 cm tief. Der 33 cm tiefe Koffer liegt vollständig auf dem Brett, selbst der Griff bleibt 3 mm hinter der Kante. Der Zugriff prüft Entfernung, Blickrichtung und freien Raum. Die drei Flags in `sw.auftakt` sichern das Ende der Sendung, das Ende der Antwort und den Griff getrennt. Der Griff gibt die gewählten Slots mit ihrem tatsächlichen Bestand frei. Altdaten behalten ihren Ausrüstungs- und Munitionsstand. Beide Wohnungsausgänge nennen vor dem Griff das noch offene Ziel. Der Loggiatest prüft acht Absprungstellen.

## Sicht und Klang im Quartier

| Hinweg aus Augenhöhe | Gegenrichtung |
| --- | --- |
| [Hofausgang vom Treppenfenster](previews/zuerich-2212/viertel/fenster-spiel.jpg) | [Hofstiege vom Vordach](previews/zuerich-2212/viertel/hof-spiel.jpg) |
| [Haltestelle aus der Durchfahrt](previews/zuerich-2212/viertel/durchfahrt-spiel.jpg) | [Rampe und Backstube vom Trottoir](previews/zuerich-2212/viertel/markt-spiel.jpg) |
| [Hallenöffnung von der Querung](previews/zuerich-2212/viertel/querung-spiel.jpg) | [Tram vom Tor](previews/zuerich-2212/viertel/tor-spiel.jpg) |

Die Kamera steht 1,65 m über dem jeweiligen Boden. Die sechs Bilder verwenden den Spielrenderer ohne Zielmarker, mit geöffneten Türen und ohne die Einsatzbesatzung. Die separate Bedienprobe zeigt die normale Oberfläche. Am Fussgängerstreifen verdeckte zuerst eine Baumkrone den Namen der Druckerei. Der Baum steht jetzt seitlich der Torachse.

- Für die Hauszeilen und den gemeinsamen Hof diente die [städtische Wohnsiedlung Limmat I](https://www.stadt-zuerich.ch/de/planen-und-bauen/portfolio/bauten-anlagen/wohnbauten/wohnsiedlung-limmat-1.html) als räumliches Vorbild. Der gelbe Rand am grünen Dach ist vom Treppenfenster und vom Spielhof zu sehen. Die offene Wohnungstür verstärkt das Regengeräusch. Der Velounterstand schirmt den Regen ab.
- Den Wechsel zum weiten Verkehrsraum prägt das [Tram Zürich-West](https://www.zvv.ch/de/ueber-uns/infrastrukturprojekte/in-betrieb/tram-zuerich-west.html). Rollgeräusch, Glocke und Bremse folgen dem Wagen. Für die kurze Haltestellenansage dient nur der erste Satz einer bestehenden Aufnahme. Das Spiel führt dafür keinen neuen Dialog ein. Bei Schüssen in der Nähe zieht ein Bewohner den Vorhang zu und ein Fahrgast verlässt den Unterstand. Beide Zeitpunkte werden gespeichert.
- Beton, seitliche Kiesfelder und wasserführende Rinnen erinnern an den [Turbinenplatz beim Schiffbau](https://zurichbytram.ch/turbinenplatz/). Die Rinnen zeichnen die früheren Gleisachsen bis zur Anlieferung nach. Papierballen, Altpapierbehälter und abgestellte Fahrzeuge haben eigene Trefferflächen. Die Spielkarte verdichtet die drei Orte. Die Orientierung folgt den Sichtachsen im Spiel.

## Spielzeit und Abnahme

Alle Angaben sind **Simulationszeiten** eines automatisierten Spielers mit normalen Eingaben an `step()` bei 120 Takten pro Sekunde. Die Durchläufe setzen Martin unterwegs nicht um. Sie ersetzen keine Zeitmessung mit menschlichen Spielern.

| Lauf zum Lieferhof | Leicht | Normal | Schwer | Strecke auf Normal |
| --- | ---: | ---: | ---: | ---: |
| Haupttreppe, Garage, Versand | 240,06 s | 242,60 s | 240,33 s | 777,1 m |
| Hofstiege, Einkaufshalle, Papierlager | 244,22 s | 239,37 s | 243,38 s | 793,1 m |
| Sprint über die Haupttreppe | — | 141,27 s | — | 793,8 m |
| Sprint mit Wechsel zwischen den Wegen | — | 133,85 s | — | 764,4 m |

Eine zusätzliche Chrome-Probe startet über **SWISSMAN → Neue Kampagne** mit leerem Speicher und regulärem Animationsablauf. Sie prüft die Waffensperre, lädt die Seite nach dem Ruf neu und wählt **Fortsetzen**. Das Schlafzimmerziel blieb erhalten, die beiden Aufnahmen wurden bei der Rückkehr nicht erneut abgespielt.

Der geduckte Rundgang vom TV über den Koffer und die Hofstiege bis zum Spielhof und zurück blieb bei 100 HP ohne Alarm, Schuss oder Entdeckung. Beim vollständigen Hoflauf auf Normal begann der erste Alarm erst bei 34,89 s. Beim gemischten Sprint erreichte Martin über Hofstiege, Garage, Tram und Papierlager alle nötigen Abschnitte. Der Test zählte 49 Sprünge und 49 Landungen, lud die drei Auftaktstände und vier späteren Kontrollpunkte und prüfte den Übergang zu `swiss02`. Der lange Rundgang mit Loggia, Waschküche, Rückweg durch beide Treppen und Fussgängerausgang mass 1’526,5 m in 456,78 s.

| Prüfbereich | Ergebnis |
| --- | --- |
| Sprünge und Wege | 671 von 1’800 Bahnen mit Überschneidung vor dem Umbau, danach 0. 310 Querstrecken mit 64’132 Bewegungsschritten, 27 Schwellen und acht Sichtpaaren bestanden. |
| Versorgung | Alle drei Budgets eingehalten. 675 Entnahmeproben in 36 Kampagnenplänen und 54 frühere Zürcher Einzelbestände geprüft. Teilentnahme, Tod, Wiederladen, Nachladen und Tausch bestanden. |
| Alte Spielstände | 385 Positionen auf früheren Rampen oder dem Steg, die acht Kontrollpunkte aus beiden alten Routen, elf isolierte Zwischenstände sowie eine fallengelassene Waffe geprüft. Der Vergleich über alle zwölf Kapitel übernahm 67 Spielstände aus `e0ca0ff`. |
| Kampagne | Der automatische Folgelauf erreichte alle zwölf Kapitel. Die Lageplanprüfung erfasste 51 Höhen, 121 Türen und 1’133 beidseitige Verbindungen. Nur die Zürcher Datenzeile des Lageplans änderte sich. |
| Darstellung und Eingaben | Chrome auf Desktop und mit emulierter Touch-Eingabe. F, Touch und die emulierte Standard-Gamepad-Taste A lösten den Griff aus. Beide Vollrouten liefen im Browser mit Testeingaben. Die Galerie bestand auf 1366 und 390 Pixel Breite. |
| Weitere Regressionen | Dienst und Reserven, Verfolgung, Gegnerbewegung, Schall, 30/60/120-Hz-Posen, Beute, Versorgung, Fahrzeuge, Grundrisse und Zugänge bestanden. Ein Fehler beim Laden versetzte eine Wache an Tür 9 um 18 mm. Die ältere Radiuskorrektur greift jetzt nur für passende Altstände. |

Die Controllerprobe verwendet ein simuliertes Standard-Gamepad, die Touchprobe Chromes mobile Emulation. Ein physisches Telefon, ein echter Controller und eine Hörprobe am Lautsprecher wurden nicht geprüft. Die Klangprüfung erfasst Zeiten und Signale im Audiographen. Die CPU- und GPU-Leistung auf Mobilgeräten bleibt ungemessen.

## Dateien und Wiederholung

- `swiss-auftakt.js`, `swiss-ostregal.js`, `swiss-requisiten-bild.js`, `mission.js`, `main.js`, `hud.js` und `bedienung.css` regeln Start, Koffer und Bedienung. `audio.js`, `swiss-kulisse-ton.js` und `audio/swiss-nei.wav` enthalten die Wiedergabe.
- `space.js`, `swiss-karte.js`, `swiss-plan.js`, `swiss-zuerich.js`, `swiss-zuerich-bild.js`, `swiss-strassenraum.js` und `swiss-wege.js` bilden den begehbaren Raum. `swiss-zuerich-strasse.js`, `swiss-regenviertel.js`, `swiss-strassenbild.js`, `swiss-schall.js`, `swiss-kulisse.js` und `swiss-welt.js` bilden Aussehen und Reaktionen ab.
- `swiss-atlas.js`, `swiss-menue.js`, `swiss-einsatz.js`, `swiss-dienstplan.js`, `swiss-postenorte.js` und `swiss-schichtorte.js` führen die Ziele und Posten. `swiss-lauf.js` und `swiss-zuerich-alt.js` übernehmen die alten Zwischenstände. Die [Funddokumentation](SWISSMAN-ZUERICH-FUNDE.md) nennt Fundplan, Träger, Bilder, Beute und Speicherprüfung.

Die wichtigsten Befehle ab `fehldruck/` folgen unten. Für die historischen Proben bezeichnet `$alt` das ausgepackte Verzeichnis `fehldruck/` von `e0ca0ff`. Browserproben benötigen Playwright und lokales Chrome.

```powershell
node tests/swiss-auftakt.mjs
node tests/swiss-zuerich-treppen.mjs --rundweg
node tests/swiss-zuerich-wege.mjs --referenz $alt --lauf
node tests/swiss-zuerich-funde.mjs $alt
node tests/swiss-zuerich-sprint.mjs
node tests/swiss-weg.mjs 1 0,1,2 normal
node tests/swiss-zuerich.mjs
node tests/swiss-folge.mjs
node tests/swiss-umbau.mjs --referenz $alt
python -B -X utf8 tests/swiss-auftakt.py
python -B -X utf8 tests/swiss-viertel.py
python -B -X utf8 tests/swiss-zuerich.py --modus 0 1
python -B -X utf8 tests/swiss-zuerich.py --mobil --modus 0 1
```
