# HOUSE OF THE TED · Arcade Horror Deluxe

Ein deutschsprachiger 3D-Rail-Shooter für ein oder zwei Personen. Das Spiel startet in [index.html](index.html) oder über **Action & Kampf** im [Spielekatalog](../index.html). Es benötigt einen Browser mit WebGL 2. Alle Spielinhalte liegen im Repository. Auch der direkte Aufruf von der Festplatte ist möglich, solange die gemeinsamen Ressourcen unter `../assets/` und `../last-boarding/` erreichbar sind.

## Steuerung

| Aktion | Martin | Lara | Touch |
| --- | --- | --- | --- |
| Zielen | Mausposition | Linker Stick | Ziel antippen |
| Feuern | Linksklick | RT oder A | Tippen, bei Automatik halten |
| Nachladen | Rechtsklick oder R | X | Nachladen |
| Zeitimpuls | Leertaste | Y | Impuls |
| Pause | Esc | Start | Ⅱ |

Auf dem Titelbild starten `1` oder Eingabe einen Sololauf und `2` den Koop. Im Menü **Fallakten** lässt sich das Startkapitel wählen.

**Koop.** Bei einem angeschlossenen Gamepad steuert es Lara. Während eines Einzeleinsatzes kann sie mit Start oder A einsteigen. Bei zwei Gamepads steuert das erste Martin. Beide sehen denselben Weg. Punkte, Lebenspunkte, Impuls und Magazine sind getrennt. Für einen Continue müssen beide ihre Leben verloren haben.

**Farben.** Grüne Kreuze kennzeichnen die Belegschaft. Die beiden eingeschlossenen Personen benötigen zusätzlich einen Schuss auf das gelbe Schloss. Gelbe Waffenkisten rüsten den Schützen sofort aus. Rote Ziele zeigen verwundbare Stellen. Fliegende Geschosse lassen sich abschiessen. Holzkisten enthalten Goldkonserven für 1.000 Punkte und ein Leben. Rote Gasflaschen explodieren und beseitigen Gegner in der Nähe sowie aktive Geschosse. Nach fünf aufeinanderfolgenden Treffern steigt der Multiplikator um eins, bis maximal ×5.

**Betriebsarten.** Im Arcade-Modus stehen neun virtuelle Continues zur Verfügung. Der Kampagnenmodus in den Optionen erlaubt unbegrenzte Wiederholungen. Das Spiel setzt zu Beginn jedes Raums einen Checkpoint im Arbeitsspeicher. „Fortsetzen“ behält den aktuellen Kampffortschritt. „Abschnitt wiederholen“ stellt Punkte, Inventar und Entscheidungen vom Raumbeginn wieder her. Ein Neuladen der Seite beendet den Lauf. **Boss-Rush** führt direkt durch alle sechs Gegnerakten. Einsteiger, Arcade und Albtraum verändern Widerstände und Angriffszeiten. Story und Boss-Rush führen je Betriebsart und Schwierigkeit eigene Bestenlisten. Einstellungen, Wertungen und das durch Abschüsse freigeschaltete Archiv mit 26 Kreaturen und sechs Bossen liegen in `house.ted.options`, `house.ted.scores` und `house.ted.archive`. Ältere Highscores werden als Story auf Stufe Arcade gelesen. Bei gesperrtem Browserspeicher sind sie nur in der laufenden Seite verfügbar.

## Wege und Enden

Jedes Kapitel führt durch fünf Räume zum Boss. Nach dem Urburger folgt die Flucht auf das Dach. Zwei davon haben je zwei Varianten. Die Rettung am zweiten Halt und der zeitkritische Schalter am vierten bestimmen die Wege. Eine erfolgreiche Umleitung erschliesst eine Akte. Bereits geborgene Akten lassen sich im Pausenmenü nachlesen. Ein vollständiger Storylauf durchquert 37 der 49 Schauplätze. Bei einer Rettung müssen beide Angriffsgruppen rechtzeitig besiegt werden. Die gerettete Person öffnet den Personalweg, weist dort die Richtung und erscheint in der Evakuierung wieder.

