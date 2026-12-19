# GOLD MEINER! · Spielmechanik und Nachweis der Routen

## Wie Ted zieht

[levels.js](levels.js) enthält die 25 von Hand gesetzten Kampagnenfelder und fünf zusätzliche Schächte für den Endlosmodus. Pro Fund stehen Mittelpunkt, zwei Halbachsen, Wert und die Einzugszeit für 410 Pixel Seil fest. Ein Beispiel ist `mole:603,456:162,81`. Der Maulwurf fährt auf Höhe 456 vom Startpunkt 603 maximal 162 Pixel nach links und rechts. Er legt 81 Pixel pro Sekunde zurück und pausiert an den Enden kurz. Position, Laufrichtung und Pause sind Teil des Spielstands. Beutel brauchen je nach Lauf und Fundort 1,4 bis 3,0 Sekunden pro 410 Pixel. Ihr Inhalt wird erst beim Abliefern ausgewürfelt.

[engine.js](engine.js) simuliert 120 Schritte pro Sekunde. Die Kralle pendelt um (600, 168) um bis zu 78 Grad nach beiden Seiten. Die volle Periode beträgt klassisch 3,3 Sekunden, entspannt 4, schwer 2,85 und endlos 3,15. Beim Abschuss stoppt die Pendelphase. Nach dem Auslösen fährt die Kralle mit 850 Pixeln pro Sekunde geradlinig aus. Der Radius der Greifspitze beträgt 5 Pixel.

`firstHit` prüft das ganze in einem Schritt überstrichene Segment. Bei bewegten Zielen zählt die Relativbewegung zwischen Kralle und Objekt. Der kleinste Eintrittsparameter gewinnt. Gold, Steine und Edelsteine verwenden die gezeichneten Vielecke. Andere Funde verwenden vereinfachte Umrisse, Ellipsen oder bei Menschen getrennte Formen für Kopf und Körper. Die äusseren Armbewegungen gehören zur Animation.

`PENDULUM → LAUNCH → EXTENDING → GRABBING → RETRACTING → DELIVERING → RETURNING` beschreibt einen vollständigen Fang. Geld gibt es am Ende von `DELIVERING`. Ein leerer Schuss, eine abgeworfene Karotte und eine Befreiung springen über die Auszahlung hinweg. Die Zeit darf während eines Fangs ablaufen. Dann wartet die Wertung noch auf diesen Fang und allfällige Kettenreaktionen. Ein Zeitbeutel nach dem letzten Gong bringt 150 CHF Zeitguthaben. Eine leere Mine beendet eine Schicht vorzeitig. Im freien Übungsfeld erscheinen die Funde und neun Ladungen Dynamit wieder, sobald alles abgeräumt ist.

## Martin-Filter und Winde

`wouldCatchMartin` prüft zuerst, ob die auslösbare Kralle einen noch vorhandenen Martin überhaupt erreichen kann. Für den stehenden Martin genügt dazu ein Segment gegen Kopf und Körper bis zum Feldrand. Nur bei einem möglichen Treffer folgt die Vorschau. Sie übernimmt Winkel, Länge und Spitze, liest feste Fundorte und verwendet für bewegliche Objekte einen eigenen, wiederverwendbaren Speicher. Ausstehende TNT-Ketten laufen dort ohne Ereignisausgabe. Jeder Schritt bewegt zuerst das Feld mit `moveField`. Danach verwendet `advanceShot` denselben Start wie beim Schuss (fünf Schritte bis mindestens 40 ms), dieselbe Geschwindigkeit, Randbegrenzung und Trefferreihenfolge. Die Vorschau endet beim ersten Kontakt oder am Rand.

Die 140 ms bis zum Einzug umfassen Anlegen, Schliessen und Straffen. Ein seitlich gegriffener Fund behält seinen Abstand zur Spitze. Das optionale Feld `claw.grabLength` im Spielstand v1 hält die Seillänge beim Kontakt fest. Ohne diesen Wert gilt die bisherige Aufhängung. Der Gurt hebt Personen beim Straffen an. Das Nachfedern in `GM.grip` ändert keine Kollisionskontur. Die Kurbelphase ergibt sich auch nach dem Laden direkt aus der Seillänge. [Ton und Seilweg](TON.md).

## Die beiden Übungen

Jede Zeitangabe zählt ab Start der jeweiligen Aufgabe in Schritten von 1/120 s. Die [Tests](../tests/gold-meiner.test.cjs) verwenden reguläres Auslösen und warten auf die Auszahlung.

