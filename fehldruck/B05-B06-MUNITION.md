# B05 und B06 · Munition und Wirkung

Stand 23.12.2026 · Basis `43e11465a6bd616470c1a4c8bf4fcb8151ade80f`

## B05 · Prüfumfang und Messergebnisse

[Alle 411 Prüffälle als CSV](B05-MESSWERTE.csv) · [Messprogramm](tests/b05-munition.mjs) · [Betäubungsprüfung](tests/b06-betaeubung.mjs)

Im Verzeichnis `fehldruck/` laufen die Prüfungen ohne Installation mit Node.js. Für den Vergleich wurden unter Windows Node.js 24.15.0 und der Weltzeitschritt 1/120 s verwendet.

```sh
node tests/b05-munition.mjs
node tests/b05-munition.mjs --csv
node tests/b06-betaeubung.mjs
```

Die Matrix ermittelt 70 Konfigurationen aus `GUNS`, `VARIANTS`, `MODULE`, `canPair` und `supports`. Sie prüft die angebotenen Sorten gegen `validLoad`, `loadName`, `effectOf`, `cartridge`, `weaponSpec` und `loadedSpec`. Beim Paar werden beide Hände getrennt geladen. Das alte Objekt `dual` steht nur für die linke Reserve. Im aktuellen Paar gehören beide Hände zur Korrex. Für den Unterlauf zählt die Variante des Trägers nur beim Aufbau. Die Ladung kommt aus dem Modul. Die Prisma hat keine Standardpatrone. Ihre rechnerische Basis von 193 stimmt mit der eigenen, separat geprüften Hartkernvorgabe überein.

236 Fälle vergleichen tatsächlichen HP-Verlust. Die übrigen 175 prüfen Verfügbarkeit und Ausgabe von Standard-, Werkzeug- oder anderen Ladungen ohne Brand- oder Explosivvergleich. Beim Gegenlauf mit den Basisfassungen von `munition.js`, `combat.js`, `wirkung.js` und `impact.js` verfehlten 226 von 236 Fällen ihr Soll. Mit B bestehen alle 236. Die vier Prüfungen zum frühen Ausstieg erwarten ausdrücklich eine schwächere Wirkung.

| Modell und Sorte | Grundladung | Gesamt vor B | Direkt B | Druck B | Nachbrand B | Gesamt B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Korrex 9, Brand | 37 | 27 | 37 | 0 | 3 | 40 |
| Korrex 9, Explosiv | 37 | 24 | 38 | 2 | 0 | 40 |
| Prisma 7, Brand | 193 | 145 | 193 | 0 | 18 | 211 |
| M82, Explosiv | 228 | 132 | 229 | 59 | 0 | 288 |
| Rotationsdruck, Dragon’s Breath | 117 | 66 | 117 | 0 | 12 | 129 |
| Rotationsdruck, Explosiv | 117 | 63 | 126 | 8 | 0 | 134 |
| Automatikschrot, Explosiv | 78 | 42 | 84 | 5 | 0 | 89 |
| Werfer, 3 s im Feuer | 90 | 60 | 0 | 0 | 165 | 165 |
| Werfer, nach 0,25 s weg | 90 | 24 | 0 | 0 | 66 | 66 |
| Werfer, drei Granaten | 270 | 108 | 0 | 0 | 297 | 297 |

### Messaufbau und Grenzen

- `newGame`, `shot`, `fly`, `injure` und `advanceEffects` laufen mit einem einzelnen Ziel im Druckhaus. Fünf Meter Abstand, Rumpf von hinten, keine Weste, keine Deckung, 10 000 HP, Seed 135 und kontrollierte Streuung null. Die Kugeln und Garben durchlaufen die echten Kontakte. So trifft pro Sorte dieselbe Zahl von Geschossen. Die Matrix misst keine Streuungswahrscheinlichkeit und keine selbständige Flucht einer KI.
- Der Prüfstand ruft den Schusspfad einmal und dreimal im Profilabstand mit Leerwechsel am Kapazitätsende auf. Dabei prüft er keine Vorratsentnahme. Bei der dritten Sprenggranate wird ein durch die ersten Druckwellen umgekippter Prüfkörper wieder aufgerichtet. Die HP bleiben erhalten. Sonst würde die dritte Vergleichsgranate über das Ziel fliegen.
- Der HP-Verlust wird bis zum Ablauf aller Branduhren erfasst. Der Druckanteil kommt aus dem tatsächlichen Wellenbudget. Beim Bolzen entspricht er dem Verlust abzüglich Kontakt, beim Sprengwerfer dem ganzen Verlust. Ein gleichzeitig landender zweiter Bolzen zählt separat vom Brandtakt. Das Programm prüft die Zahl der Detonationen, die Summe der direkten Körner und die Anzahl der Treffermeldungen.
- Der erste Brandwerferkontakt startet das dreisekündige Feld. Nach dem letzten Kontakt kann die Wache noch 1,8 s brennen. Bei drei Ladungen im Abstand von 1,78 s erneuert sich dasselbe Feld. Der Wert von elf HP je 0,3 s genügt für den Vergleich von drei aufeinanderfolgenden Ladungen, ohne die Wirkung beim frühen Verlassen über Spreng zu heben.
- Zusätzliche Korrex-Proben prüfen Schild und Holz ohne Schaden sowie frontal die Schutzweste und den Kopf. Am geschützten Brustkorb gingen bei Standard 11,47 HP verloren, bei Brand 14,47 HP und bei Explosiv 40 HP. Die Platte reduziert weiter den normalen und den Brandkontakt. Die vorhandene Sprengregel behandelt den kombinierten Treffer als Umgebungsschaden. Am Kopf wurden 96,2, 99,2 und 98,8 HP gemessen. Ein vollständiger Durchlauf aller Karten und Gegnerrollen ist damit nicht belegt.

