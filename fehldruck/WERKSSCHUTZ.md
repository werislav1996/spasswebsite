# Werksschutz und Duelle

## Verhalten im Spiel

Eine Wache, die einen Kollegen am Boden findet, ruft Hilfe, geht zum Fundort und beugt sich zur Untersuchung hinunter. Eine zweite Wache kann die Gegenseite des Raums absuchen. Beim Verlust des Sichtkontakts kennen beide nur die letzte gemeldete Position. Auf dem Weg zu einem Geräusch können sie Wartungstüren am Riegel öffnen. Geschlossene Auftragstore behalten ihre Bedingungen.

Kritisch verwundete Wachen können einen Kameraden zum Helfen bewegen. Er läuft zum Verletzten und zieht ihn rückwärts in Richtung Deckung. Ein Treffer, eine Kante oder ein Hindernis kann den Griff lösen. Bereits ausgeschaltete Figuren werden dabei nie wieder aufgerichtet. Ein Schildträger kann sich vor einen nachrückenden Kollegen stellen. Treffer werden direkt an seiner ausgerichteten Schildfläche geprüft.

Ein Treffer in den Waffenarm kann die Wache entwaffnen. Ein Treffer am anderen Arm unterbricht das Zielen. Am Bein getroffene Wachen hinken, eine angeschlagene Schulter verzögert den nächsten Schuss. Helm und Weste behalten sichtbare Dellen. Wer verwundet und auf sich gestellt ist, kann die Waffe niederlegen oder die Flucht versuchen. Fliehende verschwinden erst ausser Sicht oder in sicherer Entfernung. Bleibt der Weg versperrt, heben sie die Hände. Die erste Schlüsselwache und die Einsatzleitung bleiben am Posten.

## Die sechs Ortsaktionen

Jede Einsatzleitung kann ihren Ortsbefehl einmal auslösen. Die Warnung lässt Zeit, die rote Taste an der Säule zu drücken oder sie zu treffen. Im Duell beginnt der Befehl bei der ersten Begegnung. Dort tragen die sechs ausserdem ein zweiteiliges Visier und haben 235 Lebenspunkte.

| Leitung | Wirkung | Gegenmassnahme |
| --- | --- | --- |
| Falzmeister | Das Band zieht Martin unter den getakteten Stempel. | Seitlich vom Band gehen oder den Antrieb stoppen. |
| Sendeleiter | Nach vier Sekunden folgen bis zu zwei Wachen dem Funkruf. | Den Ruf vor der Bestätigung unterbrechen. |
| Rangiermeister | Der Wagen auf Gleis 69 verschiebt seine reale Deckung um 4,5 Meter. | Die Rangierbremse betätigen. |
| Kaivorsteher | Eine Last senkt sich vor dem Kran und versperrt den Durchgang. | Den Hub umkehren. Eine Lichtschranke verhindert das Einklemmen. |
| Streckenchef | Drei Dampffahnen am Sortierer nehmen beiden Seiten die Sicht. | Das Ventil schliessen oder die Wolken umgehen. |
| Tresorwart | Ein Rollgitter trennt die Schalterhalle ab. Eine Lichtschranke meldet Bewegungen. | Geduckt passieren oder beide Sicherungen am Pult abschalten. |

## Ausrüstung und Regeln

- **Leuchtfeuer** blendet beim Einschlag. Der zweite Modus beleuchtet den Ort und markiert Wachen in Sichtweite für gut sieben Sekunden.
- **Nietwerk** durchdringt im schweren Modus längere Strecken in Papier und dünnem Holz. Der Impuls versetzt das Ziel nach hinten.
- **Deckblatt** fängt Frontaltreffer mit gehobenem Schild ab. Beim Schuss, beim Wechsel und beim Nachladen ist die Deckung offen.
- **Windstoss** bewegt Wachen, Körbe, Stühle und Flaschen. Die breite Einstellung verteilt einen schwächeren Impuls auf mehrere Ziele.
- **Kurzschluss** schaltet eine gewöhnliche Wache aus der Nähe lautlos aus. Zwei Zellen überwinden die Weste. Die Duellleitung und der Korrektor halten mehrere Entladungen aus.
- **Ohne Todesopfer** wertet auch Stürze, Maschinen und den letzten Treffer gegen den Korrektor als K.o. Treffer erzeugen keine Blutspuren. Das Spiel zählt ausgeschaltete Wachen und Todesfälle getrennt.
- **Diensttausch** bestimmt die regulären Waffenprofile aus dem gespeicherten Startwert und den Postennummern. Wachen mit Schlüsselfunktion, Schilden, Funkgeräten und Sonderrängen bleiben an ihrem Platz.

