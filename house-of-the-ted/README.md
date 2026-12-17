# HOUSE OF THE TED

Ein deutschsprachiger 3D-Rail-Shooter für ein oder zwei Personen. Das Spiel startet in [index.html](index.html) oder über **Action & Kampf** im [Spielekatalog](../index.html). Es benötigt einen Browser mit WebGL 2. Alle Spielinhalte liegen im Repository. Auch der direkte Aufruf von der Festplatte ist möglich, solange die gemeinsamen Ressourcen unter `../assets/` und `../last-boarding/` erreichbar sind.

## Steuerung

| Aktion | Martin | Lara | Touch |
| --- | --- | --- | --- |
| Zielen | Mausposition | Linker Stick | Ziel antippen |
| Feuern | Linksklick | RT oder A | Tippen, bei Automatik halten |
| Nachladen | Rechtsklick oder R | X | Nachladen |
| Zeitimpuls | Leertaste | Y | Impuls |
| Pause | Esc | Start | Ⅱ |

**Koop.** Bei einem angeschlossenen Gamepad steuert es Lara. Während eines Einzeleinsatzes kann sie mit Start oder A einsteigen. Bei zwei Gamepads steuert das erste Martin. Beide sehen denselben Weg. Punkte, Lebenspunkte, Impuls und Magazine sind getrennt. Für einen Continue müssen beide ihre Leben verloren haben.

**Farben.** Grüne Kreuze kennzeichnen die Belegschaft. Die beiden eingeschlossenen Personen benötigen zusätzlich einen Schuss auf das gelbe Schloss. Gelbe Waffenkisten rüsten den Schützen sofort aus. Rote Ziele zeigen verwundbare Stellen. Wer während der Angriffswarnung dort genügend Schaden verursacht, stoppt den Spezialangriff. Fliegende Geschosse lassen sich abschiessen.

**Betriebsarten.** Im Arcade-Modus stehen neun virtuelle Continues zur Verfügung. Der Kampagnenmodus in den Optionen erlaubt unbegrenzte Wiederholungen. Das Spiel setzt zu Beginn jedes Raums einen Checkpoint im Arbeitsspeicher. „Fortsetzen“ behält den aktuellen Kampffortschritt. „Abschnitt wiederholen“ stellt Punkte, Inventar und Entscheidungen vom Raumbeginn wieder her. Ein Neuladen der Seite beendet den Lauf. Einstellungen und lokale Highscores pro Modus liegen in `house.ted.options` und `house.ted.scores`. Bei gesperrtem Browserspeicher sind sie nur in der laufenden Seite verfügbar.

## Wege und Enden

Jedes Kapitel enthält sechs Haltepunkte. Zwei davon haben je zwei Varianten. Die Rettung am zweiten Halt und der zeitkritische Schalter am vierten bestimmen die Wege. Eine erfolgreiche Umleitung erschliesst eine Akte. Bereits geborgene Akten lassen sich im Pausenmenü nachlesen. Im Einsatz durchläuft man 36 der 48 Schauplätze.

| Kapitel | Rettungsweg / Ausweichweg | Schalterweg / Ausweichweg | Gegnerakte |
| --- | --- | --- | --- |
| Letzte Bestellung | Drive-in / Spülküche | Kühlraum / Räucherkammer | K–01 · Der Nachtkoch |
| Frisch aus der Fabrik | Werkzeughalle / Walzenwerk | Leitstand / Schrottgrube | M–17 · Der Fleischwolf |
| Tiefkühlware | Eisgalerie / Containerfeld | Probenarchiv / Notlager | E–38 · Frostbeule |
| Die Kanalisation | Schmugglerkanal / Abflussrohr | Messstation / Faulbecken | R–04 · Die Kanalratte |
| Projekt Katzenminze | Probenkammer / Dekontamination | Genarchiv / Quarantäne | P–09 · Prototyp 09 |
| Die letzte Dose | Rettungstunnel / Kabelschacht | Ursprungsarchiv / Trümmerfeld | Ω–00 · Der Urburger |

<details>
<summary>Die drei Schlussvarianten</summary>

- **Nachschlag** bei weniger als drei Rettungen.
- **Schichtende** ab drei Rettungen, solange die Bedingungen für das beste Ende fehlen.
- **Neue Speisekarte** ab fünf Rettungen, sechs ausgelösten Schaltern und allen sechs Akten.

Die Kapitelauswahl startet einen neuen Einsatz ohne rückwirkenden Fortschritt. Alle Schlussvarianten enthalten den Pizzadialog.

