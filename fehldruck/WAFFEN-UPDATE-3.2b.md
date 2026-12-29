# FEHLDRUCK · Waffenwerkstatt 3.2b

Die [Modelle 101 bis 112](ARSENAL112.md) erhalten je zwei Modernisierungskits. Damit haben alle 112 Grundmodelle sechs Vorlagen. **Original**, **Klassisch**, **Modern** und **Freier Umbau** bleiben erhalten. **Modernisiert** und **Taktisch** ergänzen sie im Bereich **Modernisierungskit**. Die 672 Vorlagen teilen sich die bisherigen 112 Modellnummern, Fundorte und Meisterschaften.

## In der Werkstatt

1. Öffne **Archiv → 3D-Werkstatt**. Gib **3.2b** oder **Best of 12** ins Suchfeld ein. Die Filter gruppieren die Waffen weiterhin nach [Klassen](WAFFEN-UPDATE-3.2a.md).
2. Wähle ein Modell und probiere unter **Modernisierungskit** beide Stufen aus. Eine Vorlage kombiniert das Gehäuse mit passendem Zubehör und einer Munitionssorte. Wenn du nur **Gehäuse** verstellst, bleiben alle kompatiblen Teile erhalten.
3. Öffne die Sonderprobe. Du kannst pausieren, Einzelbilder anwählen und zurückspulen. Dreiersalve, Raketenstart und Vorderauswurf beginnen bei einem Achtel der normalen Geschwindigkeit.
4. Bei **Taktisch** lässt sich das zusätzliche Detail einzeln austauschen. Beim Rückbau entfällt es. Ältere Profile behalten ihre bisherige Ausstattung.

Die Vorführung läuft mit einer Kopie. Sie verbraucht keine Munition aus dem Einsatz. Die Kits sind gestalterische Varianten fürs Spiel. Die Auswahl von Magazin, Optik, Licht, Lauf, Griff, Stütze und Mündungsaufsatz richtet sich nach dem Grundmodell.

| Nr. | Modell | Kit | Zusätzliches Detail in Kit II | Sonderprobe |
| --- | --- | --- | --- | --- |
| 101 | COP .357 Derringer | Kammerjoch | Vier Farbringe | Am offenen Block sind zwei Kammern belegt und zwei leer. |
| 102 | Martini-Henry Mk IV | Blockrahmen | Hubskala | Der Zeiger sinkt mit dem Fallblock und steigt beim Schliessen. |
| 103 | TKB-059 | Salvenwiege | Drei Leuchtfelder | Drei Hülsen verlassen das Gehäuse kurz nacheinander. |
| 104 | LeMat-Revolver | Wechselhahn | Zweifarbige Fahne | Der Hahn schaltet zum Schrotlauf um. Die Trommelfüllung bleibt erhalten. |
| 105 | Gyrojet Mk I | Strahlmantel | Schutzbogen | Die Kamera folgt der beschleunigenden Rakete direkt nach dem Start. |
| 106 | GM-94 | Klappenbügel | Querbügel | Die obere Ladeklappe schwenkt auf und die Ladungen werden einzeln eingesetzt. |
| 107 | FG 42 | Seitenaufnahme | Rippenpaar | Das halbvolle Magazin wird seitlich entnommen und behalten. |
| 108 | ASh-12 | Schwerlastsattel | Griffrand | Die Nahaufnahme zeigt den Sitz des schweren Magazins hinter dem Griff. |
| 109 | PIAT | Federfenster | Breiter Messring | Die Feder wird beim Laden zusammengedrückt. |
| 110 | Calico M950 | Wendelsattel | Zehn Füllstandsfelder | Das halbvolle Schraubenmagazin weicht einem vollen. |
| 111 | FN F2000 | Kanalschutz | Kontrollfenster | Der vierte Schuss löst den gemeinsamen Vorderauswurf aus. |
| 112 | Neostead 2000 | Doppelanzeige | Einzelmarken | Fünf Patronen füllen abwechselnd die beiden Röhren. |

## Befestigungen und Patronenhalter

- Bei der **FN SCAR-H** mit taktischem Gehäuse und Drahtschubschaft verbinden zwei Sättel das Profilpolster mit den Holmen. Beim Zielen, Prüfen und Einschieben folgen die Stifte dem Polster.
- Die **Baikal MP-43** zeigt bis zu zwei Patronen am Halter, die **Winchester 1894** bis zu fünf. Die Hand nimmt die Patronen aus den belegten Schlaufen. Nach der letzten sichtbaren Patrone kommt der Rest aus der Tasche. Beim Schliessen der Waffe bleiben die leeren Schlaufen leer.
- Ein Abbruch vor dem Einsetzen lässt die Patrone im Halter. Bereits eingesetzte Patronen bleiben auch nach dem Speichern, Ablegen oder Wechseln des Schafts aus den Schlaufen entfernt. Nachschub füllt zuerst freie Plätze. Bei einem neuen Halter oder einer anderen Munitionssorte richtet sich die Belegung nach der verfügbaren Reserve. Munitionsmenge und Nachladezeit bleiben gleich.

## Prüfungen

Die Kontaktprüfung misst während der Animationen die Oberflächen von Haltern, Vordergriffen und Schaftteilen. Der Munitionstest prüft eine Stichprobe von Teilekombinationen sowie Abbruch, Nachschub und Wiederaufnahme am Kontrollpunkt.

```sh
node tests/werkstatt32.mjs
node tests/werkstatt32-modelle.mjs
node tests/handwege.mjs
node tests/munition.mjs --teil=1/100003
node tests/waffenablage.mjs
node tests/bestand-waffen.mjs
node tests/save.mjs
```

Im Verzeichnis `fehldruck` prüfen die folgenden Tests die 672 Vorlagen, 44 Sonderproben, beweglichen Teile, Lichtachsen und Klänge. Die beiden Browsertests verwenden Playwright und Chromium.

```sh
node tests/werkstatt32b.mjs
node tests/werkstatt32a.mjs
node tests/kit32-details.mjs
node tests/arsenal112-werkstatt.mjs
node tests/werkstatt29d.mjs
node tests/werkstatt29d-bild.mjs
node tests/werkstatt29d-bewegung.mjs
node tests/werkstatt29d-klang.mjs
python3 tests/werkstatt32a.py
python3 tests/werkstatt29d-klang.py --32b
```
