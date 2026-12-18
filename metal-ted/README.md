# METAL TED – Operation Nassfutter

[Spiel öffnen](../metal-ted.html) · [35 Kartenabschnitte vergleichen](vergleich-karten.jpg) · [35 Kampfphasen vergleichen](vergleich-bosse.jpg)

Stand vom 17. Dezember 2026, ausgehend von `origin/main` bei `20d58a1`. Der Einstieg bleibt `metal-ted.html`. Die fünf Skripte und `campaign.css` müssen beim Kopieren mit im Unterordner `metal-ted` bleiben. Das Spiel läuft direkt im Browser ohne Paketinstallation, Build, Server oder CDN. Die beiden Vergleichsbilder dienen nur der Dokumentation.

## Einstieg und Steuerung

In der Kampagne sind alle sieben Einsätze direkt wählbar. Wer mit den alten Missionen anfängt, findet die ersten beiden Abzweigungen schon vor Martins Grill. An der gelben Leiter führt der Weg nach oben, am Gitter durch den Kanal. Wer sich dort eine Säurewaffe holt, lässt die Schützen auf dem Balkon hinter sich.

| Aktion | Tastatur und Maus | Touch |
| --- | --- | --- |
| Laufen, ducken, Schacht betreten | A und D oder Pfeiltasten, S oder ↓ am Gitter | Linker Stick, am Gitter nach unten |
| Springen und klettern | Leertaste, W oder ↑. An der Leiter halten | B, an der Leiter halten |
| Plattform nach unten verlassen | ↓ und Sprung | Linker Stick nach unten und B |
| Zielen und schießen | Maus und linke Taste, alternativ J | Rechter Stick |
| Schalter, Waffenwechsel, ein- und aussteigen | E | Eingeblendete Aktion |
| Wurf vorsehen und auslösen | Rechte Maustaste, G oder K halten und loslassen | C halten und loslassen |
| Fahrzeug-Spezial und Miau-Nova | Granatentaste im Fahrzeug, Q oder L für Nova | C im Fahrzeug, N für Nova |
| Pause | Esc oder Pausentaste | Pausentaste |

Zielhilfe und automatisches Feuern sind getrennt einstellbar. Die Kamera folgt dem Höhenwechsel und blickt in Laufrichtung voraus. Im Fahrzeug und beim Bosskampf erweitert sich bei Bedarf der Ausschnitt. Auf Treppen und Rampen zuerst aufspringen. In Dianas Abbruchhaus an der langen gelben Leiter die Sprungtaste gedrückt halten und oben nach rechts über den Kran laufen.

## Kampagne und tatsächliche Abschlüsse

Die sieben Hauptläufe unten erreichten in Chrome den Zustand `victory` und die Ergebnisanzeige. Die Zeit ist die gerundete Spielzeit des automatisierten Laufs mit Standard-Seed. Sie ist keine Schätzung für einen ersten menschlichen Durchgang. Die Spalte „Wege“ zählt die zusätzlich zur Hauptroute konfigurierten Abzweigungen.

| Einsatz | Spielbare Abschnitte und Ereignisse | Wege | Fahrzeug | Chrome |
| --- | --- | ---: | --- | ---: |
| 1 · Martins Burgerviertel · `burgerhof` | Burgerstraße mit flüchtendem Lieferwagen, Werkstatthöfe mit Kranlast und Hebebühne, Futterdepot mit Rettung am Hochregal, Lieferung auf Martins Vorplatz verteidigen | 4 | Gabelstapler | Sieg in 50 s |
| 2 · Dianas Baustelle · `abriss` | Bauzufahrt, einstürzendes Abbruchhaus, Kranübergang zur Mischergrube, zerfallende Brücke oder Unterführung, Dianas Abrissfläche | 3 | Futterpanzer | Sieg in 54 s |
| 3 · Laras Nassfutterzentrale · `chefetage` | Sicherheitskontrolle mit optionalem Alarm, Abfüllung mit umkehrbarem Band und Mischer, Dosenpressen, Glasgang mit Serverkühlung, Chefetage | 4 | Laufroboter | Sieg in 55 s |
| 4 · Der Nachtexpress · `express` | Nachtbahnhof, Wechsel auf das erhöhte Gleis des Gegenzugs, Eisentunnel, abgekoppelte Waggons am Blitzviadukt, Lok 13 | 4 | Geländewagen | Sieg in 43 s |
| 5 · Operation Tiefgekühlt · `frost` | Fischmarkt im Eis, Räucherei, Schollenpass mit aufbrechendem Eis, Heizhalle mit Verteidigung des Kessels, Schockfroster | 4 | Geländewagen | Sieg in 49 s |
| 6 · Hafen der verdammten Dosen · `hafen` | Schmugglerkai, Sturmfahrt zwischen Minen und Gegnerbooten, Reede, Containerbrücke, Ankerwinde und Trockendock | 4 | Schnellboot | Sieg in 48 s |
| 7 · Das letzte Abendessen · `finale` | Rettung am Panzertor, Versorgungstunnel und Zugangskontrolle, Hangar Null oder Kransteg, Reservelager, Reaktorkern, spielbare Flucht zum Notausgang | 5 | Laufroboter | Sieg in 63 s |

