# B07–B12 · Waffenbewegungen in FEHLDRUCK

Stand 23.12.2026 auf Basis `43e11465a6bd616470c1a4c8bf4fcb8151ade80f`. Alle Befehle laufen im Verzeichnis `fehldruck/`. Die unten stehende Matrix stammt aus `node tests/b-animation.mjs --matrix`. Im Test werden das lokale THREE, `createArms().render`, `updateWeapons` und die Spieluhr benutzt. Der Node-Renderer prüft Transformationen und Ereignisse ohne Bildausgabe. WebGL wurde zusätzlich mit dem unten aufgeführten Browserlauf geprüft.

## B07 · Kipplauf

In `arms-ausgabe.js` hält `granul` die Kimme an der festen Visierung. Eine Hilfsgruppe unter dem Kipplauf kompensiert die Scharniertranslation für `ironSights`. Das zurückgegebene Vorderteil hängt als `a.korn` an der vorhandenen Umschaltung von `einrichten`. Damit verschwinden der Einsatz und die Kimme beim Wechsel zur Optik gemeinsam.

Am unveränderten Modell gemessen und in der neuen Fassung als vollständige lokale Matrix geprüft wurden das geschlossene Korn bei (0, 76, −366), das Korn relativ zum Lauf bei (0, 104, −218) und die feste Kimme bei (0, 76, 24). Bei halber und voller Öffnung, beim Auswerfen, Einsetzen, Schliessen und Inspizieren bleiben die Transformationen zu den jeweiligen Eltern konstant. Der Test prüft genau ein Korn, die Wiederwahl nach Abbruch vor und nach dem Einrasten sowie das Umschalten auf Rotpunkt. Der volle Öffnungswinkel bleibt −0,85 rad.

## B08 und B09 · Handwege und Verschluss

`arms.js` trennt in `mount` den Griff an den Verschluss von der kürzeren Bewegung zum Magazin. Vorher brach die Bewegung am Ende der Magazinkurve bei 89,5 % ab. `track` folgt nun auch danach dem tatsächlichen Bauteil. Beim Wechsel der beiden Magazinmodelle an der Rastmarke bleibt das verfolgte Bauteil räumlich dasselbe. `ausgabePose` und `ausgabeHands` in `arms-haltung.js` verwenden die jeweilige Handfüllung. Der in `arms-mesh.js` benannte Zeigefinger löst sich beim Laden aus dem Abzugsbügel. Der vorhandene Unterlaufgriff bleibt in `unterHand`.

Grösster Weg der stärker bewegten Hand pro Tausendstel der Ladezeit, in lokalen Modelleinheiten relativ zum Waffengehäuse. Die Stichprobe verwendet leere Serienwaffen und 1001 Posen je Lauf. Die Messung erfasst auch den Wechsel vom Magazin zum Kammerstängel. Sie bewertet keine einzelnen Fingerkollisionen.

| Modell | Vorher | Nachher | Änderung oder gezielter Befund |
|---|---:|---:|---|
| AKM | 52,38 | 4,84 | Der vordere Haken bleibt erhalten. Die beiden kurzen Trommelbögen enden und beginnen an der Übergabe. Das Heranziehen der Kammer folgt dem Griff unter `a.kammergriff`. |
| SG 550 | 61,07 | 4,74 | Kurzer Hub beim Einsetzen, anschliessend Umgreifen und Abstützen. |
| MP5 | 24,64 | 4,45 | Die leere Seite öffnet den Verschluss vor dem Magazinwechsel. Der Griff löst den Hebel nach dem Einsetzen. |
| Mini-Uzi | 9,64 | 4,86 | Beim Leerwechsel führt die Hand den oberen Schieber erst nach dem Einrasten zurück. |
| M82 | 83,72 | 5,25 | Die Schulter gibt zeitversetzt nach. Der bewegte Spannhebel führt die Hand. Dämpfer, Mündungslicht und Rauch sind an den 54 mm langen Rücklauf gekoppelt. |
| Spalte 5 | 173,53 | 4,75 | Der Leergriff am vorhandenen Schieber läuft unabhängig vom Magazingriff aus. |
| Randnotiz | 122,70 | 4,25 | Der rechte Handschuh folgt dem drehenden Kammerstängel auch beim Repetieren direkt im lokalen Raum. |
| Fernsatz | 130,54 | 4,50 | Die Hand bleibt beim Leerwechsel bis zum Verriegeln am Kammerstängel. |
| Dauerauftrag | 6,72 | 6,72 | Deckel, Gurt, Zugstange und Hülsenauswurf waren bereits gekoppelt. Die Bewegung bleibt bestehen. |
| Desert Eagle | 7,86 | 3,62 | Der schwere Schlitten und die getrennten Hände bleiben erhalten. Der Magazingriff wechselt ohne Sprung. |
| Rotationsdruck | 365,29 | 9,18 | 12er- und 20er-Trommel laufen einzeln über `trommelWechsel` in `arms-trommel.js`. Der 8er-Kasten behält seinen eigenen Weg. |

