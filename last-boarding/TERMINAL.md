# Last Boarding · Schüsse und Evakuierung

Stand 18. Dezember 2026, ausgehend von `de30eac`. Die Bilder stammen aus dem laufenden Spiel in Chrome bei 960 × 540 Pixeln. Für die Vergleiche hat der Test die Kamera und den Zeitpunkt der Animation festgelegt. Beim Zielbild löst er den Waffeneffekt separat aus. Die Schusstests weiter unten verwenden die Spielfunktion `fire()`.

## Zielen

| Bisher | Mit Mündung am Lauf |
| --- | --- |
| ![Blitz links vom Visier](terminalbilder/zielen-vorher.jpg) | ![Blitz am Lauf unter dem roten Punkt](terminalbilder/zielen.jpg) |

[`view.js`](view.js) liefert die Mündung in den lokalen Koordinaten des Waffenmodells. [`boardingPlume`](effects96.js) setzt Blitz und frischen Rauch an diese Stelle. Beim Zielen verdeckt der Visierrahmen den dahinterliegenden Teil des Blitzes. Der Rauch darf erst mit der Zeit seitlich abziehen. Mit Schalldämpfer entsteht der Rauch am verlängerten Lauf, der helle Blitz entfällt.

## Evakuierung

![Zwei Gegner auf getrennten Rolltreppen hinter der Gruppe](terminalbilder/rolltreppe.jpg)

Die ersten beiden Gegner betreten die Abflugebene zeitversetzt und laufen auf getrennten Rolltreppen herunter. Das geschlossene Gitter hält beide oberhalb des Durchgangs auf. Nach dem Tastendruck warten sie noch 0,46 Sekunden, bis der Weg frei ist. Erst im Erdgeschoss übernimmt die Kampf-KI. Weitere Verstärkung nutzt dieselben Zugänge. Der Kurier behält seinen eigenen Fluchtweg. Bei der späteren Verteidigung des Gates kommt Verstärkung durch den Personaltrakt und von der Abflugebene.

- [`mission.js`](mission.js) aktiviert die Figuren, aktualisiert die Höhe mit `floorAt` und dreht Fahrtrichtung und Pfeile der Rolltreppen für die Evakuierung um.
- [`field-events.js`](field-events.js) legt in `approach` die Wege fest und führt die Figuren mit `enter` von Punkt zu Punkt.
- [`airport-ai.js`](airport-ai.js) speichert den laufenden Wegabschnitt zusammen mit der Position. Bestehende Spielstände ohne Wegabschnitt bleiben lesbar.

## Oberflächen und Deckung

| Bisher | Mit neuen Materialien |
| --- | --- |
| ![Pflanze und Schalter vor der Überarbeitung](terminalbilder/pflanze-vorher.jpg) | ![Geformte Blätter, runder Topf, Schalterfront und gerippte Stufen](terminalbilder/pflanze.jpg) |

![Schalter mit Lüftungsgitter, Arbeitsplatte und Anzeige](terminalbilder/schalter.jpg)

[`surfaces.js`](surfaces.js) erzeugt die Muster lokal. [`light.js`](light.js) verwendet die vier Kanäle einer gemeinsamen Textur für Stein, gebürstetes Metall, Gewebe und Holz. Rolltreppen, Blätter und Schalter haben eigene Details. Im [Training](training.js) tragen die Frachtstücke Gurte und Beschläge, die Wände Lamellen und der Boden ein Gummiprofil.

## Was einen Schuss stoppt

| Situation | Verhalten |
| --- | --- |
| Pflanze | Der runde Topf und sein Rand stoppen den Schuss. Die Blätter lassen ihn durch. Beim Gehen bleiben die Ecken neben dem Topf frei. |
| Schalter, Stuhl, Regal | Feste Teile geben Deckung. Über einer Lehne oder zwischen Regalböden kann eine Kugel weiterfliegen. |
| Türen und bewegliche Teile | Die Trefferprüfung folgt der aktuellen Position der erfassten Bauteile. Eine geöffnete Tür gibt den Weg frei. |
| Gegner | Kopf, Rumpf, Arme und Beine folgen der Animation. Freiraum zwischen den Beinen und die transparenten Ecken des Gesichtsporträts ergeben keinen Treffer. |

[`contacts.js`](contacts.js) trennt die Laufwege von den Schusslinien. Feste Teile sind räumlich vorsortiert. Bewegliche Teile verwenden ihre aktuellen Transformationen. [`cast.js`](cast.js) bindet die Trefferformen an die Gelenke. Der jeweils nächste Treffer entscheidet, ob zuerst Deckung oder eine Figur erreicht wird. Die Formen sind vereinfachte Körper wie Quader, Kugeln und Zylinder. Kleine Zierelemente und die getragene Waffe zählen nicht zur Körperfläche. Geskriptete Schutzphasen wie beim Servierwagen bleiben erhalten.

## Prüfung

| Befehl ab Projektwurzel | Ergebnis |
| --- | --- |
| `node --test tests/last-boarding*.test.cjs` | 66 von 66 bestanden. Dazu gehören alle 29 Mündungen mit und ohne Schalldämpfer bei drei Zielstellungen, sieben Gegnerrollen in verschiedenen Posen sowie ein gespeicherter Weg auf der Rolltreppe. |
| `python -X utf8 tests/last-boarding-arsenal.py` | Werkstatt, 29 Waffen im Training und Einsatz, Touch-Bedienung und 116 Audioquellen geprüft. In der aufgebauten Halle wurden Topf, Blätter, Lehne, Schalter, Kopf, Rumpf und Fehlschuss geprüft. Der Test beobachtet zudem den zeitversetzten Start der beiden Wachen, die getrennten Spuren, das Warten am Gitter und das Eintreffen unten. |
| `python -X utf8 tests/last-boarding-browser.py` | Vier Kampagnenläufe bis zum Ende, je zwei über Café und Lounge. Darunter waren übersprungene Filme, reduzierte Bewegung, Touch und geladene Kontrollpunkte. |

Die Browserprüfungen liefen automatisiert mit Playwright in Chrome 159 und SwiftShader. Touch war emuliert. Tests auf einem physischen Mobilgerät und Messungen der Bildrate stehen aus.
