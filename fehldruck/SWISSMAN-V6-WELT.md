# SWISSMAN V6 · Gebäude, Material und Beschuss

Stand der Prüfung vom 23. Dezember 2026. Die Vergleichsaufnahmen und Eingabeläufe entstanden im V6-Arbeitsbaum auf Basis von `88b3859a387a7bca757437d9b4bc41077ca21214`. Die Ausgangsbilder stammen aus dem getrennten V4-Arbeitsbaum. Auf dem anschliessenden Spielcommit `fae592334f949102221302822912dadc25de5fe7` bestanden erneut die integrierte Zürcher Freigabeprobe mit denselben Ergebnissen, die Glasprüfung, alle 428 Raumzugänge, 374 Zürcher Strecken mit 71 860 Schritten und zwölf Ladeproben, die Klotener Passagen, die Sichtproben im Réduit und die Geometrie von Adlerauge.

## Erste Freigabeprobe in Zürich

**Bestanden als Eingabetest.** `node tests/swiss-v6-zuerich.mjs` steuerte eine normale Partie mit Gegnern über `step`. Martin öffnete den Koffer, stieg vom dritten Stock auf Höhe 8 m hinunter und kehrte auf Höhe 12 m zurück. Über Briefkästen, Gemeinschaftshof, Tiefgarage und Tramhalt gelangte er zum Markt. Ein regulärer Schuss durch den Obststand bei x 98,59 und z 154,36 schlug erst in Holz am nächsten Stand ein, bei x 103,62, y 5,57 und z 154,54. Anschliessend ging es über Werkplatz und Gewerbehof durch den Seiteneingang.

Im Papierlager wurde gespeichert und aus einer neuen Speichersitzung geladen. Position, Auftrag und belegte Waffenplätze stimmten überein. Der Rückweg führte durch dieselbe Pforte zum Markt, dann über Arkaden, Ladenpassage, Versand und Rollenbahn zum Drucksaal und zum Lieferhof. Nach 421,87 s und 1 407,4 m erreichte die Partie den Abschlussbericht. Die fünf Ziel-IDs blieben jeweils am selben Ort und kamen in der Reihenfolge `intro → koffer → markt → r17 → abzug` genau einmal vor. Es wurden 936 eigene Schritte registriert, davon 140 auf Holz, 706 auf Beton, 16 auf Fliesen und 74 auf Asphalt. Diese Prüfung kontrolliert das tatsächlich ausgelöste Ereignis. Den Klang am Wiedergabegerät bewertet sie nicht.

## #016 · Gebäude, Treppen und Übergänge

**Teilweise erfüllt.** Im Generator bestanden 127 Türen, 146 Treppen mit Höhenwechsel und 44 neu ausgebaute Durchgänge den Test in beiden Richtungen. Jede Öffnung wurde auf drei Bahnen im Stehen, geduckt und im Sprint mit `move` in Zeitschritten von 1/120 s geprüft. Das ergibt 5 706 Durchgänge. Für geschlossene Türen wurden zusätzlich Sichtstrahl und Körper am Blatt geprüft. Bei der Raststätte verläuft die Bahn diagonal an der abgestellten Busnase vorbei. Die Sonderöffnungen in Adlerauge und das Rolltor von Kloten stehen in der jeweiligen Geometrieprobe auf offen.

Eine unabhängige zweite Suche über `r.sides` erfasste 745 Wandschnitte mit mindestens 67 cm Breite. 728 liessen sich an mindestens einem Querschnitt von beiden Seiten durchgehen. Die anderen 17 gehören zu Fenstern, Brüstungen oder der geschlossenen Rückseite dieser Einbauten. Die Vergleichsliste in `tests/swiss-v6-schwellen.mjs` bricht bei jeder weiteren Sperre ab. Überschneidungen und zwei Einträge für dieselbe Öffnung sind in dieser zusätzlichen Zählung möglich.

