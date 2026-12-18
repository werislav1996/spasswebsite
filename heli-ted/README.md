# HELI TED – Operation Luftnahrung

[Spiel öffnen](index.html) · [Katalog](../index.html#spiele) · [Cover](../assets/thumbnails/heli-ted.webp) · [Bildnachweis und Prompts](ART.md)

Die Helikopterflotte hat Teds Nassfutter gestohlen. Vom Hochhausdach über den fahrenden Zug bis zur Dosenfestung über der Stadt kämpft sich Ted durch zwölf Einsätze.

## Start und Steuerung

Das Spiel läuft ohne Build-Schritt mit lokalem HTML, CSS, JavaScript, WebP und MP3. Im Stammverzeichnis von `spasswebsite` startet `python -m http.server 8000 --bind 127.0.0.1` eine lokale Vorschau unter [localhost](http://127.0.0.1:8000/heli-ted/). Auch direktes Öffnen der HTML-Datei ist möglich. Der Speicher ist an den Browser und den Ursprung der Seite gebunden.

| Eingabe | Wirkung |
| --- | --- |
| A / D | Laufen. Zweimal kurz drücken und halten oder zusätzlich C halten zum Sprinten |
| W / Leertaste | Springen. In der Luft erneut drücken für Salto und weiteren Sprung |
| S | Ducken, rascher fallen oder eine Plattform nach unten verlassen |
| Maus / linke Taste | Rundum zielen und feuern, unabhängig von der Laufrichtung |
| Rechte Taste | Granate auf einer Flugbahn mit Schwerkraft |
| Shift halten | Zeitlupe bis zum Loslassen oder zur Erschöpfung |
| F / R | Ausweichrolle / nachladen |
| Q / E / Mausrad | Zwischen mitgeführten Waffen wechseln |
| 1 bis 0 / Alt + 1 bis 0 | Mitgeführte Waffen 01–10 / 11–20 direkt auswählen |
| X / V / B / N | Fischli-Kanone, Katzenminzenstrahler, Burger-Beschleuniger oder Staubsauger-Umkehrgerät auswählen |
| Esc | Pause, fortsetzen oder Menü verlassen |

Auf Touchgeräten bewegt der linke Stick Ted. Ganz nach aussen ziehen aktiviert den Sprint, nach unten ziehen lässt Ted ducken oder fallen. Der rechte Stick zielt und feuert. Die Zielhilfe lässt sich unter Optionen ausschalten. Links liegen Zeitlupe, Rolle und Granate, rechts Nachladen, Waffenwechsel und Sprung. Die Pause ist über das Symbol oben erreichbar.

## Fortschritt und Modi

- **Mission starten** öffnet die nächste freigegebene Mission. Über die Kampagne kannst du frühere Einsätze wiederholen. Nach Mission 04 erhält Ted den Dreifachsprung.
- **Waffenarsenal** zeigt alle 24 Modelle. Teste sie mit unbeschränkter Reserve auf dem Schiessstand und wähle eine freigeschaltete Waffe für den Einsatz. Die Dienstpistole bleibt als Reserve verfügbar.
- **Survival** läuft bis zum letzten Leben. Alle 24 Sekunden Spielzeit wechselt die Welle. Gegnerauswahl, Angriffstempo und Stärke der Maschinen steigen mit der Spielzeit.
- **Boss-Rush** umfasst vier Bosse mit drei gemeinsamen Leben. Jeder Boss wechselt nach einem und zwei Dritteln Schaden die Phase. Der bewegliche türkise Kern nimmt 85 % Extraschaden. Goldene Module schalten bei Zerstörung einzelne Fähigkeiten ab oder schwächen sie. Martin verliert Salven, Diana Tempo und Raketen, Lara Drohnennachschub und Schild. Bei der Dosenfestung sind beide Geschütze und der mittlere Schildgenerator einzeln zerstörbar.
- **Herausforderungen** haben feste Waffen und unbegrenzte Reservemunition. Nachladen bleibt nötig. Granaten, Varianten und Waffenwechsel sind gesperrt. Die Aufgaben verlangen sechs Abschüsse mit dem Präzisionsgewehr, acht mit der Fischli-Kanone, fünf Fokustreffer mit der Katzenminze oder fünf Reflexionen mit dem Staubsauger. Der Countdown läuft auch bei Zeitlupe in Echtzeit.
- **Statistiken** zählen abgeschlossene Versuche, Siege, Abschüsse, Treffer, Zeitlupe, Ausweichmanöver und zerstörte Module. **Highscores** zeigen pro Einsatz den Rang des Punkterekords und separat die Bestzeit. Bei Survival zählt die längste Zeit.

### Kampf und Ausrüstung

- Orange Kisten enthalten Waffen, blaue Schild und Granaten, rote Lebens- und Zeitenergie. Grüne Kisten mit Kreuz sind Sammelziele. Orange Dreiecke markieren gesuchte Luftgegner. Zerstörte Deckungen geben Energie frei.
- Ducken reduziert Rotorwind und seitlichen Schub. Die Rolle schützt kurz vor Treffern. Ein knapper Ausweichversuch füllt Energie nach und bringt beim Rollen oder im Fokus 90 Punkte.
- Manuelle Zeitlupe verbraucht 23 Energie pro Sekunde. Bei Erschöpfung loslassen und erneut drücken. Wer in Zeitlupe abdrückt und mittig trifft, erhält 125 Punkte pro präzisem Projektil. Besondere Abschüsse und Bossereignisse lösen kurze automatische Zeitlupen aus. Abschüsse im Abstand von höchstens fünf Spielsekunden erhöhen den Punktemultiplikator bis ×8.
- Der Nassfutterwerfer bleibt Waffe 20 und bremst mit klebriger Sauce. Fischli prallen ab und springen zum nächsten Ziel. Minze lenkt Angriffe auf die eigene Staffel. Burger bauen auf der Flugstrecke Geschwindigkeit und Durchschlagskraft auf. Der Staubsauger wirft feindliche Geschosse zurück.
- Ein Kampagnensieg bringt Bronze. Das Bonusziel und mindestens 42 % Treffer ohne Lebensverlust bringen je eine weitere Medaillenstufe. Pro Mission bleibt die höchste Medaille erhalten. Nach einer, vier und acht verschiedenen Missionsmedaillen stehen bei den zugehörigen Waffen Schnellverschluss, Kondensator und Impulslauf zur Wahl. Im Arsenal lässt sich jede Variante einzeln ein- und ausschalten.
- Der Einsatzbericht vergibt je einen Rangschritt ab D für Sieg, mindestens 42 % Treffer, Combo ab 4 und Sieg ohne Lebensverlust. Ein erfülltes Kampagnen-Bonusziel bringt 2’500 Punkte. Ein Schrotkorn zählt als einzelnes Projektil, ein Ketten- oder Durchschlagstreffer höchstens einmal für die Quote.

### Speicher und Kontrollpunkte

`nassfutter.heli-ted.v1` in `localStorage` enthält Einstellungen, Freigaben, Startwaffe, Bestwerte, Medaillen, Varianten, Gesamtstatistik und den zuletzt gesicherten Kontrollpunkt. Bei gesperrtem Speicher bleibt die Sitzung spielbar. Die alten Waffen-IDs 0–19 und die Auftragsarten und Zähler pro Missionsnummer bleiben erhalten. Alte Waffenzähler werden um vier Nullen ergänzt. Alte Rekorde behalten ihren Wert, Medaillen werden bei neuen Siegen vergeben.

Die Kampagne speichert etwa auf halbem Weg und erneut vor einem Boss. Beim Wiedereinstieg bleiben Fortschritt, Punkte, Statistik, Einsatzdauer, Inventar und Waffe erhalten. Ted erhält neue Leben und Munition. Schutzziele starten mit mindestens 160 HP. Gegner, Geschosse, Deckung und Zufallsfolge werden neu aufgebaut. Der Einsatzbericht zählt bereits abgerechnete Abschnitte eines geladenen Kontrollpunkts nicht doppelt.

## Missionen und besondere Ereignisse

| Nr. | Ort | Auftrag | Gefahr und Boss |
| --- | --- | --- | --- |
| 01 | Hochhausdach | 6 Abschüsse | Dachböen |
| 02 | Fahrender Zug | 3 Futtertransporter | Signalschranke |
| 03 | Flughafen | Zone 36 Sekunden verteidigen | Frachtabwurf, Martin |
| 04 | Ölplattform | 4 Versorgungskisten | Brecher |
| 05 | Martin City | 43 Sekunden überleben | Sturzflüge und Rotorwind |
| 06 | Schneeberg | Wagen 40 Sekunden schützen | Lawine, Diana |
| 07 | Nassfutterfabrik | 4 Drohnenträger | Vorflieger, umkehrbare Förderbänder und fallende Dosen |
| 08 | Lieferwagen | Evakuierung 48 Sekunden sichern | Vollbremsung und Reifen |
| 09 | Hafen | 4 Futtertransporter | Doppelte Kranlast, Lara |
| 10 | Nachtmission | 6 Versorgungskisten | Suchscheinwerfer beschleunigt feindliche Angriffe |
| 11 | Gewitterfront | 4 Kommandostände | Blitzschlag in der markierten Spalte |
| 12 | Finale über der Stadt | 9 Abschüsse | Trümmerregen, Mother of All Dosen |

### Mission 07 – Wer hat den Rückwärtsgang bestellt?

Die orange markierten Drohnenträger sind dein Ziel. Der türkis markierte Vorflieger ist optional. Verschonst du ihn, laufen die Bänder nach rechts. Schiesst du ihn ab, kündigen ein Warnton, ein Countdown und blinkende Pfeile den einmaligen Wechsel nach links an. Die Vorwarnung dauert 1,8 Spielsekunden und wird in Zeitlupe länger. Die laufenden Pfeile zeigen die aktuelle Richtung an.

Das Band verschiebt Ted und die Kisten am Boden. Auf den Plattformen spürst du keinen Bandschub. Ducken bremst ihn. Bei der Dosenlieferung beschleunigt das Band für vier Sekunden und die Dosen fliegen in der aktuellen Richtung. Der Kontrollpunkt nach dem zweiten Träger merkt sich die Richtung, die restliche Vorwarnung, die Bandposition, die Lieferphase und den Zustand des Vorfliegers. Ältere Kontrollpunkte beginnen mit Rechtslauf und intaktem Vorflieger. Ein ganz neuer Versuch startet ebenfalls mit Rechtslauf.

Die Funktionen startConveyor, conveyorStep und beltAlert in [game.js](game.js) steuern nur die Fabrikkampagne. Die Funktion conveyor in [render.js](render.js) zeichnet die Pfeile mit demselben Versatz, der auch Ted und Kisten verschiebt. Der Vorflieger belegt keinen benötigten Trägerplatz.

## Dateien und Suchanker

| Pfad | Verantwortung und Einstieg |
| --- | --- |
| [index.html](index.html), [style.css](style.css) | Spielfeld `#field`, Menü `#home`, Overlays `#panel`, Anzeigen `#hud` und `#boss`, separate Touchflächen `#touch` |
| [app.js](app.js) | `briefing`, `labUI`, `challengeMenu`, `statistics`, `launch`, `hud`, `report`, `save`, `movement`, `point`, `stick`, `release` und `frame` |
| [data.js](data.js) | `guns`, `mods`, `fleet`, `bosses`, `maps`, `formations`, `challenges`, `lines` mit Parametern und deutschen Texten |
| [game.js](game.js) | `HeliGame.step`, `move`, `aim`, `grip`, `muzzle`, `shoot`, `bullet`, `contact`, `projectiles`, `damage`, `explode`, `director`, `formation`, `environment`, `saveCheckpoint`, `reaction`, `fly`, `attack`, `startBoss`, `pickups`, `report` |
| [art.js](art.js) | `weapon`, `icon`, `ted`, `rotor`, `equipment`, `heli` für die wiederverwendeten Canvas-Modelle |
| [render.js](render.js) | `HeliRenderer.menu`, `world`, `scenery`, `convoy`, `weather`, `platform`, `cover`, `crate`, `shot`, `effect`, `reticle` |
| [audio.js](audio.js), `audio/0.mp3` bis `audio/59.mp3` | `HeliAudio.unlock`, `play`, `update`, `voices` und `riffs` für Schüsse, Rotorimpulse, Musik, Funk und Zeitlupenklang |
| [../index.html](../index.html) | `data-category="action"` und `data-game="heli-ted"`. Zwei Covergrössen unter `assets/thumbnails/` und `assets/thumbnails/720/` |

Die Simulation arbeitet mit Schritten von 1/120 Sekunde. `frame` begrenzt das Nachholen pro Bild auf 100 ms. `real` misst aktive, unskalierte Einsatzzeit ohne Abschlussanimation. `world` läuft im manuellen Fokus mit Faktor 0,28 und bei automatischen Zeitlupen mit Faktor 0,19. Ted, Eingabe und Energieverbrauch bleiben reaktionsschnell. Gegner, feindliche Geschosse, Plattformen, Combozeit, Gefahren und zeitgebundene Kampagnenziele folgen der Spielzeit. Eigene Geschosse verwenden `worldStep / Math.max(scale, 0.35)`. Pause und Fokusverlust unterbrechen den Kampf.

`director` wählt die nächste Gruppe aus `maps[].orders`. Die Einflugplätze in `formations` bestimmen Seite, Abstand und zeitlichen Versatz für Linie, Zange, Begleitschutz, Schwarm und Sturzflug. Fehlt ein Missionsziel, bevorzugt der Director dessen Gruppe. `startBoss` entfernt ausstehende Einflüge, laufende Gefahren und Projektile.

`aim` bestimmt die Blickrichtung unabhängig von der horizontalen Geschwindigkeit. Zeichnung und Schuss verwenden den gleichen Griffpunkt, Winkel und dieselbe Lauflänge. `contact` prüft die gesamte Flugstrecke eines Schrittes gegen die um den Geschossradius vergrösserten Rechtecke. Die erste getroffene Deckung kann den Schuss abfangen. Plattformen sind von unten durchlässig und blockieren keine Schüsse.

## Vorhandene Systeme und Medien

- [Metal Ted](../metal-ted.html) bindet die Module in `metal-ted/` ein. Die Trennung von manueller Zielrichtung und Bewegung, gemeinsame Mündungsgeometrie, Geschosslisten und Trefferzuordnung orientieren sich an `MetalGame._resolveManualAim`, `_shoot`, `_projectile`, `_throwGrenade`, `_updateProjectiles` und `_explode`. `MetalRenderer` und `MetalAudio` sind Vergleichspunkte für die Darstellung und Audiosteuerung.
- [Ted Shooter](../ted-shooter.html) trennt über `TedGame`, `TedRenderer` und `TedAudio` die Simulation, Zeichenfläche und Aktivierung per Nutzeraktion. [Federjagd](../federjagd/index.html) zeigt die Pointer-Erfassung und den lokalen Audiomischer. HELI TED lädt keine der drei kompletten Spiel-Engines.
- Die echten Gesichter kommen aus `assets/cast/{ted,martin,diana,lara}.webp`. `assets/audio/clips.js` und `assets/audio/scene.js` liefern `TedScene` und die lokalen Kurzgeräusche. Die Quellen stehen in [CREDITS.txt](../assets/audio/CREDITS.txt).
- Die deutschen Kommentare wurden lokal mit der synthetischen Windows-Stimme Microsoft Karsten (de-CH) erzeugt und für den Funkklang gefiltert. Die Musik entsteht zur Laufzeit mit Web Audio.
- Die Schriften sind [Black Ops One](art/OFL.txt) und [Barlow Condensed](../assets/fonts/barlow-condensed-OFL.txt). Das [Bildverzeichnis](ART.md) enthält die verwendeten Bildprompts.

## Prüfung

Im Wurzelordner des Repositorys ausführen.

```powershell
node --test tests/heli-ted.test.cjs
python tests/heli-ted.browser.py
python tests/catalog-browser.py
```

- [Simulation](../tests/heli-ted.test.cjs) prüft 38 Fälle. Für die Fabrik spielen fünf Zufallsfolgen beide Entscheidungen sowie den Wiedereinstieg vor, während und nach dem Wechsel durch. Weitere Prüfungen messen den Schub von Ted und Kisten, den Alarm, die Dosenflugbahn und die Verfügbarkeit des nächsten Trägers. Der Eingabespieler `pilot` absolviert die zwölf Missionen vom Start und von allen 16 gespeicherten Zwischenständen aus. Auch Boss-Rush und die vier Herausforderungen laufen mit regulären Eingaben. Getrennte Mechaniktests setzen gezielte Ausgangszustände für alle 24 Waffen, jeweils 24 Zielwinkel im Stehen und Ducken, alle Fluggeräte, Einfluggruppen, Bossphasen, Module, Gefahren, Geschosse, Zeitlupe, Sprünge, Deckung, alte Speicherstände, Medaillen, Varianten und Survival.
- [Chrome-Test](../tests/heli-ted.browser.py) benötigt Python, Playwright und Chrome. Er prüft 1920×1080, 1366×768, 1024×768, 768×1024, 844×390, 667×375, 390×844 und 360×800. Er nutzt Maus, Tastatur und emulierte Mehrfingereingaben in beiden Ausrichtungen. In der Fabrik kontrolliert er zusätzlich Richtungsanzeige, Pause, Neuladen und vollständigen Neustart. Abschuss und Kontrollpunkte werden für die Browserprüfung gezielt vorbereitet. Er prüft Modi, Waffenmodelle, unterschiedliche Klangparameter, Pausen, Berichte, lokalen Speicher mit einem alten Spielstand, Kataloglink und Cover. Er rendert alle Schauplätze und Fluggeräte und decodiert die 60 MP3-Dateien. Für schnelle Bildschirmwechsel setzt er einzelne Fortschritts- und Bosszustände direkt. Mit `HELI_TED_SHOTS` als Ausgabeordner entstehen zusätzliche Bildschirmfotos und eine Übersicht der zwölf Schauplätze.
- [Katalogtest](../tests/catalog-browser.py) ist eine separate Prüfung für die gesamte Website.

Die Mobilprüfung verwendet Chrome-Emulation. Physische Telefone, andere Browser, subjektive Klangqualität und eine öffentliche Bereitstellung sind damit nicht geprüft.
