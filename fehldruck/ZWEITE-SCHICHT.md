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

Gesichert wird am Kapitelanfang und beim ersten Betreten eines höheren Abschnitts auf festem Boden. Das Ziel ist auch vor dem vierten Abschnitt benutzbar. Ein übersprungener Abschnitt löst keine nachträgliche Versorgung aus. Zurücklaufen gibt weder Nachschub noch Fokusenergie. Nach einem Kapitel bleibt die nächste Station freigeschaltet, auch wenn das Spiel während des Berichts geschlossen wird. **Neue Schicht** zeigt vor dem Überschreiben die Auswahl der Ausgangsgeschichte. Die bisherige Schicht bleibt bis zum tatsächlichen Start erhalten.

## Die Strecke

| Kapitel | Aufgaben und Besonderheiten | Musik |
| --- | --- | --- |
| Zürich HB | Emils roten Wagen in der Westhalle abfangen oder über die Rolltreppen zur Gepäckausgabe an Gleis 2. Ohne Emils Hilfe ist die öffentliche Halle offen. Vor Personen hält der Wagen an. Am Endpunkt wartet der Koffer, bis Martin ihn öffnet. | Umsteigen in Zürich |
| Seehotel | Vom Glaslift der roten Kameraleitung über die Osttreppe zum Dachgarten folgen und den Empfänger zurückverfolgen. Laras Kontakt ermöglicht den direkten Weg über den Westbalkon. | Walzer ohne Gäste |
| Rechenzentrum | Der gedeckte Nordring und der kurze, offene Südring führen zu Laufwerk 04. Das rote Band dort auswerfen. Beide Kühlkreise laufen bereits. | Kalte Reserve |
| Güterzug 40 | Im Wageninneren vorrücken oder auf das Dach wechseln. In der Zugleitung den Namen des Schiffs an Diana funken. Die Tunnel verdecken Schrittgeräusche. | Vierzig Achsen |
| Industriehafen | Über den Steg an Bord der Möwe. Der Prägestempel blockiert den Aktenvernichter. Das Original am Notgriff herausziehen oder im Steuerhaus den Rücklauf einlegen. Die Walzen geben das Blatt frei. | Fallender Druck |
| Villa am Zürichberg | Im Musikzimmer die Bücherwand verschieben oder durch das offene Archiv zur Privatdruckerei gehen. Dianas bereits gesetzte Gegendarstellung drucken. | Dianas Handschrift |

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

- `schicht-orte.js` definiert die gemeinsame Reihenfolge, neun Handgriffe, Zugänge, Patrouillen, Versorgung und Kollisionskörper. `extras.js` führt die elf Schauplätze in `allEditions` zusammen. Die fünf Einzeleinsätze bleiben separat über `Object.keys(editions)` aufzählbar.
- `zweite-schicht.js` steuert Einstieg, Zwischenberichte, Entscheidungen und Schlussbilanz. Es speichert den Verlauf unter `nassfutter.fehldruck.archiv.v1.zweite.<difficulty>`. `validShift` prüft beim Laden die Reihenfolge, die Spielkennungen, die Regeln, die Entscheidungen und die Zahlenfelder. Der vollständige Kontrollpunkt wird wie bei den Sondereinsätzen von `progress.js` verwaltet und nur mit passender Spielkennung wiederaufgenommen.
- `assignments.js` bindet Hinweise, Benutzung und Versorgung in die gemeinsame Simulation ein. `schicht-weg.js` trennt Wege und Ziele von den Kontrollpunkten, bewegt Gepäckwagen und Rolltreppen und löst die Liftfahrt aus. `schichtFortschritt` prüft alte Aufgabenstände vor der Umstellung. Etage, Bücherwand und die durch frühere Entscheidungen geöffneten Zugänge bleiben erhalten. Wurde Band 04 im alten Spiel bereits ausgeworfen, liegt es auf der ausgefahrenen Ablage zur Mitnahme bereit. `save.js` lädt die gespeicherte Fokusenergie auch bei null. Die Kapitelbilanz merkt sich jede Benutzung von Fokus für die getrennte Wertung der Schicht. `funk-schicht.js` enthält 30 Sprecherbeiträge von Diana und Lara.
- `welt-schicht.js` baut die Kulissen als 3D-Geometrie und führt die Kamerafahrten aus. `world-extras.js`, `world-revier.js` und `world-night.js` ergänzen Schalter, Licht, Wetter, Deckung und Beschädigungen.
- `audio/fahrplan.js` enthält sechs Partituren mit eigenen Bassfiguren, Antworten und Schlüssen. `audio/einsatzklang.js` ordnet Räume, bewegte Quellen, Aktionsgeräusche und periodische Ereignisse zu. In `soundscape.js` bestimmen die Zugposition, die Kühlung, der Lift, der Donner und die laufende Presse auch, wann die Wachen Schritte schlechter hören.