| Kapitel in Spielreihenfolge | Türen | Treppen | Neue Durchgänge | Wandschnitte begehbar / erfasst | Glasfelder mit Bruch | Stände | Bildpaare | Median V4 / V6 in ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 01 Zürich | 13 | 13 | 7 | 73 / 74 | 372 | 9 | 84 | 4,05 / 4,10 |
| 02 Kloten | 8 | 14 | 10 | 64 / 64 | 872 | 1 | 66 | 3,30 / 3,40 |
| 03 Mittelland | 8 | 0 | 0 | 39 / 39 | 51 | 0 | 16 | 3,40 / 3,55 |
| 04 Meggen | 40 | 19 | 0 | 107 / 107 | 531 | 0 | 118 | 3,80 / 4,00 |
| 05 Luzern | 3 | 6 | 0 | 50 / 50 | 116 | 16 | 50 | 3,65 / 3,70 |
| 06 Tiefschlag | 4 | 4 | 9 | 38 / 38 | 65 | 0 | 34 | 4,00 / 4,40 |
| 07 Teufelsbrücke | 7 | 15 | 0 | 39 / 39 | 9 | 0 | 44 | 3,15 / 3,15 |
| 08 Adlerauge · swiss13 | 6 | 26 | 0 | 54 / 61 | 7 | 0 | 64 | 3,70 / 3,60 |
| 09 Réduit · swiss08 | 7 | 13 | 2 | 79 / 79 | 48 | 0 | 44 | 3,00 / 2,95 |
| 10 Weisser Tod | 10 | 8 | 2 | 50 / 54 | 161 | 1 | 42 | 3,65 / 3,90 |
| 11 Schwarzer Himmel | 9 | 3 | 0 | 38 / 38 | 96 | 0 | 24 | 3,50 / 3,85 |
| 12 Stahlgewitter | 7 | 2 | 3 | 40 / 40 | 157 | 0 | 26 | 3,80 / 3,80 |
| 13 Bern | 5 | 23 | 11 | 57 / 62 | 161 | 4 | 86 | 3,65 / 3,85 |

### Festgestellte und korrigierte Stellen

- In Zürich war an der Waschküche bereits ein Türblatt vorhanden. Die Laibung des Kellerflurs wird mit diesem Zugang abgestimmt. `swiss-uebergaenge.js` enthält `durchlass`, `stuerze` und `portalBild`. Die Breite folgt der projizierten Laufspur. Hallen und feste Tore behalten ihren eigenen Ausbau. Kloten erhält blaue Rahmen und Schutzprofile, die Werft Führungsschienen, farbige Sockel, eine obere Antriebsblende und Rinnen. Wohnungsschalter sitzen in `swiss-zuerich-bild.js`.
- In Luzern überdeckten runde Wegenden die letzten 3,5 bzw. 4 Meter der Treppen am Marktaufgang und Werftquai. In Gegenrichtung blieb die Figur am Ende der ebenen Fläche hängen. `swiss-karte.js` begrenzt die Flächen in `ausbau` an der Treppenkante.
- Zwischen Messkanzel und Steig entstand beim Abstieg eine zu hohe Stufe an der schrägen Querung. `swiss-schoellenen-berg.js` erzeugt in `bergBau` einen fünf Meter langen flacheren Austritt auf dem Profil des Nachbarwegs. Die Dienstposition an der Felsbank in `swiss-postenorte.js` liegt frei neben der Treppenwange.
- In Adlerauge schnitten die Hofplatte und das kleine Wartungspodest zwei Treppen der Werksbahn ab. Die Aussparungen in `swiss-adlerauge-talplan.js` folgen der obersten Stufe. Die gezeichnete Halle östlich des Ziels hatte hinter x 89,5 keinen Boden für die Physik. `swiss-adlerauge-karte.js` und `swiss-adlerauge-kartebild.js` teilen nun Deck, Wände, Träger und Fahrzeuggrenzen. Das geskriptete Missionsende liegt weiterhin am Eingang.
- Die Schirmstütze an der Freitreppe auf der Oberalp steht jetzt ausserhalb der Laufspur. `swiss-oberalp.js` und `swiss-ortsbau.js` verwenden dieselbe Position. In Thun schliesst `wand` in `swiss-karte.js` das vor dem Umbau freie Reststück an der Südostecke beim Vorführpanzer, x 53,975, y 7,5, z 33. Der Grenzwert für andere Wände blieb erhalten. Der Punktbefund allein belegt kein sichtbares Himmelsloch.
- `swiss-welt.js` ergänzt in `weg` den Treppenunterbau und die Setzstufen. `space.js` prüft in `move` beim Springen die Körperhöhe über dem Landeboden auch ausserhalb Zürichs.

### Sichtprüfung und Grenzen

Der externe Ordner `welt/Rundgang.html` ordnet 698 Bildpaare nach Kapitel und Blickrichtung. Pro Aufnahme enthält er den Ort, die Augenposition, das Ziel und bei den 317 Übergängen das Laufresultat. Die Verweise zu den 31 Marktständen öffnen zusätzlich 62 Aufnahmen mit eingezeichneten Trefferkörpern. V4 und V6 verwenden dieselben Kamerakoordinaten. Für alle Kapitel wurden die Bilder mit echten Weltmodellen und offenen Türen aus beiden Richtungen erzeugt. Der Rückblick verwendet die reduzierte Detailstufe. Geprüft wurden die Übereinstimmung der Kamerapositionen und die Existenz aller Dateien. Einzelne Aufnahmen aus allen 13 Kapiteln wurden zusätzlich visuell angesehen.

