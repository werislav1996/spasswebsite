# FEHLDRUCK 5.1 · Treffer und Rettung

Eine Wache verliert nach einem Handtreffer den Griff. Ein Kamerad zieht einen verletzten Schützen aus der Schusslinie. Auf dem Boden bleibt die Spur der Bergung. Wer später vorbeikommt, kann ihr folgen, sofern sie noch frisch und sichtbar ist.

Die 136 bisherigen Grundmodelle, die Bodendrohne **Murmeltier** und das elektromagnetische Gewehr **Gotthard** nutzen dieselbe Trefferverarbeitung. Die Reaktion hängt von Kontaktstelle, Haltung, Schutz, Munition und Umgebung ab. Bei einem Greifhaken, einer EMP-Entladung oder einer Betäubung gelten die jeweiligen Sonderregeln.

## Ausprobieren

1. **Üben** öffnen. In den Optionen zunächst **Voll** und eine Spurdauer von 30 Sekunden wählen.
2. Mit der Pistole am bewegten Modell einen Treffer am Waffenarm und einen am Oberkörper vergleichen. Unter **Extrem** werden die Spuren deutlicher. Beim Wechsel der Stufe bleiben die Treffer im Spiel erhalten.
3. Im Druckhaus auf Gruppen achten. Für eine Bergung braucht die Wache einen verfügbaren Helfer und einen erreichbaren, geschützten Ort. Rauch kann die Sichtlinie unterbrechen. Bei unmittelbarer Gefahr bricht der Helfer ab.
4. Bei der Brandbekämpfung können Wachen die ausgetretene Flüssigkeit beschädigter Wasserleitungen im Druckhaus oder den aktiven Rücklauf im Serverraum erreichen. Regen und nasser Hafenboden verkürzen die Sichtbarkeit frischer Bodenspuren. Sie löschen brennende Wachen nicht automatisch.

## Acht Teile des Updates

| Teil | Verhalten im Spiel |
| --- | --- |
| 5.1a · Kontaktstellen | Helm, Gesicht, Kopf, Schulter, Oberarm, Unterarm, Hand, Brust, Weste, Rücken, Bauch, Oberschenkel, Knie, Schienbein und Fuss werden unterschieden. Ein- und Austritt sitzen am bewegten Modell. Schrotkörner derselben Garbe teilen sich ein Muster. |
| 5.1b · Reaktionen | Die Haltung beim Treffer beeinflusst Zielen, Nachladen, Laufen, Knien und Deckung. Eine verletzte Schusshand kann den Griff verlieren. Je nach Zustand der anderen Glieder folgen Handwechsel, Stolpern oder Kriechen. |
| 5.1c · Spuren | Frische Lachen wachsen auf der Auflagefläche. Verwundete hinterlassen Tropfen oder Schleifspuren. Martin und Wachen können bis zu sechs abwechselnde Abdrücke aus einer frischen Lache tragen. Spritzer auf geeigneten Wandflächen, Möbeln, Schiebetüren und Fahrzeugen folgen der Oberfläche. |
| 5.1d · Stürze | 33 Übergänge berücksichtigen Bewegung, Treffer, Druck, Wände, Glas, Treppen und Geländer. Nachtreffer und spätere Druckwellen bewegen bereits Gefallene. Punkte, Munition und Beute werden dabei nur einmal vergeben. |
| 5.1e · Feuer und Druck | Brennende Wachen können zum Gurt greifen und ihre Tasche abwerfen. Magazine, Platten und Splitter fliegen mit eigener Drehung und treffen hörbar auf dem Untergrund auf. Helfer können Flammen ausschlagen. |
| 5.1f · Gruppen | Sichtbare schwere Treffer können Kameraden kurz erschrecken. Erfahrung, Gruppenstärke und Führung beeinflussen die Reaktion. Mögliche Folgen sind Deckung, Rückzug, Aufgabe, Selbstversorgung und Bergung. Ein Verband stoppt den Blutverlust. Ein dauerhaft verletztes Bein bleibt eingeschränkt. |
| 5.1g · Klang | 31 zusätzliche, im Browser erzeugte Geräusche und stimmhafte Laute für Treffer, Atmen, Husten, Rufe, Schleifen, Material, Verbinden und Löschen. Distanz, Richtung und Hindernisse färben den Klang. Dialog und Warnungen haben Vorrang. Verständliche Hilferufe erscheinen als Spieltext. |
| 5.1h · Einstellungen und Spielstände | Darstellung, Lautstärke und optionaler Blutverlust sind getrennt. Alte Spielstände ohne zusätzliche Kontaktangaben bleiben lesbar. Laufende Hilfe, frische Spuren, lose Teile und Körperzustände werden beim Laden geprüft. |

