# SWISSMAN im Fahrzeug

Im FEHLDRUCK-Menü **SWISSMAN** öffnen und eine neue Kampagne, Fortsetzen oder eine freigeschaltete Mission wählen. Beim Fortsetzen zeigen Sitz und Fahrzeug dieselbe Position wie am letzten gespeicherten Kontrollpunkt.

## Bedienung

| Aktion | Tastatur und Maus | Touch | Standard-Gamepad |
| --- | --- | --- | --- |
| Einsteigen, aufstehen, Kabine rufen oder verlassen | F antippen | Aktion | A |
| Gas geben, mit Gegenrichtung bremsen, zurücksetzen | W / S | Bewegungsstick vor / zurück | linker Stick |
| Lenken oder Wanne drehen | A / D | Bewegungsstick seitlich | linker Stick |
| Bis zum Stillstand bremsen | Leertaste oder C | Springen oder Ducken | LB oder B |
| Umsehen, Geschütz führen | Maus | rechts wischen | rechter Stick |
| Rückblick oder Waffenwechsel | B | B | RB |
| Visier vergrössern | rechte Maustaste | Zielen | LT |
| Abfeuern | linke Maustaste | Feuer | RT |

- **03** beginnt auf der Parkrampe am Steuer. Der kleine Plan dreht sich mit dem Wagen. Über den Tunnel oder die Uferstrecke zur Raststätte fahren. Anhalten und zur freien Seite aussteigen. Der Wagen bleibt dort stehen. Am Werkhof steht ein zweiter Wagen für die Fahrt zum Waldrand. Bei einem zerstörten abgestellten Fahrzeug startet die Einstiegsaktion den Notbetrieb mit eingeschränkter Leistung.
- **06 und 09** nutzen automatisch fliegende Kameraträger. Martin zielt vom Seitensitz aus und bestimmt die Feuerpausen. B wechselt zwischen Serie und Sprengladung. Der Balken unter dem Absehen zeigt die Wärme an. Bei Überhitzung erst abkühlen lassen. Nach dem Aufsetzen mit F aussteigen. Die Landung erfordert keinen Abschuss. In 09 bleibt die Strecke auch bei Verlust des Führungshelis erhalten.
- **08, 09 und 12** haben einen Aufzug oder eine Gondel. F ruft die leere Kabine an den eigenen Halt oder steigt dort ein. In der Kabine kann man sich bewegen und umsehen. Nach dem Öffnen mit F aussteigen. Zum Zurückfahren die Kabine erneut besteigen.
- **10** wechselt am Steuerplatz über dem Hangar ins Wärmebild. Der Blick folgt der Flugkurve. Man kann ihn selbst nachführen und zwischen 53° und 15° wechseln. B wählt das Kaliber. Bei bewegten Zielen die Flugzeit berücksichtigen. Nach der Südwende lässt sich die Station verlassen. Martin steht am selben Platz auf.
- **11** kombiniert Fahrer und Schütze. Die obere Spitze im Plan zeigt die Richtung der Wanne, der rote Strich die Lage des Turms. Beim Schwenken folgt die Optik dem begrenzt drehbaren Turm. B wechselt zwischen Kanone und MG. Der Balken unter dem Fahrzeugnamen zeigt die verbleibende Widerstandskraft. Unterführung und Ostring führen zum Glasdach. Bei belegtem Ausstieg einige Meter vor- oder zurücksetzen.

## Prüfungen

Die Aufrufe laufen im Verzeichnis `fehldruck`. Die Zahlen sind automatisch gemessene Wegstrecken der Fahrzeuge in der Simulation mit 120 Schritten je Sekunde. Fusswege und menschliche Spielzeiten sind darin nicht enthalten.

| Fahrzeug | Messung |
| --- | --- |
| 03 erster Wagen | Tunnel 2 820 m in 100,06 s, Uferstrecke 2 879 m in 102,06 s |
| 03 zweiter Wagen | Hauptweg 1 812 m, Obststrecke 1 735 m |
| 06 Kamerahelikopter | 4 600 m bis zur Landung |
| 08 Aufzug | 12 Höhenmeter |
| 09 Gondel und Kamerahelikopter | 424 m und 3 812 m |
| 10 Fernstation | 1 376 m Flugbahn der Optik, Martin bleibt am Sitz |
| 11 Vorführpanzer | Unterführung 1 243 m, Ostring 1 329 m |
| 12 Uferlift | 12 Höhenmeter |

