# HELI TED – Operation Luftnahrung

[Spiel öffnen](index.html) · [Katalog](../index.html#spiele) · [Cover](../assets/thumbnails/heli-ted.webp) · [Bildnachweis und Prompts](ART.md)

Mittagspause in Teds Vorgarten. Martin braucht Thunfisch für einen Burger, Diana Wendepunkte für ein Luftrennen und Lara Kundschaft für ihr Futterabo. General Ted will bloss seinen Napf zurück.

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
| Esc | Pause, fortsetzen oder Menü verlassen |

Auf Touchgeräten bewegt der linke Stick Ted. Ganz nach aussen ziehen aktiviert den Sprint, nach unten ziehen lässt Ted ducken oder fallen. Der rechte Stick zielt und feuert. Die Zielhilfe lässt sich unter Optionen ausschalten. Links liegen Zeitlupe, Rolle und Granate, rechts Nachladen, Waffenwechsel und Sprung. Die Pause ist über das Symbol oben erreichbar.

## Fortschritt und Modi

- **Start Mission** öffnet die nächste freigegebene Mission. Die Kampagne erlaubt Wiederholungen. Nach Mission 04 erhält Ted den Dreifachsprung.
- Das Waffenlabor zeigt alle 20 Modelle mit ihren Werten. Jede Waffe lässt sich mit unbeschränkter Reserve auf dem Schiessstand testen. Freigegebene Waffen lassen sich als Startwaffe ausrüsten. Die Dienstpistole bleibt als Rückfalloption im Inventar.
- Orange Kisten enthalten Waffen, blaue Schild und Granaten, rote Lebens- und Zeitenergie. Grüne Kisten mit Kreuz sind Sammelziele. Orange Dreiecke markieren gesuchte Luftgegner.
- Die Kampagne sichert ungefähr auf halbem Weg zum Missionsziel einen Kontrollpunkt. Beim Wiedereinstieg bleiben Missionsfortschritt, Punkte, Statistik, Einsatzdauer, gewählte Waffe und Zustand des Schutzziels erhalten. Ted erhält neue Leben und Munition. Laufende Geschosse, Gegner, Zufallsfolge und Kulisse werden neu aufgebaut. Es gibt einen lokalen Kontrollpunkt für die jeweils zuletzt gesicherte Mission.
- Survival erhöht fortlaufend Druck und Gegnerauswahl. Boss-Rush umfasst alle vier Bosse mit drei gemeinsamen Leben. Jeder Boss wechselt nach einem und zwei Dritteln Schaden die Phase. Die beiden Kanonen und der mittlere Schildgenerator der Dosenfestung sind separat zerstörbar.
- Der Einsatzbericht vergibt je einen Rangschritt ab D für Sieg, mindestens 42 Prozent Trefferquote, Combo ab 4 und Sieg ohne Lebensverlust. Ein erfülltes Kampagnen-Bonusziel bringt 2’500 Punkte. Ein Schrotkorn zählt als einzelnes Projektil, ein Ketten- oder Durchschlagstreffer höchstens einmal für die Quote.
- `nassfutter.heli-ted.v1` in `localStorage` enthält Einstellungen, Freigabestand, Startwaffe, Bestwerte und Kontrollpunkt. Keine Anmeldung oder Cloud-Synchronisation. Bei gesperrtem Speicher bleibt der laufende Besuch spielbar.

## Missionen und besondere Ereignisse

| Nr. | Ort | Auftrag | Ereignis oder Boss |
| --- | --- | --- | --- |
| 01 | Teds Vorgarten | 6 Abschüsse | Gartensprenger und Energie |
| 02 | Martins Burgerparkplatz | 3 Futtertransporter | Expresslieferung |
| 03 | Die Baustelle | Zone 36 Sekunden verteidigen | Kranlast, Martin in Burger Force One |
| 04 | Die Dächer von Zürich | 4 Versorgungskisten | Seitenwind |
| 05 | Der Alpenpass | 43 Sekunden überleben | Schneesturm |
| 06 | Der Stausee | Wagen 40 Sekunden schützen | Flutwelle, Diana in Air Rage |
| 07 | Der Güterbahnhof | 4 Drohnenträger | Durchfahrender Güterzug |
| 08 | Der Industriehafen | Evakuierung 48 Sekunden sichern | Hafenkran |
| 09 | Der Flughafen | 4 Futtertransporter | Frachtabwurf, Lara in Corporate Air |
| 10 | Die Nassfutterfabrik | 6 Versorgungskisten | Förderband |
| 11 | Die geheime Bergbasis | 4 Kommandostände | EMP-Impuls |
| 12 | Operation letzte Dose | 9 Abschüsse | Meteore, Mother of All Dosen |

## Dateien und Suchanker

| Pfad | Verantwortung und Einstieg |
| --- | --- |
| [index.html](index.html), [style.css](style.css) | Spielfeld `#field`, Menü `#home`, Overlays `#panel`, Anzeigen `#hud` und `#boss`, separate Touchflächen `#touch` |
| [app.js](app.js) | `briefing`, `labUI`, `launch`, `hud`, `report`, `save`, `movement`, `point`, `stick`, `release` und `frame` |
| [data.js](data.js) | `guns`, `fleet`, `bosses`, `maps`, `lines` mit Parametern und deutschen Texten |
| [game.js](game.js) | `HeliGame.step`, `move`, `aim`, `grip`, `muzzle`, `shoot`, `bullet`, `contact`, `projectiles`, `damage`, `explode`, `director`, `fly`, `attack`, `startBoss`, `pickups`, `report` |
| [art.js](art.js) | `weapon`, `icon`, `ted`, `rotor`, `equipment`, `heli` für die wiederverwendeten Canvas-Modelle |
| [render.js](render.js) | `HeliRenderer.menu`, `world`, `weather`, `platform`, `cover`, `crate`, `shot`, `effect`, `reticle` |
| [audio.js](audio.js), `audio/0.mp3` bis `audio/59.mp3` | `HeliAudio.unlock`, `play`, `update` und `riffs` für Schüsse, Rotorimpulse, Musik, Funk und Zeitlupenklang |
| [../index.html](../index.html) | `data-category="action"` und `data-game="heli-ted"`. Zwei Covergrössen unter `assets/thumbnails/` und `assets/thumbnails/720/` |

Die Simulation arbeitet mit Schritten von 1/120 Sekunde. `frame` begrenzt das Nachholen pro Bild auf 100 ms. `real` misst aktive, unskalierte Simulationszeit. `world` läuft bei Zeitlupe mit Faktor 0,28. Ted, die Eingabe und der Energieverbrauch bleiben reaktionsschnell. Gegner, Flugbahnen, Rotoren, Plattformen, Ereignisse, zeitgebundene Ziele und Effekte folgen der Spielzeit. Treffer, Abschüsse, knappe Ausweichmanöver, Kisten und Regeneration laden die Energie auf. Pause und Fokusverlust unterbrechen den Kampf.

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

- [Simulation](../tests/heli-ted.test.cjs) prüft 22 Fälle. Der Eingabespieler `pilot` absolviert alle zwölf Missionen mit festen Zufallsfolgen über reguläre Eingaben. Die separaten Mechaniktests setzen gezielte Ausgangszustände für alle Waffen, 24 Zielwinkel im Stehen und Ducken, Luftgegner, Bossphasen, Module, Geschosse, Zeitlupe, Sprünge, Deckung, Kontrollpunkte und Survival.
- [Chrome-Test](../tests/heli-ted.browser.py) benötigt Python, Playwright und Chrome. Er prüft 1920×1080, 1366×768, 1024×768, 768×1024, 844×390, 667×375, 390×844 und 360×800. Er nutzt Maus und Tastatur sowie emulierte Mehrfingereingaben in beiden Ausrichtungen, prüft Pause, Menüs, Waffenlabor, Bericht, lokalen Speicher, Kataloglink und Cover, rendert alle Orte und Fluggeräte und decodiert die 60 MP3-Dateien. Für schnelle Bildschirmwechsel setzt der Test einzelne Fortschritts- und Bosszustände direkt. Mit `HELI_TED_SHOTS` als Ausgabeordner werden zusätzliche Bildschirmfotos gespeichert.
- [Katalogtest](../tests/catalog-browser.py) deckt die bestehenden Such-, Navigations-, Speicher- und Layoutfälle ab.

Alle drei Prüfungen liefen lokal erfolgreich. Die Mobilprüfung verwendet Chrome-Emulation. Physische Telefone, andere Browser, subjektive Klangqualität und eine öffentliche Bereitstellung sind damit nicht geprüft.