### Schnittstellen

`munition.js → loadSpec` liefert für relevante Ladungen zusätzlich `bodyDamage`. Brand und Dragon’s Breath erhalten die normale Kontaktwirkung, Explosiv einen Punkt mehr je direkt getroffenem Geschoss oder Korn. Das erhält die Wirkung auch am Rand der kleinen Druckwelle. `damage` bleibt der validierte Flug- und Materialwert für alte Speicherstände, Fahrzeuge und zerstörbare Objekte. `werkstatt.js → printStats` zeigt den direkten Wert am ungeschützten Körper. Die Werferladung erzeugt nur das Feld.

`combat.js → körpertreffer` liest die abgeschossene Variante. Alte Sonderprofile `legacy4` und `altkorn` behalten ihren eigenen Wert. `passageThrough` erlaubt für diese Spezialladungen keinen Durchschuss. `flyBolt` stoppt Spezialbolzen vor der regulären Glasfortsetzung. `kornTreffer` zählt die direkten Körner und davon die Kopfkontakte im aktuellen Zeitschritt. `explode` und `injure` übertragen den optionalen lokalen Wert `kopfSchaden` nur für den tatsächlich direkt getroffenen Kopfanteil. Der Druck erhält keinen Kopfbonus. `wellenSchaden` behält die gemeinsame Obergrenze. `wirkung.js → brandstärke` verändert nur die Werferzone. Andere Branduhren bleiben unverändert.

## B06 · Betäubung

Das gespeicherte Kürzel `soft` bleibt gültig für `baseLoad`, Vorräte, beide Hände, Werkstatt, Startwahl und bereits fliegende Geschosse. Ein Personentreffer kostet aufgerundet 12 % des Grundwerts vor Zonen- und Schutzregeln. Eine Korrex verursacht fünf HP am ungeschützten Rumpf. Abgesenkte Reichweite, leiser Schuss und normales Mündungslicht bleiben erhalten. Modell und HUD tragen Violett. Die Modellplakette zeigt ein Z. `fx.js` nutzt wieder die gewöhnliche Projektilfarbe. Der Leuchtsatz des Signalgebers kann weiter markieren.

`combat.js → injure` setzt `e.stun` mindestens auf `s.t + 2`, beendet laufende Salven, Zielaufnahme, Nahkampf, Nachladen und Manöver. Das bestehende `unterbrechen` räumt auch die Reservepistole auf. Kein neuer Timer, keine nachträgliche Wiederbelebung. Schwere Wachen folgen derselben Frist, vorne hält der Schild, der Boss erhält keine zusätzliche Betäubung. `impact.js` vermeidet bleibende Gliedmassenschäden durch die Betäubung. `actors.js → pose` lässt Kopf und Arme absinken. Der Gang behält die Füsse.

Der Test prüft unter anderem 118 und 238 Welttakte vor dem Ablauf, Erholung danach, längere vorhandene Fristen, alte Arsenalstufe, Wärter mit Schild, Boss, Schutz von Insassen und Skriptfiguren, Tod, Pause, Speichern im Flug und nach Kontakt sowie die Winkel beider Arme und des Kopfs am Three.js-Modell. Er nutzt keine gemeinsamen Browserdaten. Die Hörprobe und die kombinierte Prüfung mit dem V6-Gang bleiben für die Integration offen.

## Bestehende Regressionen

Erfolgreich mit `node tests/<Name>.mjs` liefen `munition`, `unterlauf`, `schwer`, `explosivschrot`, `wirkung`, `dienst`, `dienst6`, `fokusflug`, `werksschutz`, `flugbahn`, `werkstatt7`, `impact-bestand`, `trefferklang`, `koerper` und `helm`. Die Drucktests trennen nun Rumpf und Kopf. Der Nachbrandtest lässt bewusst sechs der neun Körner treffen, damit der reale Gegner den Direktkontakt zunächst überlebt. Die Dienstprüfung übergibt der Figurenpose die aktuelle Welt.
