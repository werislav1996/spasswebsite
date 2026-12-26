# FEHLDRUCK · Freies Gefecht

Klicke im Hauptmenü auf **Üben**. Hinter der Kiste mit der Aufschrift **MR / 71** kannst du in Ruhe umbauen und die Querbahn beobachten. Links hinter der Wand **West** führt ein kurzer Weg ans Lager. Der **Ost**-Gang führt seitlich um die Container. Auf der Mittellinie stehen drei Holzscheiben in unterschiedlicher Entfernung.

Alle [63 Modelle](ARSENAL.md) sind sofort über das Mausrad erreichbar. Auf dem Touchscreen öffnet langes Drücken der Wechseltaste das Waffenrad. Die sechs Klassen verteilen sich auf acht Seiten. Die Doppel-Korrex bleibt als 48. Auswahl über ihre bisherige Taste **8** erreichbar.

[Hof mit Fernsatz](previews/gefecht/fernsatz-hof.jpg) · [Touch hoch](previews/gefecht/hof-hoch.jpg) · [Touch quer](previews/gefecht/hof-quer.jpg) · [Papierprobe mit 320 × 568](previews/gefecht/papier-320.jpg) · [Pause mit 568 × 320](previews/gefecht/pause-568.jpg) · [Fokus und Einsatzwege](FOKUS.md)

[**Papierprobe 4.3**](UPDATE-4.3.md) · Auf dem Schiessstand kannst du über die Pause ein Blatt mit in die Werkstatt nehmen und zwei Modelle bei gleichem Massstab vergleichen. R90 gibt den gemessenen Radius für 90 % der Punkte an.

## Trefferszenen

