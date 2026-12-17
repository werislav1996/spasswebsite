# MOTHERLODE – OPERATION THUNFISCH

Ein Einzelspieler-Bergbauspiel für den statischen Spielekatalog von Nassfutter Studios. Die Oberfläche, das Fahrzeug, der Funk, die Figurenillustrationen, die Unterwelt und die Handlung sind für dieses Spiel entstanden. Es gibt keine externen Laufzeitdienste und keinen Buildschritt.

## Start und erste Schicht

Im Wurzelverzeichnis von `spasswebsite` mit `python -m http.server 8000 --bind 127.0.0.1` starten. Dann [das Spiel öffnen](http://127.0.0.1:8000/motherlode/index.html) oder auf der Startseite unter **Strategie & Simulation** nach Motherlode suchen. Das Verzeichnis `assets/` mit den lokalen Schriften und dem Favicon gehört zur Website.

Martin startet mit 240 CHF, 65 l und 24 kg Nutzlast. Unter der Tankstelle liegt eine kleine garantierte Starterader. Für die erste Lieferung etwa 10 bis 20 m tief graben, im selben Schacht aufsteigen und links hinter der Werkstatt bei Ted verkaufen. Die Tankstelle berechnet 2 CHF/l. Neue Proben bleiben im Labor auch nach dem Verkauf verfügbar.

| Eingabe | Wirkung |
| --- | --- |
| A / D oder Pfeile | Fahren und seitlich bohren |
| S oder unten | Die Fahrbahn öffnen und abwärts bohren |
| W oder oben | Fliegen, im freien Fall gegensteuern |
| E oder eingeblendete Aktion | Station, Fundstelle, Antrieb oder Dose bedienen |
| Leertaste | 50 Energie für 9 s Ortung und 3 s Schutz |
| 1 bis 9 | Vorrat aus der unteren Leiste einsetzen |
| Esc | Pause, Speichern, Handbuch und Aufträge |

Auf Touchscreens liegen die Fahrknöpfe links. Rechts sitzen Impuls, Bohrer und Triebwerk. Die Tasten für Vorräte und Interaktion sind direkt antippbar. Die Fahrbahn überbrückt an der Oberfläche gegrabene Löcher, bis S gedrückt wird. Unter Tage gibt es keinen Bohrer nach oben.

## Suchanker im Code

| Bereich | Dateien und Symbole |
| --- | --- |
| Einstieg, Laden, Eingaben | `index.html` mit klassischen Skripten in Abhängigkeitsreihenfolge, `app.js` mit `enter`, `action`, `drain`, `frame`, `pointerdown`, `lostpointercapture` und `visibilitychange` |
| Menü und Cockpit | `style.css` mit `#home`, `#instruments`, `#belt`, `#touch`, `#panel`. In `ui.js` stehen `home`, `hud`, `manual`, `event`, `timers` und `objectives` |
| Welt und Persistenz | `world.js` mit `hash`, `region`, `shaft`, `chamber`, `World.build`, `World.at`, `World.clear`, `key`. In `engine.js` stehen `initial`, `Game.mine`, `take` und `pickup` |
| Physik | `physics.js` erweitert `Game` um `tick`, `motion`, `systems`, `hazards` und `ascent`. Die Koordinaten stehen für die horizontale Fahrzeugmitte und die Unterkante der Ketten. Positive Y-Werte zeigen nach unten |
| Wirtschaft und Ausrüstung | `content.js` enthält `ores`, `upgrades`, `items`, `tech` und `stations`. `engine.js` enthält `val`, `cost`, `upgrade`, `price`, `sell`, `pay`, `refuel`, `repair`, `analyse`, `research`, `buy`, `use` und `special` |
| Stationen | `ui.js` mit `station`, `transact`, `selectPart`, `animate`. Die Stationen stehen an X 56, 60, 64, 68, 72, 76 und 80. `Art.preview` nutzt die nächste Bauteilstufe, `Art.pump` die aktuelle Tankkapazität |
| Expedition und Bergung | `engine.js` mit `damage`, `rescue`, `surface`, `travel`. Relaispositionen in `s.beacons`, letzter Bericht in `s.report` |
| Aufträge, Funk und Finale | `content.js` mit `tasks`, `metrics`, `sites`, `radio.js` mit `Radio`. In `engine.js` stehen `chat`, `progress`, `reward`, `hint` und `interact`. `world.js` definiert `CORE`, `gears`, `SEAL` und `FLOOR` |
| Bild und Ton | `art.js` mit `menu`, `machine`, `building`, `stone`, `ore`, `tunnel`, `hazard`, `drawCore`, `can`, `draw`. `sound.js` mit `start`, `tone`, `loop`, `cue`, `update` erzeugt die Klänge und die regionale Musik per Web Audio ab der ersten Eingabe |
| Speicherung | `save.js` mit `encode`, `decode`, `open`, `access`, `save` und `slots`. `app.js` mit `persist`, `refresh`, `download`, `#import` und `pagehide` |
| Katalog | `../index.html` unter `data-category="strategie"` und `data-game="motherlode"`. Die beiden Cover liegen unter `../assets/thumbnails/motherlode.webp` mit 1600 × 900 und `../assets/thumbnails/720/motherlode.webp` mit 720 × 405 |

[Grafikdateien, Referenzen und verwendete Prompts](GRAFIK.md)

## Spielregeln und Zustandsmodell

- Die Welt ist 128 Spalten breit. Ein Feld entspricht einem Meter. Die Funktion `World.build` berechnet Streifen mit je 24 Zeilen aus dem Seed. Zehn Streifen bleiben im Cache. Die aktive Mine speichert dauerhaft abgebaute Zellen in `s.dug` mit dem Schlüssel `y * 128 + x`. Überzählige Funde stehen in `s.loose`. Bei Verkauf, Bergung oder einem Wechsel des Ausschnitts bleibt beides erhalten.
- Die acht Regionen beginnen bei 0, 45, 145, 315, 540, 810, 1’100 und 1’440 m. Der Tresor liegt bei 1’798 m. Nach seinem Abschluss lassen sich die beiden Bodenreihen bis zur fortlaufend generierten neunten Region ab 1’800 m durchbohren. Abyssit und Sternenkaviar ergänzen die 25 regulären Rohstoffe.
- Die Simulation rechnet mit 90 Schritten pro Sekunde. Pro Bild werden höchstens 100 ms nachgeholt. Ein geöffnetes Bedienfenster hält die Simulation an. Fahrzeugmasse beeinflusst Steigleistung und Beschleunigung. Unter Tage kostet der Grundbetrieb 0,095 l/s, Fahrt zusätzlich 0,36 l/s, Schub 1,14 l/s und Bohren 1 l/s. Die Fusionszelle reduziert den Gesamtverbrauch um 30 %. Oberhalb von 100 °C sinkt die Bohrleistung, oberhalb 105 °C entstehen Schäden.
- Acht Hauptbauteile haben je sieben Stufen inklusive Grundausstattung. Sechs Zusatzbauteile haben je vier Stufen. Insgesamt gibt es 66 Käufe. Die Tabellenwerte versorgen Werkstatt und Simulation. Sechs Technologien folgen einem verzweigten Forschungsbaum. 13 Hauptaufträge und 23 Nebenaufträge zahlen die Belohnung bei Erfüllung genau einmal aus. Es gibt 72 regionale Funktexte und zusätzliche Ereignisreaktionen.
- Alle 50 m speichert das Fahrzeug einen Rückfahrpunkt. Die Bergungsstation berechnet für die Hinfahrt 55 CHF, mit Tiefenrelais entfällt der Preis. Der Notfalltransporter kostet 325 CHF. Eine Bergung behält pro Erzart 60 % der Fracht, abgerundet. Die Gebühr ist auf 12 % des Guthabens begrenzt. Der Neustart erfolgt mit voller Hülle und vollem Tank.
- Die zwölf Fundstellen einschliesslich der sieben goldenen Teile sind im Auftragsbuch mit Koordinaten aufgeführt. Im Tresor die drei Siegel bei X 59, 69 und 64 nacheinander mit dem Bohrer freilegen und jeweils E drücken. Eine Flächenfräse umgeht das Rätsel nicht. E an der mittleren Dose startet den Expresslift. Im Aufstieg muss Martin den roten Pressen ausweichen. Die goldenen Teile mindern den Schaden, alle sieben schalten die Pressen ab. Nach einer Bergung bleiben die bereits aktivierten Antriebe erhalten.

## Spielstände

Die IndexedDB-Datenbank `nassfutter.motherlode` speichert drei unabhängige Datensätze im Object Store `slots`. Jeder Datensatz enthält die Metadaten und den JSON-Zustand derselben Expedition. Die Versionsnummer ist 1. Der Import prüft Struktur, Koordinaten, Stufen, Mengen und Grenzen vor dem Speichern. Bei belegten Plätzen wird vor dem Ersetzen nachgefragt. Der JSON-Export ist auch im Pausenmenü direkt verfügbar.

Gespeichert wird beim Start, alle zwölf Sekunden Spielzeit, bei Transaktionen, beim Pausieren, Schliessen der Bedienfenster, beim Verlassen und bei Bergung oder Abschluss. Ein abgebrochener Browserprozess kann die letzte laufende Transaktion verlieren. Der letzte abgeschlossene Stand bleibt verfügbar. Beim Laden setzt sich der Fortschritt an einem erst teilweise angebohrten Block zurück. Abgebaute Blöcke, lose Fracht, Position, Geschwindigkeit, Restzeiten, aktive Gefahren, Entdeckungen, Forschung und Aufträge bleiben erhalten.

Spielstände sind an das Browserprofil und den Ursprung der Website gebunden. Änderungen an Host oder Port können deshalb wie ein leerer Speicher aussehen. Bei gesperrter IndexedDB meldet das Spiel den Fehler. Für einen Wechsel des Geräts oder Browsers den JSON-Export verwenden.

## Prüfung vom 17. Dezember 2026

Der lokale Stand wurde gegen `origin/main` auf Basis von `ce29308` geprüft. Die Befehle laufen aus der Repository-Wurzel. Verwendet wurden Node.js 24.15.0, Playwright für Python 1.63.0 und Chrome 159.0.8154.60.

| Befehl | Ergebnis |
| --- | --- |
| `node --test tests/motherlode.test.cjs` | Zehn von zehn Testgruppen bestanden. Alle neun regionalen Gefahrentypen, die Position der Tresorpresse und die Übertragung einer 95-l-Reserve in den 65-l-Starttank wurden geprüft. Prüfung von 128 × 2’400 Feldern mit reproduzierten Seeds, Erzgrenzen, Cachewechsel, Höhen und Kollisionen, Last, Trägheit, Verbrauch, Treffer, Reserve, Kühlung, Bergung, Einzel- und Gesamtverkauf, Forschung, 66 Umbauten, neun Vorräten, zwölf Fundstellen, Save-Roundtrip, fehlerhaften Importen, Siegelreihenfolge und beiden Ausgängen des Aufstiegs |
| `node tests/motherlode-route.cjs` | Drei erfolgreiche Kampagnen im Simulationskern mit je 21 Fahrten, 20 Verkäufen, 42 Umbauten und keiner Bergung. Der Fahrer nutzt Eingaben und die regulären Stationsmethoden, prüft die jeweilige Stationsposition und lädt nach den Zwischenstopps den serialisierten Zustand neu |
| `python tests/motherlode.browser.py` | Chrome mit 1366 × 768 und emuliertem Touch bei 390 × 844, 844 × 390, 360 × 800 und 320 × 568 bestanden. Geprüft wurden unter anderem Funk, Bohren, Flug, Impuls, Pause, automatische Sicherung, Export, zweiter Slot per Import, Neuladen, Verkauf, Umbau, Tankstelle und Bergungsbericht. Die weiteren Stationen sowie Tresor, Lift und Schlussszene nutzen vorbereitete Spielstände |
| `python tests/catalog-browser.py` | Katalog, Suche, Navigation, Speicher und zwölf Layout- beziehungsweise Farbschema-Kombinationen bestanden. Zusätzlich wurde der Motherlode-Treffer in Chrome gesucht und aus der Strategierubrik geöffnet |

### Wirtschaft bis zum Finale

| Seed | Simulierte Sekunden | Abgebaute Felder | Verkaufserlös | Guthaben nach dem Finale |
| --- | ---: | ---: | ---: | ---: |
| 1 | 1’343 | 1’716 | 855’100 CHF | 322’871 CHF |
| 42 | 1’363 | 1’719 | 817’883 CHF | 285’640 CHF |
| 9’773 | 1’345 | 1’699 | 811’687 CHF | 262’882 CHF |

Nach dem Finale wurde jeder Spielstand erneut geladen. Der Testpilot fuhr vom 1’750-m-Relais durch den vorhandenen Schacht, bohrte bis 1’950 m, kehrte mit dem Transporter zurück und verkaufte die Fracht. Die drei zusätzlichen Touren lieferten in Tabellenreihenfolge 13, 9 und 16 Einheiten Abyssit sowie 5, 3 und 3 Einheiten Sternenkaviar. Diese Touren sind in den Werten bis zum Finale ausgeklammert.

Der Testpilot fliegt die erste Tour selbst zurück, kauft danach Transporter und nutzt die Relais. Die Zeiten gelten für diese zielgerichtete Folge von Eingaben ohne Zeit in Menüs. Sie sind keine Prognose für eine menschliche Spieldauer. Die Kampagnentests liefen im Simulationskern. Die Browsertests decken gezielte Abläufe ab. Physische Mobilgeräte, andere Browser-Engines, die Klangqualität auf Lautsprechern und eine öffentliche Bereitstellung wurden nicht geprüft.

