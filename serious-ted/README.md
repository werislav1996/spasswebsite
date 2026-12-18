# SERIOUS TED – Operation Katzenkalypse

[Hauptmenü](previews/menue.jpg) · [Pharao](previews/pharao.jpg) · [Spielszene aus dem Lasttest](previews/lasttest.jpg) · [Katalogcover](../assets/thumbnails/serious-ted.webp)

General Ted wacht auf. Die Erde wird angegriffen, sein Napf ist leer und die weltweiten Nassfutterreserven sind verschwunden. Martin übernimmt den Funk, Diana koordiniert Luftangriffe und Lara analysiert die Technik der Invasoren.

## Spielen

[Spiel öffnen](index.html) oder im Katalog unter **Action & Kampf** starten. Das Spiel braucht WebGL 2 und die relativen Pfade im Repository. Für den lokalen HTTP-Betrieb genügt im Stammordner `python -m http.server 8000 --bind 127.0.0.1`. Dann [SERIOUS TED im lokalen Browser](http://127.0.0.1:8000/serious-ted/) öffnen. Es gibt keinen Build-Schritt. Beim direkten Öffnen per Doppelklick gelten die Speicherregeln des Browsers für lokale Dateien. Die zusätzlichen Fotoporträts in der 3D-Welt sind nur unter HTTP oder HTTPS aktiv. Die Bilder im Funk funktionieren auch bei Dateistart.

**Kampagne** startet die Geschichte oder lädt den letzten Kontrollpunkt. **Kapitelwahl** öffnet alle acht Einsätze direkt. Jeder neue Missionsstart ersetzt den bisherigen Kontrollpunkt. Folge dem goldenen Signal. Am Ausgang drückst du E.

**Überleben** schickt immer grössere Gruppen und jede fünfte Welle einen Boss. **Boss-Rush** führt durch sieben Bosskämpfe. Im **Waffenlabor** sind alle Waffen und unbegrenzte Munition verfügbar. E wechselt die Zielgruppe. **Waffenarsenal** und **Gegnerdatenbank** öffnen die drehbaren Modelle im Feldcomputer. **Geheimnisse** zeigt die dauerhaft vermerkten Funde je Kapitel. Im Hauptmenü beginnt nach 48 Sekunden ohne Eingabe eine bis zu 29 Sekunden lange Vorführung. Sie schreibt keine Punkte oder Kontrollpunkte.

| Eingabe | Funktion |
| --- | --- |
| WASD, Maus, Leertaste | Laufen, umsehen und springen |
| Linke und rechte Maustaste | Links feuern, rechts verstärken. Der verstärkte Schuss kostet bei endlichen Vorräten zwei Einheiten. Ausnahmen sind Zoom und Superbombe. Die Pfanne trifft rechts rundum. |
| Mausrad, Q | Wechseln oder kompakte Waffenauswahl öffnen |
| 1 bis 0, Umschalt + 1 bis 0, Alt + 1 bis 6 | Waffen 1–10, 11–20 und 21–26 direkt wählen |
| E | Schalter, Plattformen, Portale, Pfotensiegel und Geheimgänge nutzen, Einsatz verlassen, im Labor Ziele wechseln |
| F | Diana markiert fünf Einschläge. Türkis ist eigener Beschuss, Rot eine gegnerische Warnung. |
| Tab, Esc | T.E.D.-NET und Pause |
| Touch | Links steuern, auf der freien Fläche wischen. Schaltflächen für beide Feuerarten, Sprung, Luftschlag, E, NET, Waffenauswahl und Pause. Zielhilfe und Automatikfeuer sind einstellbar. |

## Arsenal und Gefechte

Der schwere Revolver hat unendlich Munition. Doppelrevolver und Doppelpistolen wechseln die Schusshand. Messer, Säge und Pfanne decken kurze Distanzen ab. Die Pfanne reflektiert Geschosse. Die Pumpflinte repetiert selbst. Für schnelle Folgeschüsse gibt es die Automatikflinte, für einen dichten Nahkampftreffer die Doppelflinte.

Maschinenpistole und Sturmgewehr teilen sich die Patronen mit dem Scharfschützengewehr. Rechts schaltet dort die vierfache Vergrösserung ein und aus. Die Minigun erreicht ihre höchste Kadenz bei gehaltenem Abzug. Das Lasergewehr feuert links durchschlagende Farbpulse und rechts einen Strahl. Der Flammenwerfer entzündet Gegner in einem kurzen Kegel.

Raketen fliegen gerade. Granaten folgen einem Bogen und springen vom Boden ab. Bei der Schiffskanone links halten und loslassen. Eine längere Ladung vergrössert die Kugel und steigert Schaden und Geschwindigkeit. Die Bowlingkanone folgt dem Boden. Fischli suchen selbständig Ziele, Martins Burger schlagen nach dem zweiten Bodenkontakt ein. Plasma, Kettenblitz, Frost und die Nassfuttervernichtungsmaschine bleiben im Arsenal. Die Katzenminzen-Überladung beschleunigt Ted und verstärkt sein Feuer.

Eine Superbombe liegt im letzten Gebiet jedes Kapitels. Sie räumt im Umkreis von 74 Metern auf. Höchstens zwei passen in die Weste. Kisten und Endlosmunition ersetzen sie im Einsatz nicht. Die Anzeige bei der gewählten Waffe zählt ihren eigenen Vorrat.

## Kampagne

Die drei bisherigen Speichergebiete bleiben pro Mission erhalten. In der Dschungelstadt und in der Nassfutterzentrale gibt es zusätzliche Kontrollpunkte. Die Kampagne nutzt 66 Skripteinträge in [encounters.js](encounters.js), darunter die sieben Bosse. Nachschub kann bereits während eines Gefechts eintreffen. Ein Schlüssel wird durch Berührung aufgenommen, ein roter Generator braucht Beschuss. An einem türkisfarbenen Pult oder im violetten Portal E drücken. Tab zeigt die aktuelle Aufgabe und die Karte.

| Einsatz | Gebiete | Besonderheiten |
| --- | --- | --- |
| Der gestohlene Futternapf | Dorfplatz, Kuhweide, Landestelle | +1 LP als Köder, mutierte Rinder und eine vermeintlich sichere Fähre |
| Das Tal der Katzen | Löwenschlucht, Wasserfall, Königstor | Schlüssel, Angriff auf der Hängebrücke, Schleuse und Gurkenkönig |
| Die Pyramiden des Thunfischs | Sonnenhof, Obelisken, Fischtempel | Sonnensiegel, Grabhalle, Generator und Pharao der letzten Dose |
| Martins letztes Burgerrestaurant | Marktplatz, Einkaufszentrum, Burgerfabrik | Martin 19 Sekunden verteidigen, Grill anwerfen und den Burger Colossus bis zur Burgergottheit bekämpfen |
| Der alpine Widerstand | Talstation, Eissee, Gipfelpass | Auf die Plattform springen, mit E losfahren, den Pass gegen 212 Angreifer und Nachschub sichern |
| Die verlorene Dschungelstadt | Stromschnellen, Steinuhr, Moospalast | Drei Schleusen in freier Reihenfolge verteidigen, danach Staubsauger Omega mit Dysonator-Finale |
| Invasion der Nassfutterzentrale | Anlieferung, Abfülllinie, Portalkern | Über das Band oder die Seitengänge fliehen, einen von zwei Stegen überqueren und den Trockenfutter-General stoppen |
| Das Mutterschiff | Aussendeck, Reaktorring, Kommandobrücke | Schwerkraft senken, Plattformfahrt, Dosendestroyer und das lebendige Mutterschiff |

**Dschungelstadt** — Zwei Inseln und das Nordwehr sind über vier Stege erreichbar. Die Karte im T.E.D.-NET zeigt alle drei Schleusen. Wähle mit E ein goldenes Rad und halte Nahkämpfer davon fern. Fünf Sekunden nach dem ersten Angriff kommt Verstärkung aus anderer Richtung. Sind beide Gruppen besiegt, wird das Rad grün und ein Kontrollpunkt gespeichert. West liefert Munition, Ost Rüstung und Nord Lebenspunkte. Die Reihenfolge bestimmt, wann du welchen Nachschub bekommst.

**Nassfutterzentrale** — E an der Abfüllmaschine startet die Flucht. Die Mitte ist schnell, dort schliessen aber sieben Pressen. Über die Seitenstege kannst du ausweichen. Am Signal nach 79 Metern endet die erste Frist von 14 Sekunden. Der neue Kontrollpunkt startet mit zwölf Sekunden für den zweiten Teil. Auf dem direkten Expresssteg schlagen Granaten ein. Der breite Ladesteg links ist länger. Lauf durch die gelbe Säule hinter den Stegen, auch wenn die Nachtschicht noch lebt. Zurückgelassene Gegner zählen nicht als Abschüsse. Zerstöre den Generator im Portalkern und schliesse beide Portale.

In jedem Kapitel gibt es fünf benannte Kammern mit eigenen Fundberichten. Suche die Pfoten an den Seitenwänden. Zwischen den beiden ersten Kammern führt ein Geheimgang. In den anderen findest du eine Miniaturwelt, ein Katapult und ein bewachtes Riesenobjekt. Funde zählen im Ergebnis für den aktuellen Lauf und im Hauptmenü über mehrere Läufe hinweg. Bei einer Niederlage kannst du den letzten erreichten Kontrollpunkt laden.

### Bosse

Ein leuchtendes Ziel markiert die Schwachstelle. An den Phasengrenzen bricht jeweils eine Säule weg. Gegen einen vorbereiteten Angriff kann die passende Waffe eine kurze Unterbrechung auslösen.

| Boss | Konter |
| --- | --- |
| Gurkenkönig | Messer, Pumpflinte oder Doppelflinte |
| Burger Colossus | Flammenwerfer oder Burger-Bombardierer |
| Staubsauger Omega | Laser oder Kettenblitz |
| Dosendestroyer | Rakete oder Nassfuttervernichtungsmaschine |
| Pharao | Gefrierkanone |
| Trockenfutter-General | Revolver oder Scharfschützengewehr |
| Lebendiges Mutterschiff | Bowling- oder Schiffskanone |

## Dateien und Suchanker

Die klassischen Skripte laden in der Reihenfolge aus [index.html](index.html). Die gemeinsame Schnittstelle heisst `ST`. Der Zustand einer Partie entsteht in `game()`. Der Browser liefert Eingaben und empfängt Ereignisse. Die Simulation funktioniert auch ohne DOM und WebGL.

| Datei | Einstieg und Verantwortung |
| --- | --- |
| [main.js](main.js), [game.css](game.css) | `state`, `dispatch`, `frame`, `netPage` für Menüs, Spielzustände und Terminal. Die Simulation unterteilt die verstrichene Bildzeit in Schritte bis 1/90 s. |
| [data.js](data.js) | `missions`, `weapons`, `types`, `powers` für Missionsdaten, 26 Waffen, 22 reguläre Gegner, sieben Bosse und Pickups |
| [levels.js](levels.js), [waves.js](waves.js) | `level`, `legal`, `trace`, `field`, `enter`, `wave`, `checkpoint`, `demoInput` für begehbare Flächen, Höhen, Deckung, die übrigen Modi, Speichergrenzen und Vorführung |
| [encounters.js](encounters.js) | `scripts`, `direct`, `taskTick`, `enlist` und `deploy` für Auslöser, Aufgaben, Formationen und Reserven. Die Gegnergrenze verzögert in der Kampagne den Nachschub. |
| [input.js](input.js), [player.js](player.js) | `controls`, `walk`, `pickup`, `equip`, `interact`, `hurt` für Pointer Lock, Maus-Ersatzsteuerung, Multitouch, Bewegung und Inventar |
| [weapons.js](weapons.js), [projectiles.js](projectiles.js) | `aim`, `beam`, `fire`, `hit`, `launch`, `missiles`, `explode` für Strahlen, Streuung, Abpraller, Trefferzonen und Flächenschaden |
| [enemies.js](enemies.js) | `spawn`, `crowd`, `attack`, `boss` für Nachbarschaftsraster, Fern-KI, Vorwarnungen, Spezialangriffe und drei Bossphasen |
| [render.js](render.js), [scenery.js](scenery.js), [landmarks.js](landmarks.js) | `renderer`, `view`, `previewFrame`, `skyDome`, `scenery`, `landmarks` für Welt, separate Waffenkamera, Terminalmodelle und animierte Kulissen |
| [models.js](models.js), [arsenal.js](arsenal.js), [effects.js](effects.js) | `batch`, `monster`, `weaponModel`, `instances`, `effects` bündeln Geometrie, Animationsteile, Leuchtspuren und Partikel. |
| [hud.js](hud.js), [radio.js](radio.js), [audio.js](audio.js) | `hud`, `mapView`, `communications`, `lines`, `tone`, `tick` für Anzeigen, Karte, situationsabhängige Ted-Texte, Richtungsgeräusche und Musik |
| [save.js](save.js) | `ST.storage` schreibt Einstellungen, einen Kontrollpunkt, abgeschlossene Missionen und die zehn besten Ergebnisse je gewertetem Modus in den lokalen Browser-Speicher unter `serious-ted-v1…`. Bei gesperrtem Speicher gilt der Zustand nur im Tab. `finds` ergänzt das Geheimnisarchiv. `waves.js` übernimmt alte Kontrollpunkte mit den bisherigen Waffen- und Gegenstandsnummern. Bei geänderter Geometrie startet Ted am Eingang desselben Gebiets. Die neuen Felder bleiben unter demselben Schlüssel, das interne Kontrollpunktformat hat Version 2. |

### Wiederverwendung und Gestaltung

Die Rollenverteilung im Arsenal und das Erkunden abseits der Hauptroute orientieren sich an den Spielbeschreibungen von [The First Encounter](https://store.steampowered.com/app/41050/Serious_Sam_Classic_The_First_Encounter/) und [The Second Encounter](https://store.steampowered.com/app/41060/Serious_Sam_Classic_The_Second_Encounter/). Die eigenen Schauplätze stellen Ted vor die Wahl, Distanz für einen aufgeladenen Schuss zu schaffen, mit Flächenwaffen eine Gasse freizuhalten oder während der Flucht zum nächsten Ziel durchzulaufen.

Die Umsetzung verwendet die lokale Three.js-Ausgabe r180, `boardingPlume` aus [effects96.js](../last-boarding/effects96.js) und `boardingFoley` aus [foley.js](../last-boarding/foley.js). Das Miauen stammt aus [mew.mp3](../assets/studio/mew.mp3), siehe [Audioquellen](../assets/audio/CREDITS.txt). Die acht Missionsmotive nutzen eigene Notenfolgen und ein Web-Audio-Arrangement für Erkundung, Gefechte und Bosse. Ted und die Funkzentrale kommunizieren über Texteinblendungen mit Porträts und kurzen Signaltönen.

Als technische Vorbilder dienten `TeddyAudio`, `TeddyMouseController`, `createEnemy`, `reload`, `switchWeapon`, `fire` und `renderWeapon` in [Call of Teddy](../callofteddy.html), `_fire` in [TEDOOM](../tedoom.html) und die Schrotverteilung in [Ted Zombies](../ted-zombies/game.js). Aus Last Boarding wurden `pointCamera` und `poseView` in [mission.js](../last-boarding/mission.js), die Geometriebündelung in [view.js](../last-boarding/view.js), der Porträtaufbau in [general.js](../last-boarding/general.js) und die Audiotrennung in [soundtrack.js](../last-boarding/soundtrack.js) geprüft. Ted schiesst hier direkt aus dem Munitionsvorrat. Es gibt keine Nachladepflicht.

[Grafikquellen und genaue Prompts](BILDER.md) dokumentieren Cover, Menüfigur und Schriftzug. Die Katalogkarte hat den Suchanker `data-game="serious-ted"` in [../index.html](../index.html).

## Prüfung der Missionsrouten am 18. Dezember 2026

Die Logiktests prüfen die 24 Gebietseinstiege und vier zusätzlichen Kontrollpunkte. Eine Wegsuche kontrolliert die Verbindung von den Einstiegen zu allen 40 Kammertüren und zu den neuen Angriffspositionen. Die bisherigen Interaktionstests öffnen und betreten die Räume. Weitere Tests lassen unbeaufsichtigte Schleusen tatsächlich fallen und prüfen Reserven, Zeitablauf und Neustart. Die Pilotläufe verwenden den Parameter `routes` zusätzlich zum Schwierigkeitsgrad. Sie spielen sechs Verteidigungsreihenfolgen und beide Stege mit erneut geladenem Fluchtkontrollpunkt bis zum Missionsende.

```powershell
node tests/serious-ted.test.cjs
node tests/serious-ted-route.cjs 0.55 routes
node tests/serious-ted-route.cjs 1 routes
node tests/serious-ted-route.cjs 1.55 routes
python tests/serious-ted.browser.py
```

Die Chrome-Prüfung bereitet die beiden Szenen über die Testschnittstelle vor. Die Bedienung, die T.E.D.-NET-Karte, das Neuladen des Browsers und das Fortsetzen nach einer Niederlage laufen mit separaten Speicherständen. Touch und Bildschirmdrehung sind emuliert. Die Tests ersetzen keinen menschlichen Schwierigkeitsvergleich.

## Prüfung der Überarbeitung am 17. Dezember 2026

Die Prüfungen laufen aus dem Repository-Hauptverzeichnis. Node.js 24, Python 3.10, Playwright und Chrome unter Windows wurden lokal verwendet. Nur der Abfrageparameter `?test` gibt die Browsersteuerung über `window.seriousTed` frei.

```powershell
node --test tests/serious-ted.test.cjs
node tests/serious-ted-route.cjs
node tests/serious-ted-route.cjs 1
node tests/serious-ted-route.cjs 1.55
python tests/serious-ted.browser.py
```

- **M1–M9, T4–T5 und T8 · Bestanden im automatisierten Umfang.** [20 Logiktests](../tests/serious-ted.test.cjs) prüfen unter anderem beide Feuermodi, die Zoomumschaltung, Aufladung, Abpraller, Angriffe aller 29 Gegnertypen, sieben Bosskämpfe, Schutz und Verlust von Martin, Rückkehr zum Lift, Siegel und Sarkophage, die Trefferzone der Presse, 40 Kammern, 24 Kontrollpunkte, 16 Übergänge, Überleben bis Welle 12, Boss-Rush, Demomodus und ein nachgebildetes altes Speicherformat. Der schnelle Skripttest nutzt direkte Positions- und Schadensvorgaben.
- **M2, M4, M5, M8 · Bestanden mit Testpilot.** Der [Kampagnenlauf](../tests/serious-ted-route.cjs) hat alle acht Missionen auf jedem der drei Schwierigkeitsgrade abgeschlossen. Er benutzt reguläre Bewegungs-, Ziel-, Wechsel-, Sprung-, Feuer-, Luftschlag- und Interaktionsbefehle. Seine Zielgenauigkeit und Reaktionszeit sind kein Mass für die Schwierigkeit für Menschen. Ein Zwischenlauf fand einen versperrten Weg am abgestellten Lift. Nach dem Absenken der Plattform und einer Korrektur der Deckungswahl des Piloten gelangen alle 24 Läufe.
- **A1–A6, A8, P1, P5, T1–T2 und T7 · Bestanden im geprüften Umfang.** [Browserlauf](../tests/serious-ted.browser.py) mit Chrome 159 unter Windows, Maus und Tastatur bei 1280 × 720, emuliertem Multitouch bei 390 × 844 und 844 × 390. Geprüft wurden Katalogrückweg und Einstieg unter `/spasswebsite/`, Dateistart, Archivseiten, Einstellungen, alle Missionsstarts, T.E.D.-NET mit Pause und Vorschau, 26 Waffen, Zoom, 29 Zielgruppen, Bossanzeige, Demo, Geheimgang und Archiv über Neuladen, Niederlage, Wiederholung und Sieg. Die Szenen für einzelne Aufträge und den Ergebnisbildschirm wurden gezielt über die Testschnittstelle vorbereitet. Keine vom Test erfassten JavaScript-, Konsolen- oder HTTP-Fehler. Die optionalen Screenshots landen im bestehenden Ordner aus `SERIOUS_TED_SHOTS`.
- **T5 · Bestanden mit Originalformat.** Zusätzlich wurden die Simulationsskripte des Git-Stands `7677bb4` über `git show` in einem getrennten Node-VM-Kontext ausgeführt. Alle 24 so erzeugten Gebietsspeicherstände wurden im neuen Code gelesen, erneut gespeichert und wieder geladen. Verglichen wurden Mission, Gebiet, Punkte, Waffenbesitz, aktive Waffe, alte Munitionsfelder, eingesammelte Gegenstände, Beute und begehbare Startposition. Private Browserprofile wurden nicht verwendet.
- **T3 · Bestanden für kurze Lastläufe.** Chrome mit ANGLE/D3D11 auf AMD Radeon 740M, 1280 × 720, je fünf Sekunden. Der Spieler war geschützt. Die Zahl aktiver Gegner schliesst teilweise verdeckte Gegner ein. Die Testgruppe bestand aus den ursprünglichen 18 normalen Typen. Der neue Lauf verteilt die Gruppe in einer breiteren Formation als der Ausgangslauf.

| Stand | Angesetzt | Mindestens aktiv | Bilder pro Sekunde im Mittel | 95. Perzentil des Bildabstands |
| --- | ---: | ---: | ---: | ---: |
| Vor der Überarbeitung | 128 | 127 | 60,2 | 17,8 ms |
| Neuer Stand | 128 | 128 | 60,1 | 17,5 ms |
| Neuer Stand | 300 | 298 | 60,2 | 18,9 ms |

Die automatische Gegnergrenze liegt im Desktop-Browser zwischen 100 und 300, bei Touch zwischen 32 und 96. Sie regelt neue Gegner nach der gemessenen Bildrate. Bereits aktive Gegner bleiben erhalten. Der Lasttest setzt die Startgrenze ausdrücklich auf die gewünschte Gruppengrösse.

- **A9 und D1–D4 · Bestanden im bearbeiteten Umfang.** Spielprofil, lokale Anleitung, Figuren- und Assetverweise, Vorschauen und Tests wurden abgeglichen. Andere Spiele und geteilte Laufzeitdateien blieben bei dieser Arbeit unverändert.
- **Nicht geprüft** wurden physische Mobilgeräte, andere Browser, ein manueller Komplettdurchlauf, alle alternativen Laufwege, Vollbildwechsel, die subjektive Tonmischung, langfristige Speicherentwicklung und die Leistung unter Dauerlast. Die 40 benannten Fundorte kombinieren fünf wiederkehrende Raumtypen mit missionsspezifischen Texten, Requisiten und Belohnungen. Burgergottheit und Dysonator sind die dritten Phasen des Colossus und von Omega.