Für die [drei Spielproben](IMPACT.md#drei-spielproben) in der Pause **Spielerschaden** ausschalten. Die Lebenspunkte der Wachen bleiben dabei unverändert. Die Streife im Westlager trägt die Lettern 36 und eine Korrex 9. Ein freier Versuch mit der Barrett M82 ist über das Mausrad möglich.

## Ausprobieren

| Aktion | Tastatur und Maus | Gamepad | Touch |
| --- | --- | --- | --- |
| Fokus ein- oder ausschalten | Z | Steuerkreuz rechts ohne LT | Fokus neben Feuer oder Reserve oben |
| Papier auflegen, Blatt B beginnen, Papier weglegen | O | LT und Steuerkreuz oben | Auf die Papieranzeige oben links tippen |
| Training wechseln | Esc oder P | Menü | Pause oben rechts |

- Drehe das Mausrad für die Waffenwahl. **Umschalt + 5** zieht den Fernsatz, **Umschalt + 9** den Hitzesatz. Auf Touch **⇄** gedrückt halten und im Rad **Präzision** oder **Werkzeuge** wählen.
- Öffne mit **U** oder über **Umbauen** im Rad die Materialausgabe. Wähle bei einer geeigneten Waffe die Ladung, bestätige den Wechsel und warte den Handgriff ab. Die Reserve wird aufgefüllt. Für ein leeres Magazin brauchst du weiterhin den Ladevorgang.
- Schiesse auf Papier eine erste Gruppe. Öffne Blatt B, ändere in der Materialausgabe die Konfiguration und schiesse die zweite Gruppe. Der nächste Druck legt das Papier weg. Ohne erste Gruppe genügt ein Druck zum Schliessen.
- Mit **Spielerschaden · Aus** in der Pause bleiben Trefferhinweise und Gegenfeuer erhalten. **Wachen neu starten** und der automatische Neustart nach dem Tod stellen dich mit deiner aktuellen Waffe, ihrem Zubehör und der tatsächlichen Ladung zurück hinter die Kiste.
- Wähle in der Pause **Schiessstand** für den stillen Vergleich oder **Zeitprüfungen** für eine gewertete Runde. Nur die Zeitprüfungen haben eine eigene Wertung. Über **Freies Gefecht** kommst du zurück in den Hof.

## Spielregeln und Code

`newGame('combat')` in [mission.js](mission.js) startet den Hof. `newGame(true)` bleibt der Schiessstand und die Grundlage für `prepareTrial`. [trainingsart.js](trainingsart.js) trennt den aktiven Kampf, die Platzwahl, die Wachen und den Spielerschaden. `s.practice` begrenzt Speicher- und Laufbahnzugriffe. Der Hof setzt keine Kontrollpunkte und schreibt keine Abschüsse, Rekorde oder Freischaltungen gut.

[trainingshof.js](trainingshof.js) definiert die Wände, Deckungen, Scheiben, Posten und Laufwege. [world-training.js](world-training.js) baut daraus die sichtbare Halle. [space.js](space.js) nutzt dieselben Körper für Bewegung, Sicht und Geschosskontakt. Die drei Wachen gehören zur ersten Gruppe und nutzen Wahrnehmung, Untersuchung, Verständigung, Deckungen und Gegenfeuer des Werksschutzes. Jede hat eine eigene Streife.

[training.js](training.js) ersetzt ausgefallene Wachen frühestens 4,8 Weltsekunden nach dem letzten Ausfall. Die übrigen Wachen müssen zur Streife oder zum Posten zurückgekehrt oder auf dem Rückweg sein. Ein Einstieg muss mindestens zehn Meter vom Spieler und drei Meter vom Todesort entfernt sein. Er muss begehbar sein, Platz bieten und vom Spieler aus hinter fester Deckung liegen. Rauch oder Wegsehen genügt nicht. Gibt es keinen geeigneten Weg zurück zum Posten, bleibt die Stelle frei. Es gibt höchstens drei Plätze einschliesslich der Körper.

Beim Auflegen und Weglegen des Papiers räumt `papierRuhe` Geschosse, Brandflächen, Rauch, Statuswirkungen und vorbereitete Angriffe weg. [main.js](main.js) leert die Eingabepuffer und setzt Ton, Effekte und Kontaktstreifen zurück. Die Wachen setzen aus und müssen nach der Rückkehr neu aufklären. Die Papierprobe verwendet die tatsächlichen Schussrichtungen der beiden Serien.

Der [Fokus](fokus.js) steht ab dem ersten Schritt mit 200 Punkten bereit. Eine Aktivierung kostet 100 und dauert bis zu drei Sekunden. Ein eigener Abschuss gibt 25 Punkte, ein direkter tödlicher Kopftreffer insgesamt 50. Im Fokus laufen Welt und gegnerische Geschosse mit Faktor 0,40, die Spielerbewegung mit 0,85 und Blick und eigene Geschosse mit 1,00. Die Option **Manueller Fokus** gilt auch im Hof. Am Schiessstand, auf Papier, im Duell und in Zeitprüfungen bleibt der Fokus gesperrt.

## Prüfung im Verzeichnis fehldruck

```sh
node tests/training.mjs
node tests/fokus.mjs
node tests/fokusflug.mjs
python -B -X utf8 tests/training.py --dauer
python -B -X utf8 tests/papier.py
python -B -X utf8 tests/umbau.py
```

In der 36-sekündigen Beobachtung entfernten sich die drei Wachen maximal 7,61 m, 7,12 m und 8,86 m von ihren Posten. Niemand löste Alarm aus. Der Test prüft danach Untersuchung, Sichtkontakt, Deckungsbezug, Flankenbewegung, Nachladen und Gegenfeuer sowie das Warten bei einsehbaren Zugängen. Ein identischer Ausweichversuch über zwölf Meter Schussdistanz im Hof und im Hochhaus kostete im Stand vier Rüstungspunkte und bei Seitenbewegung keinen. Der Treffer im Stand kam in beiden Fällen im 30. Takt.

### Browsermessung vom 21. Dezember 2026

Chrome mit Direct3D 11 bei 1366 × 768 Pixeln. Der Test misst je 60 Bildabstände mit `requestAnimationFrame` während des Feuerns, vor und nach 180 simulierten Sekunden Gefecht. Die 21 600 Schritte dazwischen laufen beschleunigt mit 120 Hz und einem Effektupdate pro vier Schritten. Dazwischen wird weder jedes Bild gerendert noch Ton ausgegeben. Die Zahlen beschreiben einen lokalen Testlauf.

| Messwert | Vorher | Nachher |
| --- | --- | --- |
| Median der Bildabstände | 16,7 ms | 16,7 ms |
| 95. Perzentil | 16,8 ms | 17,7 ms |
| Kapazität der sechs Effektgruppen | 481 | 481 |

Der Hitzesatz gab 1 342 Impulse ab. Die Wachen feuerten 267-mal zurück. Zu allen drei Minutengrenzen gab es drei Wachenplätze. Die Höchststände der aktiven Partikel, Tropfen, Spuren, Hülsen und Magazine zusammen lagen pro Minute bei 19, 20 und 18. Zusätzlich wurden höchstens sechs Feuerwellen und vier Brandflächen gleichzeitig gezählt.

Playwright steuerte Maus und Tastatur sowie emulierte Touchgeräte mit 320 × 568, 568 × 320, 390 × 844 und 844 × 390 Pixeln. Bei beiden kleinsten Formaten führte der Test von Blatt A und B über den Schiessstand und die Zeitprüfung zurück in den Hof. Der Controller wurde über synthetische Gamepad-Daten geprüft. Die Tests belegen keine Messung auf einem physischen Telefon oder mit einem angeschlossenen Controller.
