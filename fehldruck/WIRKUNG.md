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
| M82 mit Explosivmunition | Erster Kontakt beendet die Flugbahn. Nur das unmittelbar getroffene Ziel erhält den direkten Anteil zusätzlich zur Druckwirkung im Radius 2,05 m. Bei neuen Schüssen sind es am ungeschützten Rumpf 229 direkte und bis zu 68 Flächenpunkte. Die gespeicherte Energie für Material bleibt bei 73. Ein beim alten Kontrollpunkt bereits fliegendes Geschoss behält 79 und 73 Punkte bei 2,13 m. |
| Vierdruck | 43 m/s, 88 Punkte im Zentrum, Radius 3,2 m. Nach 0,25 s Sichtverlust fliegt die Rakete geradeaus weiter. |
| Einzelrakete | 56 m/s, 190 Punkte im Zentrum, Radius 5,8 m. |
| Explosivpatrone | Ein Punkt mehr pro direkt getroffenem Geschoss oder Korn als mit der Grundladung. Explosivschrot verteilt den Druck auf die tatsächlichen Körner. Über eine Sekunde beträgt der gemeinsame Flächenschaden je Ziel höchstens das Dreifache der stärksten beteiligten Patronenklasse. [Profile](ladungsprofile.js) |
| Sprenggranate der Werfer | 4,7 m Radius. Der Abstand mindert die Wirkung. Die Sichtprüfung erfolgt vor dem Bruch von Glas und dem Kippen von Möbeln. |
| Blendgranate | Bis 8,4 m und 3,1 s, abhängig von Blickwinkel, Abstand und freier Sicht. Unterbricht das Zielen. Die Sichtweite erholt sich schrittweise. Reduzierte Blitze dämpfen die Darstellung. |
| Gasgranate | Bis zu vier Zonen mit 3,15 m Radius für je 5,1 s. Stört Sicht und Zielverfolgung. Die Wachen suchen einen begehbaren Weg aus der Wolke. Gas und Blendung können auch den Spieler treffen und verursachen keinen Sprengschaden. |
| Slug | Ein Geschoss je tatsächlich geleerter Kammer mit kräftigem Impuls. |
| Brand und Dragon’s Breath | Am Körper gleicher Direktwert wie bei Standardmunition. Höchstens ein Nachbrand je Ziel, je nach Modell ein bis vier Schadenspunkte alle 0,3 s. Brand wirkt bis 1,8 s, Dragon’s Breath bis 1,2 s. Eine schwächere Folgepatrone übernimmt nach Ablauf der stärkeren Wirkung nur ihre eigene Restdauer. Der nächste Takt bleibt erhalten. |

Die Brandladung im Unterlaufwerfer legt für drei Sekunden ein Feuerfeld. Eine Wache darin verliert elf Punkte alle 0,3 Sekunden. Die Branduhr läuft nach Verlassen der Zone höchstens 1,8 Sekunden weiter. Betäubungsmunition unterbricht eine Wache für zwei Sekunden. Folgetreffer erneuern die Frist und verkürzen keine bestehende Betäubung. Ein vorgehaltener Schild schützt, der Boss bleibt handlungsfähig. [Messwerte und Prüfgrenzen für B05 und B06](B05-B06-MUNITION.md)

Die Kontaktstelle liegt auf der dem Schützen zugewandten Seite des Hindernisses. Eine geschlossene Tür, Scheibe, Geschossdecke oder dünne Trennwand schirmt auch beim ersten Einschlag ab. Der Werfer kann weiterhin Not-Aus und andere Schaltflächen auslösen. Die getrennte Handgranate bleibt auf **G**. `combat.js` wertet jeden Tod einmal aus. Ein selbst verursachter Flächen- oder Nachbrand-Kill gibt 25 Fokus, ein direkter tödlicher Kopftreffer insgesamt 50.

## Hitzesatz und Wahrnehmung

Die Zündung dauert 75 ms, also neun Weltschritte. Danach erzeugt der Hitzesatz alle 100 ms eine Front mit 21 m/s und zehn Punkten Direktschaden. Das Bündel kostet eine Einheit, besitzt sieben Strahlen und reicht 7,8 m weit. Der Fächer kostet zwei Einheiten, besitzt elf Strahlen und reicht 5,9 m weit. Mit einer Resteinheit lässt sich nach dem Umschalten noch ein Bündel abgeben. Verbrauch, Zündung, Front und Nachbrand folgen auch im Fokus der Weltuhr.

