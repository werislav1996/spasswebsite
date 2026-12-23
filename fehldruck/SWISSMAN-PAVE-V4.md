# Tiefschlag · Die Bugstation in V4

Lokale Prüfung vom 23. Dezember 2026. Vergleichsbasis ist `43e11465a6bd616470c1a4c8bf4fcb8151ade80f`, der Stand aus PR #37. Die Varianten des Pave Low sind fiktive Spielausrüstung. Diese Bewaffnung gehört ausschliesslich zu Martins Bugplatz in `swiss06`. Für Flugplan, Türlafette und AC-130 gilt weiterhin die [Beschreibung der Lufteinsätze](SWISSMAN-LUFTEINSAETZE.md).

## Spielen

Die erste Türphase endet bei 80 s. Nach dem Gang durch die Kabine übernimmst du bei 83,4 s den Bugplatz. Bei 183,4 s geht es zurück, bei 186,8 s bist du wieder an der rechten Tür. Die Maschine setzt bei 252 s auf. Lass die Abzüge beim Wechsel kurz los. An der Tür wechselt die Raketentaste wieder zwischen Minigun und Sprengladung.

| Aktion | Maus und Tastatur | Gamepad | Touch |
| --- | --- | --- | --- |
| Beide Miniguns | Linke Maustaste halten | RT | Feuertaste halten und zum Zielen ziehen |
| Zoom | Rechte Maustaste | LT | Zoomfeld |
| Rakete oder Salve | B | RB | Raketentaste |
| FREI oder LOCK | H | Y | Modusfeld links in der Anzeige |
| Vorzeitig nachladen | R | X | Vorratsanzeige antippen |
| Seitlich versetzen | A und D | Linker Stick | Querregler |

Die gelbe Raute zeigt die aktuelle Schussrichtung des nächsten freien Behälters. Die Klammern am Fadenkreuz zeigen die beiden MG-Achsen. Der Pfeil bei L oder R und das gelbe Segment markieren den nächsten Behälter und seine Kammer. Bei blockierten Behältern erscheint **⊘ BLOCKIERT**. Der Querbalken weiter unten zeigt die seitliche Versetzung.

- **FREI** beginnt mit einem direkten Schuss. Halten startet weitere Raketen nach 0,20, 0,35 und 0,50 s. Du kannst das Visier währenddessen bewegen. Nach der vierten Rakete gelten 0,45 s Pause und ein neuer Druck. Der Mindestabstand für Einzelschüsse beträgt 0,15 s.
- **LOCK** benötigt ungefähr 0,55 s Sicht auf einen feindlichen Fahrzeugkörper. Das Visier schliesst sich und der Bestätigungston erklingt einmal. Bei **◇ KEIN LOCK** bleibt der Abzug gesperrt. Die nächste Rakete verfolgt das erfasste Fahrzeug. Hältst du weiter, kann nach 0,30 s eine zweite folgen. Ein Hindernis unterbricht die Freigabe sofort. Nach höchstens 0,20 s endet auch die Zuordnung des verdeckten Ziels.
- **Vorrat** besteht aus vier Kammern pro Seite und 24 Reserveschüssen. Sind beide Seiten leer, beginnt die 3,2 s lange Nachladung automatisch. Du kannst früher laden. Die tatsächliche Fehlmenge wird einmal beim Abschluss abgebucht, die leerere Seite zuerst. Zielen, Lenken und die MGs bleiben verfügbar. Nach dem Laden muss der Raketenabzug neu gedrückt werden.
- **Hitze** wird je Seite angezeigt. Ein kaltes Bündel erreicht den ersten Schuss nach 0,175 bzw. 0,200 s. Beide schiessen danach je 20-mal pro Sekunde. Loslassen beendet die Schüsse sofort. Die Läufe drehen bis zu 0,48 s nach. Bei Überhitzung bleiben die Raketen verfügbar.

## Technische Zuordnung