| Kapitel | Rettungsweg / Ausweichweg | Schalterweg / Ausweichweg | Gegnerakte |
| --- | --- | --- | --- |
| Letzte Bestellung | Drive-in / Spülküche | Kühlraum / Räucherkammer | K–01 · Der Nachtkoch |
| Frisch aus der Fabrik | Werkzeughalle / Walzenwerk | Leitstand / Schrottgrube | M–17 · Der Fleischwolf |
| Tiefkühlware | Eisgalerie / Containerfeld | Probenarchiv / Notlager | E–38 · Frostbeule |
| Die Kanalisation | Schmugglerkanal / Abflussrohr | Messstation / Faulbecken | R–04 · Die Kanalratte |
| Projekt Katzenminze | Probenkammer / Dekontamination | Genarchiv / Quarantäne | P–09 · Prototyp 09 |
| Die letzte Dose | Rettungstunnel / Kabelschacht | Ursprungsarchiv / Trümmerfeld | Ω–00 · Der Urburger |

### Schleuse vor der Rettung in Kapitel 4

Im Regenüberlauf entscheidest du per Schuss, wohin das Boot fährt. Links lässt du Wasser ab. Am freigelegten Wartungssteg befreist du die Pumpenwartin zuerst aus dem Gitter und gibst dann Deckung. Rechts flutest du die Pumpstation und verteidigst den Wachmann. Ohne Schuss bleibt nach neun Sekunden der Weg zur Wache offen. Die Wahl gilt auch bei einer Wiederholung des Rettungsraums.

Pro Durchlauf ist hier eine Person erreichbar. Gelingt die Rettung, geht es durch den Schmugglerkanal, sonst durchs Abflussrohr. Der spätere Schalter am Fluttor zählt separat. Er führt zur Messstation mit Akte 04 oder bei Zeitablauf ins Faulbecken. Beide Wasserstände erlauben alle drei Enden.

<details>
<summary>Die drei Schlussvarianten</summary>

- **Nachschlag** bei weniger als drei Rettungen.
- **Schichtende** ab drei Rettungen, solange die Bedingungen für das beste Ende fehlen.
- **Neue Speisekarte** ab fünf Rettungen, sechs ausgelösten Schaltern und allen sechs Akten.

Die Kapitelauswahl startet einen neuen Einsatz ohne rückwirkenden Fortschritt. Alle Schlussvarianten enthalten den Pizzadialog.

</details>

## Bossakten

| Fall | Angriffsverhalten und Gegenmittel |
| --- | --- |
| K–01 | Erst die Pfanne treffen, dann den Topfhelm knacken und schliesslich auf das Gasventil zielen. Geworfene Pfannen und Messer abschiessen. |
| M–17 | Die gelben Steuerungen links, rechts und zuletzt auf beiden Seiten zerstören. Das Band und die Pressen halten an, der Fleischwolf wird angreifbar. |
| E–38 | Durch Treffer auf die Heizstäbe schmilzt der Eispanzer. Die Anlage friert beim nächsten Angriff wieder zu. |
| R–04 | Wellen verraten die Auftauchstelle. Die Ratte taucht zwischen ihren Angriffen unter und ruft in der zweiten Phase Verstärkung. |
| P–09 | Auf die offene Stelle zwischen rotierenden Platten zielen. Frühe Kerntreffer können die Salve unterbrechen. |
| Ω–00 | Brut und Auge, Greifklaue und schliesslich die Dose im offenen Maul treffen. Mit dem Einsturz wechselt der Blickwinkel. Anschliessend den Weg zum Hubschrauber freikämpfen. |

## Dateien und Suchanker

