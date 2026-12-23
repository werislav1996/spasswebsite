# Arsenal · Ladungen und Spezialgeräte

Öffne im laufenden Spiel mit **U** die Materialausgabe, wähle **Munition** und bestätige den Wechsel. Was sich bereits im Lauf befindet, bleibt bis zur tatsächlichen Übergabe wirksam. **R** lädt nach. Beim Abbruch zählt die letzte abgeschlossene Übergabe.

## Vierdruck und Sechserdruck

Der Raketenwerfer schiesst frei. Beim Vierdruck schaltet **B** zwischen freiem Schuss und Zielsuche um. Der Vierdruck führt eine Sorte pro Kassette. Jedes der vier Rohre behält seinen eigenen Belegungszustand. Vor dem Einrasten einer anderen Sorte gehen die alten Raketen zurück an den zugehörigen Vorrat. Bei Rauch und Signal erlischt eine laufende Zielerfassung. Sie bleibt während eines abgebrochenen Wechsels gesperrt, solange eine dieser Sorten geladen oder angewählt ist.

| Ladung | Spielwirkung |
| --- | --- |
| Standard | Bisherige Sprengwirkung der jeweiligen Waffe |
| Panzer | Mehr Wirkung beim direkten Treffer auf die Panzerung eines gegnerischen Konvoifahrzeugs. Die kleinere Druckwelle trifft Nachbarfahrzeuge schwächer. |
| EMP | Sperrt das getroffene Bordgeschütz für vier Spielsekunden. Eine längere laufende Ladezeit bleibt erhalten. Bereits abgegebene Schüsse fliegen weiter. |
| Rauch | Verdeckt für fünf Sekunden die Sicht von Wachen, Zielsuche und Wärmebild. |
| Signal | Setzt für sieben Sekunden ein Licht am Kontaktpunkt. Missionsschalter bleiben unberührt. |

Rauch und Signal ergänzen auch den Granatwerfer, den Sechserdruck und das Leuchtfeuer. Beim **Sechserdruck** wählt **B** die nächste belegte Kammer. Die Wahl kostet keine Granate. Zum Schiessen den Abzug neu drücken. Jede Kammer behält ihre eigene Sorte.

## Locher und Nietwerk

| Werkzeug | Einfache Ladung | Zwei Einheiten | Weitere Ladungen |
| --- | ---: | ---: | --- |
| Locher | 68 | 145 | Markiernagel für drei Sekunden, Impulsnagel mit 37 oder 80 Rohschaden und längerer Hemmung |
| Nietwerk | 125 | 265 | Wuchtbolzen mit stärkerem Trefferimpuls, Signalbolzen als Lichtmarke |

Die Rohwerte gelten vor Trefferzone und Schutz. Mit einer letzten Einheit fällt der starke Modus auf den Einzelschuss zurück. Zwei Einzelschüsse ergeben beim Locher zusammen 136, beim Nietwerk 250. Die bisherige Kadenz und die kurze Hemmung des Standardnagels bleiben erhalten. Drei präzise Folgetreffer im Test hielten eine Wache mit künstlich erhöhtem Lebensvorrat durchgehend fest. Nach der Feuerpause lief die Hemmung aus. Dieser Versuch belegt keine allgemeine Balance über alle Gegner und Distanzen.

## Unterlauf und Harpune

Spalte 5, SG 550, AKM, SCAR-H und G36C können den Flammenwerfer tragen. **T** wechselt zwischen Hauptwaffe und Unterlauf. Gedrückt halten erzeugt einen gebündelten Strahl. Der Behälter fasst 24 Einheiten. **R** tauscht ihn aus der gemeinsamen Gelreserve. Beim Abmontieren geht der Rest zurück. Trommeln und Koppelmagazin blockieren den Tankwechsel. Der Fächer bleibt dem Hitzesatz vorbehalten.

Das Harpunengewehr verschiesst freie Harpunen, Rückholleinen und Leuchtbojen. Mit **B** lässt sich ein freier Leinenbolzen bei direkter Sicht bis 55 Spielmeter einmal bergen. Das Zeitfenster beträgt 30 Sekunden. Ein direkt daneben liegender loser Armbrustbolzen kann mitkommen. Treffer an Figuren, Fahrzeugen oder beweglichen Sperren lassen sich nicht einholen. Eine Boje leuchtet nur auf erkannten Wasserflächen. Dazu gehören die Uferkurve des Vierwaldstättersees sowie abgegrenzte Wasserbereiche in Luzern und Thun. Rein dekorative Wasserflächen sind nicht überall als solche erfasst.

## Prüfstand

Die folgenden Befehle laufen aus dem Ordner `fehldruck/`.

```sh
node tests/arsenal47-ladung.mjs
node tests/ladefolge.mjs
node tests/flugbahn.mjs
node tests/fokusflug.mjs
node tests/lenkflug.mjs
node tests/unterlauf.mjs
node tests/wirkung.mjs
node tests/b14-panzer.mjs
```

Die gezielte Ladungsprobe prüft unter anderem die Aufteilung der Reserven, die Kammerwahl, den Kontrollpunkt während des Flugs, die zeitlich begrenzte EMP-Sperre im Thuner Konvoi, die Harpunenrückgabe und die fünf Träger mit Tankwechsel. Der Nachladetest prüft 374 Abläufe an 3234 gesicherten Phasen. Die Flugtests vergleichen die Zeitschritte bei 30, 60, 120 und 144 Bildern pro Sekunde. Die Prüfungen laufen mit simulierter Spieluhr. Sie messen weder die Bildrate auf einem Telefon noch die Lesbarkeit oder Lautstärke auf einem realen Gerät.

Die Zuordnung der Sorten steht in [munition.js](munition.js). [arsenal-ladung.js](arsenal-ladung.js) verwaltet Kassette, Übernahme und Rückholung. [arsenal-wirkung.js](arsenal-wirkung.js) behandelt Kontakte ohne Sprengschaden. [flugbahn.js](flugbahn.js) und [wirkung.js](wirkung.js) prüfen die laufenden Geschosse und die Feuerfronten beim Laden.