21 Höhenwege und sieben Schächte haben eigene Positionen, Wachen, Gefahren und Beute. Die obere Strecke des Nachtexpresses stellt den Zugwechsel in der Seitenansicht dar. Wer das Boot verliert, kann im Hafen weiterschwimmen. Der Ausgang des Versorgungstunnels liegt vor der Zugangskontrolle. Damit bleibt das Sabotageziel von der richtigen Seite erreichbar.

Die 21 Geheimnisse umfassen unter anderem den Kaffeeautomaten über der Baustelle, Laras Passwort, eine Räucherkammer und den Piratensender Schnurr FM. In jeder Mission verbirgt eine rissige Wand einen kleinen begehbaren Raum mit einer zusätzlichen erhöhten Nova-Ladung. Für den Rang zählen unter anderem Präzision, Zeit, Schaden, Rettungen, Geheimnisse und die höchste Combo.

### Der Kransteg im Finale

In Laras Zentrale zählt für die Herausforderung, dass du keinen Alarm auslöst. Im Finale kannst du stattdessen schon am Panzertor zwei Mitglieder der Hangarcrew befreien. Schieß auf die beiden erhöhten Käfige mit der Aufschrift **CREW**. Mit der ersten Rettung hängt die Crew die Leiter und drei Stegstücke hinter der Zugangskontrolle ein. Die zweite Rettung schaltet die Funken auf dem mittleren Stück ab.

Halte an der gelben Leiter vor dem Laufroboter die Sprungtaste. Oben musst du zwei Lücken überspringen. Wenn du den Steg schaffst, bleibt die Hangarwache unten und du bekommst 350 Punkte für „Leise Pfoten“. Wenn du fällst, kommst du auf der normalen Kampfstrecke weiter. Du kannst nach jeder Rettung auch gleich unten bleiben und den Laufroboter benutzen. Die Eliteeinheit, NAPF-0 und die Flucht folgen auf beiden Wegen. Die spätere Rettung im Reservelager zählt wie bisher für Punkte und Rang.

## Zwischenbosse und Hauptbosse

| Zwischenboss | Hauptboss | Phasen des Hauptkampfs in Reihenfolge |
| --- | --- | --- |
| Gabelstapler-König mit Motor, Gabel, Paletten und Rammfahrt | Martin · Burger-Belagerer | Geschütze und Ketchup → Rammen und Presse → Burger-Kampfmaschine mit Gabel und Sprung |
| Abrissbagger mit Schaufel, Trümmern und Hydraulik | Diana · Doppelstinkefinger | Bodenschläge und Schrauben → zwei Arme und einstürzende Plattformen → Sprünge und Schläge mit weniger Schutz |
| Dosenpresser 3000 mit Pressen und Greifer | Lara · Dosen-Direktorin | Fliegende Zentrale mit Schildgeneratoren und Drohnen → Stempel, Greifer und Verstärkung → überlastete Produktionslinie |
| Gepanzerter Geschützwaggon | Der Schwarzfahrer | MG und Breitseite → Greifer und Rammfahrt → kombinierte Greif-, Schrauben- und Rammangriffe |
| Bewaffnete Schneefräse | Der Tiefkühl-Titan | Schnee und Rammen → Eisstrahl mit überhitzendem Antrieb → Strahl, Lawine und Bodenschläge |
| Patrouillenboot mit Bugkanone und Radar | Die Dosenfregatte | Geschützsalven → Drohnen und Breitseiten → zerfallende Decks, MG und Greifer |
| Eliteeinheit aus Schildträger, Exo und Kommandant | Projekt NAPF-0 | Außenpanzerung → Waffenarme und Greifer → kollabierende Arena → freiliegender Kern und Energiestrahl |