| Datei | Einstieg und Aufgabe |
| --- | --- |
| [index.html](index.html), [cabinet.css](cabinet.css) | Skriptreihenfolge, Titelansicht mit Regen, Leuchtreklame, Tor und Schatten, responsive Menüs, Touch-Tasten |
| [cabinet.js](cabinet.js) | `logo`, `weather`, `action`, `pointer`, `gamepads`, `sync`, `frame` und `draw` verbinden Eingaben, Menüs und den einzigen Animationszyklus. |
| [casebook.js](casebook.js) | `guns`, `species`, `chapters`, `route`, `boss`, `endings`. In `wave` trennt ein Schrägstrich Gruppen. |
| [director.js](director.js) | `railFor`, `loadRoom`, `pointCamera`, `enter`, `nextWave`, `resolve`, `checkpoint`, `revive`, `nextAttract`, `report`. `depart` verbindet den Ausgang mit dem vorab aufgebauten Ziel. Catmull-Rom-Kurven für Position und Blick, Aufzug, Schwenks und Rückschritte bei Angriffen. `grade` ermittelt die Kapitelwertung aus Treffern, Genauigkeit und Rettung. |
| [director.js](director.js) | `intersect`, `fire`, `award`, `reload`, `special`, `enemy`, `expose`, `missile`. CRT-Korrektur und Trefferstrahl verwenden dieselbe Projektion. Auf der Anfahrt kann die erste Welle schon bekämpft werden. Vor Schaden prüft `expose` die Sichtlinie und verlangt mindestens 0,76 Sekunden für Nahangriffe bzw. 0,85 Sekunden für Wurfgeschosse. |
| [bosses.js](bosses.js) | `create`, `setPhase`, `bossCycle`, `bossAI`, `device`, `hitBoss`. Eigene Widerstände und Zeiten je Phase in `casebook.js`. Phasengrenzen verhindern ein Überspringen. |
| [factory.js](factory.js) | `construct`, `connect`, `build`, `impact`, `portrait`, `curve`. Beim Durchqueren der Schwelle wandert der Folgeraum ins lokale Koordinatensystem. Materialien und Instanzen des alten Raums werden freigegeben. |
| [scenery.js](scenery.js) | `House.scenery`, `fx.appear`, `fx.motor`, `fx.heat`, `fx.wake`, `fx.fall`. Animierte Auftritte, Maschinen, Eis, Wellen, einstürzende Träger und Hubschrauber. |
| [creatures.js](creatures.js) | `make`, `biped`, `beast`, `burger`, `machine`, `mutation`, `pose`, `burst`. Bewegliche Körperteile und zugeordnete `userData.zone` für den Three.js-Raycaster. |
| [display.js](display.js) | `hud`, `reticle`, `weaponView`, `threat`, `dossier`, `bossHud`, `subtitle`. Archiv und Fallakte nutzen zwischengespeicherte, orthografische Aufnahmen der Spielmodelle. |
| [sound.js](sound.js), [voices.js](voices.js), [intercom.js](intercom.js) | `unlock`, `talk`, `tick`, `growl`, `sting`. Web Audio, eigener Score, Funkuntertitel und 116 lokale MP3-Clips einschliesslich der neun neuen Durchsagen und Hilferufe (Hedda). |
| [local-face.js](local-face.js) | Identische eingebettete Kopie von `assets/cast/ted.webp` für das Three.js-Modell unter `file://`. Über HTTP lädt der General das gemeinsame Bild direkt. |
| [Katalog](../index.html) | `data-game="house-of-the-ted"`, Link, Beschreibung und beide WebP-Grössen. |
| [Browsertest](../tests/house-of-the-ted.browser.py) | `open_page`, `aimAt`, `pilot`, `fresh`. Nur `?test` schaltet `window.cabinet` frei. Die normale Spielseite braucht diesen Parameter nicht. |

## Verwendete Systeme und Herkunft

Die Basis war `origin/main` auf `ce29308eebfa1af914c38599463231d7b559ee77`. Aus `callofteddy.html` wurden `TeddyAudio`, `TeddyMouseController`, `createEnemy`, `fire`, `reload` und `renderWeapon` verglichen. Der Rail-Shooter setzt den Mauszeiger direkt auf die Zielkoordinate. Die Kamera gehört dem Director. In `last-boarding/` waren `index.html`, `mission.js` mit `pointCamera`, `poseView` und `general.update`, `view.js`, `sequence.js` mit `airportSequence` und `soundtrack.js` die Orientierungspunkte für Aufteilung und Timing. Auch `ted-zombies/index.html` bindet die lokale Three.js-Fassung ein.

