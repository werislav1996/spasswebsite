# FEHLDRUCK · Hochhaus, Tramdepot, Posttunnel und Bank

Ausgangsstand ist `18cd5fd2912d5d2a5690ef297d275b13b02ef940`. Die Pläne zeigen dieselben Achsen vor und nach dem Umbau. In der [Vermessung](GRUNDRISSE.md) stehen die Geschosswerte und die Grenzen der Messung. Für die Summe zählt die im Verlauf beider Eingabefahrten erreichbare Standfläche auf einem 25-cm-Raster. Jede Zelle zählt je Geschoss einmal.

| Ort | Vorher in m² | Umbau in m² | Rundgang ohne Gefecht | Geprüfte Durchgänge |
|---|---:|---:|---:|---:|
| [Hochhaus](previews/grundrisse/index.html#tower/0) | 8'589.1 | 10'427.5 | 575 m | 24 |
| [Tramdepot](previews/grundrisse/index.html#depot/5) | 7'755.9 | 9'575.6 | 391 m | 12 |
| [Posttunnel](previews/grundrisse/index.html#tunnel/5) | 7'959.8 | 9'136.1 | 266 m | 8 |
| [Banktresor](previews/grundrisse/index.html#vault/0) | 7'422.1 | 9'138.3 | 519 m | 18 |

Die Rundgänge enthalten Rückwege und Umkehrproben. Sie messen die horizontale Strecke der Spielfigur und lassen die Fahrt im Aufzug aus. Die Längen ergeben daher keine Sollzeit für das Spiel.

## 02 · Hochhaus

Die Südfassade rückt elf Meter nach aussen. Auf 18 gelangt man vom [Besucherraum](previews/grundrisse/tower-0-desktop-nachher.jpg) durch die Poststelle zur Loge und auf der anderen Seite in die Kontrolle. Im [Archiv](previews/grundrisse/index.html#tower/5) erreicht die Hauspost hinter der Rückgabe die beleuchteten Negativtische. Neben dem engen Regalgang liegen die Lesetische am Luftraum der Lobby.

Die beschädigten Treppen enden vor 20. Die Fahrt beginnt mit einem Tastendruck in der Kabine. Danach kann Martin zwischen den Kopierern wählen. Westlich liegen Vorzimmer und Direktion, östlich führen die Schnittplätze zur Tonkabine und zur Regie. Der [Sitzungssaal](previews/grundrisse/index.html#tower/10) verbindet die beiden Seiten. Sein verglastes Oberlicht liegt zwischen den Lüftern auf dem [Dach](previews/grundrisse/index.html#tower/15). Ein Geländer umschliesst die Öffnung. Das feste Glas und seine Stahlrippen halten Geschosse von beiden Seiten auf.

Die Kabinenprobe in `tests/sondereinsaetze.mjs` prüft den bereits besetzten Empfang, beide Warnschüsse und mindestens 0,9 Sekunden zwischen passierbarer Tür und erstem Schaden. `checkExit` läuft mit leerem Magazin zu beiden Kopierern, jeweils ohne und mit Fokus. Für den Glassprung startet `glassExit` aus der gesicherten Kabine.

## Güterhafen

Die drei Gangways haben an beiden Seiten ein Geländer. Schüsse gehen zwischen den Holmen hindurch. Pfosten und Holme fangen Treffer ab. Am nördlichen Aufgang schützt die Ladung vor dem Blick vom Schiff. Zwischen Ladung und Reling bleibt der Kai begehbar. Der Zielpfeil führt auf der jeweiligen Seite des Wassers zur Kranbrücke.

## 05 · Tramdepot

Die Anzeige der Linie 9 zählt die verbleibende Fahrt bis Hardturm herunter. Wer den Wagen verpasst, kann am Endhalt einsteigen oder am Stellwerk das Signal sperren. Der letzte Kontrollpunkt wird erst am stehenden Wagen ausgelöst, an Bord oder direkt daneben.

Vom [Werkzeugraum](previews/grundrisse/depot-0-desktop-nachher.jpg) geht es auf Hallenniveau unter dem Prüfgleis hindurch. Die zweite Werkstatt liegt fünf Meter höher, mit einer 3 × 11 m grossen Grube im Werkstattboden. Wer zur Pause abbiegt, kann dort die Treppe nehmen und auf dem [Oststeg](previews/grundrisse/depot-1-desktop-nachher.jpg) ins Stellwerk gehen. Eine klare Scheibe lässt den Blick auf den Halt der Neun zu und fängt den ersten Schuss ab.

`shunt` in `assignments.js` lässt die Neun zwischen Sekunde 10 und 28 ihrer Fahrkurve mit 65 Prozent des bisherigen Tempos rollen. Die Fahrzeugposition bleibt an die gespeicherte Fahrzeit gebunden. In `world-transport.js` folgt die Höhe von Draht und Stromabnehmer den Stegen über dem jeweiligen Gleis. Der frühe Einstieg, die Mitfahrt zum späteren Halt und das Sperrsignal nach verpasstem Wagen haben eigene Testläufe.

## 06 · Posttunnel

Die Anzeige nennt den Abschnitt des Wagens R 17 und die verbleibende Fahrzeit. Wer über das Pumpenpodest vorausläuft, bekommt die Meldung zur Kapsel an der Endstation erst dann, wenn der Wagen tatsächlich da ist oder die Kapsel bereits mitgeführt wird.

Die [drei Anliefertore](previews/grundrisse/tunnel-0-desktop-nachher.jpg) führen zur Sortierung. Neben den Rollbehältern beginnt der abgetrennte Weg an den Pumpen entlang. Die Treppe führt über die Trennwand auf die Galerie. An deren Ostende ist das Gleis R 17 von oben sichtbar. Der Querstollen mündet vor der Druckkammer wieder auf Hallenniveau. Auch der Weg entlang der Bahn und durch die Wartungsbuchten bleibt offen.

Die Pumpenstation löst den Kontrollpunkt an der Druckkammer noch nicht aus. Das Ziel zeigt am Fuss der Treppe je nach Position der Sendung zur Galerie oder zum Querstollen. Der Test kontrolliert die freie Sicht vom Oststeg auf die Gleisachse bei x = 105 m und z = 38 m. Anschliessend bleibt Martin dort stehen. Bei der Vorbeifahrt zwischen z = 37 und 39 m muss der bewegte Wagen selbst in mindestens 60 Simulationsschritten als erstes Objekt auf der Blicklinie liegen.

## 07 · Banktresor

Sobald Martin den Kundensaal erreicht, fährt der Transport schneller. Auf den letzten sechs Metern zur Übergabe am Nordtor rollt er in normalem Tempo. Das Buch lässt sich dort aus dem Wagen nehmen. Wer die Übergabe verpasst, findet es am Schalter. Bei Alarm laufen je nach Schwierigkeitsgrad bis zu drei freie Wachen zum Saal.

Fünf [Beratungszimmer](previews/grundrisse/vault-0-desktop-nachher.jpg) haben je einen Eingang vom Kundensaal und einen rückwärtigen Zugang zum Personalgang. Dort führt der Weg hinter der Schliessfachreihe zur [Kapselstelle](previews/grundrisse/vault-1-desktop-nachher.jpg). In `assignments.js` unterscheidet `bankSeitenraum` beide Abschnitte des Personalgangs und die Beratung. Erst an der vorderen Tür löst der Eintritt in den Saal den Kontrollpunkt aus. Die zweite Eingabefahrt prüft den Wechsel beidseits der Tür von Beratung 4. Im Norden biegt der Transport innerhalb der Wertschleuse ab. Die Öffnung zur Seite hält die Kurve frei. Zählraum und Übergabe liegen im verlängerten, vom Publikum abgetrennten Trakt auf derselben Höhe. Die Aktenfächer in `world-below.js` folgen der neuen Aussenwand. Der Einsatz erlaubt weiterhin das Abfangen auf der Strecke und das Abwarten am Ziel.

## Code und Prüfung

- In `sonderbau.js` erzeugen `verlag`, `montage`, `nachtpost` und `banktrakt` die begehbaren Flächen, Wände, freien Öffnungen und Möbel. Die Aufrufe stehen in `extras.js` und `world-maps.js`. `world-sonderbau.js` zeichnet die Bauteile und die ortstypischen Arbeitsplätze. `unterbau` in `arbeitsplatz.js` liefert Tischplatte und Gestell für Bild und Schussprüfung.
- In `dienstplan.js` liegen die angepassten Runden bei «Negativtisch», «Rangierfunk», «Rollbehälter» und «Kundensaal». `previews/grundrisse/sonderwege.js` enthält die örtlichen Wege für Publikum, Personal, Waren und die Angaben zum Licht. Die Linien mit Spielspuren in der Galerie stammen aus den Eingabefahrten.
- `tests/sonderwege.mjs` prüft zuerst die Standorte der Wachrunden. Danach fährt es die Wege ohne Gegner mit `path` und `move` in höchstens 7 cm langen Schritten ab. Es prüft an jedem neuen Durchgang die Mitte, beide Seiten und die Sicht auf Augenhöhe. Den Aufzug bedient es in der Kabine über `perform` und lässt die Fahrt mit neutraler Eingabe laufen.
- `tests/sonderblick.mjs` prüft 1'240 Sichtlinien an den 62 Durchgängen. Eine Wache steht gegenüber, jeweils mittig oder 5,5 cm neben der linken und rechten Laibung, einmal zur Öffnung und einmal zur Wand hin. Für beide Blickrichtungen müssen `clear`, `wall` und `aimHit` auf Kopf- und Rumpfhöhe übereinstimmen. Ausserdem durchläuft jeder der vier geänderten Posten seinen Dienstweg mit `postenDienst` und `order` einmal normal und einmal hinkend. Die Probe endet am ursprünglichen Posten und lässt keinen ausgelassenen Halt zu.
- `--fluegel` ergänzt die beiden Hochhausfahrten sowie die jeweils zweite Fahrt in Depot, Tunnel und Bank um die neuen Bereiche. Die regulären Spielziele, Schusswechsel und Eingaben bleiben aktiv. `tests/vermessung.mjs` schaltet diese Variante bei der Nachher-Messung automatisch zu. Die Browserbilder in der Galerie zeigen feste Vergleichspositionen mit 1,65 m Augenhöhe. Das Querformat stammt aus der Touch-Emulation von Chrome auf dem PC.

Die folgenden Befehle laufen aus `fehldruck/`.

```sh
node tests/sonderwege.mjs
node tests/sondermissionen.mjs
node tests/sonderblick.mjs
node tests/strahlen.mjs
node tests/vermessung.mjs nachher tower depot tunnel vault
node tests/sondereinsaetze.mjs tower --sicht --fluegel
node tests/sondereinsaetze.mjs depot --sicht --fluegel
node tests/sondereinsaetze.mjs tunnel --sicht --fluegel
node tests/sondereinsaetze.mjs vault --sicht --fluegel
node tests/sondereinsaetze.mjs tower --glas --fokus
node tests/sondereinsaetze.mjs depot --spaet
node tests/sondereinsaetze.mjs depot --verpasst
node tests/sondereinsaetze.mjs vault --durchbruch
node tests/dienst-wege.mjs
node tests/fahrbetrieb.mjs
node tests/einrichtung.mjs
node tests/kulissen.mjs
python -B tests/einsaetze.py --gpu --only tower depot tunnel vault
```
