# FEHLDRUCK 5.0 · Treffer und Feuer

Im Übungshof lässt sich der Unterschied direkt sehen. Triff den Waffenarm einer Wache und anschliessend die Brust. Beim Nachladen und beim Sturz folgt die erste Stelle dem Ärmel. Wechsle während der Pause die **Comicgewalt**. Die Lebenspunkte, die Reaktion der Wache und die abgelegte Waffe bleiben gleich.

## 5.0a · Sichtbare Treffer

- Kopf, Brust, Bauch und beide Arme und Beine haben eigene Trefferstellen. Die Uniform trägt bis zu acht lokale Spuren. Überlappende Einschläge und Körner derselben Garbe teilen sich ein Muster.
- Metall, Stoff, Schrot und Sprengtreffer sehen unterschiedlich aus. Ein Austritt braucht einen bestätigten zweiten Schnitt durch die getroffene Körperzone. Er verursacht keinen weiteren Schaden.
- Tropfen folgen dem Treffer und treffen auf die Umgebung. Die Blutlache entsteht erst beim Liegenbleiben auf einer geeigneten Fläche. Auf schmalen Stufen wird sie kleiner. Eine spätere Druckwelle lässt sie auf der ursprünglichen Unterlage zurück.
- Auch der Kontaktstreifen berücksichtigt die damalige Haltung und die damals sichtbaren Spuren. Beim Wechsel einer Wache werden ihre alten Spuren entfernt.

## 5.0b · Grosskaliber und Explosionen

Bei einem tödlichen, direkten Kopftreffer entscheidet die durchgekommene Wirkung. Barrett M82A1, Barrett M95, Solothurn S18-1000 und Nitro Express .700 erreichen die stärkste der drei Stufen. Im Arsenal 136 gilt dies auch für die CheyTac M200 Intervention und die Browning M2. Für schwere Revolver, Präzisionswaffen, Slugs und nahe Schrotgarben gelten eigene Grenzen. Eine kleine Sprengpatrone kann einen lokal begrenzten Ausbruch auslösen.

Bei Explosivschrot zählt der tatsächliche Kopfkontakt auch dann, wenn zuerst der Rumpf getroffen wird. Die Körner behalten ihre Flugbahnen. Der gemeinsame Treffer gibt nur einmal Abschuss und Trefferakzent. Bei einer Druckwelle entscheidet die Sichtprüfung für jede der sieben Körperzonen. Ein verdeckter Kopf bleibt geschützt. Für Bosse, Duelle, K.-o. und friedliche Einsätze gelten die bisherigen Sonderregeln.

## 5.0c · Feuer

Ein einzelner direkter Kontakt wirkt bei einer ungeschützten Wache ohne frühes Löschen wie folgt.

| Quelle | Sofort | Nachbrand | Gesamtschaden |
| --- | ---: | ---: | ---: |
| Flammenwerfer, Bündel oder Fächer | 12 LP | 8 × 5 LP in 2,4 s | 52 LP |
| Unterlauf-Flammenwerfer | 8 LP | 5 × 4 LP in 1,5 s | 28 LP |
| Brandmunition, Brandpfeil, Brandbolzen | modellspezifisch | ein zusätzlicher Takt | modellspezifisch |
| Dragon’s Breath, Hauptwaffe | modellspezifisch | sechs Takte in 1,8 s | modellspezifisch |
| Dragon’s Breath, Unterlauf | modellspezifisch | vier Takte in 1,2 s | modellspezifisch |

Die Weltuhr gibt alle 0,3 Sekunden einen Takt vor. Mehrere Quellen benutzen dieselbe Uhr. Die stärkere Quelle hat Vorrang. Der breite Fächer behält seinen doppelten Verbrauch. Bestehende Bodenbrände behalten ihre eigenen Werte.

Ein starker Brandtod zeigt bis zu drei Sekunden Flammen und danach vier Sekunden Glut und Rauch. Verkohlter Stoff bleibt am Körper sichtbar. Diese Phase richtet keinen weiteren Schaden an und zählt keinen zweiten Abschuss.

## 5.0d · Reaktionen und Klang

Wachen ziehen die getroffene Seite zurück und versuchen brennende Kleidung auszuschlagen. Bei schwachem Brand können sie nach der ersten Abwehr wieder schiessen. Bei starker Hitze fliehen sie und suchen Platz für eine Löschrolle. Die Rolle löscht nur ausserhalb von Strahl und Bodenfeuer. Die Fallphysik übernimmt die aktuelle Haltung.

Unterschiedliche Klänge markieren Stoff, Schutz, Helm, schwere Kopftreffer und Sprengwirkung. Ein harter Aufprall klingt auf Beton, Metall und nassem Boden anders. Für Zündung, Knistern, Abwehr und Ausglühen verfolgt der Mischer bis zu drei Körperbrände gleichzeitig. Pausieren, Neustart und ein Wechsel der Wache beenden die zugehörigen Quellen.