Die Serie läuft ohne HUD und Figuren. Sie enthält keine lückenlose manuelle Bewertung aller Bilder und keinen vollständigen zweiten Durchgang mit Gegnern nach jedem einzelnen Laden. Der Wechsel zur niedrigen Detailstufe ersetzt keinen Test mit echtem Handy-Sichtfeld. Himmelslücken bei jeder seitlichen Kopfbewegung, alle Rampen aus jeder Blickhöhe und verdeckte Rückseiten bleiben damit teilweise offen. Die vollständigen Missionsläufe werden getrennt im Hauptbericht geführt.

## #017 · Glas

**Bestanden in den automatisierten Prüfungen.** `verglasen` in `swiss-glas.js` unterscheidet bei 1 164 ursprünglichen `sglass`-Körpern zwischen normalen Scheiben und 179 tragenden oder geschützten Flächen. Zu den geschützten gehören zwei Schalter in Kloten, der Galerieboden in Meggen und 176 Sicherungsfelder der Berner Treppen. Aufrechte Schutzflächen erhalten eine gelbe Doppelkante. Die drei festen Glasflächen des separaten Talmodells in Sonnrain werden ebenfalls erfasst. Das geskriptete Schiebefenster behält seine Funktion. Fenstermotive der entfernten Kulisse ohne physische Öffnung bleiben Dekoration.

Insgesamt sind 2 646 einzelne Felder mit stabilen Schadens-IDs registriert. Die ursprüngliche Laufhülle bleibt erhalten. `space.js` prüft in `wall` die gezeichneten Felder einschliesslich der schrägen Klotener Stege und der dazwischenliegenden Pfosten. `glasbild` führt die Instanzen beim Laden nach. Im WebGL-Test pro Kapitel verschwand nur die angeschossene Instanz. Sie blieb nach dem Wiedereinlesen der Schadensdaten unsichtbar und erschien bei einem Neustart wieder.

`combat.js` verarbeitet in `schussbahn`, `incoming` und `outgoing` denselben Flugweg inklusive Zielbewegung und verbleibender Reichweite. Nach jeder gebrochenen Scheibe bleiben 88 Prozent der Wirkung. `glasbruch` löst genau einmal Bruch, lokalen Treffer und Ton aus. `environment.js`, `flugbahn.js` und `swiss-fahrt.js` übernehmen die Materialentscheidung und prüfen gespeicherte Restwirkung. Explosivgeschosse behalten ihre Kontaktzündung.

Die Mittenprobe aus 42 cm Entfernung erreichte 2 613 Felder von mindestens einer Seite direkt. Bei 33 Proben traf sie vorher auf andere Geometrie, unter anderem Pfosten, Wand und Glasdachstützen. Die Prüfung erzwingt keinen Durchgang durch diese Deckung. Im Réduit erreichte der erste Pistolenschuss den Gegner direkt hinter der Scheibe mit 41 Schadenspunkten. Der Gegenschuss verursachte 19. Geprüft wurden beide Seiten, Pfosten, Nachbarfeld, Schrot, ein 160-ms-Schritt, feine Teilschritte und in Kloten zwei aufeinanderfolgende Scheiben. Speichern und Laden sowie ein ungültiger Schadensschlüssel wurden in allen Kapiteln geprüft. Der hörbare Nachklang und die optische Wirkung jeder einzelnen Fassade sind damit nicht vollständig bewertet.

## #018 · Offene Marktstände

**Bestanden.** `swiss-marktstand.js` erzeugt in `marktstaende` und `standBild` aus denselben Massen vier Bauformen. Die Laufbox bleibt stehen. Die Sicht- und Schussprobe in `space.js` trifft Theke, Rückwand, Pfosten, Waren, Rolle, Laden oder geneigtes Dach. Blickdichte Planen verwenden das leichte Papiermaterial und bei geeigneten Durchschlagsladungen eine geringere Dämpfung als feste Rollen. Die Holzregeln bleiben in `passageThrough`. Der Obststand am Zürcher Marktplatz ist auf beiden Seiten offen. `?pruefung=staende` zeichnet Holz türkis, Metall pink und leichtes Material gelb.

Alle 31 Stände bestanden 29 946 Rasterstrahlen aus zwei Richtungen mit 20 562 Materialkontakten. Zusätzlich wurden die vier Drehungen, Pfosten, Seiten, Dächer und schräge Linien geprüft. Je Bauart gab es eine Pistolenpatrone und eine Schrotladung für Soforttreffer sowie für die laufende Flugbahn, insgesamt 16 Schussproben. Die Sichtregel ist für beide Schussrichtungen gleich.