`wirkung.js` prüft jeden Strahl bis zur ersten Fläche und die freie Linie zum Körper. Ein rascher Schwenk konnte früher ein Ziel in fünf Metern Entfernung vollständig überspringen. Bei deutlicher Bewegung erfassen jetzt bis zu drei zusätzliche Abtastungen im Abstand von 25 ms die tatsächlich durchlaufenen Richtungen. Sie teilen sich die Trefferliste der Hauptfront. Nur die Hauptfront verbraucht Treibstoff und setzt Brandstellen. Eine Front trifft jedes Ziel höchstens einmal. Beim ersten Entzünden ertönt `igniteBody` am Kontakt. Weitere Treffer verlängern den Nachbrand, ohne den nächsten Wärmetakt oder das Geräusch neu zu starten.

Höchstens sieben Fronten und zehn Brandstellen sind gleichzeitig aktiv. Benachbarte Kontakte erneuern eine vorhandene Stelle. Sie klingt nach 1,55 s aus. Der Hitzesatz kann ein Ziel für 0,9 s entzünden. Der Nachbrand zieht alle 0,3 s vier Punkte ab. Bei registrierten Fahrzeugen warnt ein Motorbrand vor der einmaligen Folgeexplosion. Angrenzendes Ladegut kann anschmoren. Die Fahrzeughülle bleibt als Deckung erhalten. Kontrollpunkte behalten die bisherigen unmarkierten Fronten mit neun Punkten samt Trefferliste und bereits blockierten Strahlen. Neue Fronten tragen `version: 2` und den festgelegten Wert von zehn Punkten. Auch die wirksamen Schwenkrichtungen werden mit ihren Endpunkten geprüft und gespeichert.

Die rein grafische Historie enthält pro Front bis zu zwölf Weltposen. Ein `WeakMap`-Eintrag in `wirkung.js` hält sie ausserhalb der Spielstände. `arms.js` projiziert die sichtbare Düsenlippe aus der Handkamera in die Welt, ohne die Handpose doppelt fortzuschreiben. `flammenspur.js` verbindet die an Deckung begrenzten Posen in einem wiederverwendbaren Geometriepuffer. `fx.js` zeichnet Aufleuchten, abgelenkte Funken und Rauch aus den vorhandenen Puffern. Im niedrigen Profil entfallen einzelne seitliche Zungen sowie der zusätzliche Kontaktrauch. Druckaufbau, Nadel und Zündflamme folgen derselben Zeit wie die Brennerschleife. Nach dem Loslassen laufen nur die bereits ausgestossenen Teile weiter.

`shotNoise` trennt die nahe Mechanik vom Schussknall und vom sichtbaren Licht. So bleibt etwa die Mechanik des Setzers in der Nähe hörbar. Die gedämpfte M82 trägt weiter als der gedämpfte Fernsatz. Dragon’s Breath bleibt hell. Wachen suchen am begehbaren Standort des gehörten Schützen oder am gehörten Einschlag. Ein Schuss durch eine Öffnung verschiebt ihr Ziel nicht über die Brüstung. Sicht, Deckung und die tatsächliche letzte Wahrnehmung bestimmen die weitere Reaktion.

## Prüfung im Spielverzeichnis

```sh
node tests/wirkung.mjs
node tests/flugbahn.mjs
node tests/flug-bestand.mjs
node tests/fokusflug.mjs
node tests/werksschutz.mjs
node tests/beute.mjs
node tests/weapons.mjs
python -B -X utf8 tests/modellprobe.py --gpu
python -B -X utf8 tests/flammenspur.py --shots aufnahmen --frames
python -B -X utf8 tests/flammenspur.py --low
python -B -X utf8 tests/wirkung.py --shots previews/gefecht --dauer
python -B -X utf8 tests/wirkung.py --eingaben desktop pad
python -B -X utf8 tests/wirkung.py --eingaben touch-hoch touch-quer
```

Die Option `--film <ffmpeg>` erzeugt aus den Einzelbildern ein stummes WebM. Für den Vergleich mit einem früheren Checkout akzeptiert `tests/flammenspur.py` den Parameter `--root <fehldruck-Ordner>`. Der Schwenk beginnt mit Umschalt + 9 im Übungshof. Der zweite Durchgang wechselt mit B zum Fächer. Beide Aufnahmen in `previews/soldaten/` enthalten je 104 Spielbilder bei 30 Hz, zuerst das Bündel, dann den Fächer. Die Standbilder zeigen denselben Zeitpunkt während des Schwenks. `node tests/flug-bestand.mjs --flammen <fehldruck-Ordner>` hat ausserdem im früheren Stand erzeugte und validierte Kontrollpunkte beider Modi geladen, die Neunerfront weitergeführt und danach gemeinsam mit einer Zehnerfront erneut geladen.

