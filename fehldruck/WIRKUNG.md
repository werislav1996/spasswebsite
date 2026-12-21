# FEHLDRUCK · Flug und Trefferwirkung

## Im freien Gefecht nachspielen

1. **Üben** starten und aus der Deckung die drei Wachen beobachten. Mit **3** den Falken wählen, auf das Holz an der langen Bahn schiessen und den steckenden Standardbolzen ansehen.
2. Über **U → Munition → Explosivbolzen** wechseln und den Ladevorgang abwarten. Die Armbrust bleibt leise. Am [getroffenen Brett](previews/gefecht/wirkung-bolzen.jpg) entsteht eine hörbare Explosion. Die Wache prüft den Einschlag. Die Position des Schützen muss sie erst wahrnehmen.
3. Mit **Umschalt + 5** den Fernsatz nehmen und über **U** den Schalldämpfer anbringen. Im Gegenfeuer **Z** drücken, der Kugel mit **D** ausweichen und den Kopf durchs Glas treffen. Im [Beispiel](previews/gefecht/wirkung-fokus.jpg) fallen 200 Punkte zunächst auf 100 und steigen beim Treffer auf 150.
4. Im Waffenrad Rotationsdruck wählen. Schrot, Slug und [Dragon’s Breath](previews/gefecht/wirkung-funken.jpg) am gleichen Brett vergleichen. Die Garbe zählt neun Geschosse, der Slug eines. Beim Wechsel über **U** die eigentliche Ladebewegung abwarten.
5. Den Granatwerfer mit [Gas](previews/gefecht/wirkung-gas.jpg) testen. Dann den Hitzesatz wählen, **B** für den [breiten Fächer](previews/gefecht/wirkung-faecher.jpg) drücken und den Abzug halten. Beim Loslassen endet der Verbrauch sofort. Die bereits ausgestossene Flamme läuft aus.

## Vom Schuss zum Kontakt

`weapons.js` erzeugt den Schuss mit der tatsächlich entnommenen Ladung. `combat.js` nutzt ausserhalb des Fokus für gewöhnliche Patronen die direkte Trefferprüfung. Bolzen und Werfer sowie Fokusgeschosse fliegen über `flugbahn.js`. Erhalten bleiben Waffe, Variante, Hand, Ladung, Seriennummer, Ursprung, Flugzustand und bereits getroffene Ziele. Ein Wechsel oder das Ende des Fokus ändert die laufende Flugbahn nicht. `validProjectiles` und `validEffects` prüfen diese Daten vor der Übernahme eines Spielstands. Sichtbare Partikel werden beim Laden neu dargestellt.

| Kontakt | Spielwirkung |
| --- | --- |
| Standardbolzen | 52 m/s, Fallbeschleunigung 5,5 m/s². Rückholung aus geeignetem Holz. |
| Explosivbolzen | 35 m/s, Fallbeschleunigung 8,5 m/s². Einmaliger Druck im Radius 2,5 m. Keine Rückholung. |
| M82 mit Explosivmunition | Erster Kontakt beendet die Flugbahn. Nur das unmittelbar getroffene Ziel erhält den direkten Anteil zusätzlich zur Druckwirkung im Radius 2,13 m. |
| Sprenggranate der Werfer | 4,7 m Radius. Der Abstand mindert die Wirkung. Die Sichtprüfung erfolgt vor dem Bruch von Glas und dem Kippen von Möbeln. |
| Blendgranate | Bis 8,4 m und 3,1 s, abhängig von Blickwinkel, Abstand und freier Sicht. Unterbricht das Zielen. Die Sichtweite erholt sich schrittweise. Reduzierte Blitze dämpfen die Darstellung. |
| Gasgranate | Bis zu vier Zonen mit 3,15 m Radius für je 5,1 s. Stört Sicht und Zielverfolgung. Die Wachen suchen einen begehbaren Weg aus der Wolke. Gas und Blendung können auch den Spieler treffen und verursachen keinen Sprengschaden. |
| Slug | Ein Geschoss je tatsächlich geleerter Kammer mit kräftigem Impuls. |
| Brand und Dragon’s Breath | Höchstens ein Nachbrand je Ziel, vier Schadenspunkte alle 0,3 s. Brand wirkt bis 1,8 s, Dragon’s Breath bis 1,2 s. Eine weitere Garbe kann die Dauer verlängern. |

Die Kontaktstelle liegt auf der dem Schützen zugewandten Seite des Hindernisses. Eine geschlossene Tür, Scheibe, Geschossdecke oder dünne Trennwand schirmt auch beim ersten Einschlag ab. Der Werfer kann weiterhin Not-Aus und andere Schaltflächen auslösen. Die getrennte Handgranate bleibt auf **G**. `combat.js` wertet jeden Tod einmal aus. Ein selbst verursachter Flächen- oder Nachbrand-Kill gibt 25 Fokus, ein direkter tödlicher Kopftreffer insgesamt 50.