- Der Renderer stammt aus `assets/cast/three.min.js`. Die Porträts zeigen die vier vorhandenen Figuren. `last-boarding/general.js` animiert General Ted über `createGeneralTed`.
- `last-boarding/foley.js` liefert Schüsse und Mechanik über `boardingFoley`. Der Rauch verwendet `boardingResidue.smoke` aus `last-boarding/effects96.js`. Umgebungsgeräusche nutzen `assets/audio/scene.js`, `clips.js` und die [dortigen Quellenangaben](../assets/audio/CREDITS.txt).
- Die Dialoge verwenden die lokalen Windows-Stimmen Stefan, Hedda, Katja und Karsten. Das sind synthetische Stimmen. Die Schlüssel in `House.voices` sind die vollständigen Funkzeilen inklusive Sprecherkennung. Jede Zeile enthält die Abspieldauer und die MP3-Daten. Die Schriftarten Barlow Condensed und DM Sans liegen mit ihren Lizenzen in `assets/fonts/`.
- Das integrierte Imagegen-Werkzeug erzeugte das [Cover in 1600 × 900](../assets/thumbnails/house-of-the-ted.webp), die [Katalogvariante in 720 × 405](../assets/thumbnails/720/house-of-the-ted.webp) und das [Titelmotiv](factory.webp). Für das Cover dienten die drei Originalporträts als Referenzen. [Vollständige Eingaben](art-prompts.txt). Die WebP-Konvertierung erfolgte mit Sharp.

## Verifikation der Deluxe-Fassung am 17.12.2026

Python mit Playwright und installiertem Chrome wird benötigt. Der Test startet einen lokalen HTTP-Server und prüft zusätzlich den direkten Dateiaufruf. Die optionale Umgebungsvariable `HOUSE_SHOTS` legt das Verzeichnis für Bildschirmfotos fest.

```powershell
python -X utf8 tests/house-of-the-ted.browser.py
```

- Drei Storyläufe durch alle sechs Kapitel mit insgesamt 49 Schauplätzen und allen drei Enden. Der Rettungsweg umfasst alle sechs Rettungen, Personalwege, Schalter und Akten. Der Ausweichweg ist mit der Dienstpistole spielbar.
- Alle 18 Phasen, sieben Waffen, 26 normale Gegnertypen, 32 freigeschaltete Archivkarten, zwei Werksdurchsagen und 116 dekodierte Sprachclips. Zusätzliche Einzelprüfungen decken Schutz und Geschosse des Kochs, Bandstopp, Enteisung und erneutes Einfrieren, Tauchen, Plattenwechsel sowie das Öffnen des Mauls ab.
- Boss-Rush im Zwei-Spieler-Modus auf Albtraum, separate Wertung, Fortsetzen und Wiederholen im Bosskampf. Zusätzlich später Beitritt, getrennte Schüsse und Nachladen mit zwei simulierten Gamepads, Arcade-Countdown und zehn Wiederholungen in der Kampagne.
- Maus, Touch, Gerätedrehung, Retro-Modus, lokaler Start, Pause, Highscores, Attract-Schleife und Einstieg aus dem Katalog.

Die automatisierten Durchläufe verwenden 50-ms-Schritte und zielen über projizierte Modellteile mit den regulären Schuss- und Nachladefunktionen. Der Test prüft Abstände zu statischen Begrenzungsboxen und die freie Sicht an den Toren stichprobenartig. Er kann keine Garantie für jede Kamera- und Eingabekombination geben. Ein zusätzlicher Durchlauf verwendet die normale Animationsschleife. Die Mobilansicht und Controller sind in Desktop-Chrome emuliert. Physische Mobilgeräte und Gamepads sowie andere Browser wurden nicht geprüft.
