# SWISSMAN · Schauplätze und Ton

[Vergleich von zwölf Einstiegen, Ortsbildern und Spielmomenten](previews/alpenrot/index.html) · [Routen und Messungen](SWISSMAN-ABNAHME.md)

## Wo die Dinge entstehen

- Die [Zürcher Begehung](SWISSMAN-ZUERICH.md) trennt beide Treppen, Hof und Strassenabschnitte. Das Haus benutzt eigene Decks und die tatsächlichen Fensteröffnungen.
- [swiss-bau.js](swiss-bau.js) ordnet mit `anschluesse` Schallräume, Fenster und Ausstattung zu. `einbauten` baut die festen Körper einschliesslich Glasboden, Galeriebrüstungen, Logen und Torstürzen. [swiss-ortsbau.js](swiss-ortsbau.js), [swiss-arbeitsbild.js](swiss-arbeitsbild.js), [swiss-reussbild.js](swiss-reussbild.js) und [swiss-werkbild.js](swiss-werkbild.js) setzen Träger, Tischgeräte, Säume, Werkzeuge und Licht an die vorhandenen Flächen. [swiss-fahrbild.js](swiss-fahrbild.js) zeichnet Kontrollwagen, Transporter und die Limousine am Hallenausgang.
- Mit `--achsen` prüft die Weltprobe die gerichteten Ansichten separat. Ein Ziel benennt die Blickrichtung. Abschattungen durch Regal, Türe oder Geländer werden mitgezeichnet. `--touch` stellt die schmale Ansicht her. `tests/swiss-kampagne.py --shots <Ordner>` zeigt zusätzlich die über echte Eingaben registrierten Takte nach dem Abschluss jedes Kapitels im normalen Renderer. Die Aufnahmen verändern den aktiven Durchlauf nicht.

- [swiss-karte.js](swiss-karte.js) stellt die Raum- und Wegdaten vor dem Spielstart bereit. [swiss-requisiten.js](swiss-requisiten.js) ergänzt in `einrichten` die von Hand pro Raum gesetzten Möbel, Verkaufsstände, Maschinen und Deckung. `inseln` benutzt Prozentpositionen im Grundriss. `blockiert` hält Türen, Knoten, Posten und die mittlere Laufspur frei. Die zusätzliche Einrichtung der Nebenräume kommt aus [swiss-anbauten.js](swiss-anbauten.js).
- Ein Eintrag in `map.props` ist derselbe Körper wie in `map.solids`. [swiss-requisiten-bild.js](swiss-requisiten-bild.js) baut mit `mobiliar` das sichtbare Objekt um diesen Körper. Blätter, Tassen, Schalter und andere kleine Details haben keine eigenen Trefferhüllen. Bei Sitzgarnituren und Maschinen umfasst die vereinfachte Hülle auch Zwischenräume. Die begehbare Kabine in Kloten besitzt einzeln geprüfte Wände, Sitzkörper und Triebwerke.
- [swiss-welt.js](swiss-welt.js) zeichnet mit `buildSwiss` Decks, Treppen, Geländer, Wege, Raumhüllen und Einrichtung. Die Öffnung jeder Schiebetür folgt dem Simulationswert. `abschnitte` fasst statische Geometrie nach Typ, Material und Lage zusammen. Der Fuhrpark nutzt dasselbe `pressKit`. `dispose` gibt Instanzen, Geometrien, Materialien und den gemeinsamen Beschriftungsatlas frei und stellt die vorige Kamerareichweite wieder her.
- [swiss-kulisse.js](swiss-kulisse.js) enthält die Zürcher Szene, Licht, Regen, Schnee und Wegweiser. [swiss-kulisse-orte.js](swiss-kulisse-orte.js) ergänzt Kloten, die A1 und Meggen. [swiss-kulisse-mitte.js](swiss-kulisse-mitte.js) umfasst den Luzerner Kai, die Inseln, die Schöllenengalerie und die Festung. [swiss-kulisse-ende.js](swiss-kulisse-ende.js) baut die Stationen am Hang, Schattenried, den Werkring und die Berner Altstadt. [swiss-kulisse-fels.js](swiss-kulisse-fels.js) erzeugt die Bergflanken mit einem reproduzierbaren Zufallsstrom. Ferne Häuser und Felsen markieren die Umgebung ausserhalb der Spielwege. Sie werden nicht als betretbare Räume simuliert.
- `verkehr` und `bewegteBauten` steuern Tram und Schranke in Zürich. Die Tram hält vor belegtem Gleis. Die Bildtafeln benutzen `teilbild` und `sendung`. Nach vollständiger Übertragung in Bern sieht man abwechselnd die Filmklappe aus der Villa und die Bühne mit den Kameras. Hinter der verglasten Fassade laufen die Bogen durch die Presse. Die abziehenden Wagen auf der anderen Uferseite sind reine Kulisse ausserhalb der begehbaren Karte. Sie transportieren keine zusätzlichen Reservisten. Die Zeitstempel für Bildwechsel und Abzug stehen im Spielstand. Ein erneuter Aufbau setzt die beiden Abläufe an der gespeicherten Stelle fort.

## Ton und Herkunft

