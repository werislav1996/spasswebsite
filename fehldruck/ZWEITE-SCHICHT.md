# FEHLDRUCK · Zweite Schicht

Auf dem Titelbild öffnet **Zweite Schicht** die zweite Kampagne. Sie umfasst sechs Kapitel mit je vier Abschnitten. Die Auswahl der fünf Sondereinsätze und der Spielstand von *Martin stirbt um fünf* bleiben erhalten.

## Einstieg und Fortsetzung

Ist noch keine Ausgabe archiviert, beginnt die Geschichte mit Emils Koffer. Liegen bereits Ausgaben vor, lässt sich beim Start eine davon auswählen.

| Erstausgabe | Konsequenz |
| --- | --- |
| Die echte Ausgabe | Die Gepäckhalle ist über den öffentlichen Weg erreichbar. |
| Die erste Zustellung | Emil öffnet den Dienstweg hinter den Billettschaltern. |
| Mit eigenem Namen | Laras Kontakt öffnet den Zugang zum Westbalkon des Hotels. |
| Die offene Redaktion | Beide Zugänge sind offen. |

Der Start übernimmt Schwierigkeitsgrad, Ausrüstung und gewählte Aufträge. Die Aufträge bleiben für die Dauer der Schicht gleich. Die drei Schwierigkeitsgrade haben getrennte Verläufe. Die Ausrüstung kann vor dem nächsten Kapitel im Archiv angepasst werden.

Der Kapitelanfang und die drei Abschnittswechsel sind Kontrollpunkte. Nach einem Kapitel bleibt die nächste Station freigeschaltet, auch wenn das Spiel während des Berichts geschlossen wird. **Neue Schicht** zeigt vor dem Überschreiben die Auswahl der Ausgangsgeschichte. Die bisherige Schicht bleibt bis zum tatsächlichen Start erhalten.

## Die Strecke

| Kapitel | Aufgaben und Besonderheiten | Musik |
| --- | --- | --- |
| Zürich HB | Koffer suchen, über die laufende Rolltreppe zum Schliessfach, Weiche bedienen und den Schlüssel auf Gleis 2 sichern. Die Pendelzüge fahren hinter der Gleissperre ein. | Umsteigen in Zürich |
| Seehotel | Gästebuch prüfen, mit dem Glaslift zu Zimmer 107 fahren, die Kamera auf dem Balkon finden und auf dem Dach die Übertragung zurückverfolgen. | Walzer ohne Gäste |
| Rechenzentrum | Netz trennen, beide Kühlkreise öffnen, das rote Band auswerfen und den Frachtaufkleber auf dem Wartungssteg lesen. Die Reihenfolge der Ventile ist frei. | Kalte Reserve |
| Güterzug 40 | Postwagen öffnen, über das Dach gehen, die Bremsleitung kuppeln und den Frachtbrief lesen. Tunnel und freie Strecke wechseln während der Fahrt. | Vierzig Achsen |
| Industriehafen | Den Kai beleuchten, beide Kranlasten in beliebiger Reihenfolge lösen, die Möwe betreten, Siegel sichern und das Steuerhaus erreichen. Regen und Blitz reagieren auf die Optionen für Bewegung und Blitze. | Fallender Druck |
| Villa am Zürichberg | Über die Loge zum Flügel, die verschiebbare Bücherwand öffnen, das Original aus dem Tresor holen, die Gegendarstellung setzen und drucken. | Dianas Handschrift |

Nach dem Rechenzentrum lässt sich das Band versiegeln oder an die Redaktion geben. Im zweiten Fall öffnet ein ehemaliger Setzer den direkten Zugang durch das Archiv der Villa. Nach dem Druck entscheidet Diana über die Zukunft der Zeitung. Die beiden Entscheidungen ergeben vier unterschiedliche Schlusstexte. Der Abspann kann über den Titel erneut gelesen werden.

## Wertung und Versorgung

Die Druckfrist beträgt pro Kapitel drei Minuten und für die gesamte Schicht 18 Minuten. Ein Kapitelbericht enthält Rang, Stempel, Zeit und Abzüge. Für die Laufbahn zählt die gesamte Kampagne als ein Abschluss. Schüsse, Treffer, persönliche Waffenrekorde, Neustarts und Strafzeit werden über alle sechs Kapitel zusammengeführt. Die Kennung des letzten Kapitels verhindert eine zweite Wertung beim Wiederöffnen des Abspanns.