| Suchanker | Verantwortung und Grenzen |
| --- | --- |
| `controls.js → timeline`, `leitstand.js → poll/merge`, `fokus.js → impulses`, `main.js → bugAbbruch` | Geräteflanke und Haltezustand, Zwischentakte im Fokus, erneute Freigabe nach Unterbrechung. `aktionen.js → amBug` grenzt H/R und Y/X ein. |
| `swiss-pave-waffen.js → steuerung, bugFeuer, miniguns, raketenAchse, paveUhren` | Getrennte Antriebe, Sperren, Takt, Seitenwahl, Ladezeit und Mündungsprüfung. Ausstehende Folgeschüsse leben in einer WeakMap und werden nie gespeichert. |
| `swiss-buginstrumente.js → bugTafel, bugTasten, bugZiel`, `swiss-cockpit.js → bugvisier` | Zeichnung und berührbare Schaltflächen benutzen dieselben CSS-Pixel. Die Anzeige liest den tatsächlichen Waffenstand. |
| `swiss-pave-rakete.js → erfassen, lenken, raketenflug, seeKontakt` | Erstkontakt auf einem sichtbaren Karosserieteil, feste Ziel-ID, Beschleunigung von 65 auf 212 m/s über 0,70 s. Kursänderung höchstens 1,35 rad/s, Teilstücke bis 1/30 s. Abbruch bei Sichtverlust, maximale Flugstrecke 1 350 m. |
| `swiss-fahrt.js → flugzeit, einschlag`, `swiss-seeprofil.js → imSee` | Zuerst Rumpf, feste Geometrie und Deckung, dann Wasserhöhe −0,019 m am See. Ein regulärer Treffer pro Projektil. Der MG-Grundschaden beträgt 33 statt 78 pro Treffer, die Rakete 315 bei 5,5 m Radius. Der Tür- und AC-Pfad bleibt getrennt. |
| `swiss-pave-kabine.js → stutzen`, `swiss-pave-bild.js`, `fx.js`, `audio.js → paveton, bugAntrieb` | Je sechs rotierende Läufe, feste Aufhängungen, Befüllung, Raketen, Nachwirkung und Ton. Die Schussnummer verbindet Flugkörper und Schweif. Zwei MG-Motoren und höchstens vier räumliche Triebwerksschleifen. |
| `swiss-lauf.js → lesen`, `swiss-pave-waffen.js → ladePave`, `swiss-pave-pruefung.js → pruefePaveSchuss` | V3 vor der Übernahme prüfen. Die Route bleibt Version 3. Nur die Waffen erhalten Version 4. Belegte Kammern, Hülle, Sitz und alte gerade Geschosse bleiben erhalten. 24 Reserveschüsse kommen genau einmal hinzu. Ein neuer Ladevorgang prüft Ziel und Sicht erneut. |

Für 1 350 m bei 868 m/s und 20 Schuss/s genügen 32 gleichzeitig fliegende MG-Geschosse je Seite. In die höchstens 6,62 s einer Rakete passen zwei Achtladungen. Selbst sieben minimale Schussabstände plus Nachladen benötigen 4,25 s. Acht zusätzliche Plätze decken Übergänge und alte Schüsse ab. Die Grenze von 88 gilt nur für V4. Die bisherigen Grenzen für alte Pave-Stände und AC bleiben bei 42 und 64. Im Fokus läuft die Flugzeit unabhängig von der langsameren Waffenzeit.

## Abnahme der Waffen

Die folgenden Pfade beginnen beim lokalen Vergleichsordner neben `Abnahme.html`. Kampagnen- und Kampffahrten verwenden die aktive Simulation mit 120 Takten/s. Für gezielt hergestellte Grenzfälle stehen Ausgangslage und Ablauf in `kern/Abnahme.md` und `modell/Abnahme.md`. Die WebM-Dateien sind stumme Bildaufzeichnungen. Die Tonmessung erfolgte separat am Web-Audio-Ausgang.