[swiss-kulisse-ton.js](swiss-kulisse-ton.js) wählt den Hörraum, räumliche Einzelquellen, laufende Anlagen und die acht Einspielungen. `fahrklang` aus [swiss-fuhrpark.js](swiss-fuhrpark.js) liefert Fahrzeuggeräusche. Die Mischung läuft im vorhandenen Kontext von [audio.js](audio.js), die Sprache über den Dialogregler. [audio/fahrplan.js](audio/fahrplan.js) enthält das gemeinsame Motiv mit zwölf Tempo- und Instrumentvarianten. Stille oder deaktiviertes Audio beeinflussen die Spiellogik nicht.

Der zusätzliche Sprachblock [swiss-aufnahme.wav](audio/swiss-aufnahme.wav) wird erst beim ersten SWISSMAN-Einsatz geladen. Er enthält Mono-PCM mit 16 kHz und 16 Bit. [swiss-aufnahme.js](audio/swiss-aufnahme.js) enthält die Samplegrenzen. Die acht Studiotexte stehen in [swiss-aufnahme.py](audio/swiss-aufnahme.py). Für die 15 weiteren Funksprüche in Schattenried lesen die Synthese und die Untertitel dieselben Texte aus [platzfunk.js](audio/platzfunk.js). Die Aufnahme entsteht lokal mit Piper 1.9.2 und `de_DE-thorsten-high`, Ausgangsrate 22 050 Hz, anschliessend Filterung und Fernsehreflexion. Die lokal geprüfte Modellkarte nennt den Datensatz [Thorsten-Voice](https://github.com/thorstenMueller/Thorsten-Voice) unter CC0. Das Modell selbst wird nicht mitgeliefert. Die übrigen Geräusche und Instrumente stammen aus der bestehenden [Tonproduktion](TON.md). Die Schauplätze, Beschriftungen und Fernsehbilder entstehen in JavaScript aus den Spielkoordinaten und dem vorhandenen Druckraster.

Nur bei Neuproduktion werden Node, NumPy, Piper und das lokale Modell samt JSON benötigt. Der folgende Befehl überschreibt die ausgelieferte Aufnahme und den Index. Die Synthese kann geringfügig variieren. Mit dem Zusatz `--ergaenzen` übernimmt das Skript die vorhandenen Clips mit unverändertem Schlüssel und erzeugt nur neu hinzugekommene Einträge.

```powershell
python -B -X utf8 fehldruck/audio/swiss-aufnahme.py $env:THORSTEN_ONNX
```

## Reproduzierbare Prüfungen

Aus der Repository-Wurzel mit Node sowie Python, Playwright und Chrome unter Windows ausführen.

```powershell
node fehldruck/tests/swiss-welt.mjs
node fehldruck/tests/audio-bank.mjs
node fehldruck/tests/audio-fenster.mjs
node fehldruck/tests/arsenalklang.mjs
python -B -X utf8 fehldruck/tests/swiss-welt.py --blicke --ton --shots "$env:TEMP/fehldruck-swiss-welt"
python -B -X utf8 fehldruck/tests/swiss-welt.py 4 --ort "Podest 5/3.14" --ort Schnitt --shots "$env:TEMP/fehldruck-swiss-welt"
```

Die Node-Probe prüfte 1387 feste Requisiten in zwölf Karten, freie Türbereiche, feste und bewegte Körper, den Bremsfall der Tram, das Anheben der Schranke, die zwölf Partituren und die Auslösung aller acht Tonaufnahmen. Die drei bestehenden Tonprüfungen liefen ebenfalls durch.

Die Browserprobe rendert die zwölf Einstiege und 170 weitere Ansichten mit einer fest gesetzten Prüfkamera auf Augenhöhe bei 960 × 540 Pixeln. Sie prüft auf Browser- und Shaderfehler, beim Ortswechsel auf übrig gebliebene Geometrien und Texturen sowie auf eine veränderte Kamerareichweite. `--ton` aktiviert echtes Web Audio bei stummgeschalteter Ausgabe und kontrolliert das Laden aller 23 Aufnahmen, die Wiedergabe der 15 Flugplatzmeldungen, die aktiven Schleifen aller zwölf Spielstarts und das Zurücksetzen. Die JPEG-Dateien landen im gewählten Testordner. Sie sind keine Laufzeit-Assets.

Manuell gesichtet wurden unter anderem der erste Fernseher, die Fliegerkabine, die Werkstatt, Villenzufahrt, Doppelgarage, Wohnzimmer, Wohnküche, Bad, Bibliothek, Schnitt, Studio, Diensttreppe und Bootsanleger, der Steg in Luzern, der Hallensteg, die Strassengalerie, der Treppenturm, die Wartungsbrücke, der Liftausstieg, der Berghang, die Landebucht, der Blick der Fernstation, Werkring und Glasdach sowie Rang, Bildtechnik und die wechselnde Grossanzeige auf der Dachterrasse. In dieser Prüfung wurden unter anderem abgeschnittene Türschilder, deckungsgleiche Bildflächen, die Hanglage der Chalets und die Verkleidung des Förderraums korrigiert.

**Grenzen der Probe.** Das sind einzelne Kamerapositionen und gezielt gesetzte Sendestände. Sie messen weder menschliche Spielzeit noch Bildraten unter Gefechtslast. Gegner, Lenkeingaben, HUD und die echte Fahrt gehören in die separaten Kampagnen- und Fahrzeugtests. Diese Probe lief in lokalem Headless-Chrome mit ANGLE/D3D11-Startoptionen. Sie belegt keine Leistung auf einem physischen Mobilgerät und keine akustische Abnahme über Lautsprecher.