Nach NAPF-0 folgt die Flucht. Erst an der Reserve endet die Mission mit „Das ist aber nicht meine Sorte.“ und den Reaktionen von Martin, Diana und Lara. Die acht Sekunden sind das optionale Bonusziel. Ein langsamerer Zieleinlauf ist ebenfalls ein Sieg.

## Rollen, Ausrüstung und Spielgefühl

Die neun ursprünglichen Rollen `gunner`, `shield`, `lobber`, `runner`, `jetpack`, `bomber`, `officer`, `drone` und `stamper` wechseln jeweils zwischen zwei Angriffsmustern. Verwundete Gegner reagieren je nach Rolle etwa mit Deckungssuche, Rückzug, einem Höhenwechsel oder einem Vorstoß. Angriffe erfordern Sichtbarkeit und Vorbereitungszeit.

| Neue Rolle | Wirkung und Gegenstrategie |
| --- | --- |
| Scharfschütze · `sniper` | Die Ziellinie verlassen, sobald er sich festgelegt hat. |
| Schwerer MG-Schütze · `heavy` | Während der langen Salve Deckung nutzen, beim Abkühlen angreifen. |
| Sanitäter · `medic` | Heilt verwundete Figuren. Vom Trupp trennen. |
| Mechaniker · `mechanic` | Repariert Maschinen und Geschütze. Zuerst ausschalten. |
| Flammenwerfer · `flamer` | Sperrt den Nahbereich mit Feuer. Abstand halten. |
| Raketenschütze · `rocketeer` | Der langsamen Rakete und ihrem Explosionsradius ausweichen. |
| Nahkämpfer · `brawler` | Springt in den Angriff. Die Landestelle räumen. |
| Fallschirmtruppe · `para` | Landung beobachten und Fächerfeuer ausweichen. |
| Tarngegner · `disguise` | Die Kiste mit Augen früh anschießen. |
| Geschützturm · `turret` | Schusswinkel verlassen oder Strom abschalten. |
| Spinnenroboter · `spider` | Wechselt am Haltepunkt zwischen Wand und Decke. Vertikal zielen. |
| Schildgenerator · `generator` | Versorgt Verbündete mit Schutzfeldern. Den Träger priorisieren. |
| Motorradfahrer · `biker` | Die Durchfahrt überspringen und nach der Wende schießen. |
| Schwerer Exo · `exo` | Oberhalb der Panzerplatte treffen oder die Rüstung brechen. |
| Elitekommandant · `commander` | Beschleunigt die nächsten Angriffe seiner Gruppe. Früh ausschalten. |

| Fahrzeug | Hauptwaffe | Spezialfähigkeit |
| --- | --- | --- |
| Futterpanzer | Thunfisch-Raketen | Vorübergehende Panzerung |
| Geländewagen | Kaffee-MG | Turbo |
| Gabelstapler | Pommes-Schrotflinte | Gabelstoß gegen Gegner und Ladung |
| Laufroboter | Prallplasma | Stampfer mit Flächenschaden |
| Schnellboot | Mini-Raketen | Torpedofächer |

Zu den sechs alten Waffen kommen **Kettenblitz** für Gruppen, **Säurewerfer** mit Folgeschaden, **Prallplasma** mit bis zu drei Abprallern, **Ladekanone** mit stärkerem Schuss beim Loslassen, **Eiskanone** zum Verlangsamen, **Mini-Raketen** für schnelle Sprengsalven und **Nassfutterkanone** mit großem Explosionsradius. Die Dienstpistole bleibt bei leerer Munition verfügbar.

Acht neue Boni ergänzen Nova und Overdrive. Es gibt Begleitdrohne, Magnet, Dreifachschuss, Zeitlupe, verstärkte Granaten, Sprengmunition, Fahrzeugreparatur und Berserker. Ted hat 70 Kommentare in 14 Gruppen und einen zusätzlichen Spruch für langes Warten am Grill. Prioritäten, eine Sperrzeit und getrennte Spruchlisten begrenzen Wiederholungen.