`node tests/swiss-fahrer.mjs` lenkt und bremst auf beiden ersten Strecken in 03. `node tests/swiss-fahrt.mjs` führt vollständige Missionsläufe mit den normalen Eingaben über `mission.step` aus. Die Tests laden Kontrollpunkte, prüfen Sitzzuordnung, Antrieb, Pause, Eingabesperren, Geschosse im Flug, Zoom und verwerfen manipulierte Fahrzeugdaten. Zwei zusätzliche Fortsetzungen aus Flugkontrollpunkten erreichen die Landung ohne weitere Schüsse. Nur für die gezielte Schadensprobe am Werkhof wird die Figur am Fahrzeug aufgestellt. Der Verlust des Führungshelis in der separaten Fortsetzung wird über den Schadenseinstieg ausgelöst.

Bei `node tests/swiss-fahrt.mjs --geleit` gelangen einmal drei und zwei Insassen der beiden unversehrten Wagen von 10 nach 11. Im zweiten Lauf trifft Martin den ersten Wagen mit einem gezielten Schuss aus der Flugoptik. Nur die beiden Personen des anderen Wagens werden übernommen. Beide Varianten prüfen Kennung, Sitz, Gesundheit, Helm und Entwaffnung beim Start von 11 und erreichen den Abschluss zu Fuss.

## Browser und Bilder

Für die reproduzierbaren Kameraproben sind Python mit Playwright und lokales Chrome erforderlich. Die Bilder verbleiben im temporären Verzeichnis.

```powershell
python -B -X utf8 tests/swiss-fahrt.py --profil --hafen --shots "$env:TEMP\swiss-fahrtests-2212"
python -B -X utf8 tests/swiss-fahrt.py --touch --profil --hafen --shots "$env:TEMP\swiss-fahrtests-2212"
```

Pro Sitz liegen dort vier Bilder je Fenstergrösse. Beispielsweise zeigt `%TEMP%\swiss-fahrtests-2212\06-heli-weiter-1366.jpg` die Sicht vom Seitengeschütz im Flug.

| Teil des Dateinamens | Werte |
| --- | --- |
| Mission und Sitz | `03-car1`, `03-car2`, `06-heli`, `08-lift`, `09-gondel`, `09-heli`, `10-ac`, `11-tank`, `12-lift` |
| Situation | `-probe` vor dem Einstieg, `-start` nach dem Einstieg, `-weiter` unterwegs, `-ende` nach dem Ausstieg. Bei 03 beginnt die erste Probe bereits am Steuer. |
| Fenster | `-1366.jpg` für 1366 × 768, `-844.jpg` für 844 × 390 mit Touch-Emulation |

Der Zusatz `--hafen` fotografiert ausserdem aus einer festen Beobachterposition das Bootshaus in 06. Mit `06-bootshaus-zu-1366.jpg`, `06-bootshaus-halb-1366.jpg` und `06-bootshaus-offen-1366.jpg` lässt sich die Ausfahrt mit der echten Besatzung verfolgen. Entsprechende Aufnahmen mit `-844.jpg` zeigen die kleinere Ansicht. Der zusätzliche Simulationstest prüft freie und verdeckte Sichtlinien am Tor und an der Seitenwand. Während der Torbewegung bleibt die Bootsposition unverändert.

Chrome 159.0.8154.108 unter Windows erzeugte 72 Sitzaufnahmen ohne gemeldete Konsolen- und Seitenfehler. Im isolierten Renderer lagen die Mediane der je 24 Bildabstände am Messpunkt bei 16,7 ms, die 95. Perzentile zwischen 16,7 und 16,9 ms. Nach jedem Ortswechsel meldete der Renderer null verbliebene Geometrien und Texturen. Die Probe setzt die Figur am Einstieg auf, lässt die Gegner-KI ruhen und verwendet die jeweiligen Fahrzeuge und die Umgebung. Die Messung umfasst weder die volle Gefechtssimulation noch eine Speicheranalyse des Browserprozesses. Die Touch-Prüfung erfolgte als Emulation. Physische Mobilgeräte, Controller, Lautsprecher und menschliche Spielzeiten wurden in dieser Probe nicht geprüft.

## Suchanker

- `swiss-fahrt.js` enthält `startFahrt`, `fahrtZiel`, `einsteigen`, `fahren`, `fahrtBlick` und `pruefeFahrt`. Hier liegen die Sitzwechsel, Flugkurven, Bremsen, der Geschosslauf und die Prüfung gespeicherter Fahrtdaten.
- `swiss-fuhrpark.js` enthält `sitz`, `ausstieg`, `fuhrparkSperre`, `pruefeKabine` und `fahrklang`. Hier teilen sich Simulation und Darstellung die Fahrzeugmasse und lokalen Sitzpositionen.
- `swiss-cockpit-modelle.js` baut in `modell` Karosserien, Drehtürme, Rampen, Türen, Seile und Lifte. `swiss-cockpit.js` verbindet sie in `fuhrpark` mit der Kamera und zeichnet Instrumente und Sichtprüfung im Wärmebild.
- `tests/swiss-fahrer.mjs`, `tests/swiss-fahrt.mjs` und `tests/swiss-fahrt.py` enthalten die genannten Prüfungen.
