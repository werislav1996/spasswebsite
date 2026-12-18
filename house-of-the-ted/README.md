# HOUSE OF THE TED · Arcade Horror Remaster

Nach der letzten Bestellung fällt in Martins Restaurant das Licht aus. Von der Nachtschicht kommen noch Funksprüche. Eine Kellnerin flieht aus dem Gastraum. Im Keller hat eine alte Versuchskultur die Leitungen, die Belegschaft und schliesslich die Maschinen erreicht. Martin und Lara folgen Dianas Anweisungen und suchen General Ted.

Ein deutschsprachiger 3D-Rail-Shooter für ein oder zwei Personen. Das Spiel startet in [index.html](index.html) oder über **Action & Kampf** im [Spielekatalog](../index.html#spiele). Es benötigt einen Browser mit WebGL 2. Alle Spielinhalte liegen im Repository. Auch der direkte Aufruf von der Festplatte ist möglich, solange die gemeinsamen Ressourcen unter `../assets/` und `../last-boarding/` erreichbar sind.

## Steuerung

| Aktion | Martin | Lara | Touch |
| --- | --- | --- | --- |
| Zielen | Mausposition | Linker Stick | Ziel antippen |
| Feuern | Linksklick | RT oder A | Tippen, bei Automatik halten |
| Nachladen | Rechtsklick oder R | X | Nachladen |
| Zeitimpuls | Leertaste | Y | Impuls |
| Pause | Esc | Start | Ⅱ |

Die blaue Anzeige gehört Martin (1P), die rote Lara (2P). Die Punkte stehen oben, Leben, Zeitimpuls und einzelne Patronen unten. Die Markierung am Gegner kündigt einen Angriff an. Der Bossbalken zeigt die drei Abschnitte, das nächste Ziel und die Zeit bis zum nächsten Angriffszyklus. Ein Ziel antippen oder mit der Maus direkt darauf schiessen. Der Lauf folgt dem Ziel. Der Treffer richtet sich nach dem Fadenkreuz.

Auf dem Titelbild starten `1` oder Eingabe einen Sololauf und `2` den Koop. Im Menü **Fallakten** lässt sich das Startkapitel wählen.

**Koop**

Bei einem angeschlossenen Gamepad steuert es Lara. Während eines Einzeleinsatzes kann sie mit Start oder A einsteigen. Bei zwei Gamepads steuert das erste Martin. Beide sehen denselben Weg. Punkte, Lebenspunkte, Impuls und Magazine sind getrennt. Für einen Continue müssen beide ihre Leben verloren haben.

**Hilfe im Einsatz**

Grüne Kreuze kennzeichnen die Belegschaft. Bei einer verschlossenen Tür oder einem Gitter musst du zusätzlich das gelbe Schloss treffen. Gelbe Waffenkisten rüsten den Schützen sofort aus. Rote Ziele zeigen verwundbare Stellen. Fliegende Geschosse lassen sich abschiessen. Verschlossene Kisten mit Kreuzstreben enthalten Goldkonserven für 1’000 Punkte und ein Leben. Rote Gasflaschen explodieren und beseitigen Gegner in der Nähe sowie aktive Geschosse. Nach fünf aufeinanderfolgenden Treffern steigt der Multiplikator um eins, bis maximal ×5.

**Betriebsarten und Speicherung**

Im Arcade-Modus stehen neun virtuelle Continues zur Verfügung. Der Kampagnenmodus in den Optionen erlaubt unbegrenzte Wiederholungen. Das Spiel setzt zu Beginn jedes Raums einen Checkpoint im Arbeitsspeicher. „Fortsetzen“ behält den aktuellen Kampffortschritt. „Abschnitt wiederholen“ stellt Punkte, Inventar und Entscheidungen vom Raumbeginn wieder her. Ein Neuladen der Seite beendet den Lauf. **Boss-Rush** führt direkt durch alle sechs Gegnerakten. Einsteiger, Arcade und Albtraum verändern Widerstände und Angriffszeiten. Story und Boss-Rush führen je Betriebsart und Schwierigkeit eigene Bestenlisten. Einstellungen, Wertungen und das durch Abschüsse freigeschaltete Archiv mit 26 Kreaturen und sechs Bossen liegen in `house.ted.options`, `house.ted.scores` und `house.ted.archive`. Ältere Highscores werden als Story auf Stufe Arcade gelesen. Bei gesperrtem Browserspeicher sind sie nur in der laufenden Seite verfügbar.

Die gespeicherte Waffenansicht wird übernommen. Bei einem neuen Profil ist sie eingeschaltet. Unter **Optionen** kannst du sie ausblenden, die Kamera beruhigen, den CRT-Effekt einschalten oder das Nachladen am Bildschirmrand aktivieren. Der CRT-Effekt korrigiert auch die Zeigerprojektion. Ein neues Browserprofil oder eine andere Herkunft wie ein Wechsel von HTTP zum Dateistart hat einen eigenen Speicherbereich.

## Wege und Enden

Jedes Kapitel führt durch fünf Räume zum Boss. Der dritte und fünfte Raum haben je zwei Varianten. Nach dem Kampf gegen die Mutterkultur folgt die Flucht auf das Dach. Die Rettung am zweiten Halt und der zeitkritische Schalter am vierten bestimmen die Wege. Eine erfolgreiche Umleitung erschliesst eine Akte. Bereits geborgene Akten lassen sich im Pausenmenü nachlesen. Ein vollständiger Storylauf durchquert 37 der 49 Schauplätze. Bei einer Rettung müssen beide Angriffsgruppen rechtzeitig besiegt werden. Die gerettete Person öffnet den Personalweg, weist dort die Richtung und erscheint in der Evakuierung wieder.

| Kapitel | Rettungsweg / Ausweichweg | Schalterweg / Ausweichweg | Gegnerakte |
| --- | --- | --- | --- |
| Die letzte Bestellung | Drive-in / Spülküche | Kühlraum / Räucherkammer | K–01 · Der Nachtkoch |
| Die Fabrik | Werkzeughalle / Walzenwerk | Leitstand / Schrottgrube | M–17 · Der Fleischwolf |
| Tiefkühlware | Eisgalerie / Containerfeld | Probenarchiv / Notlager | E–38 · Frostbeule |
| Die Kanalisation | Schmugglerkanal / Abflussrohr | Messstation / Faulbecken | R–04 · Die Kanalbestie |
| Projekt Katzenminze | Probenkammer / Dekontamination | Genarchiv / Quarantäne | P–09 · Prototyp 09 |
| Die letzte Dose | Rettungstunnel / Kabelschacht | Ursprungsarchiv / Trümmerfeld | Ω–00 · Die Mutterkultur |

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
| K–01 | Erst die Pfanne treffen, dann die Gesichtsmaske absprengen und schliesslich auf das Gasventil zielen. Geworfene Pfannen und Messer abschiessen. |
| M–17 | Die gelben Steuerungen links, rechts und zuletzt auf beiden Seiten zerstören. Das Band und die Pressen halten an, der Fleischwolf wird angreifbar. |
| E–38 | Durch Treffer auf die Heizstäbe schmilzt der Eispanzer. Die Anlage friert beim nächsten Angriff wieder zu. |
| R–04 | Wellen verraten die Auftauchstelle. Die Ratte taucht zwischen ihren Angriffen unter und ruft in der zweiten Phase Verstärkung. |
| P–09 | Auf die offene Stelle zwischen rotierenden Platten zielen. Frühe Kerntreffer können die Salve unterbrechen. |
| Ω–00 | Die Bodenlauerer abwehren, das Auge treffen, die Greifklaue absprengen und im offenen Schlund den Reaktorkern treffen. Mit dem Einsturz wechselt der Blickwinkel. Anschliessend den Weg zum Hubschrauber freikämpfen. |

## Gegner und Bewegung

Die 26 bisherigen Kürzel und die sechs Fallnummern bleiben die Schlüssel der Archivkarten. Von den 157 regulären Gegnern in den 49 Raumdefinitionen sind 94 menschliche Infizierte oder ehemals menschliche Mutanten (59,9 %). Gezählt sind die einzelnen Auftritte in allen Wegvarianten. Die abweichende Besetzung des Wartungsstegs, Bossverstärkungen und Zivilpersonen sind separat. Der Anteil variiert je gewähltem Weg.

| ID | Silhouette und Verhalten | Ziel |
| --- | --- | --- |
| `shift` | Helm, Overall, hängende Schulter und ein kürzerer Schritt | Kopf |
| `cook` | Breite Schultern, Schürze, Messer und Wurfbewegung | Kopf |
| `runner` | Freiliegende Rippen, asymmetrische Beine und ein später Sprint | Kopf |
| `crawl` | Zieht die Beine unter der Maschine hervor und stützt sich auf den Unterarmen ab | Rücken |
| `armor` | Sicherheitshelm, Metallschild und offene Stelle neben dem Schild | Kern |
| `butcher` | Mundschutz, schweres Werkzeug und weit ausgeholter Hieb | Kopf |
| `leap` | Kräftige Hinterbeine, einzelner Sprungsatz und aufklappender Kiefer | Maul |
| `spider` | Acht einzeln angelenkte Beine, Deckenlauf und Drehung im Fall | Rücken |
| `rat` | Zerrupptes Fell, Nagezähne und nachschwingender Schwanz | Kopf |
| `fly` | Flughaut mit Fingerstreben und frei liegender Brust unter dem Kiefer | Kern |
| `bun` | Vierbeiniger Brutkriecher mit Rückenstacheln und äusseren Fangzähnen | Maul |
| `vendor` | Druckbehälter, Schlauch und drei Düsen am verwachsenen Unterarm | Kern |
| `bot` | Fahrgestell, Räder und gegeneinander versetzte Schneidwerkzeuge | Kern |
| `guard` | Geschichtete Brustplatten, Armschienen und mechanischer Arm | Kern |
| `cashier` | Zerrissene Arbeitskleidung, schiefe Haltung und abrupter Richtungswechsel | Kopf |
| `lobster` | Seitwärtsschritte und zwei unterschiedlich grosse bewegliche Greifer | Kopf |
| `grinder` | Eine Hand ist mit dem Trennschleifer verwachsen. Der Körper folgt dem Gewicht des Werkzeugs. | Kern |
| `hook` | Abseilen, pendelnde Kettenglieder und zwei Fleischerhaken | Kopf |
| `shard` | Überstehende Knochenplatten und eine Salve aus Splittern | Rücken |
| `snow` | Steifer Gang, vereiste Glieder und ein brechender Eispanzer | Kern |
| `eel` | Vierzehn seitlich versetzte Segmente und Barteln | Kopf |
| `squid` | Acht Gelenkarme, Gesichtstentakel und zwei Geschosse | Kern |
| `sentry` | Beschädigtes Metallgehäuse, Rotoren, Optik und kreisender Anflug | Kern |
| `vial` | Glaskammern, Schläuche, Tankausbruch und Sprühangriff | Kern |
| `mimic` | Hockt gefaltet am Boden und öffnet den knöchernen Fächer beim Aufrichten | Maul |
| `moth` | Breite, ausgefranste Tragflächen und ein steiler Sturzflug | Kopf |

[anatomy.js](anatomy.js) erzeugt die Querschnitte, Gliedmassen, Köpfe, Werkzeuge und Membranen als lokale Three.js-Geometrien. Die Körper teilen unveränderliche Geometrie und Materialien. Die Gelenke und ablösbaren Ausrüstungsteile gehören jeweils einem Gegner. UV-Koordinaten, Vertexfarben, modellierte Augenhöhlen und Wangen, Kiefer, einzelne Zähne, Finger und Nähte sorgen für Details in Nahaufnahme. Für die Figuren im Eis und hinter Glas fasst `setSpecimen` die Teile einer gehaltenen Pose pro Material zusammen. Diese Figuren haben keine Trefferzonen.

[motion.js](motion.js) steuert Ruhe, Eintritt, Aufrichten, Fortbewegung, Ausholen, Attacke, Erholung, Treffer, Taumeln, Sturz und Tod. Schrittlänge, Vorlage, Asymmetrie, Armweg, Kopfneigung, Vorlauf und Fallrichtung stehen in `House.profiles`. Die zurückgelegte Strecke treibt den Schritt an. Ein Zweigelenkverfahren berechnet die Beugung am Knie und richtet die Sohle aus. `floor` prüft die transformierten Stützpunkte. Für Kriecher und Stürze zählt der gesamte Körper. Beim Schachtjäger wechselt die Bezugsebene von der Decke zum Boden.

Die Trefferzonen in `userData.zone` steuern Schaden und Pose. Ein Kopftreffer schlägt den Kopf zurück, eine getroffene Schulter verdreht den Brustkorb, ein Beintreffer stoppt den Schritt und der Rumpf weicht zurück. Schwere Treffer nehmen den Gegner aus dem Gleichgewicht. Metall, Knochen, Eis, Glas, Staub, Stoff und Gewebe haben unterschiedliche Partikel. Das Spiel begrenzt aktive Fragmente und Trefferstellen pro Raum. Beim Tod kippt die Gelenkhierarchie um. Fluggegner verlieren Höhe, die Maschinenanlage knickt ein, Eis bricht ab und die Kanalbestie versinkt.

## Schauplätze, Kamera und Ton

| Kapitel | Räume | Inszenierung |
| --- | ---: | --- |
| Die letzte Bestellung | 8 | Regen auf Asphalt, Lieferwagen mit beschädigten Scheiben, verlassene Sitznischen, Küche und Stromausfälle |
| Die Fabrik | 8 | Rollen, Werkzeugwände, Arbeitsstege, Hochdruckleitungen, hängende Ketten und bewegte Pressen |
| Tiefkühlware | 8 | Leitungsbündel, Proben, vereiste Körper, blaue Signale, Kühlnebel und Heizelemente |
| Die Kanalisation | 8 | Gemauerte Bögen, Gitter, Pegel, Rohrauslässe, bewegtes Wasser und ein beschädigter Steg |
| Projekt Katzenminze | 8 | Kontrollfenster, Quarantäne, Glasbehälter, OP-Licht, Liegen und Probenregale |
| Die letzte Dose | 9 | Gerissene Stützen, Schläuche aus Gewebe, Reaktorringe, Feuer, Trägersturz und Landeplatz mit Helikopter |

[locations.js](locations.js) verknüpft jedes Raumkürzel mit zwei charakteristischen Einrichtungen. `House.origin` wählt anhand von Gegner, Schauplatz, Position und Wassertiefe den Einstieg. Die ersten Gitter und Türen sind schon während der Anfahrt geschlossen sichtbar. [scenery.js](scenery.js) öffnet oder zerlegt sie bei `fx.appear`. Weitere Auftritte führen über Geländer, durch Fenster, aus dem Wasser, aus Eis und Tanks, am Kettenzug oder von oben in den Raum.

[factory.js](factory.js) baut beide Seiten der Schwelle. Beim Raumwechsel wird die angeschlossene Halle zum lokalen Ursprung. Die alte Halle gibt ihre Instanzen, Arbeitsmaterialien und Effekte frei. Geteilte Texturen und Modelle bleiben im Speicher. Lokale Lampen, Nebel, Niederschlag, Funken und Dampf reagieren auf die Szene. Zu den weichen Kontaktschatten kommt der gerichtete Schatten der beweglichen Körper auf Böden und Wänden. Die Röhrenansicht ist optional.

[director.js](director.js) führt die Kamera entlang von Kurven für Position und Blick. Sie zögert kurz vor einer Schwelle, folgt der Richtung des Auftritts und weicht beim Angriff zurück. Ein kräftiger Schwenk setzt die Sichtzeit zurück. `expose` prüft Bildausschnitt und Sichtlinie mit der normalen Trefferabfrage. Vor Schaden zählen mindestens 0,76 Sekunden für Nahkampf und 0,85 Sekunden für Geschosse. Die Anfahrt lässt frühe Schüsse zu und sperrt Schaden am Spieler. `intersect` berücksichtigt feste Hindernisse, bewegliche Abdeckungen, Sichtbarkeit und die CRT-Verzeichnung.

[bosses.js](bosses.js) verbindet die sechs Auftritte mit den drei Phasen pro Gegner. Ein gemeinsamer Zeitpunkt steuert das Ausholen, das Auslösen und das Ausschwingen einer Salve. Der Wechsel der Phase setzt die Angriffsuhr zurück. Beschädigte Ausrüstung, Bedienelemente, Heizung, Wellen, Schutzplatten und Reaktoreinsturz bestimmen, wann die Schwachstelle offenliegt. Die Kamera bleibt bis zum Ende der Sturzbewegung auf dem Boss.

[sound.js](sound.js) legt tiefe, leicht gegeneinander verstimmte Synthesizer, doppelte Pulsschläge und metallische Schläge unter den Funk. Maschinen, entfernte Rufe und Hall variieren pro Kapitel. Schritte folgen Wegstrecke und Gewicht. Warnungen, Einschläge und Schritte haben eine Stereoposition. Die 116 Sprachclips und ihre Zuordnung in [voices.js](voices.js) und [intercom.js](intercom.js) blieben erhalten, auch die Dialogwitze über das Essen.

## Waffen und Bedienoberfläche

Beim Zielen folgen Griff und Lauf dem Fadenkreuz horizontal und vertikal. Die Hand schwingt bei einem schnellen Richtungswechsel kurz nach. Der erste Schuss nach dem Schwenk verwendet sofort die neue Zielposition. **Ruhige Kamera** nimmt das Nachschwingen und die Atembewegung heraus und reduziert Hochschlag und Lichtblitz. **Waffenansicht** blendet die Modelle auf Wunsch aus. Beim gemeinsamen Spiel haben Martin und Lara eigene Hände, Mündungen, Magazine und Ladebewegungen.

[armory.js](armory.js) baut die sieben 3D-Modelle samt Handschuhen und Unterarmen. Starre Teile eines Gelenks teilen sich Geometrie und Material. [weapons.js](weapons.js) richtet die Waffen mit einer eigenen Perspektivkamera aus. `pose` führt den Lauf zum Zielstrahl, `mechanisms` bewegt die Gelenke und `effects` setzt Licht, Rauch und ausgeworfene Hülsen. Die Hülsen bewegen sich nach dem Auswurf unabhängig von der Waffe. [factory.js](factory.js) zeichnet die Hände nach dem Raum und vor dem optionalen CRT-Effekt.

`fire`, `reload` und `intersect` in [director.js](director.js) steuern Schussabstand, Streuung, Treffer und Ladezeit. Die Animation folgt den Zeitwerten aus [casebook.js](casebook.js). Eine Leuchtspur verbindet die beim Schuss projizierte Mündung mit der gespeicherten Zielposition. Ein Schwenk während der kurzen Leuchtdauer verschiebt die Spur nicht. Der Wechsel an einer gelben Kiste bricht die alte Mechanik ab. Die Waffe bleibt bis zum Ende der schiessbaren Phase sichtbar.

| Waffe | Patronen | Bewegung |
| --- | ---: | --- |
| Dienstpistole | 8 | Kurzer Hochschlag, Schlittenrücklauf, offener Verschluss bei leerem Magazin und Magazinwechsel mit der freien Hand |
| Doppelpistolen | 16 | Links und rechts abwechselnd feuern, eigene Schlitten und zeitversetzter Magazinwechsel |
| Schrotflinte | 5 | Starker Rückstoss, bewegter Vorderschaft mit Stützhand, Hülsenauswurf und einzelne Patronen beim Nachladen |
| Maschinenpistole | 28 | Kurze Impulse, Verschlussgriff, fliegende Messinghülsen und langes Stangenmagazin |
| Schwerer Revolver | 6 | Hochschlag, Hahn, Trommeldrehung und ausschwenkende Trommel für sechs Patronen |
| Energiestrahler | 20 | Pulsierende Spulen, blaue Entladung, auseinanderfahrende Schienen und Zellentausch |
| Teds Dosenöffner | 9 | Schwerer Verschluss, Dreifachsalve, sichtbares Zahnrad und drei Läufe, die nach dem Blitz weiterdrehen |

[index.html](index.html), [cabinet.css](cabinet.css) und [cabinet.js](cabinet.js) tragen die Automatenoberfläche. `logo` zeichnet den verwitterten Schriftzug. `weather` setzt die verregnete Fabrik in Bewegung. `best` zeigt den passenden Rekord und die Credits. `box` baut Kapitelwahl, Akten, Optionen, Pause, Rangliste, Ergebnis und Continue auf. `action`, `pointer`, `gamepads`, `sync`, `frame` und `draw` verbinden Eingabe, Anzeigen und Spielschleife. Die Wartezeit auf dem Titelbild startet die Vorführung.

`hud`, `reticle`, `threat`, `dossier`, `bossHud` und `subtitle` in [display.js](display.js) teilen Farben und Schrift der Menüs. Herzsymbole, Patronen und Spielerkürzel bleiben getrennt. Runde und eckige Zielmarken unterscheiden die Personen auch ohne Farbe. Im Hochformat rücken die Bossinformationen zwischen die sicheren Ränder. Auf Touchgeräten bleiben Impuls und Nachladen über eigene Tasten erreichbar. Archiv und Bossakte verwenden orthografische Aufnahmen der tatsächlichen 3D-Modelle über `photo` und `portrait`.

## Weitere Einstiegspunkte

- [casebook.js](casebook.js) enthält `guns`, `species`, `chapters`, `route`, `boss` und `endings`. In `wave` trennt ein Schrägstrich zwei Gruppen.
- [director.js](director.js) verknüpft `railFor`, `loadRoom`, `depart`, `pointCamera`, `entryFor`, `spawn`, `nextWave`, `enemy`, `resolve`, `checkpoint`, `revive`, `nextAttract` und `report`.
- [creatures.js](creatures.js) verwaltet `make`, `pose`, `react`, `floor`, `impact`, `particles`, `remove` und `clear`. [anatomy.js](anatomy.js) enthält `biped`, `beast`, `wings`, `parasite`, `machine`, `colony` und `bossParts`.
- [bosses.js](bosses.js) führt `create`, `reveal`, `setPhase`, `bossCycle`, `bossAI`, `device` und `hitBoss` aus. Phasengrenzen lassen sich auch mit einer ganzen Schrotladung nicht überspringen.
- [local-face.js](local-face.js) enthält die lokale Kopie von `assets/cast/ted.webp` für Three.js beim Dateistart. Über HTTP wird das gemeinsame Bild direkt geladen.
- Der [Katalogeintrag](../index.html#spiele) behält `data-game="house-of-the-ted"`, Kategorie und Spieladresse bei.

## Stand und Herkunft

Der Remaster basiert auf `origin/main` mit dem Stand `5de3bbc9f57d67e26698f03d199b53dc7e38dbb2`. Die japanischen Lichtpistolenautomaten der Jahre 1996 bis 2004 dienten als gestalterische Referenz. Das Spiel hat eigene Karten, Gegner, Anzeigen, Musik und Kamerafahrten und bezieht zur Laufzeit keine externen Dateien.

- Der Renderer stammt aus `assets/cast/three.min.js`. Die Porträts zeigen die vier vorhandenen Figuren. `last-boarding/general.js` animiert General Ted über `createGeneralTed`.
- `last-boarding/foley.js` liefert Schüsse und Mechanik über `boardingFoley`. Der Rauch verwendet `boardingResidue.smoke` aus `last-boarding/effects96.js`. Umgebungsgeräusche nutzen `assets/audio/scene.js`, `clips.js` und die [dortigen Quellenangaben](../assets/audio/CREDITS.txt).
- Die Dialoge verwenden die lokalen Windows-Stimmen Stefan, Hedda, Katja und Karsten. Das sind synthetische Stimmen. Die Schlüssel in `House.voices` sind die vollständigen Funkzeilen inklusive Sprecherkennung. Jede Zeile enthält die Abspieldauer und die MP3-Daten. Die Schriftarten Barlow Condensed, Jersey 10 und DM Sans liegen mit ihren Lizenzen in `assets/fonts/`.
- Das integrierte Imagegen-Werkzeug lieferte das [Titelmotiv](factory.webp), die überarbeitete Illustration für das [Cover in 1600 × 900](../assets/thumbnails/house-of-the-ted.webp) und die [Katalogfassung in 720 × 405](../assets/thumbnails/720/house-of-the-ted.webp). Für das alte Titelbild des Katalogs dienten die drei Originalporträts als Grundlage. Auf dem aktuellen Motiv ersetzt ein Infizierter den alten Automaten.
- Zwei neue Texturbögen liefern 16 Materialflächen sowie vier Gesichter erwachsener Infizierter. [surfaces.js](surfaces.js) enthält die mit Sharp getrennten und als WebP eingebetteten Felder zu 256 × 256 Pixeln. [Bildanweisungen und Verarbeitung](art-prompts.txt) nennen die ursprüngliche Fassung vom 17. Dezember und die Änderungen vom 18. Dezember getrennt. Modellierung, Gelenke, Bewegungen, Waffen, Logo und Anzeigen entstehen im Code.

## Prüfung am 18.12.2026

Der [Browsertest](../tests/house-of-the-ted.browser.py) benötigt Python, Playwright und lokal installiertes Chrome. Im Stammverzeichnis des Repositorys ausführen. Die Umgebungsvariable ist optional und aktiviert die Bildausgabe.

```powershell
$env:HOUSE_SHOTS = Join-Path $env:TEMP 'house-of-the-ted-bilder'
python -X utf8 tests/house-of-the-ted.browser.py
```

Der lokale HTTP-Testserver bündelt weitere Anfragen über dieselbe Verbindung und lässt bis zu 64 Verbindungsanfragen in der Warteschlange zu. Fehlende Skripte werden mit ihrer URL gemeldet. Nur `?test` legt `window.cabinet` und `inspectRoom` offen. `remaster` isoliert nacheinander jeden Gegner in einem vorgesehenen Raum. `weapon_checks` prüft Griff, Mündung und bewegliche Teile nach Mausbewegung, Schuss, Rückkehr und Nachladen. Die Schussprüfung projiziert die Geometrie und ruft die echte Trefferabfrage auf. `pilot` spielt die Wege separat mit den regulären Schuss- und Nachladefunktionen. Die reproduzierbaren Durchläufe verwenden Zeitschritte bis 50 ms. Am Schluss läuft die unveränderte Animationsschleife in einem eigenen Browserfenster.

**Bestanden in Chrome 159.0.8154.108**

- 26 Bewegungsprofile, 2’491 Messzeitpunkte während der Bewegungen, 1’594 Kontaktmessungen und 26 über den Trefferstrahl erreichbare Schwachstellen. Die Kontakttoleranz liegt bei 0,035 Spielmetern. Einzelprüfungen für Kopf, Schulter, Rumpf, Bein, Sturz, Entfernen, zwei Pistolenschlitten, Hülsenauswurf und Schadenssperre beim Schwenk.
- Drei vollständige Storywege mit je 37 Halten, zusammen alle 49 Schauplätze, alle drei Enden und zusätzliche Prüfungen beider Wasserstände für jedes Ende. Sechs erfolgreiche Rettungen, sechs Wegführer, sechs Akten und sechs Schalter auf dem Rettungsweg. Der Ausweichweg gelingt mit der Dienstpistole.
- Sechs Bossauftritte, synchronisierte Angriffssignale, Zusammenbrüche und alle 18 Phasen. Pfannenschutz, Geschosse, Bandstopp, erneutes Einfrieren, Untertauchen, Plattenwechsel und Öffnung des Schlunds sind zusätzlich einzeln geprüft.
- Alle sieben Waffen mit beiden Zielachsen, Hochschlag und Rückkehr, festem Ursprung der Schussspur, getrennten Schlitten und vier Pistolen im Koop. Ein echter Mausklick direkt nach dem Schwenk trifft den Körper. Das Nachladen schliesst bei jedem Modell mit der richtigen Kapazität ab.
- 32 Archivkarten, zwei Werksdurchsagen und alle 116 dekodierten Sprachclips. Boss-Rush auf Albtraum zu zweit, eigene Wertung, später Beitritt, zwei simulierte Gamepads, getrennte Schüsse und Nachladen, Wiederholung, Countdown und zehn Wiederholungen in der Kampagne.
- Katalogeinstieg, lokaler HTTP-Server mit und ohne `/spasswebsite/`, direkter Dateistart, keine externen Anfragen beim geprüften Unterpfadstart, bisherige Optionen, ältere Highscores und Freischaltungen für `bun` und `Ω–00`. Maus, Touch, Drehung, CRT-Bild, Pause und Vorführung.
- Die Sichtprüfung umfasste vorab acht Aufnahmen der bisherigen Fassung. Der neue Lauf schreibt 338 Einzelbilder. Darunter sind 32 Modellporträts, 49 Raumansichten, sechs Bewegungsstufen je regulärem Gegner, sechs Stationen je Boss, je sechs Bilder zu vier Trefferzonen, 26 Waffenbilder und 15 Aufnahmen zu Menüs, Spiel und Geräten. Die Dateien stehen in `HOUSE_SHOTS`.
- Die Bildkontrolle der Waffen führte zur sichtbaren Magazinübergabe, zur festen Schussposition am Laufbündel und zur Platzierung der Funksprüche zwischen den Punkteständen im breiten Bild. Bei Bossen und laufenden Rettungen bleibt der Platz für den Status reserviert.
- Die Bildkontrolle führte unter anderem zur Freilegung des Brustziels beim Flügelparasiten, zur Korrektur der Kanalabzweigung, zu unterschiedlichen Durchgängen, detaillierteren Körpern in Eis und Tanks und zur Trennung von Bossbalken und Pausentaste. Die fest verbauten Bosse brechen jetzt an ihren Gelenken zusammen. Der Test kontrolliert die Bodenlage der Maschine und der Mutterkultur sowie die Tauchtiefe der Kanalbestie. Die Kapitelwertung wartet das Ende der Sturzbewegung ab.

**Messgrenzen**

Die Kameraabstände beziehen sich auf Stichproben an den im Test erfassten Begrenzungsboxen. Beim Rettungsweg lag der kleinste Abstand bei 0,48 Spielmetern. Die Mobilmessung ergab 150 Bilder in 2,509 Sekunden (59,8 Bilder pro Sekunde) bei 382 × 827 Renderpixeln. Gezählt werden vollständig gezeichnete Spielbilder in `cabinet.js`. Der letzte erfasste Frame hatte 324 Zeichenaufrufe über alle Renderdurchgänge. Touch, Hoch- und Querformat sowie Gamepads wurden im Desktop-Browser emuliert. Physische Geräte, weitere Browser und eine Veröffentlichung auf GitHub Pages wurden nicht geprüft.