Die sieben Musikthemen nutzen lokale Web-Audio-Synthese. Kampfdichte, Zwischenboss und Hauptboss verändern die Begleitung. „Weniger Bewegung“ reduziert unter anderem Kamerawackeln, Blitze und Trefferpausen. Die Spiellogik behält dabei ihre Warnzeiten.

## Fortschritt und Kontrollpunkte

- Der vorhandene Schlüssel `metal-ted-v1` bleibt bestehen. Die Daten werden beim Speichern auf Version 2 erweitert. Gültige Rekorde, Bestzeiten, Ränge, Missionsauswahl und Einstellungen bleiben erhalten. Ein alter positiver Punkte- oder Zeitrekord gilt als Abschluss, weil die frühere Version diese Werte nur nach einem Sieg schrieb.
- Dauerhaft gespeichert werden außerdem gefundene Geheimnisse, abgeschlossene Herausforderungen und die gewählte Optik. Nach einer abgeschlossenen Mission wird das rote Tuch frei. Nach sieben folgen das Eistuch und der Boss-Rush. Dieser verändert die Kampagnenrekorde nicht.
- Ted startet mit fünf Herzen. Am Arenaeingang bekommt er bei Bedarf mindestens drei Herzen und drei Granaten. Der Kontrollpunkt hält diesen Zustand fest. Nach einem Fehlversuch gilt beim Wiedereinstieg ein kurzer Trefferschutz.
- Kontrollpunkte liegen nach Abschnitten, an beiden Bosskämpfen und vor der Flucht. Ein gemeinsamer Snapshot erhält unter anderem die Position, Ausrüstung, Gegner, Ankünfte, Fahrzeuge, Projektiltreffer, zerstörte Objekte, Ereignisse, Belohnungen und den Zufallszustand. Ein erneuter Versuch setzt auch den Punktestand zurück. Bereits ausgezahlte Boni werden dadurch nicht addiert.
- **Kontrollpunkte gelten für die laufende Sitzung.** Ein Neuladen der Seite oder ein Missionsneustart verwirft den aktuellen Versuch. Dauerhafte Rekorde benötigen verfügbaren lokalen Browserspeicher im selben Browserprofil und unter derselben Herkunft.

## Dateien und Suchanker

| Datei | Zuständigkeit und Einstieg |
| --- | --- |
| [metal-ted.html](../metal-ted.html) | Einstieg, Canvas, Bedienoberfläche, unveränderte lokale Schrift- und Bilddaten, Ladereihenfolge |
| [world.js](world.js) | `DEFINITIONS`, `scene`, `group`, `route`, `tunnels`, `build(id)`, `building`, `door`, `deck` |
| [game.js](game.js) | `MetalGame`, Kollisionen, Begegnungen, Figuren, Waffen, Fahrzeuge, Bosse, Checkpoints und Wertung |
| [renderer.js](renderer.js) | `MetalRenderer`, `_horizon`, `_worldTile`, `_dynamicWorld`, `_weather`, `_object`, `_ted`, `_equipment`, `_ride`, `_machine`, `_parts`, `_scatter`, `_effects` |
| [audio.js](audio.js) | `MetalAudio`, `THEMES`, `_musicStep`, `_vehicleSound`, `_updateAmbience`, `event` |
| [app.js](app.js) | Auswahl und Ergebnisse in `choose`, `start`, `finish`, `save`. Eingaben und Anzeige in `input`, `mouseWorld`, `bindPad`, `bindAimPad`, `onEvent`, `hud` |
| [campaign.css](campaign.css) | Missionskarten, Aufgabenanzeige, Combo, Ergebnis und mobile Anordnung |
| [metal-ted-run.cjs](../tests/metal-ted-run.cjs) | Eingabewiederholung `play` mit optionaler Route für Node und Chrome |
| [metal-ted.test.cjs](../tests/metal-ted.test.cjs) | Reproduzierbare Simulationen und isolierte Regressionstests |
| [metal-ted-browser.cjs](../tests/metal-ted-browser.cjs) | Playwright, Bedienung, Speicherübernahme, vollständige Läufe, Screenshots und Vergleichsbilder |
| `README.md`, `vergleich-karten.jpg`, `vergleich-bosse.jpg` | Dieser Bericht und die Bilder aus dem geprüften Browserlauf |

