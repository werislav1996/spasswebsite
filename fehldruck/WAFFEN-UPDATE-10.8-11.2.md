# FEHLDRUCK · Waffenwerkstatt 10.8 bis 11.2

Öffne **Archiv → 3D-Waffenbank**. Mit der Suche nach `11.0` findest du die acht Modelle mit neuen Teilen. Wähle ein Gehäuse oder einen Vorderschaft und starte die zugehörige Sonderprobe. Mit `Sonderprobe Vom flachen zum hohen Bogen` gelangst du zum Handmörser.

## 10.8 · Schaftanschlüsse

- **SIG SG 550-1 Sniper** – Im Taktik-Kit mit Zusatzdetails sitzt das Gelenk der Heckstütze direkt unter dem Stummelschaft. Beim Wechsel auf einen langen Schaft nimmt es seine ursprüngliche Grösse und Position wieder ein.
- **S&W Model 500** – Ein Zapfen verbindet die Gabelstütze auch bei breitem Griff mit dem Rahmen.
- **GM-94** – Der Schaftköcher sitzt am linken Holm des Schlaufenbügels. Er folgt dem Scharnier beim Einklappen.

## 10.9 · Magazine und Füllstände

Die letzten elf Trommelvarianten haben einen sichtbaren Patronenvorrat und bewegliche Spannräder erhalten. Damit sind alle 110 Trommelvarianten abgedeckt, darunter 45 mit zwei Seiten. Bei der **Gilboa Snake** kannst du die Magazine getrennt entnehmen. Bei der **AF2011** bewegen sich beim Doppelschuss beide Seiten gleichzeitig. Beim **Steinwächter** bleibt der Füllstand auch auf dem Stativ sichtbar.

Insgesamt wurden 51 Magazinvarianten an 21 Modellen überarbeitet. Dazu gehören neben den Trommeln auch Tellermagazine, Gurtkästen und kurze Wechselmagazine.

## 11.0 · Sieben Gehäuse und vier bewegliche Vorderschäfte

| Modell | Teile |
| --- | --- |
| Handmörser Steinadler | Offener Rohrrahmen und Schultergehäuse mit beweglicher Ladeklappe |
| Gilboa Snake | Geteiltes Gehäuse mit zwei offenen Laufmänteln |
| AF2011 | Doppelkarabiner mit Visiersteg und eigener Akimbo-Vorführung |
| Metal Storm | Offener Laufkäfig |
| Gotthard | Kurzgehäuse mit freiliegendem Beschleuniger |
| Steinwächter | Kompaktwiege |
| GM-94 | Gleitkufen und Kerbgriff |
| Neostead 2000 | Gleitkufen und Kerbgriff |

Bei den beiden Pumpwaffen fahren die Griffe mit dem jeweiligen Schlitten. Die Kamera folgt dem Griff auch beim Rückweg. Die elf Teile sind im Werkhof erhältlich und lassen sich zusammen mit der übrigen Ausrüstung speichern.

## 11.1 · Handbewegungen und Anschlag

Beim beidhändigen Einsatz unterscheiden sich die Wege der Ersatzmagazine nach ihrer Form. Die Stützhand greift bei schweren Magazinen vor dem Einsetzen nach. Beim Prüfen der Waffe verändern Lauf, Magazin und Schaft die Haltung. Draht- und Teleskopschäfte bewegen sich beim Anlegen, Laufen und Nachladen.

Beim **Handmörser** dreht sich das Modell aus der Hüfte um die Mündung. Mit angelegter Optik übernimmt der Stützarm den Wechsel zwischen hohem und flachem Bogen, damit das Ziel im Glas bleibt. In der Vorführung kannst du die beiden Bögen und das Anlegen einzeln auf der Zeitachse anwählen.

## 11.2 · Detailansichten und Prüfung

In der Einzelansicht schaltet ein Teilewechsel jeweils eine passende Nahaufnahme frei. Die Kamera orientiert sich an den Montagepunkten. Bereits vorhandene Spezialaufnahmen bleiben erhalten. Die 2’549 zusätzlichen Kombinationen aus Modell und Teil nutzen gemeinsame Kamerafahrten für gleichartige Teile.

| Teilegruppe | Einzeln aus der Serie wählbare Alternativen mit Detailansicht |
| --- | ---: |
| Optiken | 442 |
| Mündungsaufsätze | 260 |
| Läufe | 466 |
| Vorderschäfte | 250 |
| Griffe | 745 |
| Schäfte und Abschlüsse | 521 |
| **Gesamt** | **2’684** |

Die Werkstatt überspringt bei der Berechnung der Modellpositionen ausgeblendete Baugruppen, auch wenn sie erst beim Einbau erstellt wurden. Beim erneuten Einblenden werden ihre Gelenke aktualisiert.

### Tests

- `node tests/werkstatt108.mjs` prüft die Schaftanschlüsse mit leeren Magazinen.
- `node tests/werkstatt104.mjs` und `node tests/werkstatt109.mjs` prüfen die Trommeln und die 3’480 Füllstände der überarbeiteten Varianten.
- `node tests/werkstatt110.mjs`, `node tests/werkstatt87-werkhof.mjs --110` und `node tests/werkstatt111.mjs` prüfen Geometrie, Kauf, Speicherung und Animationen.
- `node tests/werkstatt112.mjs` prüft die Zuordnung und Suche der Detailaufnahmen sowie Kamerabilder in beiden Bildschirmformaten. Mit `--alle` wird jede neue Zuordnung abgespielt.
- `node tests/werkstatt107.mjs` und `node tests/werkstatt107.mjs --alternativ` prüfen jedes Gehäuse mit zwei verschiedenen Ausstattungen, vollen und leeren Magazinen, Sichtlinien, Licht, Griffen und Mündungen. Die Kombinationen sind Stichproben aus dem gesamten Teilekatalog.
- `python3 tests/werkstatt48.py --aktuell` prüft die 3D-Waffenbank in Chromium mit Maus und gedrosselter Touch-Emulation.
