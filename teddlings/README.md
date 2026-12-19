# Teddlings

[Spiel öffnen](../teddlings.html) · [Spielprofil](../GAME_REFERENCES.md#spiel-teddlings)

Die Teds laufen von selbst zum Napf. Wähle ein Werkzeug und halte eine Katze mit der Maus oder dem Finger fest. Die Zeit steht während des Zielens. Loslassen gibt den Auftrag, Ziehen bricht ab und verschiebt das Bild. Zwei Finger oder das Mausrad zoomen. Bei überlappenden Katzen zeigt ein Zähler die Gruppengrösse. Mit «Ted wechseln» kannst du die ID, Richtung und Tätigkeit prüfen. Erst «Auftrag geben» verbraucht einen Einsatz. «Weiter» gibt einen Stopper frei.

## Die Vorschau lesen

Die Punkte zeigen, was ohne weiteren Eingriff geschieht. Ein laufender Bau, eine Grabung, die nächsten Starts und bewegte Geräte zählen mit.

| Zeichen | Bedeutung |
| --- | --- |
| Pfote | Hier setzt Ted zuerst auf. Auf einem unfertigen Steg kann er kurz darauf wieder über die Kante laufen. |
| Gestrichelte Linie mit STOPP | Ohne Eingriff geht Ted innerhalb der nächsten drei Sekunden nach der Landung verloren. |
| Striche und Punkte | Eine Feder schickt Ted auf einen zweiten Bogen. |
| Kreuz | Ted geht schon auf dem ersten Weg verloren. |
| Haken | Ted erreicht den Napf. |
| Offener Kreis mit Fragezeichen | In 20 Spielsekunden gab es weder eine Landung noch einen Ausgang. |

Im laufenden Spiel markiert die Maus das Ziel. Halten oder die Planungspause zeigt den genauen Weg. V oder 8× startet den sicheren Vorlauf. Bei Gefahr pausiert die Runde. Z dreht die Simulation um etwa fünf Sekunden zurück.

## Freiwillige Aufgaben

Im Lastenlift kannst du mit einem einzigen Brückenauftrag alle sieben Teds retten. Für «Ohne Brücke» springen die Teds beim Aussteigen auf die Federn über der Presse. In «Die Frühstücksstaffel» zählt für «Alle neun über die Ziellinie» eine Landung auf einem Steg während des Baus. Die gelandete Katze und alle anderen müssen den Napf erreichen. Der Rücksprung nimmt den Stand der Aufgabe mit. Die Ziele ändern weder die Pfotenwertung noch die Freischaltung oder die Daten in `teddlings.campaign`.

## Im Code nachsehen

| Datei und Suchanker | Aufgabe |
| --- | --- |
| [teddlings.html](../teddlings.html) · `@TD:ENGINE`, `_probe`, `_flightPath`, `SafeAdvance` | Getrennte Simulationen mit eigenen Kollisionsflächen. Nach einem einzigen `assign` laufen alle Katzen im 120-Hz-Takt. Die erste Prognose endet nach höchstens 2400 Schritten. |
| `_tick`, `_ride`, `_fall`, `_placeStep`, `_scratch`, `get challenges` | Laufweg auf Boden und Deck, relative Aufprallgeschwindigkeit, Bretter und Kontakte. Beim Aufsetzen werden Baugruppe und Anzahl der schon tragenden Bretter festgehalten. |
| `_drawTed`, `_drawHammer`, `_scratchPaws`, `_drawPreview`, `_drawFlight`, `_drawStacks`, `_cancelEffects` | Pfoten, Werkzeuge, Zielmarken, Gruppenzähler und Abbruch alter Töne beim Zurückspulen. |
| `pickTarget`, `commandPlan`, `frameOrder`, `openCommand`, `cycleCandidate`, `applyDirect`, `confirmCommand`, `showChallenge` | Die Maus sucht höchstens alle 80 ms ein Ziel. Die Planung verwendet die Vorschau nur bei gleichem Tick, Eingabestand, Ted und Werkzeug erneut. |
| [levels.js](levels.js) · `challenge`, [scenery.js](scenery.js) · `platform`, `devices`, [campaign.css](campaign.css) · `.group-order` | Zuordnung der freiwilligen Aufgaben, Risse, Federhub, Pressentakt und Platz für die Auswahl. |

## Nachprüfen

Vom Repo-Stamm aus mit Node sowie für die Browserläufe mit Python, Playwright und installiertem Chrome ausführen.

```sh
node --test tests/teddlings-campaign.test.cjs tests/teddlings-forecast.test.cjs
python tests/teddlings-browser.py
python tests/teddlings-controls.py
```

[Die Kampagnentests](../tests/teddlings-campaign.test.cjs) spielen die drei Lektionen und alle 30 Referenzlösungen. [Die Flugtests](../tests/teddlings-forecast.test.cjs) vergleichen unter anderem 241 Sprünge in der Frühstücksstaffel von Tick 780 bis 1260 in Zweierschritten. Erwartet sind 167 Landungen, 74 direkte Verluste und höchstens 0,01 Welteinheiten Abstand zum tatsächlichen Endpunkt.

| Raum | Eingaben ab Start in Spielsekunden | Gerettet | Verloren | Pfoten | Zusatzaufgabe |
| --- | --- | ---: | ---: | ---: | --- |
| Frühstücksstaffel | Ted 2 baut bei 6,5. Ted 4 springt bei 7. Ted 1 gräbt bei 15. | 8 | 1 | 2 | offen |
| Frühstücksstaffel | Wie zuvor, zusätzlich Ted 4 bei 8,4 stoppen und bei 12 freigeben. | 9 | 0 | 3 | Alle neun über die Ziellinie |
| Frühstücksstaffel | Nur bauen und graben wie oben. | 9 | 0 | 3 | offen |
| Lastenlift | Ted 1 baut bei 16,5. | 7 | 0 | 3 | Ein einziger Auftrag |
| Lastenlift | Teds 1 bis 7 springen nacheinander bei 12 / 20 / 20,3 / 28 / 28,3 / 28,6 / 36. | 7 | 0 | 3 | Ohne Brücke |

[Der bestehende Chrometest](../tests/teddlings-browser.py) prüft unter anderem den Kampagnenfortschritt, alte Spielstände und die Gefahrpause. [Der Bedienungstest](../tests/teddlings-controls.py) nutzt echte Browserereignisse für Maus und emulierten Touch. Für präzise Aufträge setzt er die Kamera auf die Katze und rückt die Spielzeit mit `Engine.step` vor. Die Dreierauswahl und die Gefahrpause laufen auch mit aktiver Spieluhr. Die Variable `TEDDLINGS_SCREENSHOTS` kann auf einen Ausgabeordner zeigen. Ein physisches Touchgerät und die subjektive Klangwirkung sind separat zu prüfen.