| Aufgabe | Auslösen bei Tick | Ergebnis |
| --- | --- | --- |
| Das freie Fenster | 388 | Keine Warnung. Der Maulwurf liefert den Diamanten. |
| Das freie Fenster | 8 | Warnung. Die Kralle passiert den Maulwurf hinter ihm und greift Martin. |
| Zwei Züge vor Schluss | 72 und 468 | Rechter Diamant bei 0,60 s, linker bei 3,90 s. Beim Gong nach 4 s sind 600 CHF oben. Der zweite Fang zählt noch. Nach 5,55 s sind es 1’200 CHF. |
| Zwei Züge vor Schluss | 34 | Das Gold bindet die Kralle bis 6,53 s. Die 500 CHF reichen allein nicht. |

Der Maulwurf behält seine Objekt-ID aus Schicht 25 und damit seine Laufrichtung und Wendepausen. Beim Überqueren seiner Höhe vergleicht `passage` die interpolierten Positionen im selben Simulationsschritt. Bei Stillstand, Umkehr oder fehlender eindeutiger Trennung entfällt die Richtungsangabe. Die vier Sekunden, das Ziel und der leere Dynamitvorrat gelten nur im jeweiligen Aufgabenfeld. Preise und Zugzeiten stammen aus den normalen Funddaten.

## So lässt sich die Prüfung wiederholen

Auf dem lokalen Stand vom 18. Dezember 2026 wurden mit Node.js 24.15.0 im Website-Verzeichnis beide Prüfungen ausgeführt.

```console
node --test tests/gold-meiner.test.cjs
node tests/gold-meiner-routes.cjs
```

Alle 24 [Logiktests](../tests/gold-meiner.test.cjs) bestanden. Sie prüfen unter anderem eine Kampagne über die regulären Übergänge mit Einkäufen und erneut geladenen Zwischenständen, den genauen Zielbetrag und einen Franken darunter, die zehn Verbesserungen, die letzten Sekunden eines Fangs und den identischen Simulationsverlauf bei 30, 60 und 120 Aufrufen pro Sekunde. Die gesamte Bewegungsfläche jedes Gegenstands bleibt im Feld. Die Rechtecke um die maximalen Bewegungsflächen haben untereinander mindestens acht Pixel Abstand auf mindestens einer Achse.

Der [Routenprüfer](../tests/gold-meiner-routes.cjs) tastet nach 150 Millisekunden Reaktionszeit die nächste volle Pendelbewegung in Schritten von 1/60 Sekunde ab. Er probiert jeden Schuss auf einer Kopie des Spielzustands bis zum ersten Treffer aus. Er akzeptiert einen Fund nur bei mindestens drei direkt aufeinanderfolgenden passenden Auslösezeitpunkten. Deren Mitte liefert den Schuss. Die Auswahl bevorzugt hohe Erträge pro Zeit und breitere Trefferfenster. Zurück im tatsächlichen Lauf wartet der Prüfer die ermittelte Zeit, löst regulär aus und simuliert bis zur Rückkehr. Winkel und Bewegung bleiben dem Spiel überlassen.

Der Testsaldo simuliert eine knapp bestandene Vorrunde mit hohen Ausgaben. Vom Ziel der Vorrunde werden 615 CHF abgezogen, auf Schwer 835 CHF, mindestens bleiben 0 CHF. Das übersteigt selbst den Preis von Dynamit plus den drei teuersten Artikeln bei maximalem Aufschlag. Die Prüfläufe verzichten auf sämtliche Einkaufsvorteile, Dynamit, Beutel, Kisten und Personen. Damit braucht keine der Routen einen bestimmten Zufallsgewinn. Bei den ersten Versuchen blockierten insbesondere in Level 9 Kisten und Beutel den Zugang zu Diamanten. Die drei Kampagnen und die 40 Endlosvarianten bestanden alle 115 Prüfungen. Die simulierten Routen belegen die Lösbarkeit. Sie sagen nichts darüber aus, wie oft ein Mensch das Zeitfenster trifft oder wie viele Bilder ein Gerät tatsächlich anzeigt.

Für jeden einzelnen Schuss können Wartezeit, Winkel, Gegenstand und Anzahl passender Auslösezeitpunkte ausgegeben werden.

```console
node tests/gold-meiner-routes.cjs classic --json
```

## Ergebnisse

Die ersten drei Zahlenspalten nach dem Level gelten für Klassisch. «Bedarf» und «Verdienst» sind in CHF angegeben. Die letzten drei Spalten enthalten die Sekunden bis zur Rückkehr nach dem entscheidenden Fang, einschliesslich aller Wartezeiten.

