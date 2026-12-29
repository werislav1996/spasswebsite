# FEHLDRUCK · Wege und Ortsdetails

Viele der neuen Hinweise lassen sich schon im Vorbeigehen erkennen. Wer sich Zeit nimmt, kann an manchen Stellen eine bessere Sichtposition beziehen, einen Wagen abpassen oder die nächste Böe abwarten. Die bisherigen Pflichtziele gelten weiter.

## SWISSMAN

Die Reihenfolge entspricht dem Einsatzplan.

| Einsatz | Was du vor Ort ausprobieren kannst |
| --- | --- |
| 01 · Der erste Schuss | Lies am Türgriff den Hinweis auf den Koffer im Schlafzimmer. Am Tramhalt in Zürich kannst du vom Fahrplankasten neben der Frühausgabe aus die nächste Lücke abwarten. |
| 02 · Ground Zero | Beobachte den Bus am Klotener Vorfeld aus der Deckung des Treppenwagens oder überquere die offene Fläche direkt. |
| 03 · Feindliche Übernahme | Folge den Reifenspuren zur Forstbucht. Vom Holzstapel aus kannst du die Zufahrt überblicken. Die Konvoispur bleibt frei. |
| 04 · Stille Nacht | Die nassen Abdrücke führen über die offene Poolterrasse. Am Wäschewagen verdecken Handtücher die Sicht. Schüsse gehen durch den Stoff. |
| 05 · Die letzte Brücke | Achte am Velohof auf die gelbe Leuchte. Sie blinkt bei der Ausfahrt des Abschleppers. Der Weg zum Kapellkai führt weiterhin über die vorgesehenen Brücken. |
| 06 · Tiefschlag | Oben am Hallensteg hast du Überblick. Unten gibt der Schiffsmotor Deckung. Durch den Schweissvorhang kannst du laufen und schiessen. |
| 07 · Teufelsbrücke | Von der Werkbank in der Parktasche siehst du zur Kehre. Das Blinklicht folgt dem Ausrücken der Reserve. |
| 08 · Adlerauge | Die Leiste am Ostabzweig wechselt von der Zugrettung über die Toröffnung zum Wegweiser für die Werkstatt. |
| 09 · Réduit | Am Pförtnerpult stehen die Freigabe des Bergportals und die Uhrzeit der letzten gesichteten Streife. Die Kamera prüft den Vorplatz alle acht Sekunden. |
| 10 · Weisser Tod | Orientiere dich beim Anflug an den weissen Querbalken. Dreifachfeuer kennzeichnen den Flugplatzrand. Die verschneiten Enden liegen ausserhalb der nutzbaren Landefläche. |
| 11 · Schwarzer Himmel | Bei aktivem P2 bleibt das Südtor offen. Schilder und Bodencrew weisen den Weg. Beim Öffnen des Nordtors hörst du den Antrieb. |
| 12 · Stahlgewitter | Die Betonnischen im Tunnel sind zurückgesetzt und die Bruchkanten der Sperren markiert. Hinter Vorwäsche, Spülbogen und Dampfzone öffnet die rechte Druckplatte einmal das Dampfventil. Beide Seiten verlieren für sechs Sekunden Sicht. Die freie Spur führt daran vorbei. |
| 13 · Eidgenosse | Nach der Sendung öffnet die Technikerbrücke, sobald die Besatzung von R3 den Weg geräumt hat. Vom Fernsehwagen kommst du so direkt zum Ladehof. Am Schaltraum bleibt die Kabeltrasse die kürzere, gedeckte Route. Den Terrassenaufgang musst du auf beiden Wegen sichern. |

## Erstausgabe und Einzeleinsätze

| Einsatz | Weg und Signal |
| --- | --- |
| Martin stirbt um fünf | Radspuren und ein Brief weisen auf Rampe und Botenzimmer. Die Haube zeigt den Doppelanschlag der Presse. Am Register und an Wartung 09 findest du dasselbe Siegel. Teds Zettel, Torleuchten und Papierfasern führen durch den Versand. Am Botenstand wechselt die Titelseite nach der ersten Übergabe. Wenn Diana den Ausgang öffnet, führt der Zielpfeil im Personalflur durch das Tor. Die Ausgabe holst du am Kiosk. |
| Über den Dächern | Folge der gelb eingefassten Wartungsbahn vom Ostaufgang zum Mast. Prüfstreifen flattern an den Lüftern. Die direkte Querung bleibt frei. |
| Die letzte Neun | An der Pausenzeitung und den Trittspuren erkennst du die Einstiege. Die Glocke und die hellen Trittmarken melden den tatsächlichen Endhalt. |
| Schwarze Fracht | Am Nordostkai liegen die aufgetrennten Plomben und eine Skizze der Kranseite. Von der Zollablage aus kannst du beide Enden der Nordrampe einsehen. |
| Unter der Sihl | Vor Abzweig, Bogen und letzter Querung melden zwei Schläge den Wagen R 17 jeweils zehn Meter vorher. An der Prüfstation siehst du den Abschnitt und den Betriebsdruck. |
| Das zweite Buch | An fünf Schreibtischen liegen unterschiedliche Vorgänge. Die Schritte werden auf dem Filz vor der Saaltür leiser. Über den hinteren Personalgang kannst du den Transport beobachten. Erst im Kundensaal beschleunigt er. |

## Zweite Schicht und Werkhof West

[Zweite Schicht](ZWEITE-SCHICHT.md) beschreibt die sechs Einsätze im Detail. Achte am HB auf das Gepäckband, auf dem Hoteldach auf das Sonnensegel und im Rechenzentrum auf die Druckanzeigen. Am Güterzug helfen die Dachnummern und beleuchteten Luken. Im Hafen warnt die Windanzeige 1,2 Sekunden vor der Böe. In der Villa hörst du, aus welchem Gang sich eine Wache nähert, während der Ausgabestapel wächst.

Im [Werkhof West](WERKHOF.md) kannst du die elf nummerierten Hallentore von beiden Seiten passieren. Die sechs rot markierten Zufahrten bilden die Grenze des Verteidigungsbereichs.

## Tests im Verzeichnis fehldruck

Die Skripte für die Einsatzläufe steuern die Spielfigur über die Spielsimulation. Die kürzeren Ortsproben prüfen zusätzlich gezielt vorbereitete Situationen, etwa eine blockierte Lichtschranke oder einen früheren Speicherstand.

```sh
node tests/swiss-nebenwege54.mjs 1 2 3 4 8 9 10 11 12
node tests/see54.mjs 5 6 7 13
node tests/route.mjs
for ort in tower depot port tunnel vault
do
  node tests/sondereinsaetze.mjs "$ort" --fluegel
done
for ort in bahnhof hotel server zug sturm villa
do
  node tests/zweite-schicht.mjs "$ort"
done
```

Adlerauge hat intern die Kennung 13. Die Nummern 8 bis 12 in den Skripten entsprechen den Einsätzen 09 bis 13 im Menü.

```sh
node tests/swiss-zugang.mjs
node tests/swiss-alltag.mjs
node tests/swiss-schichtdienst.mjs
node tests/einsatzorte.mjs
node tests/thun-werk.mjs
node tests/level-werkwege.mjs
node tests/thun-mauerstand.mjs
node tests/schicht-details.mjs
node tests/werkhof-tore.mjs
node tests/werkhof.mjs
node tests/werkhof-gefecht.mjs
```