## Hitzesatz und Wahrnehmung

Die Zündung braucht 0,1 Weltsekunden. Jede weitere Zehntelsekunde erzeugt eine Front mit 21 m/s und eigenem Ursprung. Das Bündel kostet eine Einheit, besitzt sieben Segmente und reicht 7,8 m weit. Der Fächer kostet zwei Einheiten, besitzt elf Segmente und reicht 5,9 m weit. `wirkung.js` prüft jedes Segment bis zur ersten Fläche und die freie Linie zum Körper. Je Front kann ein Ziel einmal neun Punkte direkten Schaden nehmen. Treibstoff, Front und Nachbrand laufen gemeinsam auf der Weltuhr. Das verlangsamt alle drei im Fokus gleich.

Höchstens sieben Fronten und zehn Brandstellen sind gleichzeitig aktiv. Benachbarte Kontakte erneuern eine vorhandene Stelle. Sie klingt nach 1,55 s aus. Der Hitzesatz kann ein Ziel für 0,9 s entzünden. Feuer verbreitet sich nicht selbständig. `fx.js` zeichnet Kern, Rand, Funken, Rauch und die auslaufende Front aus begrenzten Puffern. Die Trefferprüfung bleibt unabhängig von der Zeichnung und der Grafikeinstellung.

`shotNoise` trennt die nahe Mechanik vom Schussknall und vom sichtbaren Licht. So bleibt etwa die Mechanik des Setzers in der Nähe hörbar. Die gedämpfte M82 trägt weiter als der gedämpfte Fernsatz. Dragon’s Breath bleibt hell. Wachen suchen am begehbaren Standort des gehörten Schützen oder am gehörten Einschlag. Ein Schuss durch eine Öffnung verschiebt ihr Ziel nicht über die Brüstung. Sicht, Deckung und die tatsächliche letzte Wahrnehmung bestimmen die weitere Reaktion.

## Prüfung im Spielverzeichnis

```sh
node tests/wirkung.mjs
node tests/flugbahn.mjs
node tests/flug-bestand.mjs
node tests/fokusflug.mjs
node tests/werksschutz.mjs
node tests/beute.mjs
python -B -X utf8 tests/wirkung.py --shots previews/gefecht --dauer
python -B -X utf8 tests/wirkung.py --eingaben desktop pad
python -B -X utf8 tests/wirkung.py --eingaben touch-hoch touch-quer
```

Die Node-Prüfungen enthalten unter anderem Kontakt vor und hinter Deckung, das Not-Aus, eine teilweise offene Ecke, Treppenstufen, einen leeren Tank, Pause und das Laden mitten im Flug. Bei 30, 60 und 120 simulierten Bildern pro Sekunde bleiben bei gleicher Weltzeit nach sieben Fronten 73 bzw. 66 von 80 Tankeinheiten und 14 von 85 Lebenspunkten. Der Spielschritt läuft jeweils mit 120 Hz.

Die Szene lief in Chrome mit Playwright über Maus und Tastatur, emulierte Touch-Eingaben im Hoch- und Querformat sowie ein virtuelles Gamepad. Der Test gibt Blickrichtung, Anschlag und Spieltakt vor. Touch wählt die Waffen über das Rad. Am Pad und teils am Desktop setzt der Test die Platznummer direkt. Die Schüsse, der Fokus, das Ausweichen und der Umbau verwenden die jeweiligen Eingabeereignisse. Für den Lastvergleich schaltet er Spielerschaden ab und wechselt je Minute zwischen Dragon’s Breath, Gas und Hitzesatz. Das niedrige Profil zeichnet die Effekte mit 30 Aktualisierungen pro simulierter Sekunde. In 180 simulierten Sekunden wurden 78 Garben, 17 Gasgranaten und 334 Flammenfronten abgegeben.

| Minute | Geschosse max. | Zonen max. | Fronten max. | Aktive Einträge in den sechs Grafikpuffern max. |
| --- | ---: | ---: | ---: | ---: |
| 1 | 1 | 5 | 5 | 108 |
| 2 | 1 | 3 | 5 | 164 |
| 3 | 1 | 5 | 6 | 179 |

Die Puffer fassen zusammen 481 Einträge einschliesslich Hülsen und Magazine. Nach sieben weiteren Sekunden ohne Schuss waren alle Fronten und Zonen abgelaufen. Nach dem Zurücksetzen waren alle sechs Puffer leer. Im Prüflauf mit Radeon 740M, ANGLE/D3D11 und 1280 × 720 betrug der Abstand der Browserbilder vor und nach dem Lauf jeweils 16,7 ms im Median und 16,8 ms am 95. Perzentil. Grundlage sind je 36 `requestAnimationFrame`-Intervalle mit wiederholtem Rendern des jeweiligen Zustands. Die Messung erfasst weder die reine GPU-Zeit noch eine Framerate für andere Geräte.