| Level | Bedarf | Verdienst | Fänge | Klassisch | Entspannt | Schwer |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 650 | 650 | 2 | 10,03 | 7,98 | 12,95 |
| 2 | 1'465 | 1'515 | 9 | 40,22 | 26,00 | 50,18 |
| 3 | 1'865 | 2'075 | 7 | 29,88 | 18,97 | 44,13 |
| 4 | 2'115 | 2'175 | 8 | 39,97 | 27,85 | 44,88 |
| 5 | 2'365 | 2'400 | 6 | 21,70 | 17,58 | 50,32 |
| 6 | 2'615 | 3'000 | 7 | 31,80 | 27,02 | 56,48 |
| 7 | 2'865 | 3'320 | 9 | 42,20 | 29,12 | 51,15 |
| 8 | 3'115 | 3'500 | 8 | 37,05 | 14,77 | 47,73 |
| 9 | 3'365 | 3'700 | 7 | 28,18 | 15,08 | 52,78 |
| 10 | 3'615 | 3'800 | 8 | 35,92 | 24,50 | 54,75 |
| 11 | 3'715 | 3'950 | 7 | 29,78 | 16,53 | 46,07 |
| 12 | 3'815 | 3'930 | 8 | 38,07 | 22,60 | 56,88 |
| 13 | 3'915 | 3'930 | 7 | 22,75 | 15,55 | 40,60 |
| 14 | 4'015 | 4'200 | 8 | 25,42 | 19,25 | 47,82 |
| 15 | 4'115 | 4'200 | 8 | 28,73 | 22,07 | 48,00 |
| 16 | 4'215 | 4'615 | 10 | 46,38 | 32,50 | 57,07 |
| 17 | 4'315 | 4'600 | 8 | 38,08 | 18,53 | 47,38 |
| 18 | 4'415 | 5'000 | 8 | 32,80 | 19,95 | 37,52 |
| 19 | 4'515 | 4'750 | 8 | 33,98 | 26,72 | 48,30 |
| 20 | 4'615 | 4'650 | 7 | 26,62 | 20,50 | 46,73 |
| 21 | 4'715 | 5'300 | 9 | 38,25 | 23,97 | 57,67 |
| 22 | 4'815 | 4'850 | 8 | 26,85 | 22,37 | 44,22 |
| 23 | 4'915 | 5'300 | 9 | 44,87 | 30,25 | 55,33 |
| 24 | 5'015 | 5'100 | 8 | 29,63 | 23,45 | 50,20 |
| 25 | 5'115 | 5'250 | 8 | 30,25 | 24,85 | 43,48 |

Im ersten Feld genügen bei dieser Route zwei Fänge. Nach 14/60 Sekunden trifft die Kralle bei −6,15° den Riesennugget. Nach seiner Rückkehr folgen 18/60 Sekunden Wartezeit und die Dose bei +27,00°. Diese Route ergibt zusammen 650 CHF.

## Endlosmodus

Für den Vergleich der beiden Generatoren wurden mit Startwert 1 jeweils die ersten 1'000 Schichten ausgewertet. Für jedes Feld sortiert der Test die Paare aus x- und y-Koordinaten, einmal direkt und einmal an x = 600 gespiegelt. Der lexikografisch kleinere Schlüssel zählt. Fundart, Reihenfolge, Laufrichtung und Tempo spielen dabei keine Rolle. Der lokale Ausgangsstand ergab fünf Grundmuster, der neue zehn. Jeder Zehnerabschnitt enthält alle zehn Grundfelder. Mit Spiegelung und Startlaufrichtung sind es 40 Varianten pro Block.

Auf den fünf neuen Feldern kündigen Pfeile die Bewegung der Ladung an. Alle Funde eines Bandes wenden gemeinsam und halten an beiden Enden kurz an. Bei «Gegenverkehr am Buffet» in Schacht 46 bringt der Schuss bei 4/60 Sekunden 600 CHF. Bei 193/60 Sekunden trifft derselbe Winkel ein TNT-Fass und zerstört auch den Diamanten. In «Freie Fahrt dank Zündschnur» kann eine Kettenreaktion einen Felsbrocken aus dem Weg räumen. Ob dabei auch die vorbeifahrenden Steine verloren gehen, hängt vom Zeitpunkt ab.

Die [gespeicherten Eingabefolgen](../tests/gold-meiner-endlos.json) enthalten je Schacht die Nummer, den erwarteten Verdienst und die Wartezeiten vor jedem Schuss in Sechzigstelsekunden ab Rückkehr der Kralle. Die 20 alten Folgen für die Schichten 21–40 stammen vom lokalen Ausgangsstand, die 40 neuen für die Schichten 41–80 vom erweiterten Spiel. Der Test spielt alle 60 ohne erneute Routensuche ab. Die Zielzunahme steigt wie zuvor von 3'350 auf maximal 4'150 CHF. Mit 615 CHF Shopabzug waren jeweils 4'765 CHF nötig. Die neuen Routen benötigten 23,40 bis 44,52 Sekunden.