## #008 · Wiederkehrende Objekte

**Teilweise erfüllt.** `standort` und `nadelbaum` in `swiss-varianten.js` wählen aus der Position fünf Wuchsformen mit verschiedenen Stammhöhen, versetzten Kronen, Astverteilungen und Schneekappen. `swiss-kulisse-orte.js`, `swiss-kulisse-fels.js` und `swiss-requisiten-bild.js` variieren ausserdem Felsgrate, Hecken, Sitzmöbel, Kisten, Fässer und parkierte Autos. Die Variationen ändern keine Laufhülle oder Ablagehöhe. Die Stabilitätsprobe erfasste 1 986 Standortschlüssel und 50 Bäume in umgekehrter Aufbaureihenfolge mit und ohne Schnee.

Chrome mit ANGLE D3D11 auf AMD Radeon 740M, 512 × 288, pro Fassung 698 Kamerapositionen. Median für Rendern mit synchronem Auslesen eines Pixels 3,70 ms in V4 und 3,80 ms in V6. Das 95. Perzentil lag bei 5,90 bzw. 6,30 ms. Der Median der Zeichenaufrufe blieb bei 54. Die Messung umfasst die geänderte Welt mit Architektur und Varianten gemeinsam. Die Bildrate im laufenden Kampf und ein gesonderter Vergleich ausschliesslich der Baumvarianten wurden nicht gemessen.

## #019 · Bodenmaterial

**Bestanden für die Materialzuordnung der Stichproben.** `raumbelag`, `wegbelag` und `deckhaut` in `swiss-belaege.js` versorgen die Deckdarstellung in `swiss-welt.js` und `untergrund` in `swiss-karte.js`. `ground` in `space.js` liest den Belag an der betretenen Stelle. Die Navigation kann weiterhin den nächsten Knoten verwenden. Ein höheres Stockwerk allein löst keinen Rost aus. 22 Referenzstellen und 584 Messungen auf 146 Treppen bestanden die Prüfung. Die acht Materialien waren Holz, Fliesen, Beton, Rost, Asphalt, Erde, Blech und Schnee. Schallradius, Mischung und Hörproben behandelt der Hauptbericht.

## Wiederholung

Aus `fehldruck` mit Node 24 und für die Bildprüfung Python, Playwright und lokalem Chrome. `$W` bezeichnet den externen Prüfpfad `$env:TEMP\swissman-pruefung-v6-2312\welt` und `$V4` das Spielverzeichnis der Ausgangsfassung. Die beiden Aufnahmeserien wurden für die Korrekturen in Adlerauge und am Zürcher Raster kapitelweise aktualisiert.

```powershell
node tests/swiss-v6-zuerich.mjs
node tests/swiss-v6-uebergaenge.mjs "$W\nachher.json"
node tests/swiss-v6-schwellen.mjs "$W\schwellen.json"
node tests/swiss-v6-belaege.mjs
node tests/swiss-v6-glas.mjs
node tests/swiss-v6-markt.mjs
node tests/swiss-zugang.mjs
node tests/swiss-zuerich-wege.mjs
node tests/kloten-wege.mjs
node tests/kloten-passagen.mjs
node tests/swiss-adlerauge-karte.mjs
node tests/reduit-film.mjs
node tests/swiss-strahl.mjs
node tests/swiss-stand.mjs
node tests/flugbahn.mjs
node tests/explosivschrot.mjs
python -B -X utf8 tests/swiss-v6-bauprobe.py "$W\v4" --plan "$W\nachher.json" --root "$V4"
python -B -X utf8 tests/swiss-v6-bauprobe.py "$W\v6" --plan "$W\nachher.json"
python -B -X utf8 tests/swiss-v6-bauprobe.py "$W\raster" --raster --kapitel 1,2,5,9,12
python -B -X utf8 tests/swiss-v6-rundgang.py "$W"
```

Bei der breiteren Bestandsprüfung scheiterte der direkte Start von `node tests/wirkung.mjs` sowohl in V4 als auch in V6 an der Importreihenfolge von `lamps` in `world-ink.js`. Mit vorab geladener Spielsimulation bestand die Prüfung unter `node --input-type=module -e "await import('./mission.js'); await import('./tests/wirkung.mjs')"`. Die gesonderten Änderungen an Fahrzeug-, Gegner- und Inventartests sind im Hauptbericht bzw. den jeweiligen Teilberichten erfasst.