### Weitere Suchanker in game.js

- `_buildMission`, `_updateDirector` und `_spawnGroup` verarbeiten 49 konfigurierte Szenen plus sieben Endkämpfe. Gegner und Ankunftszeiten stehen in den jeweiligen Gruppen. Türen, Fenster, Transporte, Abseilen, Fallschirme, Aufzüge und Tunnel laufen über `_queueArrival` und `_updateArrivals`. Freie Gefechte benötigen keinen letzten Abschuss, um weiterzukommen.
- `terrainContact`, `_resolveActorMotion`, `_movingWorld` und `_updateCamera` steuern Geschosskontakte, begehbare Flächen, bewegliche Objekte und Blickrichtung. `_damageProp`, `_explode` und `_updateHazards` steuern Schäden und Kettenreaktionen.
- `ROLES`, `FAMILIES`, `patterns` und `retreats` beschreiben die Figuren. Das Verhalten liegt in `_spawnEnemy`, `_enemyState`, `_updateEnemy`, `_ally`, `_attackEnemy` und `_enemyShoot`.
- `VEHICLES`, `_interactVehicle`, `_enterVehicle`, `_exitVehicle` und `_special` steuern die Fahrzeuge. `EXTRA_WEAPONS`, `POWER`, `_shoot`, `_updateProjectiles`, `_takePickup` und `_activateNova` steuern Teds Arsenal. Die Kommentare stehen in `QUIPS` und `_say`.
- `BOSSES`, `_beginBoss`, `_nextBossAttack`, `_updateBoss`, `_machineAttack`, `_breakPart` und `_afterBoss` steuern die Arenen. `_saveCheckpoint`, `retryCheckpoint` und `_finish` halten den Fortschritt fest.

## Finale und Kontrollpunkte vom 18. Dezember 2026

Die neuen Suchanker sind `bypass` und `freeCrew` in [world.js](world.js), `g.crossing` und `hangarBypassed` in [game.js](game.js) sowie `bridge.crew` in [app.js](app.js) und [renderer.js](renderer.js). Leiter, Steg, Funken, Rettungszahl und eingeschlagener Weg liegen im bestehenden Sitzungskontrollpunkt.

Der [Logiktest](../tests/metal-ted.test.cjs) legt die 44 auf den sieben Hauptrouten erreichten Kontrollpunkte einzeln wieder vor und spielt von dort bis zum Sieg. Fünf zusätzliche Läufe prüfen den Hangar nach zweimaligem Wiedereinstieg. Sie umfassen den Laufroboter mit und ohne Rettung, den Steg mit einer und zwei Rettungen sowie den Absturz in den Bodenkampf. Der [Chrome-Test](../tests/metal-ted-browser.cjs) prüft mit frischen Profilen nach dem Wiedereinstieg beide Abschlüsse und liest die Kampagnenrekorde nach dem Neuladen erneut ein. Für die Bedienung wurden Desktop und emulierte Touchgeräte eingesetzt.

## Tests vom 17. Dezember 2026

Aus dem Repository-Stamm unter Windows mit Node 24.15.0, Playwright 1.66.0 und installiertem Chrome ausgeführt. Die separate Playwright-Installation wird nur für den Browsertest benötigt.

```powershell
node --test --test-reporter=spec tests/metal-ted.test.cjs

npm.cmd install --prefix "$env:TEMP\metal-tests" playwright@1.66.0 --no-audit --no-fund
$env:NODE_PATH = "$env:TEMP\metal-tests\node_modules"
$env:METAL_SHOTS = "$env:TEMP\metal-ted-bilder"
node tests/metal-ted-browser.cjs
```

