# SERIOUS TED – Operation Katzenkalypse

[Hauptmenü](previews/menue.jpg) · [Spielszene aus dem Lasttest](previews/lasttest.jpg) · [Katalogcover](../assets/thumbnails/serious-ted.webp)

General Ted wacht auf. Die Erde wird angegriffen, sein Napf ist leer und die weltweiten Nassfutterreserven sind verschwunden. Martin übernimmt den Funk, Diana koordiniert Luftangriffe und Lara analysiert die Technik der Invasoren.

## Spielen

[Spiel öffnen](index.html) oder im Katalog unter **Action & Kampf** starten. Das Spiel braucht WebGL 2 und die relativen Pfade im Repository. Für den lokalen HTTP-Betrieb genügt im Stammordner `python -m http.server 8000 --bind 127.0.0.1`. Dann [SERIOUS TED im lokalen Browser](http://127.0.0.1:8000/serious-ted/) öffnen. Es gibt keinen Build-Schritt. Beim direkten Öffnen per Doppelklick gelten die Speicherregeln des Browsers für lokale Dateien. Die kleine Martin-Statue trägt ihr zusätzliches Fotoporträt nur unter HTTP oder HTTPS.

**Einzelspieler** startet die Geschichte oder lädt den letzten Kontrollpunkt. **Kampagne** erlaubt den direkten Einstieg in jede Mission. Ein Missionsstart ersetzt den bisherigen Kontrollpunkt. In der dritten Arena jeder geraden Mission erwartet Ted ein Boss. Nach der letzten Welle führt das goldene Signal zum Abzug. Dort E drücken.

**Überleben** schickt immer grössere Gruppen und jede fünfte Welle einen Boss. **Boss-Rush** führt durch vier Bosskämpfe. **Waffenlabor** gibt alle Waffen und unbegrenzte Munition frei. Mit E wechselt die Zielgruppe. Nach 48 Sekunden ohne Eingabe im Hauptmenü steuert ein Autopilot für bis zu 29 Sekunden eine echte Partie. Die Vorführung schreibt keine Punkte oder Kontrollpunkte.

| Eingabe | Funktion |
| --- | --- |
| WASD, Maus, Leertaste | Laufen, umsehen und springen |
| Linke und rechte Maustaste | Feuern und verstärkter Schuss. Der zweite Modus kostet bei endlichen Vorräten zwei Einheiten. Die Pfanne trifft damit rundum. |
| Mausrad, Q | Wechseln oder Waffenrad öffnen |
| 1 bis 0, Umschalt + 1 bis 5 | Waffen 1–10 und 11–15 direkt wählen |
| E | Pfotensiegel öffnen, Einsatz verlassen, im Labor Ziele wechseln |
| F | Diana markiert fünf Einschläge. Türkis ist eigener Beschuss, Rot eine gegnerische Warnung. |
| Tab, Esc | T.E.D.-NET und Pause |
| Touch | Links steuern, auf der freien Fläche wischen. Schaltflächen für beide Feuerarten, Sprung, Luftschlag, E, NET, Waffenrad und Pause. Zielhilfe und Automatikfeuer sind einstellbar. |

## Kampagne

Jede der 24 Arenen hat drei Wellen. Zwischen den Arenen öffnen sich Verbindungswege mit Nachschub. An den Aussenwänden liegen insgesamt 40 Kammern mit fünf wiederkehrenden Geheimnissen pro Mission. Hinter den Pfotensiegeln befinden sich unter anderem Martins Denkmal, die Burgerdisco und das Bettenlager. Gefundene Dokumente und Funkmeldungen stehen während der Mission im Terminal.

| Mission | Gebiete | Besonderheit |
| --- | --- | --- |
| Der gestohlene Futternapf | Dorfplatz, Kuhweide, Landestelle | Verstärkung durch Schreidosen |
| Das Tal der Katzen | Löwenschlucht, Wasserfall, Königstor | Rückenwind und Gurkenkönig mit verwundbarer Krone |
| Die Pyramiden des Thunfischs | Sonnenhof, Obelisken, Fischtempel | Markierte Einschlagreihen |
| Martins letztes Burgerrestaurant | Marktplatz, Einkaufszentrum, Burgerfabrik | Liefermaschinen, Hüpfburger und Burger Colossus |
| Der alpine Widerstand | Talstation, Eissee, Gipfelpass | Verringerte Bodenhaftung und Bergbahn |
| Die verlorene Dschungelstadt | Stromschnellen, Steinuhr, Moospalast | Zeitlupe und Staubsauger Omega mit Sog |
| Invasion der Nassfutterzentrale | Anlieferung, Abfülllinie, Portalkern | Förderbänder und teleportierende Diebe |
| Das Mutterschiff | Aussendeck, Reaktorring, Kommandobrücke | Reaktoren, schwebende Plattformen und der Dosendestroyer |

## Dateien und Suchanker

Die klassischen Skripte laden in der Reihenfolge aus [index.html](index.html). Die gemeinsame Schnittstelle heisst `ST`. Der Zustand einer Partie entsteht in `game()`. Der Browser liefert Eingaben und empfängt Ereignisse. Die Simulation funktioniert auch ohne DOM und WebGL.

| Datei | Einstieg und Verantwortung |
| --- | --- |
| [main.js](main.js), [game.css](game.css) | `state`, `dispatch`, `frame`, `netPage` für Menüs, Spielzustände und Terminal. Die Simulation unterteilt die verstrichene Bildzeit in Schritte bis 1/90 s. |
| [data.js](data.js) | `missions`, `weapons`, `types`, `powers` für Missionsdaten, 15 Waffen, 18 reguläre Gegner, vier Bosse und Pickups |
| [levels.js](levels.js), [waves.js](waves.js) | `level`, `legal`, `trace`, `field`, `enter`, `wave`, `checkpoint`, `demoInput` für Wege, Wellen, Speichergrenzen und Vorführung |
| [input.js](input.js), [player.js](player.js) | `controls`, `walk`, `pickup`, `equip`, `interact`, `hurt` für Pointer Lock, Maus-Ersatzsteuerung, Multitouch, Bewegung und Inventar |
| [weapons.js](weapons.js), [projectiles.js](projectiles.js) | `aim`, `beam`, `fire`, `hit`, `launch`, `missiles`, `explode` für Strahlen, Streuung, Abpraller, Trefferzonen und Flächenschaden |
| [enemies.js](enemies.js) | `spawn`, `crowd`, `attack`, `boss` für Nachbarschaftsraster, Fern-KI, Vorwarnungen, Spezialangriffe und drei Bossphasen |
| [render.js](render.js), [scenery.js](scenery.js), [landmarks.js](landmarks.js) | `renderer`, `view`, `previewFrame`, `skyDome`, `scenery`, `landmarks` für Welt, separate Waffenkamera, Terminalmodelle und animierte Kulissen |
| [models.js](models.js), [arsenal.js](arsenal.js), [effects.js](effects.js) | `batch`, `monster`, `weaponModel`, `instances`, `effects` bündeln Geometrie, Animationsteile, Leuchtspuren und Partikel. |
| [hud.js](hud.js), [radio.js](radio.js), [audio.js](audio.js) | `hud`, `mapView`, `communications`, `lines`, `tone`, `tick` für Anzeigen, Karte, 118 situationsabhängige Ted-Texte, Richtungsgeräusche und Musik |
| [save.js](save.js) | `ST.storage` schreibt Einstellungen, einen Kontrollpunkt, abgeschlossene Missionen und die zehn besten Ergebnisse je gewertetem Modus in den lokalen Browser-Speicher unter `serious-ted-v1…`. Bei gesperrtem Speicher gilt der Zustand nur im Tab. |

### Wiederverwendung und Gestaltung

Die Umsetzung verwendet die lokale Three.js-Ausgabe r180, `boardingPlume` aus [effects96.js](../last-boarding/effects96.js) und `boardingFoley` aus [foley.js](../last-boarding/foley.js). Das Miauen stammt aus [mew.mp3](../assets/studio/mew.mp3), siehe [Audioquellen](../assets/audio/CREDITS.txt). Die acht Missionsmotive nutzen eigene Notenfolgen und ein Web-Audio-Arrangement für Erkundung, Gefechte und Bosse. Ted und die Funkzentrale kommunizieren über Texteinblendungen mit Porträts und kurzen Signaltönen.

Als technische Vorbilder dienten `TeddyAudio`, `TeddyMouseController`, `createEnemy`, `reload`, `switchWeapon`, `fire` und `renderWeapon` in [Call of Teddy](../callofteddy.html), `_fire` in [TEDOOM](../tedoom.html) und die Schrotverteilung in [Ted Zombies](../ted-zombies/game.js). Aus Last Boarding wurden `pointCamera` und `poseView` in [mission.js](../last-boarding/mission.js), die Geometriebündelung in [view.js](../last-boarding/view.js), der Porträtaufbau in [general.js](../last-boarding/general.js) und die Audiotrennung in [soundtrack.js](../last-boarding/soundtrack.js) geprüft. Ted schiesst hier direkt aus dem Munitionsvorrat. Es gibt keine Nachladepflicht.

[Grafikquellen und genaue Prompts](BILDER.md) dokumentieren Cover, Menüfigur und Schriftzug. Die Katalogkarte hat den Suchanker `data-game="serious-ted"` in [../index.html](../index.html).

## Prüfung am 17. Dezember 2026

Ausgeführt im Hauptverzeichnis mit Node.js 24, Python 3.10, Playwright und Chrome unter Windows. Der Abfrageparameter `?test` macht die Browsersteuerung unter `window.seriousTed` für die Tests zugänglich.

```powershell
node --test tests/serious-ted.test.cjs
node tests/serious-ted-route.cjs
python tests/serious-ted.browser.py
python tests/catalog-browser.py
```

- [Logiktests](../tests/serious-ted.test.cjs) bestanden mit 10 von 10 Fällen. Sie prüfen beide Feuermodi, Spezialeffekte, Angriffsvorbereitungen, Bossphasen und Schwachstellen, sämtliche Power-ups, 40 Kammern, 24 Kontrollpunkte, 16 Übergänge, acht Ausgänge, Tod und Wiederaufnahme, gesperrten Speicher, Boss-Rush, Objektwiederverwendung und Demo. Der Übergangstest nutzt direkten Schaden, um die Wellen zügig abzuschliessen.
- [Kampagnenlauf](../tests/serious-ted-route.cjs) bestand alle acht Missionen mit jeweils neun Wellen auf „Stubentiger“. Ein Pilot richtet die Kamera aus, wählt verfügbare Waffen und übergibt Bewegungs-, Sprung-, Feuer-, Luftschlag- und Interaktionsbefehle an die Simulation. Er verändert weder Lebenspunkte noch gegnerischen Schaden. Seine Reaktion und Zielgenauigkeit entsprechen keiner menschlichen Spielzeitmessung.
- [Browserprüfungen](../tests/serious-ted.browser.py) bestanden für die acht Missionsstarts, 15 Waffen, 22 Zielgruppen im Labor, Bossanzeige, T.E.D.-NET mit Modellvorschau, Pause, Speicherung über Neuladen, automatische Demo, direkten Dateistart und emulierte Touch-Bedienung in 390 × 844 und 844 × 390. Die optionale Umgebungsvariable `SERIOUS_TED_SHOTS` nennt ein bestehendes Verzeichnis für Screenshots.
- Der Lasttest erzeugte 128 bewegte Gegner vor der Kamera und schützte den Spieler während der Messung. Bei 1280 × 720 auf einer AMD Radeon 740M über ANGLE/D3D11 blieben über fünf Sekunden mindestens 127 Gegner aktiv. 300 gerenderte Spielbilder ergaben im Mittel 60,0 FPS. Das 95. Perzentil des Bildabstands lag bei 20,2 ms. Die Zahl aktiver Gegner umfasst auch teilweise verdeckte Gegner. Die dynamische Auflösung und die Obergrenze von 32 bis 72 Gegnern auf Touch-Geräten hängen von der Bildrate ab.
- [Katalogtest](../tests/catalog-browser.py) bestand mit 52 Einträgen in der lokalen Arbeitskopie, sechs Bildschirmformaten und zwei Farbschemata. Nach einem sporadischen Bildladefehler wurde die Verbindungswarteschlange des lokalen Testservers vergrössert. Beim schnellen Seitenwechsel protokollierte der Testserver abgebrochene Anfragen. Die abschliessende Prüfung sämtlicher Bilder, Links, Such- und Speicherfunktionen lief erfolgreich durch.
- Die Tests decken weder physische Mobilgeräte noch längere Lastläufe, andere Browser oder einen manuellen Durchlauf auf allen Schwierigkeitsgraden ab.