| Fall | Beobachtung | Nachweis |
| --- | --- | --- |
| W1 | Beide Übergänge mit gehaltenen Eingaben ohne fremden Schuss, Handwaffe und Magazin unverändert. Abbruch auch bei Tab-Fokusverlust, Fingerabbruch und Trennung des Pads. | `eingaben/desktop-hin.webm`, `eingaben/touch-zurueck.webm`, `Eingabefelder/` |
| W2 | Vier Starts links, rechts, links, rechts in den Takten 0, 24, 42, 60. Nach einem Druck 4/8 mit 24 Reserve. Nach dem zweiten und der automatischen Ladung 8/8 mit 16. Halten löste keine neue Salve aus. | `kern/w23689.json` |
| W3 | Teilnachladung von 5/8 auf 8/8 mit 21 Reserve. Restvorrat, letzter Start, Einzelseite, leere und beidseitig gesperrte Behälter gesondert geprüft. Bei beidseitiger Sperre blieb der Startzähler stehen. | `tests/swiss-pave-vier.mjs` und `kern/w23689.json` |
| W4 | Bei gleicher Peilung ging FREI am fahrenden Boot vorbei. LOCK traf boot4. Bei Boot und Heli liess sich die Erfassung abbrechen. Die gezielten Sichtproben hinter Kap, Dach, Kran und Fähre unterbanden die Erfassung. Ein seitlich sichtbarer Rumpf blieb erfassbar. | `modell/w4-frei-60/`, `modell/w4-lock-60/`, `kern/w4-sicht.json` |
| W5 | Nr. 274 traf den Transportheli, Nr. 275 den Radpanzer. Die zweite Spur blieb zugeordnet. Start bei 183,383 s und Wasserkontakt bei 184,400 s nach dem Wechsel. Eigene Aufnahmen für Fels, Dach und Wasser. | `modell/w5-zwei-60/` und `modell/w5-wechsel-30/` |
| W6 | Bei 30, 60 und 120 gerenderten Bildern/s je Seite 57 Schüsse nach 3 s und 107 nach 6 s. Kühlung ab 5,475 bzw. 5,500 s. Ein Nachtest über zehn Sekunden zeigte nach der Korrektur keine gleichzeitig belegten Schusstakte mehr. | `modell/W6-Kadenz120/`, `modell/W6-vorne-30-Korrektur/`, `modell/W6-Wasser-60/` |
| W7 | Maus, Tastatur, emuliertes Gamepad und Touch mit 844 × 390 in beiden Belegungen sowie 667 × 320. Versatz, Zoom, MGs und Raketen gleichzeitig, danach MGs während des Ladens. 41 MG-Schüsse und vier Raketen im Tonfenster stimmen seitenrichtig mit den Ereignissen überein. | `eingaben/klang.json`, `Eingabefelder/` |
| W8 | Halber Lock, zweiter Start, Kurve, letzter Ladetakt, wieder gefüllte Kammer mit Rakete in der Luft, Hitze und Sitzwechsel liessen sich laden. Manipulierte IDs, Ursprung, Reserve, Kammern, Flug und Nummern wurden abgewiesen. Alte V3-Rakete Nr. 284 traf einmal, der Lauf ging bis zum Bericht. | `kern/v3-rakete.json`, `kern/w8-fokus.json`, `kern/Abnahme.md` |
| W9 | Über dem See maximal 71 Flugobjekte. Drei erneute Ladevorgänge ergaben jeweils acht Schweife ohne neue Starttöne. Nach acht weiteren Spielsekunden keine Schweife oder Waffenschleifen. Geometrien und Texturen blieben in dieser Probe bei 1 523 und 19. | `modell/W9-60/neustart.json` und `modell/W9-live/echtzeit.json` |
| W10 | Drei normale Flüge, frühe Treffer, schwaches und ausbleibendes Feuer führten über beide Wege zum Bericht. Eine neu geöffnete Kampagne startete Kapitel 07. boot3 und R2 setzten alle fünf Insassen ab. Bei R2 verliess der letzte während Martins Ausstieg die Fähre. Weisser Tod und alle drei AC-Optiken separat geprüft. | `pave/`, `ac/`, `kern/w10-weiter.json`, `kern/w10-boote.json` |


## Kampfangebot und Spielverlauf

`tests/swiss-luftfenster.mjs → fensterAuswerten` wertet alle 100 ms aus, ob sich ein sichtbares Ziel über mindestens eine Achse rechtzeitig erreichen lässt. Die Kampfspanne reicht vom ersten bis zum letzten verwertbaren Kontakt ohne Kabinenwechsel. Sie enthält auch die Lücken. Die Prozentangabe ist der Anteil der Takte mit mindestens einem nutzbaren Ziel. Die sechs Flüge umfassten je 30 240 Takte mit Gegner-KI, zuzüglich Einstieg und Fussweg.

| Fahrt | Weg | Bugschüsse | Raketen | Kampfspanne | Kontakt | Längste Lücke |
| --- | --- | --- | --- | --- | --- | --- |
| Normal 1 | Werkstatt | 655 | 32 | 240,5 s | 93,2 % | 4,6 s |
| Normal 2 | Unterführung | 460 | 30 | 240,5 s | 93,0 % | 4,6 s |
| Normal 3 | Werkstatt | 746 | 32 | 240,5 s | 96,1 % | 4,4 s |
| Frühe Treffer | Unterführung | 184 | 20 | 240,5 s | 83,2 % | 11,5 s |
| Schwach | Werkstatt | 800 | 32 | 240,5 s | 98,6 % | 3,4 s |
| Passiv | Werkstatt | 0 | 0 | 240,5 s | 98,6 % | 3,4 s |