## Zuständigkeiten und Speicherung

| Datei | Aufgabe |
| --- | --- |
| `combat.js`, `dienst.js`, `dienst-taktik.js` | Sicht, Hörweite, Bewaffnung, Trefferzonen, Feuerschutz, Rückzug und Schussabgabe |
| `dienst-hilfe.js` | Untersuchung, gemeinsame Suche, Rettungsgriff, Schilddeckung, Flucht, Aufgabe und Ablenkung |
| `dienst-einsatz.js` | `setDuel`, `runCommand`, `counterTarget`, `stopCommand` und Prüfung der gespeicherten Zustände in `validDuty` |
| `dienst-raum.js`, `space.js`, `extras.js` | Gemeinsame Positionen für den Wagen, die Kranlast und das Gitter. Die Positionen gelten für Wachen, Spieler, Sicht und Schüsse. |
| `dienst-technik.js` | Licht, Abfangen von Treffern, Luftstoss und Entladung |
| `actors.js`, `dienst-zeichen.js`, `fx.js` | Gelenkbewegungen, Ausrüstung, Maschinen, Schaltpulte, Licht und Auswurf |
| `spiegelregen.js` | Tropfen, Rinnsale und gedrosseltes Spiegelbild auf dem Asphalt |

Der Simulationsschritt in `mission.js` führt nach der Waffenaktualisierung die Würfe und anschliessend die Wachen aus. Befehle und Reaktionen verwenden die Spielzeit. Der Spielstand enthält die IDs der beiden Beteiligten eines Rettungsgriffs, das Ziel und das Ablaufdatum. Einseitige Verweise werden beim Laden verworfen. Die zusätzliche Befehlsstruktur ist optional. Ältere Spielstände ohne Ortsbefehl bleiben lesbar.

Der Auswurf nutzt getrennte Ringspeicher für 58 Hülsen und 14 Magazine. Nach dem Aufprall liegen sie ruhig, bis der älteste Eintrag ersetzt oder die Szene zurückgesetzt wird. Solche Spuren gehören zur Darstellung. Das Inventar und der Munitionsstand bleiben davon unabhängig.

Der Spiegelpass nutzt ein gemeinsames Ziel mit 384 × 240 Pixeln. Er läuft höchstens alle 120 Millisekunden Spielzeit und nur bei sichtbarer Wasserfläche. Die Spiegelkamera schneidet die Welt unterhalb des Asphalts ab. Während des Zusatzpasses ist die Regengruppe ausgeblendet. Bei Touch-Bedienung mit grobem Zeiger und auf der niedrigen Grafikstufe bleiben Wellen und Glanz ohne weitere Weltdarstellung erhalten. Jede der 16 Scheiben folgt dem zugehörigen Schadenseintrag.

## Wiederholbare Prüfungen

Aus dem Ordner `fehldruck` ausführen.

```text
node tests/werksschutz.mjs
node tests/dienst.mjs
node tests/dienst6.mjs
node tests/taktik.mjs
node tests/combat.mjs
node tests/physik.mjs
node tests/save.mjs
node tests/beute.mjs
node tests/nebenwege.mjs
node tests/stufen.mjs
python -B -X utf8 tests/duelle.py
python -B -X utf8 tests/spiegelregen.py
```

Die Duellprüfung lässt die sechs Manöver anlaufen und beendet jedes Gefecht über reguläre Eingaben mit der MP. In zwölf weiteren Durchgängen werden die Pulte per Benutzen und per Schuss gestoppt. Hinzu kommen unter anderem eine unterbrochene Rettung, ein beschädigter Spielstand, Lichtschranken, die fünf Spezialwaffen und die Auswurfmodelle.

Der Test in `duelle.py` wählt die sechs Karten im Laufbahnmenü von Chrome aus. Er führt die Simulationsschritte mit vorgegebenen Zieleingaben aus und prüft die sichtbare Wertung und die Rückkehr zur Auswahl. Mit `--shots <Ordner>` schreibt er eine Ansicht pro Duell.

Die Stufenmatrix umfasst 84 Fahrten in der Hauptgeschichte und den fünf ursprünglichen Sondereinsätzen. Sie kombiniert drei Schwierigkeitsgrade mit präzisen und ungenauen Eingaben. Der separate Browserlauf nutzt Chrome und Playwright mit WebGL. Er prüft das Spiegelziel, den Blickwechsel, die reduzierte Darstellung und eine zerbrochene Scheibe. Für die Sichtprüfung schreibt `--shots <Ordner>` zwei Bilder. Aussagen über die Bildrate oder den Klang auf echten Telefonen erfordern eigene Gerätetests.
