# METAL TED – Operation Nassfutter

[Spiel öffnen](../metal-ted.html) · [35 Kartenabschnitte vergleichen](vergleich-karten.jpg) · [35 Kampfphasen vergleichen](vergleich-bosse.jpg)

Stand vom 19. Dezember 2026. Der Einstieg bleibt `metal-ted.html`. Die fünf Skripte und `campaign.css` müssen beim Kopieren mit im Unterordner `metal-ted` bleiben. Das Spiel läuft direkt im Browser ohne Paketinstallation, Build, Server oder CDN. Die beiden Vergleichsbilder dokumentieren den Stand vom 17. Dezember.

## Einstieg und Steuerung

In der Kampagne sind alle sieben Einsätze direkt wählbar. Wer mit den alten Missionen anfängt, findet die ersten beiden Abzweigungen schon vor Martins Grill. An der gelben Leiter führt der Weg nach oben, am Gitter durch den Kanal. Wer sich dort eine Säurewaffe holt, lässt die Schützen auf dem Balkon hinter sich.

| Aktion | Tastatur und Maus | Touch |
| --- | --- | --- |
| Laufen, ducken, Schacht betreten | A und D oder Pfeiltasten, S oder ↓ am Gitter | Linker Stick, am Gitter nach unten |
| Springen und klettern | Leertaste, W oder ↑. An der Leiter halten | B, an der Leiter halten |
| Plattform nach unten verlassen | ↓ und Sprung | Linker Stick nach unten und B |
| Zielen und schiessen | Maus und linke Taste, alternativ J | Rechter Stick |
| Schalter, Waffenwechsel, ein- und aussteigen | E | Eingeblendete Aktion |
| Wurf vorsehen und auslösen | Rechte Maustaste, G oder K halten und loslassen | C halten und loslassen |
| Fahrzeug-Spezial und Miau-Nova | Granatentaste im Fahrzeug, Q oder L für Nova | C im Fahrzeug, N für Nova |
| Pause | Esc oder Pausentaste | Pausentaste |

Zielhilfe und automatisches Feuern sind getrennt einstellbar. Die Kamera folgt dem Höhenwechsel und blickt in Laufrichtung voraus. Im Fahrzeug und beim Bosskampf erweitert sich bei Bedarf der Ausschnitt. Auf Treppen und Rampen zuerst aufspringen. In Dianas Abbruchhaus an der langen gelben Leiter die Sprungtaste gedrückt halten und oben nach rechts über den Kran laufen.

### Feuern im Lauf und an der Leiter

Halte an der Leiter Sprung und ziele mit der Maus oder dem rechten Stick nach links oder rechts. Auch während des Aufstiegs kannst du weiterfeuern. Wenn du in der Mitte loslässt, fällt Ted. Halte Sprung erneut, solange er noch bei den Sprossen ist. Oben kannst du direkt weiterlaufen.

Ein blauweisser Funke zeigt, wo die Kugel am Schild abgefangen wurde. Von hinten ist der Träger ungeschützt. Auch direkt vor dem Lauf kannst du Gegner und Gegenstände treffen. Beim letzten Schuss siehst du noch den Rückstoss der abgefeuerten Waffe. Die Pistole übernimmt im selben Wechsel.

### Zwei Wege beim Grill und ein freiwilliger Auftrag im Zug

Im **Burgerviertel** läuft ein Licht die Feuerleiter hoch. Oben kannst du beide Wachen mit waagrechtem Feuer abwehren. Am vibrierenden Gitter führt ↓ in Kanal 9. Funken warnen vor dem Dampf. Die 150 Umwegpunkte gibt es beim Verlassen des gewählten Wegs. Nach dem ersten Sieg verrät die Auswertung den anderen Zugang.

Für **Auf dem Zugdach** im Nachtexpress nimm die erste Leiter, besiege von oben einen Gegner und bleibe bis zum Dachende oben. Du darfst über die Kante springen. Ein Absprung auf die untere Strecke vor dem Ende beendet den Versuch. Der Weg über das Dach bringt zusätzlich 350 Punkte. Nach dem Sieg steht der Erfolg unter `records.express.rooftop` in `metal-ted-v1`. Der Auftrag am Gegenzug zählt separat. Du kannst die Mission auch am Boden abschliessen.

## Kampagne und tatsächliche Abschlüsse vom 17. Dezember 2026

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

## Abnahme vom 19. Dezember 2026

Ausgangspunkt waren die Git-Blobs `fa68dc3000e1` für [game.js](game.js) und `1c7df55f877a` für [renderer.js](renderer.js). Die fünf Diagnosen wurden vor und nach dem Patch mit Seed 732 ausgeführt. Die Ausgangssuite bestand bereits alle 48 Tests.