Die Detailprüfung wiederholt den Weg mit zwei Restpatronen und allen unterstützten Magazinformen. Kein Schritt der Stichprobe überschreitet 13 Modelleinheiten. Für AKM, SG 550 und Karabiner mit Trommel, Laser, Dämpfer und Unterlauf werden die exakten lokalen Griffpunkte vor, während und nach der Übergabe geprüft. Die gemischte MP5-Paarprobe lädt zuerst die leere linke Seite und zieht den rechten Spannhebel beim anschliessenden taktischen Wechsel nicht auf.

## B10 und B11 · Zeit und Rückstoss

- Die Übergabe bleibt bei `processReload` in `weapons.js`. `ladespur` bildet die jeweiligen Zeitmarken auf die Modellphase ab. Das Weltmodell erhält fallende Magazine ab `out`. Beim taktischen Wechsel hält die Hand das Restmagazin. Eine zurückbehaltene Nachrüsttrommel folgt der Hand bis zum Gurt.
- Beim Einzellader wird `g.spent` bis zum Auswurf am Kipplauf angezeigt. Ab der Auswurfmarke bei 27 % übernimmt der bestehende Hülseneffekt. Messung pro Schuss und Nachladen ergibt genau ein `case`-Ereignis, für den nie abgefeuerten leeren Werfer und den Wechsel einer intakten Patrone jeweils null.
- `restgriff` hält beim Wegstecken die letzte gezeichnete Ladepose ohne weitere Munitionsbuchung. Die zuvor bestehenden Rückwege der drei schweren Waffen bleiben separat. Die Tests brechen 1 ms vor und nach der jeweiligen Übergabe ab. Bei zehn Modellen wird auch der vorhandene Schnellwechsel mit 68 % der normalen Zeit und Verlust des Restmagazins geprüft.
- `recoil` verändert den Verlauf innerhalb der bisherigen Beruhigungszeit. M82, Eagle und Rotation haben längeren Nachlauf, AKM, LMG und Fernsatz einen kleineren Zuschlag. MP5 und Uzi federn früher zurück. Weltkamera, Zeitmarken, Feuerrate, Zielrichtung, Wechselton und Speicherformat bleiben unverändert.

## B12 · Prüfliste

Die Liste wird über `GUNS`, `VARIANTS` und `MODULE` gebildet. `dual` bezeichnet die Doppel-Korrex mit zwei Pistolen. Unterläufe verwenden das SG 550 als Träger. Ziehen, Wegstecken, Inspektion und Sprint gelten dort für die gesamte Kombination. Der Aufsatztest verwendet je eine gültige abweichende Kombination aus Optik, Mündung, Laser, Magazin, Stütze oder Extra, soweit vorhanden. Die Akimbo-Probe verwendet die unterstützten Paare. Getestet sind 30, 60 und 120 Simulationsschritte pro Sekunde.

B steht für **bestanden**, F für **Fehler**, – für **nicht unterstützt**, ? für **nicht geprüft**. Fehlende ausgeworfene Hülsen werden bei Waffen ohne Auswurf ebenfalls geprüft. T bezeichnet einen Wechsel bei Restfüllung, keinen Munitionssortenwechsel eines Einzelladers.

| Kürzel | Aktion | Kürzel | Aktion |
|---|---|---|---|
| Z | Ziehen | W | Wegstecken |
| H | Hüftfeuer | V | Visieren |
| D | Gehaltenes Feuer | R | Sichtbarer Rückstoss |
| L | Leer nachladen | T | Taktisch nachladen |
| A | Ladeabbruch | I | Inspektion |
| M | Aufsätze | S | Sprint |
| P | Akimbo | E | Hülsenauswurf |