Die frühe Räumung lässt ab 9,6 s eine Pause von 8,4 s und ab 122,5 s die längste Pause von 11,5 s. Die normalen Fahrten liegen im Median bei 240,5 s Kampfspanne. Im neuen AC-Normallauf waren es 248,0 s mit allen drei Optiken und Übergang zu `swiss11`. Diese Werte stammen aus den neuen Protokollen. Die älteren V3-Werte dienen dem Vergleich. Die Fahrpläne, Gegner und Aufgaben wurden beibehalten.

## Bildprüfung

B1 verwendet dieselben Eingaben, Zeitmarken und Ansichten in beiden Fassungen. `original-vorher` und `original-nachher` umfassen je 4 854 Bilder ab der ersten Hafenrunde mit durchgehendem Fussweg von Sekunde 257 bis 355,767. `unten-*` ergänzt 1 170 Bilder vom zweiten Weg, `blick-*` den gesonderten Rückblick zur Wasserlinie. `anflug-*` zeigt den letzten Werftanflug nochmals mit der abschliessenden HUD-Anordnung. In der ersten durchgehenden Prüfserie war ein Geräuschhinweis teilweise verdeckt. Die korrigierte Anzeige ist in den Kurzfilmen und unter `Eingabefelder` zu sehen. Die beiden Vergleichsfilme zeigen die alte Fassung links und die lokale V4 rechts.

### Ursachen und kontrollierte Gegenproben

- **Tiefenbereich**. `main.js` übernahm nach dem Ausstieg die Ferngrenze der vorherigen Kamera, zum Beispiel 1 150 m vom Ausstieg oder 3 100 m beim Wiederaufruf einer Flugkarte. `swiss-sicht.js → sichtbereich` setzt vor der Projektion den Bereich der aktuellen Kamera. Tiefschlag zu Fuss verwendet 0,048 bis 2 400 m. Im Gang und an der Tür beginnt die Projektion bei 0,16 m, am Bug bei 0,30 m. Ein- und Ausstieg bleiben bei 0,048 m. Die freie AC-Optik und die Drohne verwenden 0,65 m. Ein Zwischenversuch mit 2 m hätte Teile beim ersten AC-Schuss abgeschnitten. Die nächste beobachtete Geometrie lag dort bei 0,866 m.
- **Deck und Markierungen**. `swiss-seehaefen.js → seehaefen, hafenbild` erzeugte 33 exakte Dachduplikate. Der Test fand 32 überlappende Rechteckpaare in den 18 Bodenfeldern. Gleichzeitig konkurrierten die Trottoirs, Decks, Strassen und Farbstriche um Tiefenwerte. Die Dachstreben entstehen jetzt einmal je Dach. Das entfernt redundante Geometrie, die allein noch kein sichtbares Flackern beweist. `swiss-kaibelag.js → felder, druckbild` zerlegt den Umriss ohne Flächenüberschneidung. Beton, Asphalt, Landefelder und Farbe werden je Ausschnitt einmal gezeichnet, mit Mipmaps und vierfacher anisotroper Filterung. `swiss-welt.js → boden` und `swiss-strassenbild.js` überspringen nur diese ausdrücklich gekennzeichneten Flächen. Die Prüfung deckt alle ursprünglichen 18 Felder vollständig ab. Kollisionen, Rampen und Laufhöhen bleiben erhalten.
- **See**. `swiss-vierwaldstaettersee.js → wasser, reflex` hatte eine harte Umschaltung der Spiegelung bei `blick.z = 0`. Jetzt werden die beiden Beiträge stetig überblendet. Die projizierte Pixelgrösse begrenzt Wellen und hochfrequentes Rauschen. Bei 157 s sank der mittlere maximale RGB-Schritt über die Trennlinie in 331 Wasserzeilen von 7,83 auf 0,60 Stufen, bei 198 s in 66 Zeilen von 11,29 auf 0,42. Die Zahl deutlich veränderter Wasserpixel nach 1/30 s bei feststehender Kamera lag bei 157 s bei 246 und 133. Das ist ein eigener Zeittest mit weiterhin animiertem Wasser, Abwind und Kielwasser.
- **Sichtbarkeit**. `swiss-welt.js → abschnitte` benutzt die tatsächliche Weltkamera. Die optische Umschaltung im Wärmebild ist mit der Projektion synchronisiert. Die Gegenprobe mit ausgeschalteter Distanzumschaltung hatte höchstens zwei deutliche Pixelabweichungen, ebenso die Wiederholung bei gleichem Zustand. Die Schichtproben zu Scheiben, Licht, Rauch und Niederschlag isolierten keinen weiteren flächigen Sprung. Es gibt keine globale Änderung des Tiefenverfahrens, der Kantenglättung oder der Sichtweite zur Fehlerkaschierung.