| Prüfung | Beobachtetes Ergebnis |
| --- | --- |
| Node | 41 von 41 Tests bestanden. Seed 732 für die Kampagnen- und Routenläufe. Geprüft wurden auch Kollisionskanten, Abgründe, bewegliche Böden, Waffenwirkungen, Unterstützer, Ankunftszustände, Zielobjekte vor Auslösung, verborgene Räume und wiederholte Checkpoint-Rückkehr. |
| Chrome am Desktop, 1360 × 840 | Alle sieben Missionen vom Start bis zur Ergebnisanzeige, je ein Zwischenboss, alle 35 Phasenzustände einschließlich Eliteeinheit, alle fünf Fahrzeuge und danach die sieben Hauptbosse im Boss-Rush. Die Kampagnenrekorde blieben im Rush unverändert. |
| Alternative Wege | 27 zusätzliche vollständige Läufe in Chrome und Node bis zum Sieg. Pro Lauf wurde ein anderer Weg benutzt. Die Node-Tests prüfen Bodenkontakt in der zweiten Hälfte der Route. Ein separater Test fährt Ein- und Ausstieg für alle Wege ohne laufende Begegnungen und zeitgesteuerte Fallen ab. |
| Browserinteraktion | Missionswahl, alter Testrekord mit 8 321 Punkten, Mausfeuer, Tastaturbewegung, Pause, Fortsetzen, Neustart und Abspann. Die Browserkonsole meldete keine JavaScript-Fehler. Die Web-Audio-Musikuhr lief. |
| Mobile Emulation | Drei gleichzeitige Berührungen zum Laufen, Zielen, Feuern und Springen sowie Pause und Fortsetzen bei 360 × 740, 390 × 844 und 844 × 390. Alle sieben Missionen liefen zusätzlich in den Spielausschnitten von 390 × 844 und 844 × 390 bis zum Sieg. |
| Darstellungsproben | Alle 24 Rollen und alle 13 Waffen, beschädigte und zerstörte Objekte, Fahrzeug-Spezialfähigkeiten, Ein- und Ausstieg. 35 Abschnittsbilder und 35 Phasenbilder wurden gruppiert und visuell verglichen. |
| Dateikontrollen | Syntaxprüfungen der JavaScript- und CJS-Dateien, Git-Prüfung auf Leerraumfehler und SHA-256-Vergleich der sechs eingebetteten Base64-Datenfolgen gegen die Ausgangsdatei. Alle vier WebP-Bilder und beide WOFF-Schriften blieben unverändert. |

### Was der Bildvergleich zeigte

[Die Kartenübersicht](vergleich-karten.jpg) zeigt die Erker und Grillfenster, die offenen Baustellenetagen, die Produktionslinien und die deutlich unterschiedlichen Licht- und Wetterstimmungen von Zug, Eisfeld, Hafen und Festung. Im Detailvergleich verdeckte ein Automat zunächst den Kranhinweis. Der Pfeil sitzt jetzt zwischen den Seilen. Unter den begehbaren Schachtböden liegen Rohre und je nach Ort Wasser oder Kontrollleuchten.

[Die Bossübersicht](vergleich-bosse.jpg) zeigt die Reihenfolge der Zwischen- und Hauptkämpfe. Schneefräse und Titan sowie Patrouillenboot und Fregatte wirkten in der ersten Fassung zu ähnlich. Der Titan hat jetzt vier hydraulische Beine und zwei Lüfter mit Temperaturanzeige. Das Patrouillenboot hat einen flachen Rumpf, die Fregatte mehrere Aufbauten. Die Bilder sind Ausschnitte aus dem gerenderten Spielfeld ohne das darüberliegende HTML-HUD.

### Grenzen der Prüfung

Die vollständigen Läufe geben alle 25 Millisekunden simulierter Spielzeit Bewegung, Ziel, Schüsse und Aktionen an `MetalGame.update`. Sie laufen beschleunigt und ändern dabei weder Position noch Schaden oder Bossleben direkt. Für gezielte Einzeltests werden dagegen definierte Ausgangszustände eingerichtet. Die Spiellogik ist mit festem Seed wiederholbar. Dekorative Partikel und die Aufnahmezeit können zwischen Bildern abweichen.

Geprüft sind die beschriebenen Wege und Zustände. Andere Kombinationen von Ausrüstung, Timing, Rückwegen und Seeds können anders ausfallen. Gegner reagieren lokal auf Deckung, Hindernisse und Verbündete. Sie planen keinen vollständigen Weg durch das ganze Gebäude. Die Innenräume sind spielbare Querschnitte in der Seitenansicht.

Die Tests decken keine physischen Mobilgeräte, Gamepads, Safari, Firefox, Hörprüfung des Mixes, Langzeitmessung des Speicherverbrauchs oder Bildraten auf schwacher Hardware ab. Der Ausgangscode hatte keine Gamepad-Belegung. Die automatischen Zeiten sagen wenig über den Schwierigkeitsgrad beim ersten Spielen aus.