| Comicgewalt | Darstellung |
| --- | --- |
| Voll | Alle Trefferbilder, Blutspuren, Kopfexplosionen, abgetrennte Teile und Verkohlung |
| Reduziert | Kleine Spritzer, vollständige Körper, schwächere lokale Russspuren und Feuer |
| Aus | Bewegung, Stoff- und Materialspuren sowie Feuerwarnung an lebenden Zielen. Kein Blut und keine sichtbare Verstümmelung oder Verkohlung |

## 5.0e · Abnahme

Die folgenden Befehle laufen im Verzeichnis `fehldruck`. Die Browserprüfungen verwenden Playwright und Chromium.

```sh
node tests/impact50.mjs
node tests/wunden50.mjs
node tests/brand50.mjs
node tests/trefferklang50.mjs
node tests/b05-munition.mjs
python -B tests/trefferklang50.py /tmp/treffer.wav
python -B tests/audio.browser.py
python -B tests/impact.py --shots /tmp/spielproben --mode beide --szene strahl spuren spreng kopf glut brand boden arm
```

Beim Zusammenführen mit Arsenal 136 wurden 136 Grundmodelle plus zwei Schrotmodule mit 599 Ladungszuordnungen geprüft. Dazu kommen 70 Schussversuche mit Sprengladung und 77 Brandprüfungen einschliesslich Unterlaufwerfer. Der separate Vergleich mit Varianten, Akimbo und Unterlauf umfasst 1’279 Fälle in 227 Konfigurationen. Weitere Prüfungen decken einen SWISSMAN-Spielstand, eine vollständige Werkhof-Welle, Fokus, Pause und die Gruppierung der 120 Simulationsschritte pro Sekunde bei 30, 60 und 120 Hz ab.

Für den Vergleich mit einer ausgepackten Fassung von `d083bd5e` den Pfad zum dortigen Spielordner übergeben.

```sh
node tests/brand50-bestand.mjs /pfad/zum/vergleich/fehldruck
node --expose-gc tests/impact50-last.mjs /pfad/zum/vergleich/fehldruck
```

Alle 153 Speicherzeitpunkte mit alten Flammenfronten oder laufendem Nachbrand ergaben nach dem Laden den ursprünglichen Schaden. Neue Treffer verwenden die Werte aus 5.0.

### Laufzeit und Speicher

Die folgenden Messwerte stammen aus der Abnahme von 5.0 mit 128 Grundmodellen vor dem Zusammenführen mit Arsenal 136. Die CPU-Probe misst Figuren, Fallphysik, lose Teile, Effekte und Weltmatrizen. Auf vier Aufwärmrunden folgen je Fassung und Profil acht Messrunden mit insgesamt 960 Bildern. Die Fassungen wechseln die Reihenfolge. Die folgende Tabelle zeigt für fünf getrennte Programmläufe jeweils den Median der fünf Zeiten am 95. Perzentil. Die letzte Spalte vergleicht jeden Lauf direkt mit seiner Referenz.

| Profil | Vorher | 5.0 | Spannweite in 5.0 | Läufe mit höchstens 10 % Mehrzeit |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 2,613 ms | 2,111 ms | 1,834–3,068 ms | 5 von 5 |
| Mobil | 3,088 ms | 2,641 ms | 1,077–3,704 ms | 4 von 5 |

Im dritten Mobil-Lauf stieg die Zeit von 3,263 auf 3,704 ms und lag damit 13,5 % über der Referenz. Der gemeinsame JavaScript-Speicher lag nach Bereinigung bei 47–48 MiB. Die Anzahl der Geometrien und Materialien blieb innerhalb jeder Fassung stabil. Die Szene benötigte in 5.0 maximal 84 aktive Partikel auf dem Desktop und 41 im Mobilprofil.

**Grenzen der Messung** · Die CPU-Werte schwanken auf diesem Rechner. Der vollständige Test mit `tests/impact-last.py` wurde wegen der langen Laufzeit der Softwaredarstellung abgebrochen. Für die Bildzeit einschliesslich GPU und für längere Werkhof-Partien steht die Messung auf realen Geräten aus.

### Tonprüfung

Der Browserlauf mit Web Audio in Stereo und Mono wurde vor dem Zusammenführen mit Arsenal 136 bestanden. Die separate 13-sekündige Hörprobe enthält 22 Quellen aus der Spielmischung. Der Test der zehn neuen Klänge prüft auch die Begrenzung auf drei gleichzeitig hörbare Körperbrände.

Der ältere Blindvergleich in `tests/audio-bank.mjs` verwechselt die dritte Schussvariante der RSh-12 mit der M82. Der Fehler tritt auch auf `d083bd5e` auf, sobald der Test alle aktuellen Waffen zählt. Die bestehenden Schussklänge und die Erkennungsschwelle blieben unverändert.