| ID | Z | W | H | V | D | R | L | T | A | I | M | S | P | E |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| pistol | B | B | B | B | – | B | B | B | B | B | B | B | B | B |
| mp | B | B | B | B | B | B | B | B | B | B | B | B | B | B |
| bow | B | B | B | B | – | B | B | – | B | B | B | B | – | – |
| revolver | B | B | B | B | – | B | B | B | B | B | B | B | B | B |
| rifle | B | B | B | B | – | B | B | B | B | B | B | B | – | B |
| pump | B | B | B | B | – | B | B | B | B | B | B | B | – | B |
| carbine | B | B | B | B | B | B | B | B | B | B | B | B | – | B |
| dual | B | B | B | B | – | B | B | B | B | B | B | B | B | B |
| double | B | B | B | B | – | B | B | B | B | B | B | B | – | B |
| lmg | B | B | B | B | B | B | B | B | B | B | B | B | – | B |
| lever | B | B | B | B | B | B | B | B | B | B | B | B | – | B |
| compact | B | B | B | B | – | B | B | B | B | B | B | B | B | B |
| nail | B | B | B | B | B | B | B | B | B | B | B | B | – | – |
| bar | B | B | – | – | – | – | – | – | – | B | – | B | – | – |
| flare | B | B | B | B | – | B | B | – | B | B | B | B | – | B |
| rivet | B | B | B | B | – | B | B | B | B | B | B | B | – | – |
| shield | B | B | B | B | – | B | B | B | B | B | B | B | – | B |
| mp5 | B | B | B | B | B | B | B | B | B | B | B | B | B | B |
| uzi | B | B | B | B | B | B | B | B | B | B | B | B | B | B |
| sg550 | B | B | B | B | B | B | B | B | B | B | B | B | – | B |
| akm | B | B | B | B | B | B | B | B | B | B | B | B | – | B |
| fern | B | B | B | B | – | B | B | B | B | B | B | B | – | B |
| flamer | B | B | B | B | B | B | B | B | B | B | B | B | – | – |
| m82 | B | B | B | B | – | B | B | B | B | B | B | B | – | B |
| gl | B | B | B | B | – | B | B | – | B | B | B | B | – | B |
| rocket | B | B | B | B | – | B | B | – | B | B | B | B | – | – |
| eagle | B | B | B | B | – | B | B | B | B | B | B | B | B | B |
| rotation | B | B | B | B | B | B | B | B | B | B | B | B | – | B |
| sechser | B | B | B | B | – | B | B | B | B | B | B | B | – | B |
| taser | B | B | B | B | – | B | B | – | B | B | B | B | – | – |
| quad | B | B | B | B | – | B | B | B | B | B | – | B | – | – |
| gatling | B | B | B | B | B | B | B | B | B | B | B | B | – | B |
| prisma | B | B | B | B | – | B | B | B | B | B | B | B | – | B |
| kurier | B | B | B | B | B | B | B | B | B | B | B | B | B | B |
| match | B | B | B | B | – | B | B | B | B | B | B | B | B | B |
| kurz | B | B | B | B | B | B | B | B | B | B | B | B | B | B |
| sturm | B | B | B | B | B | B | B | B | B | B | B | B | – | B |
| sehne | B | B | B | B | – | B | B | – | B | B | B | B | – | – |
| werfer | B | B | B | B | – | B | B | – | B | B | B | B | – | B |
| repetier | B | B | B | B | – | B | B | B | B | B | B | B | – | B |
| automatik | B | B | B | B | B | B | B | B | B | B | B | B | – | B |

## Weitere Prüfungen und Grenzen

- `python -B tests/mechanikbild.py` lief über einen lokalen HTTP-Server mit freiem Port, isoliertem Chrome-Profil und SwiftShader. Geprüft wurden 31 Grundmodelle, 486 Montageansichten, je 14 Griff- und Paarproben, 45 Visierlinien, 196 Ladestände, 50 Stützkonfigurationen, 18 Kammerzustände und vier Halterübergaben. Keine Konsolen- oder Seitenfehler. Die Prüfung verwendet unter anderem 1366 × 768, 844 × 390 und 390 × 844. Die historischen Sollwerte für die zehn Füllstandsfelder der Nachrüsttrommel und die bereits vorhandenen Griffpunkte von `stuetzhand` wurden im Test nach Abgleich mit `arms-trommel.js` und `arms-anbau.js` korrigiert.
- Bestehende Node-Prüfungen bestanden jeweils mit `node tests/NAME.mjs` für `mechanik-bestand`, `unterlauf`, `paar`, `weapons`, `arsenal` und `waffenablage`. Darunter waren 216 Unterlaufkombinationen, 788 Abbrüche in der Paarprüfung und 1484 Inspektionsabbrüche.
- Nicht geprüft wurden der Klang über Lautsprecher, reale Touchgeräte und die visuelle Qualität jedes Zwischenbilds aller Kombinationen. Die errechneten Zeitschritte sind keine gemessene GPU-Bildrate. Nach der Integration mit V6 bleiben der Wechselton bei Abbrüchen und die gemeinsame Darstellung von Händen, Treffern und Missionsanzeige im Spiel zu prüfen.