B2 prüft die unveränderte Szene bei 1 152 × 648 mit normalen Farben, Materialkennung und Tiefenbild. Bei festem Blick und identischer Zeit wurde die aktive Nahgrenze um 0,5208 % verändert. Der Vergleich zählt wechselnde Pixel im Materialdurchgang. Die identische Wiederholung ohne Änderung ergab in der Farbdarstellung höchstens ein Pixel mit mindestens acht Stufen Differenz. Die Zahlen zur Tiefenempfindlichkeit sind keine Zählung flackernder Bildpunkte im laufenden Spiel.

| Sicht | V3 | V4 | V4 mit alter Nahgrenze |
| --- | --- | --- | --- |
| Erster Kai bei 101 s, 64° | 7 229 | 296 | 2 627 |
| Erster Kai bei 101 s, 35° | 17 025 | 263 | 3 089 |
| Werft bei 178 s, 64° | 38 906 | 270 | 1 631 |
| Werft bei 178 s, 35° | 73 405 | 169 | 2 598 |

Bei 178 s liegen die Blickpunkte bei (2175, 0, 347), am ersten Kai bei (1160, 0, 223). Die Materialergebnisse dieser vier Ansichten waren bei regulärer und reduzierter Detailstufe gleich. `tests/swiss-bildwert.py` projiziert bei 25 mm Kameraversatz dieselben Weltpunkte auf beide Bilder. Auf der Fläche um das H der zweiten Werft sank der Anteil über zwölf RGB-Stufen bei 64° von 9,30 % auf 0,00 %, im Strassenfenster von 11,32 % auf 7,05 %, am Dach von 1,91 % auf 1,51 %. In diesen Messfenstern liegen auch Silhouetten vor der jeweiligen Bezugsebene. Reständerungen sind nicht durchgehend Materialwechsel. An der Werkbank bei 301 s blieb die Empfindlichkeit der Nahgrenzenprobe mit 815 und 828 Pixeln vergleichbar. Dort liess sich kein entsprechender grossflächiger Belagfehler isolieren. Feine Konturen und Muster bleiben sichtbar.

B3 und B4 umfassen je Fassung 96 bewegte Vergleiche, darunter drei Hauptstrecken je Kapitel. `kampagne/Abnahme.md` ordnet alle 39 Startpunkte, Blickrichtungen, Kamerawinkel und Zeitmarken zu. In der Reihenfolge aus `swiss-reihenfolge.js` wurden Der erste Schuss, Ground Zero, Feindliche Übernahme, Stille Nacht, Die letzte Brücke, Tiefschlag, Teufelsbrücke, Adlerauge, Réduit, Weisser Tod, Schwarzer Himmel, Stahlgewitter und Eidgenosse geprüft. Adlerauge ist intern `swiss13`, Schwarzer Himmel `swiss10`. An der Werkbucht in der 5°-AC-Optik sank die separate 960 × 540-Farbprobe bei 153 s von 33 336 auf 270 auffällige Pixel. Die 108 zusätzlichen Anschlag- und Zoomproben ergaben keine verletzte Nahgrenze. Für die übrigen Orte konnte kein weiterer zusammenhängender Fehler nachgewiesen werden.

### B5 · Bildzeiten und Grenzen

Windows und Headless Chrome 159 mit WebGL 2 über ANGLE, D3D11 und AMD Radeon 740M. Der Standardbildpuffer hatte 24 Tiefenbits und kein Multisampling. Touch und Gamepad waren emuliert. Ein physisches Mobilgerät und weitere GPU-Treiber standen nicht zur Verfügung. Die Filme stammen aus kontrollierter Wiedergabe. Für die folgende Zeitmessung liefen echte Browserbilder, aktive KI und die aufgezeichneten Eingaben ohne Pixelrücklesen oder Codierung.

Je Fassung, Ort und Stufe liefen drei Reihen mit je 36 Aufwärmbildern und vier Spielsekunden. Der Messbeginn liegt bei 101 bzw. 173 s. Pro Zelle steht der Median der drei Mediane und der Median der drei 95. Perzentile der Bildabstände in Millisekunden. Einzelwerte und CPU-Zeiten stehen in `Tempo/Abschluss`, `Tempo/Wiederholung` und `Tempo/Kontrolle`. Die erste Orientierungsreihe unter `Tempo/bildzeiten.json` mit parallelen CPU-Prüfungen fliesst nicht ein.