</details>

## Dateien und Suchanker

| Datei | Einstieg und Aufgabe |
| --- | --- |
| [index.html](index.html), [cabinet.css](cabinet.css) | Skriptreihenfolge, Titelansicht mit Regen, Leuchtreklame, Tor und Schatten, responsive Menüs, Touch-Tasten |
| [cabinet.js](cabinet.js) | `logo`, `weather`, `action`, `pointer`, `gamepads`, `sync`, `frame` und `draw` verbinden Eingaben, Menüs und den einzigen Animationszyklus. |
| [casebook.js](casebook.js) | `guns`, `species`, `chapters`, `route`, `boss`, `endings`. In `wave` trennt ein Schrägstrich Gruppen. |
| [director.js](director.js) | `railFor`, `loadRoom`, `pointCamera`, `enter`, `nextWave`, `resolve`, `checkpoint`, `revive`, `nextAttract`, `report`. Catmull-Rom-Kurven für Position und Blick. Feste Kampfpositionen mit Bootsschaukeln. Ausfahrt zum gewählten Abzweig, kurze Schwarzblende und Szenenwechsel. |
| [director.js](director.js) | `intersect`, `fire`, `award`, `reload`, `special`, `enemy`, `bossCycle`, `bossAI`, `hitBoss`. Kamera und Trefferstrahl teilen die Retro-Korrektur. Die nächste sichtbare Körperzone entscheidet. Schaden ist nur in `live` und `boss` aktiv. Phasengrenzen verhindern ein Überspringen. |
| [factory.js](factory.js) | `build`, `block`, `machinery`, `tank`, `crisis`, `curve`, `resize`. Gemeinsame Geometrien, Instanzen, Licht, Oberflächen, animierte Kulissen und Ressourcenfreigabe beim Raumwechsel. |
| [creatures.js](creatures.js) | `make`, `biped`, `beast`, `burger`, `machine`, `pose`, `burst`. Bewegliche Körperteile und zugeordnete `userData.zone` für den Three.js-Raycaster. |
| [display.js](display.js) | `hud`, `reticle`, `weaponView`, `threat`, `dossier`, `bossHud`, `subtitle`. Die Gegnerakte projiziert die Dreiecke des aktiven Bossmodells. |
| [sound.js](sound.js), [voices.js](voices.js) | `unlock`, `talk`, `tick`, `growl`, `sting`. Web Audio, eigener Score, Funkuntertitel und 107 lokal synthetisierte MP3-Clips. |
| [local-face.js](local-face.js) | Identische eingebettete Kopie von `assets/cast/ted.webp` für das Three.js-Modell unter `file://`. Über HTTP lädt der General das gemeinsame Bild direkt. |
| [Katalog](../index.html) | `data-game="house-of-the-ted"`, Link, Beschreibung und beide WebP-Grössen. |
| [Browsertest](../tests/house-of-the-ted.browser.py) | `open_page`, `aimAt`, `pilot`, `fresh`. Nur `?test` schaltet `window.cabinet` frei. Die normale Spielseite braucht diesen Parameter nicht. |

## Verwendete Systeme und Herkunft

Die Basis war `origin/main` auf `ce29308eebfa1af914c38599463231d7b559ee77`. Aus `callofteddy.html` wurden `TeddyAudio`, `TeddyMouseController`, `createEnemy`, `fire`, `reload` und `renderWeapon` verglichen. Der Rail-Shooter setzt den Mauszeiger direkt auf die Zielkoordinate. Die Kamera gehört dem Director. In `last-boarding/` waren `index.html`, `mission.js` mit `pointCamera`, `poseView` und `general.update`, `view.js`, `sequence.js` mit `airportSequence` und `soundtrack.js` die Orientierungspunkte für Aufteilung und Timing. Auch `ted-zombies/index.html` bindet die lokale Three.js-Fassung ein.