## Optionen

| Einstellung | Wirkung |
| --- | --- |
| Comicgewalt | Aus, Reduziert, Voll oder Extrem. Die Voreinstellung bleibt Voll. Bei Aus bleiben neutrale Hinweise auf Spuren, die Wachen bemerken können. |
| Blutmenge | 0 bis 100 %. Bei 0 bleiben Stoff- und Materialschäden erkennbar. |
| Spurdauer | 5 bis 55 Sekunden für trockene Bodenspuren. Auf nassem Untergrund und bei Regen im Freien verblassen frische Spuren früher. |
| Körperphysik | Automatisch berechnet bis zu sechs gleichzeitige Stürze ausführlich, im niedrigen Profil oder auf Touch bis zu drei. Einfach berechnet einen und Voll bis zu sechs. Weitere Körper verwenden die vereinfachte Bewegung. |
| Sichtbare Gefallene | Automatisch, 6, 12 oder Alle. Laufende Stürze, sichtbare Glut, K. o. und wichtige Figuren haben Vorrang. Beutewaffen bleiben separat sichtbar. |
| Schmerzlaute | 0 bis 100 % für die zusätzlichen Stimmen. Aufprall, Ausrüstung, Warnsignale und Dialog bleiben separat hörbar. |
| Blutverlust bei Gegnern | Standardmässig aus. Bei schweren Wunden höchstens 1 LP pro Sekunde, bis zu neun Sekunden ab dem Treffer. Ein neuer Treffer kann die Zeit verlängern. Mindestens 1 LP bleibt. |

Die sieben bisherigen Schadenszonen bleiben für Deckung und Grundschaden massgeblich. Die Grafikeinstellungen ändern weder die Trefferwertung noch die Wahrnehmungsregeln. Pro Figur werden bis zu acht lokale Trefferbilder gespeichert. Die Spielwelt behält höchstens 64 frische Bodenabdrücke und 48 lose Ausrüstungsteile. Kurzlebige Partikel und Spritzer sind reine Bildeffekte.

## Entwicklung und Prüfung

Aus dem Verzeichnis `fehldruck` starten. Die Bild- und Audiotests verwenden Chromium und Playwright.

```sh
node tests/arsenal51.mjs
node tests/zonen51.mjs
node tests/faehrte51.mjs
node tests/sturz51.mjs
node tests/versorgung51.mjs
node tests/versorgung51-bild.mjs
node tests/klang51.mjs
node tests/impact50.mjs
node tests/brand50.mjs
node tests/b05-munition.mjs
node tests/flugbahn.mjs
node tests/fokusflug.mjs
node --expose-gc tests/impact50-last.mjs
python -B tests/optionen51.py
python -B tests/klang51.py /tmp/fehldruck-51.wav
python -B tests/impact.py --mode beide --shots /tmp/fehldruck-51
```

Der Grundladungstest erfasst alle 138 Modelle. Bei 132 meldet die Testszene einen direkten Kontakt mit genauer Trefferstelle und Klang. Taser, Leuchtsatz, Flammenwerfer, Haftladung, Gämse und Hornisse haben eigene Abläufe. Die ergänzenden Prüfungen umfassen 605 Munitionszuordnungen inklusive zweier Schrotmodule, 71 Sprengladungen im Schussversuch und 77 Brandladungen. Die Touch-Bilder stammen aus einer Emulation. Der CPU-Test misst die Figuren, Physik, Effekte und Weltmatrizen ohne GPU.

### Messung gegen den vorherigen Stand

Die Vergleichsszene lief gegen `33d848c4` mit jeweils 960 gemessenen Bildern pro Profil und Version. Die Zeiten gelten nur für die CPU-Arbeit dieser Szene im Testrechner. Sie erlauben keine Aussage über die Bildrate auf einem bestimmten Gerät.

| Profil | Median vorher | Median 5.1 | 95. Perzentil vorher | 95. Perzentil 5.1 |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 0,882 ms | 0,789 ms | 2,660 ms | 2,174 ms |
| Niedrig | 0,781 ms | 0,838 ms | 3,681 ms | 2,831 ms |

Der gemeinsame JavaScript-Speicher beider Versionen lag nach der Speicherbereinigung in allen acht Messrunden pro Profil gerundet bei 50 MiB. Die neue Szene verwendet 162 Geometrien und 44 Materialien, zuvor waren es 160 und 43.