## Wiederholbare Prüfung

Befehle im Verzeichnis `fehldruck` ausführen.

```powershell
node tests/schicht-akte.mjs
node tests/zweite-schicht.mjs
node tests/zweite-schicht.mjs --friedlich
python -B -X utf8 tests/altstaende.py --main --side
node tests/sondereinsaetze.mjs
node tests/audio-bank.mjs
node tests/audio-fenster.mjs
python -B -X utf8 tests/zweite-schicht.py --gpu
python -B -X utf8 tests/zweite-schicht.py --gpu --touch --offen
```

Die Fahrten in Node spielen Bewegungen, Zielwechsel, Schüsse, Nachladen und Benutzung im normalen 120-Hz-Takt ein. Sie prüfen die Startpositionen, jeden tatsächlich erreichten Kontrollpunkt, zwei Wege je Kapitel, den Film am Kapitelende und die Rückkehr zum Bericht. Die direkten Fahrten benutzen die öffentlichen Zugänge, die Alternativen nutzen die Kontakte und zielen beim Gehen. Mit `STUFE=hard` und `UNGENAU=1` wird zusätzlich ein schwerer Durchgang mit verzögertem, schwankendem Visier geprüft.

Der Browsertest benötigt Python, Playwright und Chrome. Er übernimmt die aufgezeichneten Eingaben und kontrolliert den Bildtakt. Die Menüs werden angeklickt oder angetippt. In jedem Kapitel wird nach der letzten erreichten Sicherung die Seite neu geladen und die Fahrt an dieser Stelle fortgesetzt. Der Test prüft auch die Entscheidung nach Kapitel drei, den Abspann und die einmalige Wertung. Mit `--shots <Ordner>` werden Aufnahmen der Kapitel und Übergänge abgelegt. `--touch` verwendet Chromes Geräteemulation. Physische Android- und iPhone-Geräte sind damit nicht geprüft.

## Messungen dieser Umstellung

Die folgenden Spielzeiten stammen aus `tests/zweite-schicht.mjs` auf Normal mit präzisem Visier und ohne Fokus. Gemessen wurde `s.elapsed` vom Kapitelstart bis zur letzten Aktion. Die Aufzeichnung kennt die Wege, bei der Alternative läuft Martin durchgehend im Visier. Die Zahlen beschreiben diese Eingaben und erlauben keine Vorhersage für einen ersten menschlichen Durchgang.

| Kapitel | Direkte Fahrt | Alternative |
| --- | --- | --- |
| Zürich HB | Rolltreppe und Endstation in 48,30 s | Emils Zugang und Wagen unterwegs in 23,40 s |
| Seehotel | Osttreppe in 51,12 s | Westbalkon in 133,43 s |
| Rechenzentrum | Südring in 20,17 s | Nordring in 53,41 s |
| Güterzug 40 | Innenraum in 61,15 s | Dach in 42,78 s |
| Industriehafen | Notgriff in 37,97 s | Steuerhaus in 68,85 s |
| Villa | Bücherwand in 35,65 s | Archiv in 22,62 s |

Alle zwölf Wege wurden zusätzlich mit **Ohne Todesopfer** bis zum Bericht gespielt. Der Test verlangte jeweils null Tote und mindestens eine bewusstlos geschlagene Wache. `tests/schicht-akte.mjs` prüfte unter anderem, dass die Archivabkürzung direkt von der Loge in die Druckerei führen darf und nach Rückkehr weder Vorräte noch Fokusenergie steigen.

Zwei lokale Chrome-Durchläufe mit aufgezeichneten Spieleingaben und angeklickten bzw. angetippten Menüs erreichten den Abspann. Auf dem Desktop mit 1280 × 720 wurde das Band versiegelt. In der Touch-Emulation mit 844 × 390 wurde es der Redaktion übergeben. Der direkte Weg durch das offene Archiv dauerte dort mit normaler Gehgeschwindigkeit 15,18 s. Beide Prüfungen luden sechs Kontrollpunkte in einem neuen Dokument und stellten genau eine Gesamtwertung fest. Die Messungen enthalten keine physischen Smartphone- oder Gamepadtests.

Für die Speicherprüfung erzeugte `tests/altstaende.py --main --side` mit den Originalrouten aus `ac20615` 30 Sicherungen der Zweiten Schicht. Sie deckten alle 24 Abschnitte ab. Jede Sicherung liess sich laden und fortsetzen. Ein erneutes Laden mit gespeicherter Energie null bewahrte diesen Wert.