- Der Renderer stammt aus `assets/cast/three.min.js`. Die Porträts zeigen die vier vorhandenen Figuren. `last-boarding/general.js` animiert General Ted über `createGeneralTed`.
- `last-boarding/foley.js` liefert Schüsse und Mechanik über `boardingFoley`. Der Rauch verwendet `boardingResidue.smoke` aus `last-boarding/effects96.js`. Umgebungsgeräusche nutzen `assets/audio/scene.js`, `clips.js` und die [dortigen Quellenangaben](../assets/audio/CREDITS.txt).
- Die Dialoge verwenden die lokalen Windows-Stimmen Stefan, Hedda, Katja und Karsten. Das sind synthetische Stimmen. Die Schlüssel in `House.voices` sind die vollständigen Funkzeilen inklusive Sprecherkennung. Jede Zeile enthält die Abspieldauer und die MP3-Daten. Die Schriftarten Barlow Condensed und DM Sans liegen mit ihren Lizenzen in `assets/fonts/`.
- Das integrierte Imagegen-Werkzeug erzeugte das [Cover in 1600 × 900](../assets/thumbnails/house-of-the-ted.webp), die [Katalogvariante in 720 × 405](../assets/thumbnails/720/house-of-the-ted.webp) und das [Titelmotiv](factory.webp). Für das Cover dienten die drei Originalporträts als Referenzen. [Vollständige Eingaben](art-prompts.txt). Die WebP-Konvertierung erfolgte mit Sharp.

## Verifikation am 17.12.2026

Benötigt werden Python mit Playwright und ein installiertes Chrome. Die Tests starten selbst einen lokalen HTTP-Server. Die Umgebungsvariable `HOUSE_SHOTS` legt optional einen Ausgabeordner für Bildschirmfotos fest.

```powershell
python -X utf8 tests/house-of-the-ted.browser.py
python -X utf8 tests/catalog-browser.py
```

| Prüfung in Chrome 159.0.8154.60 | Ergebnis |
| --- | --- |
| Drei automatisierte Läufe bis zum Abspann | Je 36 Haltepunkte, zusammen alle 48 Raumvarianten und drei verschiedene Enden. Der erste Lauf erreichte alle 6 Rettungen, 6 Schalter und 6 Akten. Der dritte lief mit der Dienstpistole ohne Rettungen durch die Ausweichstrecken. |
| Bosskämpfe und Gegner | Alle 18 Phasen in jedem Lauf, im ersten Lauf zusätzlich alle 18 Angriffswarnungen beobachtet. Alle 14 normalen Gegnertypen und 7 Waffen erreicht. Die Modellmatrizen und Ausdehnungen der Bossmodelle wurden auf gültige Werte geprüft. |
| Kamera | Am nächsten erfassten Punkt betrug der Abstand zu den registrierten statischen Begrenzungsboxen 0,50 Welteinheiten. Keine registrierte Überschneidung auf den geprüften Routen. Während der Anfahrten wurde kein Schaden gemessen. |
| Eingaben | Direkter Mausschuss auf eine projizierte Kopfzone, Rechtsklick zum Nachladen, Leertaste, Pause, Wiedereinstieg, Touch-Treffer und Nachladen im Retro-Modus bestanden. |
| Koop | Später Einstieg sowie unabhängige Zielbewegung, Magazine und Nachladen bei zwei über die Gamepad-API simulierten Geräten bestanden. |
| Betrieb und Speicherung | Attract-Schleife mit Rückkehr, Countdown bis 0, Fortsetzen, Abschnittsneustart, zehn Kampagnenwiederholungen, Game Over, Highscore nach erneutem Seitenaufruf und Dekodierung aller 107 Sprachclips bestanden. |
| Katalog | Eintrag, Link und Bilddatei geprüft. Der separate Katalogtest für Suche, Navigation, Speicher und zwölf Layouts bestand ebenfalls. Beim Seitenwechsel meldete dessen lokaler HTTP-Server vereinzelt abgebrochene Übertragungen. |
| Mobile Emulation | Touch in 390 × 844 und Drehung auf 844 × 390 geprüft. Im zusätzlichen Lauf mit Echtzeit-Animation wurden im ersten Gefecht 150 WebGL-Bilder in 2,507 Sekunden gemessen, rund 59,8 Bilder/s bei internen 382 × 827 Pixeln. |

**Aussagegrenzen.** Die drei vollständigen Läufe verwenden feste 50-ms-Schritte und zielen über die projizierten Modelle. Sie rufen die normalen Feuer-, Treffer-, Nachlade- und Fortschrittsfunktionen auf. Die 3D-Ausgabe wurde an 164 Zustandswechseln je Lauf gerendert. Die Abstandsprüfung tastet die Strecke ab und prüft zusätzlich die horizontale Distanz zu sichtbaren Figurenursprüngen. Sie ist kein mathematischer Nachweis für jedes bewegliche Detail zwischen den Stichproben. Die Messung der Mobilansicht stammt von Desktop-Chrome mit Touch-Emulation. Physische Telefone und Controller sowie andere Browser wurden nicht geprüft.