Die Node-Prüfungen decken Kontakt vor und hinter Deckung, Not-Aus, teilweise offene Ecke, Treppenstufen, schnelle Schwenks, leeren Tank, Restmenge, Pause und Laden im Flug ab. Bei 30, 60 und 120 simulierten Bildern pro Sekunde bleiben mit und ohne Fokus nach einer Weltsekunde 73 bzw. 66 von 80 Tankeinheiten. Der nullbasierte Test in der Turmlobby erzeugt sieben Fronten in den Takten 9 bis 81. Sie treffen in den Takten 32 bis 104. Die ersten beiden Wärmetakte liegen bei 68 und 104. Von 85 Lebenspunkten bleiben nach sieben direkten Treffern und zweimal vier Punkten Nachbrand sieben übrig. In Takt 140 sind es drei, in Takt 176 stirbt die Wache. Der Spieler erhält einmal 25 Fokus.

Zum Vergleich blieben mit den alten Werten nach einer Weltsekunde 14 Lebenspunkte. Nach dem Ausbrennen des Bündels waren es zwei. Beim Fächer verlängerte die nahe Brandstelle den Nachbrand in dieser Testszene bis zum Tod in Takt 251. Die neue Darstellung wurde zuerst bei 100 ms und neun Punkten geprüft. Die Zahlen belegen den Unterschied in dieser Szene. Wie der stärkere Hitzesatz im gesamten Spiel wirkt, bleibt eine Frage für den Spieltest.

Die Szene lief in Chrome mit Playwright über Maus und Tastatur, emulierte Touch-Eingaben im Hoch- und Querformat sowie ein virtuelles Gamepad. Der Test gibt Blickrichtung, Anschlag und Spieltakt vor. Touch wählt die Waffen über das Rad. Am Pad und teils am Desktop setzt der Test die Platznummer direkt. Die Schüsse, der Fokus, das Ausweichen und der Umbau verwenden die jeweiligen Eingabeereignisse. Für den Lastvergleich schaltet er Spielerschaden ab und wechselt je Minute zwischen Dragon’s Breath, Gas und Hitzesatz. Das niedrige Profil zeichnet die Effekte mit 30 Aktualisierungen pro simulierter Sekunde. In 180 simulierten Sekunden wurden 78 Garben, 17 Gasgranaten und 334 Flammenfronten abgegeben.

| Minute | Geschosse max. | Zonen max. | Fronten max. | Aktive Einträge in den sechs Grafikpuffern max. |
| --- | ---: | ---: | ---: | ---: |
| 1 | 1 | 5 | 6 | 108 |
| 2 | 1 | 4 | 6 | 159 |
| 3 | 1 | 5 | 5 | 182 |

Die Puffer fassen zusammen 481 Einträge einschliesslich Hülsen und Magazine. Nach sieben weiteren Sekunden ohne Schuss waren alle Fronten und Zonen abgelaufen. Nach dem Zurücksetzen waren alle sechs Puffer leer. Im Prüflauf mit Radeon 740M, ANGLE/D3D11 und 1280 × 720 betrug der Abstand der Browserbilder vor und nach dem Lauf jeweils 16,7 ms im Median. Das 95. Perzentil lag vorher bei 17,0 ms und nachher bei 16,8 ms. Grundlage sind je 36 `requestAnimationFrame`-Intervalle mit wiederholtem Rendern des jeweiligen Zustands. Die Messung erfasst weder die reine GPU-Zeit noch eine Framerate für andere Geräte.


Eine zweite Messung mit `python -B -X utf8 tests/soldaten.py --gpu --dauer` lief in Chrome bei 1152 × 648 mit derselben GPU und mit normaler Bildschleife. Die Testeingabe schwenkte seitlich und wechselte alle 15 Weltsekunden den Modus. Der Eigenschaden war im Hof abgeschaltet. In 180,01 Sekunden wurden 10 799 Bilder und 1009 Schüsse gezählt. Der Bildabstand betrug 16,7 ms im Median, 17,0 ms am 95. Perzentil, 17,2 ms am 99. Perzentil und höchstens 33,4 ms. In jeder Minute waren maximal sechs Fronten und zehn Brandstellen aktiv.