Für alle fünf Sondereinsätze und alle sechs neuen Kapitel gelten beim Abschnittswechsel diese Mindestwerte. Höhere Vorräte bleiben erhalten.

| Stufe | Gesundheit | Rüstung | Anteil der maximalen Reserve |
| --- | ---: | ---: | ---: |
| Leicht | 78 | 20 | 100 % |
| Normal | 60 | 10 | 37 % |
| Schwer | 43 | 0 | 18 % |

**Letzte Reserve** unterbindet das automatische Auffüllen von Munition. **Ohne Sanität** unterbindet die automatische Heilung. **Überleben** unterbindet alle drei Hilfen. Gefundene Vorräte und die Munition in den Magazinen behalten ihre eigenen Regeln.

## Module und Speicherung

- `schicht-orte.js` definiert die gemeinsame Reihenfolge, 29 Arbeitsstationen, Zugänge, Patrouillen, Versorgung und Kollisionskörper. `extras.js` führt die elf Schauplätze in `allEditions` zusammen. Die fünf Einzeleinsätze bleiben separat über `Object.keys(editions)` aufzählbar.
- `zweite-schicht.js` steuert Einstieg, Zwischenberichte, Entscheidungen und Schlussbilanz. Es speichert den Verlauf unter `nassfutter.fehldruck.archiv.v1.zweite.<difficulty>`. `validShift` prüft beim Laden die Reihenfolge, die Spielkennungen, die Regeln, die Entscheidungen und die Zahlenfelder. Der vollständige Kontrollpunkt wird wie bei den Sondereinsätzen von `progress.js` verwaltet und nur mit passender Spielkennung wiederaufgenommen.
- `assignments.js` verwaltet die Abschnitte, Auftragshinweise, die laufenden Rolltreppen, die Liftfahrt, die Versorgung und den Funk. `funk-schicht.js` enthält 30 Sprecherbeiträge von Diana und Lara.
- `welt-schicht.js` baut die Kulissen als 3D-Geometrie und führt die Kamerafahrten aus. `world-extras.js`, `world-revier.js` und `world-night.js` ergänzen Schalter, Licht, Wetter, Deckung und Beschädigungen.
- `audio/fahrplan.js` enthält sechs Partituren mit eigenen Bassfiguren, Antworten und Schlüssen. `audio/einsatzklang.js` ordnet Räume, bewegte Quellen, Aktionsgeräusche und periodische Ereignisse zu. In `soundscape.js` bestimmen die Zugposition, die Kühlung, der Lift, der Donner und die laufende Presse auch, wann die Wachen Schritte schlechter hören.

## Wiederholbare Prüfung

Befehle im Verzeichnis `fehldruck` ausführen.

```powershell
node tests/schicht-akte.mjs
node tests/zweite-schicht.mjs
node tests/sondereinsaetze.mjs
node tests/audio-bank.mjs
node tests/audio-fenster.mjs
python -B -X utf8 tests/zweite-schicht.py --gpu
python -B -X utf8 tests/zweite-schicht.py --gpu --touch --offen
```

Die Fahrten in Node spielen Bewegungen, Zielwechsel, Schüsse, Nachladen und Benutzung im normalen 120-Hz-Takt ein. Sie prüfen die Startpositionen, alle Zwischenkontrollpunkte, beide Reihenfolgen der Doppelaufgaben, den Film am Kapitelende und die Rückkehr zum Bericht. Mit `STUFE=hard` und `UNGENAU=1` wird zusätzlich ein schwerer Durchgang mit verzögertem, schwankendem Visier geprüft.

Der Browsertest benötigt Python, Playwright und Chrome. Er übernimmt die aufgezeichneten Eingaben und kontrolliert den Bildtakt. Die Menüs werden angeklickt oder angetippt. In jedem Kapitel wird die Seite nach dem dritten Abschnitt neu geladen und das Spiel im vierten Abschnitt fortgesetzt. Der Test prüft auch die Entscheidung nach Kapitel drei, den Abspann und die einmalige Wertung. Mit `--shots <Ordner>` werden Aufnahmen der Kapitel und Übergänge abgelegt. `--touch` verwendet Chromes Geräteemulation. Physische Android- und iPhone-Geräte sind damit nicht geprüft.