| Prüfung | Vorher | Nachher |
| --- | --- | --- |
| Schild vor Schütze, normale und umgekehrte Liste | Schaden 1,6 / 0 oder 0 / 10 | Beide Male 1,6 / 0 bei x = 136, ein Treffer |
| Vier Abstände zur Lampe und zwei zum Stromkasten | 10, 0, 0, 0 und 10, 0 | Alle sechs Schüsse je 10 Schaden, Zielrichtung waagrecht |
| Letzte Patrone bei MG, Schrot, Rakete und Ladekanone | Pistole, Länge 35, Alter 2 s | Abgefeuerte Waffe, Länge 44, Alter 0 s, Blitz 0,075 s |
| Erster Aufstieg in Burgerviertel, Chefetage, Nachtexpress und Finale | 121 / 120 / 122 / 126 Sprungbilder und je ein Fallbild | Gleich viele Kletterbilder, direkt aufs Deck, je fünf Schüsse und fünf Herzen |
| Nachtexpress oben, Burgerviertel oben und unten, Chefetage oben | Siege nach 44 / 51 / 49 / 63 s | Siege nach 44 / 51 / 49 / 65 s. Die Zugwache fällt bei x ≈ 772, der Ausstieg zählt im Sprung über x = 1250. |

### Suchanker und Prüfungen

- **Treffer** · [game.js](game.js) verwendet `_shotContact` für Zielwahl, Lauf und Flug. Auf derselben Strecke gewinnt das kleinste `t`. Nur bei Gleichstand entscheiden zuerst Deckung, dann ein frontaler Schild und zuletzt die stabile Objekt-ID. `_bossShotHit` lässt Schüsse zur offenen Schwachstelle durch die Silhouette. `_travelShot` verbraucht nach Durchschlag oder Reflexion nur den verbleibenden Weg. [Kontakttests](../tests/metal-ted-contacts.test.cjs) prüfen auch die Gegenrichtung, die Rüstung, Materialgeräusche und die Granatenvorschau.
- **Waffe und Griff** · `_shoot`, `METAL_MUZZLE` und `METAL_LADDER` in [game.js](game.js), `_climbPose`, `SCHUSSABSCHLUSS`, `WAFFEN_CHARAKTER` und `ricochet` in [renderer.js](renderer.js), `_weaponAction` und `rung` in [audio.js](audio.js). [Waffentests](../tests/metal-ted-weapon.test.cjs) und [Leitertests](../tests/metal-ted-ladder.test.cjs) decken Nachgreifen, Wechsel, Schussalter, Tonereignisse und die 13 festen Leitern ab.
- **Wege** · `rooftop` in [world.js](world.js), `_trackOpening`, `_roofOrigin` und `_markRoute` in [game.js](game.js). Die Referenz auf den laufenden Versuch wird mit dem Geschoss im Kontrollpunkt gesichert. [Routentests](../tests/metal-ted-routes.test.cjs) prüfen auch den verpassten Auftrag, die Begleitdrohne, den Abstieg und wiederholtes Laden. In [app.js](app.js) sind `briefChallenge`, `firstWin` und `routeNote` die Einstiegspunkte.
- **Browser** · [metal-ted-browser.cjs](../tests/metal-ted-browser.cjs) ruft [metal-ted-browser-checks.cjs](../tests/metal-ted-browser-checks.cjs) auf. `campaignFrames` verwendet die Eingabefolge aus [metal-ted-run.cjs](../tests/metal-ted-run.cjs) mit 25 ms Abstand und trennt Simulationsschritte genau an jeder Eingabe- und Bildgrenze.

Unter Windows mit Node 24.15.0 und Playwright 1.66.0 im Modulpfad ausführen. Die Browserprüfung benötigt lokal installiertes Chrome. Ohne `METAL_FULL_FRAMES` entfallen die 21 vollständigen Bildratenläufe.

```powershell
node --test "tests/metal-ted*.test.cjs"
$env:METAL_FULL_FRAMES = '1'
node tests/metal-ted-browser.cjs
```

| Bereich | Status | Beobachtung |
| --- | --- | --- |
| M1–M4, M6–M9, T8 | Bestanden | 89 Node-Tests einschliesslich der 48 bisherigen. Alle sieben Einsätze, 27 alternative Wege und Wiedereinstieg an sämtlichen 44 Kampagnenkontrollpunkten bis zum Sieg. |
| A4–A6, A8, T1, T2, T4, alter Rekord aus T5 | Bestanden | Chrome 159 unter Windows mit 1360 × 840 sowie emuliertem Touch bei 390 × 844, 844 × 390 und 360 × 740. Tastatur, Maus, drei Berührungen, Richtungswechsel, Abbruch, Pause und Rückkehr. Alter Rekord mit 8321 Punkten, eigener Dachauftrag und erneutes Laden. Sieben Kampagnenabschlüsse, Boss-Rush und 27 alternative Wege ohne gemeldete JavaScript-Fehler. |
| P2, sichtbare Rückmeldungen aus P3, zeitgleiche Eingaben | Bestanden | Aufstieg, Schildfunke und Waffenwechsel im Canvas geprüft. Sieben identische Eingabefolgen bei 30, 60 und 120 Hz mit übereinstimmendem Ergebnis, Schüssen, Treffern, Herzen und Kontrollpunkten. Die Frequenzen sind vorgegeben und messen keine Hardwareleistung. |
| Hörprobe, physische Mobilgeräte, andere Browser, Langzeitlast | Nicht geprüft | Audioereignisse, ausgewählte Klänge und Stummschaltung wurden automatisiert geprüft. Lautstärkeverhältnisse, echte Touchhardware und die dauerhaft erreichbare Bildrate bleiben offen. |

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
