# MOTHERLODE – OPERATION THUNFISCH

Ein Einzelspieler-Bergbauspiel für den statischen Spielekatalog von Nassfutter Studios. Die Oberfläche, das Fahrzeug, der Funk, die Figurenillustrationen, die Unterwelt und die Handlung sind für dieses Spiel entstanden. Es gibt keine externen Laufzeitdienste und keinen Buildschritt.

## Start und erste Schicht

Für eine lokale Runde lässt sich [index.html](index.html) in Chrome direkt öffnen. Für bestehende Spielstände denselben Browser und dieselbe Adresse wie bisher verwenden. Eine direkt geöffnete Datei und eine per HTTP geladene Seite haben getrennte Speicher.

Für den lokalen Spielekatalog im Wurzelverzeichnis von `spasswebsite` mit `python -m http.server 8000 --bind 127.0.0.1` starten. Dann [das Spiel öffnen](http://127.0.0.1:8000/motherlode/index.html) oder auf der Startseite unter **Strategie & Simulation** nach Motherlode suchen. Das Verzeichnis `assets/` mit den lokalen Schriften und dem Favicon gehört zur Website.

Martin startet in der Berggeiss mit 240 CHF, 65 l und 24 kg Nutzlast. Unter der Tankstelle liegt eine kleine garantierte Starterader. Für die erste Lieferung etwa 10 bis 20 m tief graben, im selben Schacht aufsteigen und acht Meter links von der Tankstelle bei Ted verkaufen. Die Tankstelle berechnet 2 CHF/l. Neue Proben bleiben im Labor auch nach dem Verkauf verfügbar.

| Eingabe | Wirkung |
| --- | --- |
| A / D oder Pfeile | Fahren und seitlich bohren |
| S oder unten | Die Fahrbahn öffnen und abwärts bohren |
| W oder oben | Fliegen, im freien Fall gegensteuern |
| E oder eingeblendete Aktion | Station, Fundstelle, Antrieb oder Dose bedienen |
| Leertaste | 50 Energie für 9 s Ortung und 3 s Schutz |
| 1 bis 9 | Vorrat aus der unteren Leiste einsetzen |
| M | Tiefenkarte mit Bohrspur, Relais, Sonar und Erzscanner |
| Esc | Pause, Speichern, Karte, Handbuch und Aufträge |

Auf Touchscreens liegen die Fahrknöpfe links. Rechts sitzen Impuls, Bohrer und Triebwerk. Die Tasten für Vorräte und Interaktion sind direkt antippbar. Die Fahrbahn überbrückt an der Oberfläche gegrabene Löcher, bis S gedrückt wird. Unter Tage gibt es keinen Bohrer nach oben.

## Suchanker im Code

| Bereich | Dateien und Symbole |
| --- | --- |
| Einstieg, Laden, Eingaben | `index.html` mit klassischen Skripten in Abhängigkeitsreihenfolge, `app.js` mit `enter`, `action`, `drain`, `frame`, `pointerdown`, `lostpointercapture` und `visibilitychange` |
| Menü und Cockpit | `style.css` mit `#home`, `#instruments`, `#belt`, `#touch`, `#panel`. In `ui.js` stehen `home`, `hud`, `manual`, `event`, `timers` und `objectives` |
| Welt und Persistenz | `world.js` mit `hash`, `region`, `shaft`, `chamber`, `basin`, `pool`, `World.build`, `World.at`, `World.clear`, `key`. In `engine.js` stehen `initial`, `Game.mine`, `take` und `pickup` |
| Physik | `physics.js` erweitert `Game` um `tick`, `motion`, `systems`, `hazards` und `ascent`. Die Koordinaten stehen für die horizontale Fahrzeugmitte und die Unterkante der Ketten. Positive Y-Werte zeigen nach unten |
| Wirtschaft und Ausrüstung | `content.js` enthält `ores`, `upgrades`, `items`, `tech`, `vehicles`, `rating`, `orders` und `stations`. `engine.js` enthält `val`, `cost`, `upgrade`, `price`, `sell`, `pay`, `refuel`, `repair`, `analyse`, `research`, `buy`, `use`, `special`, `order`, `equip`, `credit` und `relief` |
| Stationen | `ui.js` mit `station`, `transact`, `selectPart`, `animate`, `office`, `hangar` und `map`. Die neun Stationen stehen in Abständen von vier Metern zwischen X 52 und 84. `Art.preview` nutzt die nächste Bauteilstufe, `Art.pump` die aktuelle Tankkapazität |
| Expedition und Bergung | `engine.js` mit `damage`, `rescueQuote`, `rescue`, `insure`, `surface`, `travel`, `install` und `returnLift`. Positionen in `s.beacons`, Versorgung in `s.supplies`, letzter Bericht in `s.report` |
| Aufträge, Funk und Finale | `content.js` mit `tasks`, `metrics`, `sites`, `journals` und `signals`, `radio.js` mit `Radio`. In `engine.js` stehen `chat`, `progress`, `reward`, `hint` und `interact`. `world.js` definiert `CORE`, `gears`, `SEAL` und `FLOOR` |
| Bild und Ton | `art.js` mit `menu`, `machine`, `building`, `garage`, `worker`, `hangar`, `survey`, `stone`, `ore`, `tunnel`, `cavern`, `hazard`, `drawCore`, `can`, `draw`. `sound.js` mit `start`, `tone`, `loop`, `cue`, `update` erzeugt die Klänge und die regionale Musik per Web Audio ab der ersten Eingabe |
| Speicherung | `save.js` mit `encode`, `decode`, `open`, `access`, `save` und `slots`. `app.js` mit `persist`, `refresh`, `download`, `#import` und `pagehide` |
| Katalog | `../index.html` unter `data-category="strategie"` und `data-game="motherlode"`. Die beiden Cover liegen unter `../assets/thumbnails/motherlode.webp` mit 1600 × 900 und `../assets/thumbnails/720/motherlode.webp` mit 720 × 405 |

[Grafikdateien, Referenzen und verwendete Prompts](GRAFIK.md)

## Schichtbetrieb

Die Fahrbahn trägt auch eine Maschine mit kaputtem Motor, leerem Tank oder zerstörter Hülle. Alle Gebäude öffnen mit E oder mit dem eingeblendeten Knopf. Von Westen nach Osten liegen Reparatur, Rohstoffhandel, Upgrade-Werkstatt, Tankstelle, Labor, Depot, Expeditionsbüro, Bergungsstation und Hangar. Diana repariert auch beim Umbau.

| Fahrzeug | Preis | Eigenschaften |
| --- | ---: | --- |
| Berggeiss | Startfahrzeug | Geringstes Gewicht, schnellste Fahrt und bestes Steigen |
| Dosenbrecher | 2’850 CHF | 35 % mehr Bohrleistung und Nutzlast, 14 % höherer Verbrauch |
| Tiefenmonster | 24’900 CHF | 35 % weniger Schaden, 40 % weniger Erdwärme, 16 % weniger Diesel, hohe Trägheit |

Im Hangar bleiben freigeschaltete Fahrzeuge verfügbar. Komponenten, Vorräte, Tankinhalt und Schäden wechseln mit. Übersteigt die Ladung die Nutzlast des neuen Fahrzeugs, ist der Wechsel gesperrt. Acht Hauptbauteile haben je sieben Stufen einschliesslich Grundausstattung. Sieben Zusatzbauteile haben je vier Stufen. Das ergibt 69 Umbauten. Dazu kommen neun Verbrauchsartikel und sechs Forschungstechnologien.

### Bergbau und Wirtschaft

- Die Simulation rechnet mit 90 Schritten pro Sekunde und holt pro Bild höchstens 100 ms nach. Bedienfenster halten die Simulation an. Gewicht und Beladung beeinflussen die Beschleunigung, die Last auch die Steiggeschwindigkeit. W bremst den Fall. Oberhalb der sicheren Geschwindigkeit des Fallschutzes entstehen Aufprallschäden.
- Unter Tage verbraucht die Berggeiss 0,095 l/s im Leerlauf. Fahrt kostet zusätzlich 0,36 l/s, Schub 1,14 l/s. Bohren kostet pro Sekunde 1 l plus 1,5 l je Härtepunkt der Schicht über 1. Die Fusionszelle spart 30 %. Der Pfeil am Tank schätzt die Liter für einen direkten Aufstieg bei aktueller Last. Hindernisse, Umwege und Wasserwiderstand erfordern zusätzliche Reserve. Über 100 °C sinkt die Bohrleistung, über 105 °C leidet die Hülle.
- Teds Nachfrage folgt der tiefsten erreichten Schicht. Die gefragte Sorte bringt 25 % mehr. Die Spektralanalyse gibt auf analysierte Proben zusätzlich den Faktor 1,2. Scanner, Ladungswert, Einzelverkauf und Gesamtverkauf nutzen denselben gerundeten Stückpreis. Im Expeditionsbüro lässt sich jeweils einer von neun Handelsaufträgen aktivieren. Nur verkaufte Stücke zählen. Bei einem Wechsel bleiben Teillieferungen erhalten. Jede Prämie wird genau einmal bezahlt. Dazu kommen 13 Haupt- und 23 Nebenaufträge.
- Alle 50 m merkt sich ein Relais die echte Position. Die Hinfahrt kostet 55 CHF, mit erforschtem Tiefenrelais entfällt sie. Bis zum ersten Fahrbefehl hält die Winde das Fahrzeug am Ziel. An der Bergungsstation oder vor Ort kann man ein Relais dauerhaft ausbauen. Die Versorgung kostet 3 CHF/l und 2 CHF pro Hüllenpunkt. Der Rücklift kostet 145 CHF. An der Oberfläche kostet Diesel einschliesslich Reserve 2 CHF/l, die Reparatur 1 CHF pro Punkt. Der Notfalltransporter für 325 CHF funktioniert auch zwischen Relais.

### Bergung und Nothilfe

`Game.rescueQuote` rundet 40 % der gesamten Stückzahl auf die nächste ganze Zahl. Die günstigsten Stücke gehen zuerst verloren. Ein einzelner Fund bleibt erhalten. Gebohrte Stollen, lose Funde, Proben und Forschung bleiben bestehen. Die Gebühr beträgt 35 CHF plus 0,40 CHF pro vollem Tiefenmeter dieser Fahrt, höchstens 12 % des Guthabens. Die Versicherung im Büro deckt die nächste Bergung einschliesslich der Fracht. Sie kostet 95 CHF plus abgerundet 0,35 CHF pro Meter Tiefenrekord.

Eine Bergung setzt Tank, Reserve und Hülle nicht zurück. Bei Geldmangel zuerst die Fracht verkaufen. Reicht das Guthaben auch dann nicht, ergänzt Martin an der Tankstelle auf 18 l einschliesslich Reserve und 30 Hüllenpunkte. Das verfügbare Guthaben wird angerechnet. Von späteren Verkäufen und Prämien gehen höchstens 50 % an die Tilgung. Ein weiterer Vorschuss setzt erneut einen tatsächlichen Fehlbetrag voraus.

## Mine und Geschichte

Die Welt ist 128 Spalten breit. Ein Feld entspricht einem Meter. `World.build` generiert Streifen mit je 24 Zeilen aus dem Seed. Zehn Streifen bleiben im Cache. Abgebaute Zellen stehen in `s.dug` unter `y * 128 + x`, liegen gebliebene Erze in `s.loose`. Die Karte zeigt lokale Bohrspuren, Fundorte und Relais. Sonar macht Hohlräume und Gefahren bis 6, 12 oder 24 m sichtbar. Während eines Impulses verdoppelt sich der Radius.

| Ab Tiefe | Gebiet | Besonderheit |
| ---: | --- | --- |
| 0 m | Oberboden | Garantierte Starterader unter der Tankstelle |
| 45 m | Alte Alpenschächte | Bruchstein und Schächte |
| 145 m | Kristallhöhlen | Gasblasen |
| 315 m | Vergessene Minen | Verfolgende Automaten |
| 395 m | Fossilienfelder | Fossile Schwärme und Flossenabdrücke |
| 540 m | Gefrorene Unterwelt | Eiszapfen |
| 610 m | Unterirdische Seen | Bremsendes, kühlendes Wasser und Tiefenperlen |
| 710 m | Verlassene Labore | Drohnen und Isotopenzellen |
| 810 m | Vulkanische Schichten | Lava |
| 950 m | Magmakammern | Kontaktwärme im Glutbecken und Magmakerne |
| 1’100 m | Antikes Katzenreich | Wächter und Ruinen |
| 1’440 m | Der Thunfischkern | Dampfdruck, Tresor und Quelle |
| 1’800 m | Pelagischer Abgrund | Abyssit und Sternenkaviar |
| 2’050 m | Extraterrestrischer Riss | Phasenjäger und Sternenkompass im freien Spiel |

Die zwölf Fundorte stehen im Auftragsbuch. Fünf enthalten dauerhaft lesbare Logbücher. Die übrigen sieben liefern goldene Teile. 92 regionale Funktexte ergänzen die ereignisabhängigen Gespräche. Im Tresor bei 1’798 m die Siegel bei X 59, 69 und 64 der Reihe nach freibohren und jeden Antrieb mit E bestätigen. Die Dose startet den Expresslift. Seitlich den roten Pressen ausweichen. Alle sieben Teile zusammen schalten sie ab. Für die drei optionalen blauen Signale bei 1’620, 1’020 und 420 m kurz in die Mitte steuern. Alle drei zusammen ergeben einen anderen Funkschluss und 12’000 CHF Finderlohn. Aktivierte Antriebe und Signale überstehen eine abgebrochene Fahrt. Nach dem Finale öffnet sich der Tresorboden. Das freie Spiel hat keine festgelegte letzte Schicht.

### Versorgungsschächte und seitliche Adern

Pro 100 Tiefenmetern legt `World.shafts` je einen westlichen und einen östlichen Schacht an. Die Tiefenkarte nennt die Positionen für den aktuellen Abschnitt. Beim ersten Westschacht öffnet S das Gitter direkt über dem freien Fall. Mit W rechtzeitig abbremsen. Im Osten liegt eine 7 bis 10 m dicke Decke über dem ersten Schacht. Die Westadern bevorzugen leichte, wertvolle Proben, die Ostadern hohe Stückpreise bei mehr Gewicht. Die normale Erzverteilung nach Tiefenstufe gilt weiterhin.

Am grünen Kreuz bietet `Game.depot` über E Diesel für 3 CHF/l und Reparaturen für 2 CHF/TP an. Ein Quergang führt zum goldenen Pfeil über der Ader. Beim Rückflug durch den Quergang zurück zum grünen Kreuz steuern. Ein kostenpflichtiger Rücklift bleibt den selbst ausgebauten Relais vorbehalten. Die Weltberechnung öffnet zusätzliche Hohlräume und lässt natürliche Höhlen, abgebaute Felder, lose Proben und die Mittelachse frei von neuen Sperren. Das Speicherformat bleibt unverändert.

### Vergleich der Routen

Die Auftragsdatei nennt 50 Expeditionen ohne Seedliste. Im lokalen Routenprogramm waren die drei Seeds 1, 42 und 9773 dokumentiert. Für einen reproduzierbaren Vergleich liefen auf der unveränderten lokalen Kopie und danach auf dem neuen Stand jeweils dieselben 50 Seeds von 1 bis 49 plus 9773. Seed 42 verwendet in der Kampagne den Dosenbrecher, 9773 das Tiefenmonster und alle übrigen die Berggeiss. In allen 50 Kampagnen blieben die Zeiten, Verkaufserlöse, Kontostände und Blockzahlen bis zum Finale gleich. Die anschliessende Fahrt bis 2’200 m gelang jedes Mal ohne Bergung.

Für die erste Schicht steuert der Test die Berggeiss mit Startausrüstung auf allen drei Wegen bis 50 m. Sie speichert unter Tage, fliegt beladen zurück und verkauft bei Ted. Die angegebenen Mittelwerte für Diesel enthalten auch den unter Tage nachgekauften und verbrauchten Kraftstoff. Der Nettoerlös berücksichtigt die Kosten für die Schachtfüllung, das Auffüllen an der Basis und die Reparatur.

| Weg | Erlös in CHF | Diesel in l | Netto in CHF | Fracht in kg | Dauer in s | Sichere Rückkehr |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mitte | 537,00 | 42,43 | 439,96 | 23,48 | 50,38 | 50/50 |
| West | 1’053,06 | 27,87 | 988,82 | 16,92 | 45,91 | 50/50 |
| Ost | 1’554,20 | 33,10 | 1’476,08 | 22,02 | 55,80 | 50/50 |

West brachte in 50 Fällen mehr Umsatz als die Mitte, Ost in 49. Die Ergebnisse gelten für die Eingaben des Testpiloten. `node tests/motherlode-detours.test.cjs --campaign` wiederholt alle drei Wege und die 50 Kampagnen. `tests/motherlode-baseline.json` enthält je Zeile Seed, Fahrzeug-ID, Sekunden, Erlös, Guthaben, Blockzahl bis zum Finale und für die erste direkte Tour Erlös, Milliliter und Kilogramm. `python tests/motherlode.browser.py` prüft beide Versorgungsstellen, Bedienung, Karte und Neuladen in Chrome mit isolierten Profilen.

## Spielstände

Die IndexedDB-Datenbank `nassfutter.motherlode` behält Datenbankversion 1 und die drei Plätze im Object Store `slots`. Die JSON-Nutzdaten haben Version 2. `Saves.decode` erweitert vollständige v1-Datensätze im Speicher und validiert vor dem Import. Die bisherigen Erz-, Zonen- und Upgrade-IDs bleiben stabil. Neue IDs sind angehängt. `strata` legt die Reihenfolge nach Tiefe fest. Die bisherigen offenen Wege und abgebauten Zellen bleiben offen. Zusätzliche Kammern und Erze können das noch nicht abgebaute Gestein verändern. Ein v2-Export lässt sich mit dem alten Spielcode nicht öffnen.

Beim Laden einer alten Expedition ist die Berggeiss aktiv. Die neuen Systeme beginnen ohne Schulden und ohne laufenden Auftrag. Ein normaler Speichervorgang schreibt das neue Format. Wer ein v1-Archiv behalten möchte, kann den belegten Platz vor dem Laden im Hauptmenü exportieren. Der Spielstand ist an Browserprofil und Ursprung gebunden. Der JSON-Export eignet sich für den Gerätewechsel.

Gespeichert wird unter anderem beim Start, alle zwölf Sekunden Spielzeit, bei Interaktionen und Transaktionen, beim Pausieren, beim Schliessen der Bedienfenster, beim Verlassen sowie bei Bergung und Abschluss. Beim Abbruch des Browsers kann die letzte Transaktion verloren gehen. Teilweise angebohrte Blöcke werden beim Laden zurückgesetzt. Position, Geschwindigkeit, Restzeiten, aktive Gefahren, Forschung, Aufträge, Flotte, Versorgungsstationen und Finale bleiben gespeichert.

## Lokale Prüfung der Erweiterung am 17. Dezember 2026

Die Befehle laufen im Wurzelverzeichnis von `spasswebsite`.

- `node --test tests/motherlode.test.cjs` prüft in 19 Gruppen unter anderem 128 × 2’400 Felder, 32 Fundarten, 14 Gefahren, alle Ausbaustufen auf drei Fahrzeugen, neun Vorräte, Wasser, Hitze, Landung, Versicherungsfälle, Schulden, Handelsaufträge, Relais, Speicherübernahme und die beiden Funkenden.
- `node tests/motherlode-route.cjs` fährt drei Kampagnen mit echten Steuereingaben und Stationsmethoden. Der Testpilot kauft die Fahrzeuge und Gegenstände aus Spieleinnahmen und lädt den gespeicherten Zustand zwischen den Fahrten. Er fliegt die erste Tour selbst zurück und nutzt danach Transporter und Relais.

| Seed | Fahrzeug am Ziel | Simulierte Sekunden bis zum Finale | Verkäufe in CHF | Guthaben beim Finale in CHF |
| ---: | --- | ---: | ---: | ---: |
| 1 | Berggeiss | 1’366 | 914’958 | 378’603 |
| 42 | Dosenbrecher | 1’370 | 884’817 | 345’699 |
| 9’773 | Tiefenmonster | 1’428 | 853’658 | 305’451 |

Alle drei Läufe erreichten das Finale nach 21 Fahrten, 20 Verkäufen und 42 Umbauten. Der dritte sammelte alle drei Signale. Nach dem Neuladen fuhren alle bis 1’950 m, bauten die Versorgung aus, kehrten per Lift zurück und verkauften. Mit weiterem Tankstopp bei 2’050 m ging es bis 2’200 m. Nach dem letzten Verkauf konnten alle drei die restlichen Umbauten bis zum Vollausbau kaufen. Es war keine Bergung nötig. Die Zeiten enthalten keine Menüs und sagen wenig über eine menschliche Spieldauer aus.

Zusätzlich wurden drei Spielstände mit der alten Version aus `7612d90` erzeugt, geladen und feldweise verglichen. Ein Export wurde auch in Chrome importiert. Echte persönliche Browserdaten wurden dafür nicht verwendet.

`python tests/motherlode.browser.py` verwendet Playwright mit Chrome. Der Test bedient die Seite auf dem Desktop bei 1366 × 768 und mit emulierter Touchbedienung bei 390 × 844, 844 × 390, 360 × 800 und 320 × 568. Er nutzt für die späteren Stationen, Nothilfe, Logbuch, neue Kammern und Schlusssequenz vorbereitete Spielstände. Die vollständigen Kampagnen laufen im Simulationskern. Physische Mobilgeräte, weitere Browser-Engines, die Audioausgabe auf Lautsprechern und ein öffentlicher Betrieb wurden nicht geprüft.

