# Last Boarding · Waffenprofile und Schussablauf

19. Dezember 2026 · Basis [1698923](https://github.com/werislav1996/spasswebsite/commit/16989236564d6ae8945010c298b8ad1073f25c1e) · [Werkstatt](WAFFEN.md) · [Bedienung und Mission](ENTWICKLUNG.md)

## Im Training ausprobieren

In der Werkstatt beide Plätze wählen und **Training** starten. Zuerst mit der TED-AR aus der Hüfte schiessen, dann anlegen und die MINI MIEZ im Dauerfeuer dagegenhalten. Bei FÉLIN F1 und GATE-16 genügt ein kurzer Druck für die Serie. Die Zielscheiben auf den Koffern zeigen die Streuung. Die Munitionsanzeige zählt bei den Röhrenmagazinen jede eingesetzte Patrone. Während des Ladens beendet ein Druck auf Feuer die laufende Zuführung und löst nach der Rückkehr in die Schusshaltung den Schuss aus. Bei einem Wechsel bleiben bereits geladene Patronen erhalten.

## Alle 29 Profile

Die Werte sind Spielparameter aus [gear.js](gear.js) und [foley.js](foley.js). Die beiden Faktoren skalieren Rückweg und Mündungsanstieg. Die Spalte **Anlegen** enthält die Basiszeit. Ein ACOG erhöht sie um 41 ms, Aufsätze mit zusätzlicher Masse verlängern sie ebenfalls. **Mechanik** bezeichnet die Dauer des Bewegungszyklus. **Ton** ist der Grundwert der Synthese vor der Variation.

| ID | Modell | Rückweg / Anstieg | Anlegen | Mechanik | Ton | Charakter |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| 00 | TED-AR | 1,00 / 0,94 | 164 ms | 103 ms | 105 Hz | Ausgewogener Rücklauf, geringer Seitendruck |
| 01 | MIAU-7 | 0,72 / 0,66 | 122 ms | 83 ms | 151 Hz | Kurzer, federnder Impuls und rasches Anlegen |
| 02 | TED-VENTION | 1,25 / 1,11 | 213 ms | 768 ms | 83 Hz | Kammerstängel anheben, zurückziehen und verriegeln |
| 03 | BARRETTED | 1,43 / 1,29 | 251 ms | 156 ms | 63 Hz | Kräftigster Rücklauf und langsame schwere Selbstlademechanik |
| 04 | CAT-47 | 1,15 / 1,21 | 183 ms | 128 ms | 96 Hz | Deutlicher Seitendruck und längeres Ausschwingen |
| 05 | PAW-90 | 0,61 / 0,55 | 130 ms | 74 ms | 173 Hz | Ruhige kurze Folge mit Hülsenauswurf nach unten |
| 06 | TED-45 | 1,06 / 1,22 | 104 ms | 118 ms | 120 Hz | Leichter Griff, spürbarer Hochschlag und offener Schlitten bei leerem Magazin |
| 07 | GOLDEN TED | 0,93 / 0,82 | 149 ms | 96 ms | 114 Hz | Schnelles, gerades Zurückführen und helle Metallanteile |
| 08 | SAMT-9 | 0,79 / 0,92 | 111 ms | 98 ms | 157 Hz | Kurzer Schlittenweg und sanft gedämpfter Anschlag |
| 09 | DONNERPFOTE | 1,32 / 1,26 | 206 ms | 665 ms | 74 Hz | Breiter Knall und sichtbarer Weg der Stützhand am Vorderschaft |
| 10 | KATER 12 | 1,12 / 1,04 | 194 ms | 143 ms | 86 Hz | Schwerer Selbstlader mit Trommelwechsel |
| 11 | ATLAS B7 | 1,09 / 0,86 | 248 ms | 118 ms | 92 Hz | Träger, stark gedämpfter Gurtverschluss und kräftiger Auswurf |
| 12 | FELIX MAX | 1,18 / 1,05 | 259 ms | 138 ms | 81 Hz | Langsamerer Rhythmus, grosse Trommel und mehr Seitendruck |
| 13 | LYNX 3 | 0,69 / 0,51 | 136 ms | 87 ms | 142 Hz | Flacher Mündungsanstieg und hohe Dämpfung |
| 14 | DESERT EAGLE · GOLD | 1,37 / 1,41 | 158 ms | 155 ms | 72 Hz | Stärkster Hochschlag, langer Schlittenweg und markanter tiefer Ton |
| 15 | AERO-C | 0,86 / 0,79 | 155 ms | 101 ms | 115 Hz | Kontrollierte Rückstellung und milder Anschlag |
| 16 | FÉLIN F1 | 0,77 / 0,84 | 153 ms | 71 ms | 135 Hz | Drei schnelle Impulse, seitliche Bewegung und kurzes Gehäuse |
| 17 | GATE-16 | 0,89 / 0,97 | 177 ms | 84 ms | 108 Hz | Drei etwas weiter auseinanderliegende Impulse mit ruhiger Achse |
| 18 | FALKE | 1,21 / 1,16 | 195 ms | 129 ms | 85 Hz | Langsamer Einzelschlag mit deutlichem Nachschwingen |
| 19 | TATZE-21 | 0,88 / 0,75 | 146 ms | 94 ms | 123 Hz | Kurzer Weg zum Visier und Magazin hinter dem Griff |
| 20 | UMPF-45 | 0,98 / 1,03 | 144 ms | 108 ms | 127 Hz | Breiterer Anschlag und stärkerer Hochschlag als bei der MIAU-7 |
| 21 | MINI MIEZ | 0,64 / 0,89 | 99 ms | 65 ms | 186 Hz | Kürzester Zyklus, schnelle Rückstellung und seitlich lebhafte Serie |
| 22 | WACHT-2K | 1,08 / 0,88 | 224 ms | 141 ms | 94 Hz | Stark gedämpfter Rücklauf und ruhige schwere Auflage |
| 23 | MOND-21 | 1,02 / 1,07 | 192 ms | 124 ms | 98 Hz | Rhythmisches Einzelfeuer mit mittlerer Rückstellung |
| 24 | AUGE H | 0,91 / 0,78 | 202 ms | 109 ms | 106 Hz | Geringe Laufbewegung und kurze Rückstellung für ein MG |
| 25 | MOGGI 4 | 1,03 / 0,93 | 237 ms | 105 ms | 89 Hz | Schnelle Gurtfolge mit kräftigem Auswurf und Gurttasche |
| 26 | MURR-14 | 1,16 / 1,14 | 181 ms | 134 ms | 79 Hz | Selbstladende Flinte mit einzeln nachfüllbarem Rohr |
| 27 | WESTERN 87 | 1,26 / 1,36 | 174 ms | 721 ms | 68 Hz | Unterhebel, nachfolgende Abzugshand und kräftiges Ausschwingen |
| 28 | GLÖCKLI | 0,71 / 0,93 | 108 ms | 76 ms | 169 Hz | Schneller Automatikschlitten mit leichtem seitlichem Versatz |

## Was die Eingabe auslöst

- [mission.js](mission.js) sammelt in `syncTrigger` die aktiven Zeiger und das Gamepad. `pressTrigger` verarbeitet eine freie Auslösung sofort. Vorher teilten sich alle kurzen Eingaben ein einziges Flag. Jetzt bleiben für Einzelfeuer bis zu zwei weitere Auslösungen und für Dreierserien eine weitere Serie vorgemerkt. Repetierer, Pumpgun und Unterhebel nehmen den nächsten Druck in den letzten 180 ms des Zyklus an. Beim automatischen Feuer gilt nach der ersten Auslösung nur der gehaltene Zustand. Ein Druck und Loslassen innerhalb der Sperrzeit löst keinen späteren Schuss aus.
- In `step` ging bisher die Zeit nach Ablauf des Cooldowns verloren. Nun zieht `commitShot` den Überschuss des aktuellen Schritts vom nächsten Intervall ab. Ein Simulationsschritt dauert höchstens 20 ms, ein einzelnes Bild verarbeitet höchstens 65 ms. Dadurch bleibt auch nach einer längeren Blockade die Zahl der nachgeholten Auslösungen begrenzt. Eine angebrochene Dreierserie hat Vorrang vor Nachladen und Wechsel. Ein leeres Magazin beendet sie.
- `fire` vergibt eine laufende ID für jede verbrauchte Patrone. `commitShot` verteilt Zeitpunkt, Modell, Zielzustand, Rückstoss, Streuung und Magazinstatus synchron. Die Animation kopiert die benötigten Werte in 16 Plätze. `tracePellet` wertet alle Geschosse gegen dieselbe Kamerapose aus. Mehrere Schrotkugeln ergeben pro getroffener Figur eine Reaktion und pro Schuss höchstens eine Trefferbestätigung. [training.js](training.js) verwendet denselben Ablauf und speichert die letzten 45 Trefferpunkte.
- [ballistics.js](ballistics.js) liefert mit `dispersion` und `envelope` die Streuung und bei Schrot zusätzlich den äusseren Ring. [feedback.js](feedback.js) projiziert diesen Radius mit dem Sichtfeld und der Fensterhöhe ins Fadenkreuz. Die Anzeige ist auf 3 bis 64 CSS-Pixel begrenzt. Die rote Kopfbestätigung hat Vorrang vor der goldenen Abschlussmeldung. Schaden, Distanzabfall, Schrotzahl, Grundintervalle, Kapazitäten, IDs und Speicherformat bleiben erhalten.

## Bewegung, Nachladen und Ton

- [foundry.js](foundry.js) liefert die beweglichen Teile und den Auswurfpunkt `port`. [view.js](view.js) legt in `response` die gedämpften Rückwärts-, Aufwärts- und Seitwärtsbewegungen jedes Schusses übereinander. `strokeAt` und `data.animate` bewegen Verschluss und Gelenke. [outlines.js](outlines.js) enthält die neu projizierten Konturen. Bei voller Vergrösserung kann das Zielfernrohr die Waffenansicht wie bisher ersetzen.
- [effects96.js](effects96.js) verarbeitet die Zündungen in `boardingPlume` und die Auswürfe in `boardingSpent`. Ein gemeinsamer kurzer Lichtschein, bis zu acht Rauchspuren, 20 Hülsen und drei fallende Magazine bleiben begrenzt. Niedrige Qualität reduziert die Spuren und lässt die Hülsen weg. Reduzierte Bewegung unterdrückt unter anderem Blitz und Auswurf.
- Die Werkstatt und das Spiel verwenden `boardingKit.reloadSpan`, `reloadSounds`, `tubeExchange` und `manualCues`. Das Magazin rastet bei 65 % ein. Bei leerem Magazin folgen eine eigene Verschlussbewegung und der Ton bei 83 %. Jede tatsächlich zugeführte Patrone wird separat gutgeschrieben und gegebenenfalls der Reserve belastet. Die ersten drei Patronen passen in die bisherige Dauer, jede weitere verlängert den Vorgang um 240 ms. Die KATER 12 wechselt ihre Trommel.
- [foley.js](foley.js) erzeugt die Klänge lokal. `voices` und `takes` steuern je sechs offene und gedämpfte Varianten sowie den leeren Pistolenschlitten. `weaponAssets` teilt die Audiopuffer pro AudioContext. `weaponMixer.reserve` gibt eigenen Schüssen Vorrang vor Nachhall und gegnerischen Quellen auf 24 Plätzen. Die Räume sind Terminal, enger Innenraum, Tower, Brücke, Halle, Vorfeld und Kabine. Die gemeinsam genutzte Zweiparameter-Fassung der Audiobank bleibt getrennt.
- [soundtrack.js](soundtrack.js) führt Umgebung, Effektton, Musik und Treffer am Ausgang `master` zusammen. [radio.js](radio.js) leitet auch den Funk dorthin. Die Kennlinie `ceiling` lässt normale Pegel unverändert und rundet Spitzen ab. [index.html](index.html) lädt die geänderten Skripte mit `v=17`.

## Prüfung und Reproduktion

Die folgenden Befehle laufen im Repository-Stamm. Die Browserprüfungen benötigen Python mit Playwright und lokal installiertem Chrome oder Firefox. Die Teststeuerung wird nur in der Antwort des lokalen Testservers ergänzt. Im veröffentlichten Spiel gibt es dafür keinen eigenen Zugang.

| Prüfung | Ergebnis auf Windows |
| --- | --- |
| `node --test --test-isolation=none tests/last-boarding*.test.cjs` | 133 bestanden, keine übersprungen. Enthalten sind 5’632 Modellkombinationen, 29 × 4 Visierachsen, überlagerte Impulse, Hülsenpositionen, Freischaltungen, Speicherstände, Lademechanik und 348 offene bzw. gedämpfte Klangvarianten. |
| `python -X utf8 tests/last-boarding-cadence.py` | Chrome 159, 844 × 390 mit Touch-Emulation. Je 29 Waffen × Hüfte und Visier × offen und gedämpft × 30, 60 und 120 simulierte Bilder/s. 348 Magazine mit insgesamt 8’304 Schüssen. Alle Zähler für Munitionsverbrauch, Schussklang, Animation, Zündung, Hülse, Rückstoss, Streuung und Auswertung stimmten überein. Geprüft wurden auch schnelle Eingaben, leere Magazine, Multitouch, Sprint, Abbruch, Wechsel während einer Serie und 2,5 s Bildausfall. |
| `python -X utf8 tests/last-boarding-arsenal.py` | 29 Waffen im Training, als Fund mit geladenem Kontrollpunkt und über Touch-Tasten. In der Werkstatt löste die MURR-14 mit XL-Rohr bei **Leer** elf und bei **Nachladen** drei Zuführgeräusche aus. Nur bei **Leer** folgte der Verschluss. |
| `python -X utf8 tests/last-boarding-ballistics.py` | Distanz- und Deckungstests, Reserve, Sprint und schneller Wechsel mit Maus, emuliertem Touch und virtuellem Gamepad bestanden. Die maximale Abweichung zur ersten Kugel der TED-AR nach zehn Schüssen auf 12 m lag im Testablauf bei 2,56 cm, mit Griff bei 2,03 cm. |
| `python -X utf8 tests/last-boarding-fire.py --arsenal-sparks` und `python -X utf8 tests/last-boarding-body.py` | Firefox prüfte 29 Hüftansichten und 25 sichtbare Visierungen mit Dämpfer. Die Funken änderten im Zielzentrum keine Pixel. Sechs Prüfungen zu Körper, Wand, Hindernis, Magazin und Boden bestanden. |
| `python -X utf8 tests/last-boarding-fire-audio.py` und zusätzlich mit `--chrome` | Firefox 155 und Chrome 159. Bei 40 gegnerischen Auslösungen und einem eigenen Schuss betrugen die Spitzen des Waffenmixers 0,500 bzw. 0,674. 30 Vergleichssignale der geteilten Audiobank und zwei gemeinsame Trefferklänge blieben gleich. Die vorbereitete Kombination TED-AR und gedämpfte MINI MIEZ belegte mit Räumen, Gegnern und Geräuschen 79 PCM-Puffer mit 2’794’744 Byte. Weitere 1’000 Starts mit sofortigem Stopp erzeugten keine zusätzlichen PCM-Puffer. |
| `python -X utf8 tests/last-boarding-browser.py` und `python -X utf8 tests/last-boarding-immersion.py --campaign` | Vier Durchläufe über Café und Lounge bis zum Abschluss, darunter zwei mit Touch und erneutem Laden. Ein weiterer Durchlauf im Immersionsmodus erreichte das Ende. |

Im Test der Schussfolge lief die Spiellogik mit echten Web-Audio-Starts und aktualisierten 3D-Posen. Für den beschleunigten Lauf waren die Tonausgabe am letzten Summenregler und die GPU-Ausgabe abgeschaltet. Pro Bildrate wurden 2’768 Schüsse geprüft. Die berechneten Schusszeiten folgten den Katalogintervallen einschliesslich Serienpausen ohne messbare kumulierte Abweichung. Die späteste Ausführung im Simulationsschritt lag bei 19,667 ms, 16,333 ms und 8,000 ms nach der jeweiligen Sollzeit. Hinzu kommen auf realen Geräten Bildausgabe und Audiolatenz.

## Videovergleich mit Ton

`python -X utf8 tests/last-boarding-capture.py --baseline` lädt die Dateien des Ausgangsstands über Git. Derselbe Aufruf ohne `--baseline` prüft den Arbeitsbaum. Die beiden WebM-Dateien und Messprotokolle landen im temporären Ordner `Last-Boarding-Vergleich`. Mit `--out` lässt sich der Zielordner wählen. Die Aufnahmen zeigen acht Waffen mit Wechseln zwischen Ausrüstungen, Testbeschriftung und einer aus HUD-Werten nachgezeichneten Ziel- und Trefferanzeige. Die Musik ist ausgeschaltet. Der Aufnahmezweig verwendet beide Male die Verstärkung 0,5. Die Mixspitze wird davor gemessen.

| Chrome 159 · AMD Radeon 740M · 1280 × 720 · Stufe 2 · vorgewärmt | Vorher | Nachher |
| --- | ---: | ---: |
| Dauer der Stereoaufnahme | 26,46 s | 26,46 s |
| Gerenderte Bilder pro Sekunde | 59,94 | 59,90 |
| Bildzeit beim 95. Perzentil | 16,8 ms | 16,8 ms |
| Längstes Einzelbild | 50,1 ms | 66,7 ms |
| Zeichenaufrufe pro Bild | 76–92 | 76–93 |
| Schüsse insgesamt | 44 | 46 |
| MINI MIEZ bei 1,32 s gehaltenem Abzug | 16 | 18 |
| Digitale Mixspitze bei Vollpegel 1 | 1,510 | 0,910 |

Ein Durchlauf pro Fassung mit paralleler Aufzeichnung erlaubt keine belastbare Aussage über kleine Geschwindigkeitsunterschiede. Ein längeres Einzelbild trat in der neuen Aufnahme auf. Der Test der festen Zeitintervalle prüft die Schussfolge unabhängig von der Rechenleistung. Messungen auf physischen Android- und iOS-Geräten, ein Hörvergleich auf Handy-Lautsprechern, die Langzeitentwicklung des gesamten Prozessspeichers und eine Sichtprüfung jedes Zwischenbildes aller Aufsatzkombinationen stehen aus.