| Ort | Rendergrösse | V3 Median / P95 | V4 Median / P95 |
| --- | --- | --- | --- |
| Erster Kai | 1 152 × 648 | 16,7 / 50,1 | 16,8 / 50,2 |
| Erster Kai | 806 × 453 | 16,7 / 50,0 | 16,7 / 50,0 |
| Werft | 1 152 × 648 | 16,7 / 33,4 | 16,7 / 33,4 |
| Werft | 806 × 453 | 16,7 / 33,4 | 16,7 / 33,4 |

Vor allem am ersten Kai schwanken die hohen Perzentile. Einzelne lange Bilder bleiben dort messbar. Die Prüfung erlaubt keine feste Zusage für die Bildrate anderer Geräte.

Im gesonderten W9-Lauf über die reguläre Spielschleife mit automatischer Auflösung zwischen 748 × 421 und 1 152 × 648 Pixeln lag der Median unter Feuer bei 33,3 ms und P95 bei 33,5 ms. Die höchste Zahl aktiver Einzelklänge war 33, dazu kamen bis zu 14 Schleifen der gesamten Szene. Nach dem Auslaufen waren weder Geschosse noch MG-Motoren, Raketenklänge oder Abgasinstanzen aktiv. Die Messung in `modell/Abnahme.md` führt auch Drawcalls, Partikel, Speicher, die drei erneuten Ladevorgänge und die Aufwärmphase auf.

## Nachprüfen

Die Skripte verwenden den vollständigen Checkout unter `fehldruck/`. Als Ausgabe dient ein separater beschreibbarer Ordner `VERGLEICH`. Die alten Kontrollpunkte und identischen Folgeeingaben liegen in der lokalen Belegsammlung. Die Vergleichstests benötigen den V3-Checkout, Chrome, Playwright und für die numerische Bildanalyse NumPy und OpenCV.

```text
node tests/swiss-pave.mjs --alle --spur
node tests/swiss-pave-deckung.mjs
node tests/swiss-pave-vier.mjs VERGLEICH/kern
node tests/swiss-pave-lock.mjs VERGLEICH/kern
node tests/swiss-pave-sicht.mjs VERGLEICH/kern
node tests/swiss-pave-instanz.mjs
node tests/swiss-pave-lauf.mjs VERGLEICH/pave
node tests/swiss-orbit-lauf.mjs VERGLEICH/ac normal1
node tests/swiss-luftmessung.mjs VERGLEICH/pave/06-normal1
node tests/swiss-luftmessung.mjs VERGLEICH/ac/10-normal1
node tests/swiss-luftfenster.mjs VERGLEICH/pave/06-normal1 VERGLEICH/ac/10-normal1
node tests/swiss-geometrie.mjs
node tests/swiss-welt.mjs
node tests/swiss-kaibelag.mjs
node tests/swiss-strassen.mjs 6 10
node tests/swiss-kameragrenzen.mjs
python -B tests/swiss-lufteingabe.py VERGLEICH/pave/06-normal1 VERGLEICH/eingaben
python -B tests/swiss-buggeraete.py VERGLEICH/kampf/kampf VERGLEICH/Eingabefelder
python -B tests/swiss-luftklang.py VERGLEICH/pave/06-normal1 VERGLEICH/eingaben/klang.json
python -B tests/swiss-luftfilm.py VERGLEICH/pave/06-normal1 VERGLEICH/See --film --fps 12 --boden 18
python -B tests/swiss-bildfahrt.py VERGLEICH/referenz/06-ohne VERGLEICH/original-nachher
python -B tests/swiss-bildprobe.py VERGLEICH/referenz/06-ohne VERGLEICH/messreihe-nachher --staende VERGLEICH/abschnitte
python -B tests/swiss-bildwert.py VERGLEICH VERGLEICH/Bildanalyse.json
python -B tests/swiss-bildtempo.py VERGLEICH/abschnitte V3-SPIEL VERGLEICH/Tempo
```

Für den Vergleich mit V3 bei `swiss-bildfahrt.py` und `swiss-bildprobe.py` zusätzlich `--quelle V3-SPIEL` angeben und den passenden Vorher-Ordner verwenden. Die vollständigen Aufrufe für die Kampagnenkameras, gezielten Schüsse und Modellprüfungen stehen in den drei lokalen Teilberichten.
