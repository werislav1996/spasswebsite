# SWISSMAN 03 · Feindliche Übernahme

**Mittelland, Richtung Luzern · 23. Dezember 2026**

[18 Cockpitvergleiche und zehn Bildfolgen](previews/mittelland-verfolgung/index.html) · [Ortsprotokoll](previews/mittelland-verfolgung/orte.md) · [Bedienung](SWISSMAN-FAHRT.md#bedienung)

Alle vier Kombinationen erreichen den Bericht mit sechs Abschnitten. «Weiter» und das erneute Laden der Folge führen nach 04 ans Waldtor. Martin fährt und schiesst allein. Der Produktionsleiter kann entkommen oder vor der Raststätte liegen bleiben. Es gibt keine Abschusspflicht.

## Ausgangspunkt und Messung

Verglichen wurde der saubere lokale Stand `62328f13d357d7bf70e085f61783cb7b7084e88b` mit dem Umbau auf `codex/swiss03-verfolgung-2312`. Die im Auftrag genannte Revision `8b368bd8a3230de2bb98238bfe5ae6328018620b` ist sein Vorfahr. Zürich, Kloten und Adlerauge waren bereits enthalten. Der ältere Hauptcheckout mit lokalen Änderungen auf `eae0a05` blieb unberührt. Separater Worktree mit `fehldruck/` und den bestehenden Audio-, Schrift- und Darstellerdateien. Bis zum Abschluss dieser Messreihe gab es keinen Merge, Push oder Deployment.

Für die anschliessende Veröffentlichung wurde ausschliesslich der Umbau von Mission 03 aus `275c590` auf `8b368bd` übertragen. Die separaten lokalen Änderungen an Zürich, Kloten und Adlerauge bleiben ausserhalb der Veröffentlichung.

Vorher schlossen drei getrennte Stellen die Wagen aus. Die Spielergeschütze in `swiss-fahrt.js` hatten kein Autoprofil. Der Konvoi und `bordziel` gaben weder den Schützen noch Martins Auto zum Angriff frei. In `tastenbild.js` fehlten Feuer und Optik. Der vorhandene Rückblick in `aktionen.js` und das Ziehen auf Feuer in `controls.js` konnten weiterverwendet werden.

### Vier vollständige Normal-Läufe

`spielen(s,0,…,{ufer,obst})` mit identischem Fussweg und `steuern` bei 120 Hz. Die Messung zählt Takte über 5 m/s mit absolutem Lenkeingang unter 0,05. Die zweite und dritte Spalte vergleichen [Vorher](previews/mittelland-verfolgung/basis.json) mit [Nachher](previews/mittelland-verfolgung/fahrten.json). Zeiten in Sekunden.

| Route | Minimale Lenkung | Längste Folge | Längster Weg in m | Fahrt 1 + 2 | Fusskampf | Gesamt vorher → nachher |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Tunnel / Landstrasse | 84,51 → 26,41 % | 23,06 → 5,03 | 677,91 → 141,37 | 102,01 + 70,29 | 14,14 | 296,33 → 304,99 |
| Ufer / Landstrasse | 85,87 → 23,98 % | 33,79 → 5,04 | 993,47 → 122,54 | 105,00 + 70,29 | 12,97 | 299,51 → 308,33 |
| Tunnel / Obstgarten | 86,45 → 26,03 % | 23,06 → 5,03 | 677,91 → 141,37 | 102,01 + 71,25 | 14,14 | 293,73 → 305,95 |
| Ufer / Obstgarten | 87,81 → 23,62 % | 33,79 → 5,04 | 993,47 → 122,54 | 105,00 + 71,25 | 12,97 | 296,91 → 309,29 |

Die Fahrtspalten messen die aktive Steuerung. Mit Sitzwechseln zählt der Wegtest 175,38 bis 179,33 s Fahrt. Der gesamte Fussabschnitt dauert rund 130 s, darin ist «Fusskampf» die Kampfzeit des Wegtests. Bordfeuer fällt in die Fahrt. Der Testfahrer feuert am Flughafen je nach Ast sieben oder drei Schüsse und im Werkstattwagen zwei. Ohne eigenes Bordfeuer dauern die vier Beobachtungsfahrten mit dem zum ersten Ast passenden Fussweg 305,47 bis 312,56 s.

**Menschliche Erstlaufzeit offen.** Der schnelle Eingabespieler kennt den Weg und trifft früh. Bei 16 und 11 m/s Solltempo und dem regulären Umweg durch Ersatzteillager und Reifenmontage mass der Test 183,26 s im ersten Wagen, 176,49 s zu Fuss und 169,79 s im zweiten Wagen, zusammen 8:50. Mit 34,4 m/s Solltempo und dem zweiten Fussweg waren es 4:51. Der Zielbereich von neun bis elf Minuten bleibt eine Entwurfsvorgabe. Die Fahrzeiten belegen weder Lernaufwand noch Fahrspass.

Pro Abschnitt stehen in den JSON-Dateien mittlere Geschwindigkeit in m/s, Bremszeit, Sekunden mehr als einen Meter links oder rechts der Achse, längste fortlaufende Lenkpause, Sicht, Feuer, Beschuss und Fahrzeugschaden. `entscheidung` ist die erste beobachtete Brems-, Lenk- oder Feuereingabe in Missionssekunden. Die Sichtprobe zählt alle 0,1 s freie Erstkontakte mit einem Fahrzeug im vorderen 90°-Sektor bis 260 m. Die Bildfolgen ergänzen diese Näherung. Sie zeigen auch den toten Winkel beim Überholen.

## Die Strecke aus dem Cockpit

- **Parkrampe und Tunnel** · Zuvor ging die breite Fläche fast ohne seitliche Führung in lange Geraden über. Jetzt führen Rampenkrone und Frachtkurve an der Betriebsstrasse vorbei. Rechts steht der Lieferwagen. Vor dem Portal liegen der Viaduktbogen, die auslaufende Spur und das Unterhaltsfahrzeug. In der gekrümmten Röhre folgen Nischen, Signale und Lüfter der Fahrbahn. An der Galerie öffnet sich der Blick zum See.
- **Ufer** · Der Hang fällt zum Felssporn ab. Hafenbrücke, Bootshäuser und Stege, die ansteigende Mauer, Richtungstafeln und die befahrbare Bucht gliedern die frühere Gerade. Der nächste Gegner verschwindet zeitweise hinter Gelände und Kurven. R1 bleibt bei der Uferwahl an der Querstrasse.
- **Raststätte** · Je nach Überlebenden sperrt R1 oder der Verfolger die direkte Zufahrt teilweise. Die Busseite blieb auf 2,36 m Breite und 2,72 m Höhe frei. Der Rundgang erfasst den Bussteig, beide Gastro- und Lieferwege, Nebenräume, Werkstatt, beide Galerietreppen, Grube, Waschplatz, Anlieferung und Serviceplatz. Neue Bodenmarkierungen trennen Personalweg und Rangierflächen. Der gelbe Wagen steht unter dem Servicedach. Ein vorher ausgefallener Wagen kann im Notbetrieb übernommen werden.
- **Dorf** · Der frühere Ortsrand mit einzelnen Fassaden erhält Milchannahme und Tankwagen, Kuppe, versetzte Hofkurven, Verkehrsinsel, Haltestelle, Bäckerei und Brunnen. Von der Bäckerei führt die Hintergasse zurück ans Dorfende. Die durchgespielte Umfahrung dauerte 305,93 s.
- **Mosterei** · Auf der Gefällestrecke geht es in den Hof, zwischen versetzte Baumreihen und weiter zum Wassergraben. Der zweite Weg führt über Mostweg, Lagerplatz und Hofbogen zurück zur Hofausfahrt Ost. Die vollständige Alternativfahrt dauerte 310,32 s. Hinter der Feldkurve kann die Vorhut am Forstweg quer halten. Auf den letzten 103 m sinkt der Motorpegel. Die Villa ist zwischen den Bäumen bis zum Halt erkennbar. Die Hausmission blieb unverändert.

Das [Ortsprotokoll](previews/mittelland-verfolgung/orte.md) gleicht 115 unterschiedliche Namen aus `karte('swiss03')` mit den gefahrenen und gegangenen Wegen ab. [147 Fussproben](previews/mittelland-verfolgung/rundgang.json) enthalten alle 50 Verbindungen in beiden Richtungen und acht Türen. Der gesamte Prüflauf mit Hin- und Rückwegen dauerte 929,39 s. Die Mitte der Busbucht belegt der Reisebus, die Mitte des Werkhofs der Wagen. Erfasst wurden die tatsächlich erreichbaren Standorte am Heck, am Steig, beim Einstieg und auf der Rückseite. Kein offener Wegbefund. [Nebenwege](previews/mittelland-verfolgung/nebenwege.json) und [zehn weitere Anschlüsse](previews/mittelland-verfolgung/anschluesse.json) unterscheiden Martins Fahrten von gemessenen KI-Kursen.

## Dasselbe Fahrzeug in drei Versuchen

[Protokoll mit Fahrzeugweg, Position, Geschwindigkeit, Treffern und Schützen](previews/mittelland-verfolgung/eskorte.json) · `swiss03/verfolger` behielt den Fahrer `swiss03/A/1` und den Schützen `swiss03/A/2`. Er startete 15 m hinter Martin und 3,8 m links. Der Test prüft in jedem Takt Strecke, Drehung und Versatz.

| Eingabe | Beobachtung auf Normal |
| --- | --- |
| Gewähren lassen | Bei 14,725 s begann der Wechsel mit 13,52 m Vorsprung. Bremslicht bei 16,108 s. Erster Rückwärtsschuss bei 17,242 s aus 18,39 m Vorsprung und 26,59 m/s, 0,70° neben der Heckachse. Drei Treffer zu je fünf Punkten. |
| 2,3 s voll bremsen | Beginn bei 8,275 s, als der Verfolger links bis auf 5,99 m Längsabstand aufgeschlossen hatte. Er fuhr weiter. Bis 24 s fiel kein Treffer. |
| Früh zurückschiessen | Treffer bei 8,842 / 8,942 / 9,042 s. Die Hülle fiel von 137 über 85 und 33 auf null. Der Wagen rollte noch 36,92 m aus und stand bei 11,375 s. Kein Schuss der Eskorte in diesem Manöver. |

Im Tunnelversuch feuerte R1 nach dem Einfädeln bei 47,925 s rückwärts. Die Vorhut schoss auf der zweiten Fahrt bei 239,30 bzw. 243,00 s aus 31,23 m Vorsprung. Bei ausbleibender Gegenwehr erreichte sie über Milchhof oder Parallelweg den Forstweg und beide Überlebenden stiegen aus. Die Schützen brauchen Fahrer, besetzten zweiten Sitz, eine funktionierende Station, Sicht und freie Schussbahn. Auf Normal liegen 1,13 s Vorwarnung und regulär 8,36 s Pause zwischen den Dreiersalven. Der Schwierigkeitsgrad verändert Warnung und Pause.

Der unbewaffnete schwarze Wagen fuhr über Aussenring und Nordtor. Nach schneller Anfahrt war er durch die offene Zufahrt [ab 91,03 s aus 18,18 m Entfernung](previews/mittelland-verfolgung/ringblick.json) zu sehen. Nach gezieltem Beschuss auf dem Viadukt stand er bei 31,87 s. Auch nach Laden und Abschluss bei 300,90 s blieb genau dieses Wrack am selben Ort. Das Display nennt Villa Meggen unabhängig vom Konvoi.

## Dachstationen und Speicherung

Beide Geschütze folgen dem Blick mechanisch. Die Optik wechselt von 74° auf 59°. Die Lenkung bleibt am Auto. Der Rückblick sichert den Abzug. Ein erneuter Feuerbefehl ist nötig. Der Lauf des Flughafenwagens dreht mit bis zu 3,66 rad/s, der des Werkstattwagens mit 1,83 rad/s. Im kalten Dauertest überhitzte das leichte MG nach 19 Schüssen bei 1,808 s und war nach 2,308 s Kühlung wieder bereit. Das schwere MG erreichte acht Schüsse in 1,350 s und kühlte 3,108 s. Die Trefferkraft beträgt 52 bzw. 104 vor Material- und Zielauswertung.

Der Kontrollpunkt blieb während der Warnung und des Beschusses erhalten. Nach der Salve war bei 18,483 s ein Stand mit 325 von 340 Fahrzeugpunkten wieder lesbar. Bereits abgefeuerte Geschosse bleiben nach einem Ausfall gefährlich. Die Prüfung ordnet ihnen Fahrzeug, Schütze und Schussnummer zu. Der Werkhof erhält nach dem vollständigen Einsteigen einen eigenen Speicherzeitpunkt. Frühere Spielstände werden zunächst geprüft und bei geänderter Geometrie an einem freien Anschluss wieder eingesetzt. Acht Sitz-, Start- und Fussproben aus `62328f1`, die damaligen Kontrollpunkte und sechs Originalstände aus `f87d249` wurden geprüft.

Die Stellproben für Schaden, Hitze, Optikblende, Mündung und querliegende Wracks sind getrennt von den Vollfahrten. In Röhre und Mosterei blieben über der schweren Optik 1,686 und 1,790 m frei. Vier direkte Anfahrten kollidierten, acht seitliche Durchfahrten über 118 m gelangen ohne Schaden. Bei verpasster Abzweigung setzte der Fahrer vom Talblick zurück und nahm danach den Tunnel. Auch nach Halt und Rückwärtsfahrt an der Notnische blieb die Ausfahrt erreichbar.

## Bilder, Eingaben und Grenzen

[Die lokale Galerie](previews/mittelland-verfolgung/index.html) enthält 103 Original-JPEGs. Die Paare verwenden denselben Ortsnamen und denselben Auslöseabstand. Die Perspektive folgt der jeweiligen Strasse. Die WebGL-Probe rendert Spieltakte mit Welt, Personen, Cockpit und Spiegel. Die Reihe «Eingaben» stammt aus der laufenden Spielseite mit Bedienoberfläche. Die Ausfallfolge zeigt ein späteres Gegenfeuer ab 12,71 s, der separate Messlauf oben greift bereits links neben der Fahrertür ein.

Bei der Sichtprüfung fielen zunächst eine verdeckte Tafel und eine Fläche vor der Villa auf. Beide wurden korrigiert. Die Vorhut bleibt auf grosse Distanz klein. Die seitliche Aufnahme an der Tankstelle zeigt den schwarzen Wagen deutlich, während er auf dem Aussenring bereits schwer zu erkennen ist. Die Leitlinien, Warnungen und das Villentor blieben im kleinen Querformat sichtbar. Die Strassen wirken stellenweise noch breit, die Bäume und fernen Häuser stilisiert. Es gibt abgestellte Liefer- und Unterhaltsfahrzeuge und den aktiven Konvoi. Allgemeiner ziviler Gegenverkehr fehlt weiterhin.

Chrome 159.0.8154.108, WebGL mit D3D11. Der Median betrug überall 16,7 ms. P95 in ms für Desktop 1366 × 768 und Touch-Emulation 844 × 390 mit reduzierten Weltdetails.

| Stichprobe | Desktop vorher | Desktop neu | Touch vorher | Touch neu |
| --- | ---: | ---: | ---: | ---: |
| Tunnelportal | 16,8 | 16,9 | 16,8 | 16,8 |
| Milchhof | 16,8 | 16,8 | 16,8 | 16,9 |
| Beschuss von car1 | – | 16,7 | – | 16,8 |
| Beschuss von car2 | – | 16,8 | – | 16,8 |

Der frühere Stand hatte kein vergleichbares Autogegenfeuer. Pro Ort wurden 27 vorausberechnete Takte in 60-Hz-Schritten gerendert, nach dem Anlauf 24 Bildintervalle ausgewertet. Der isolierte Test `--profil` am festen Bild ergab nach dem Umbau in beiden Fenstergrössen und für beide Wagen 16,7 / 16,8 ms. Die kurzen Reihen sind durch die Bildwiederholrate begrenzt und enthalten keine CPU-Zeit der vorausberechneten KI. Der Test misst keine thermische Dauerleistung.

Beide Sitze bestanden gleichzeitig Lenken, Zielen und Feuern, Rückblick, Abbruch, Pause und Fortsetzen in Chrome. Maus und Tastatur wurden über Playwright bedient. Für den Controller wurde ein virtuelles Standard-Gamepad verwendet. Zwei gleichzeitige CDP-Touchkontakte bei 740 × 360 bewegten den Fahrstick und zogen die Feuertaste. Fingerverlust wurde per Touch-Abbruch und Fokusverlust per Browserereignis geprüft. **Offen** bleiben physischer Controller, reales Telefon, subjektive Tonmischung und menschliche Erstläufe. Die Schalltests prüfen Ereignisse, Positionen und Hallparameter.

## Geänderte Dateien und Suchanker

Alle Pfade ab `fehldruck/`. Die Testdateien sind bei den Befehlen aufgeführt.

| Bereich | Dateien und Einstieg |
| --- | --- |
| Strassenverlauf | `swiss-plan.js` Fall 3, `swiss-mittelland-kurs.js` mit `mittellandKurse`, `swiss-mittelland-achse.js` mit `achse`, `swiss-karte.js` mit `untergrund`, `swiss-roehren.js` mit `profilFeld` |
| Strassenbild und Betrieb | `swiss-mittelland.js` mit `bauen` und `bild`, `swiss-mittelland-zubringer.js` mit `flughafen`, `roehre` und `nebenstrecke`, `swiss-mittelland-raender.js` mit `raender`, `swiss-mittelland-verkehr.js` mit `verkehr`, `swiss-mittelland-see.js` mit `dorfplatz`, `obstbau` und `waldweg`, `swiss-mittelland-hof.js` mit `betriebsweg` |
| Bestehende Umgebung | `swiss-welt.js` mit `weg`, `swiss-kulisse.js` mit `umfeld`, `swiss-kulisse-orte.js` und `swiss-strassendetails.js` mit `autobahn`, `swiss-ortsbau.js` mit `rast`, `swiss-schichtorte.js` mit `kataster` |
| Fahrersitz | `swiss-dachstation.js` mit `dachAchse`, `dachRichten`, `dachProbe` und `dachGeschoss`, `swiss-strassenantrieb.js` mit `fahrwerk`, `swiss-fahrt.js` mit `schiessen`, `fahrtBlick` und `pruefeFahrt`, `swiss-fuhrpark.js` mit `fahrklang`, `space.js` mit `wall` und `clear` |
| Bedienung und Anzeige | `controls.js` mit `flush`, `leitstand.js` mit `optik`, `tastenbild.js` mit `schuss`, `hud.js` und `style.css` mit `dachstation`, `swiss-cockpit.js` mit `dachAnzeige`, `swiss-cockpit-modelle.js` mit `dachmodell`, `swiss-richtstand.js` mit `spiegel` |
| Fahrzeuge und Besatzungen | `swiss-dienstplan.js` mit `ersatz[3]`, `swiss-dienst.js` mit `Sicht vom Fahrersitz`, `swiss-konvoi.js` mit `fahren`, `halt` und `geleitLaden`, `swiss-eskorte.js` mit `eskortieren`, `abzweig` und `geleitGueltig`, `swiss-bordabwehr.js` mit `bordziel`, `gegenflug` und `abwehrGueltig` |
| Fortschritt | `swiss-einsatz.js` mit `aufgabe`, `mission.js` mit `offeneFahrpunkte`, `swiss-lauf.js` mit `lesen` und `schreibe`, `swiss-mittelland-stand.js` mit `neueStrasse` und `fahrpause`, `swiss-altbau.js` mit `mittelland` |
| Dokumentation | `SWISSMAN.md`, `SWISSMAN-FAHRT.md`, `SWISSMAN-MITTELLAND-ABNAHME.md`, dieser Bericht und `previews/mittelland-verfolgung/` |

## Nachprüfung

Die folgenden Gruppen bestanden unter Node 24.15.0. In PowerShell ab `fehldruck/` ausführen. `$alt` bezeichnet das separate Verzeichnis `fehldruck` auf `62328f1`, `$altbau` das entsprechende Verzeichnis auf `f87d249`. Der Browserteil verwendet Python, Playwright und das installierte Chrome. Die Befehle für Dokumentation und Galerie am Schluss ersetzen die lokalen Prüfergebnisse im Vorschauordner.

```powershell
$ziel = Join-Path ([IO.Path]::GetTempPath()) ("swiss03-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $ziel
node tests/swiss-weg.mjs 3 0,1,2,3 normal
node tests/swiss-weg.mjs 3 0,1 easy,hard
node tests/swiss-fahrer.mjs
node tests/swiss-fahrt.mjs
node tests/swiss-fahrt-takte.mjs
node tests/swiss-fahrt-sicht.mjs 3
node tests/swiss-panzer.mjs auto
node tests/swiss-bord.mjs
node tests/swiss-bordschall.mjs
node tests/swiss-folge.mjs
node tests/mittelland-strasse.mjs
node tests/mittelland-see.mjs
node tests/mittelland-felsen.mjs
node tests/mittelland-hof.mjs
foreach ($fall in 'matrix','halt','langsam','stand','ring') { node tests/mittelland-fahrt.mjs $fall }
foreach ($fall in 'parken','blockade','umkehr','seiten') { node tests/mittelland-fahrt-kanten.mjs $fall }
node tests/mittelland-fahrt.mjs alt $alt
node tests/swiss-altbau.mjs --mittelland $altbau
node tests/swiss03-alt.mjs $alt
node tests/swiss03-kontrollpunkt.mjs
node tests/swiss03-tempo.mjs
node tests/swiss-dachstation.mjs
node tests/swiss03-engstelle.mjs
[Console]::OutputEncoding = [Text.UTF8Encoding]::new()
node tests/swiss03-messung.mjs $alt | Set-Content -Encoding utf8 "$ziel/messung-alt.jsonl"
node tests/swiss03-messung.mjs | Set-Content -Encoding utf8 "$ziel/messung.jsonl"
node tests/swiss03-eskorte.mjs | Set-Content -Encoding utf8 "$ziel/eskorte.log"
node tests/swiss03-hof.mjs "$ziel/rundgang.json"
node tests/swiss03-anschluesse.mjs "$ziel/anschluesse.json"
node tests/swiss03-zufahrten.mjs | Set-Content -Encoding utf8 "$ziel/zufahrten.log"
node tests/swiss03-ringblick.mjs "$ziel/blick.json" | Set-Content -Encoding utf8 "$ziel/ringblick.log"
python -B -X utf8 tests/swiss-fahrt.py 3 --profil --shots "$ziel/profil-desktop"
python -B -X utf8 tests/swiss-fahrt.py 3 --touch --profil --shots "$ziel/profil-touch"
python -B -X utf8 tests/swiss-fahrt.py 3 --mittelland --basis $alt --shots "$ziel/vor/orte"
python -B -X utf8 tests/swiss-fahrt.py 3 --mittelland --touch --low --basis $alt --shots "$ziel/vor/touch"
python -B -X utf8 tests/swiss-fahrt.py 3 --mittelland --shots "$ziel/beleg/desktop"
python -B -X utf8 tests/swiss-fahrt.py 3 --mittelland --cockpit --shots "$ziel/beleg/cockpit"
python -B -X utf8 tests/swiss-fahrt.py 3 --mittelland --touch --low --shots "$ziel/final/touch"
python -B -X utf8 tests/swiss-fahrt.py 3 --ringblick "$ziel/blick.json" --shots "$ziel/blick"
python -B -X utf8 tests/swiss03-bedienung.py --shots "$ziel/end-eingabe"
python -B -X utf8 tests/swiss03-galerie.py $ziel
node tests/swiss03-inventar.mjs
```

Die alten Prüfungen für Fahrklang, Tunnelhalt, Rückfahrt und Spurwechsel verwenden nun benannte Orte, Fahrbahntangenten oder tatsächliche Ereignisse. Der alte Beobachtungstest `swiss-panzer.mjs auto` lässt die Vorhut passieren, weil sie sonst bereits vor ihrer Abzweigung zerstört werden kann. Der Kampagnentest validiert den zusätzlichen Einstieg in den Werkstattwagen getrennt vom Abschnittswechsel. Die WebGL-Probe stellt das inzwischen vom Wegtest importierte Adlerauge-Modul bereit. Die Vollfahrten bleiben auf normale Eingaben beschränkt.
