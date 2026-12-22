# SWISSMAN – Wachposten, Meldungen und Verstärkung

## Zuständigkeiten

- `swiss-dienstplan.js` beschreibt die Tätigkeiten, Blickziele und Rundgänge der sechs Abschnitte je Mission. Die Nummer eines Detailpostens verweist auf die entsprechende Gruppe im Raumplan. Die Rollenfolge in einem Fahrzeug beginnt mit dem Fahrer.
- `swiss-dienst.js` erzeugt mit `startDienst` den gesamten Personalbestand vor der ersten Eingabe. Die 373 regulären Posten und 96 Reservisten enthalten bereits Fahrer und Piloten. Die Besatzung aus Mission 10 bleibt bei einem Übergang in 11 unter ihrer alten Kennung erhalten.
- `mission.js` ruft im Welttakt `dienstSchritt` und danach `combat.ai` auf. `notice`, `sense`, `gesendet` und `auftrag` trennen Geräusch, Sichtkontakt, bestätigte Meldung und Beorderung. Zuruf und Funk lassen sich unterbrechen. Der Hallenruf in 03 löst eine Betriebsdurchsage im Schichtbüro aus. Die Wachmannschaft läuft von dort über die Küche.
- `schweizerWeg` benutzt den Ortsgraphen aus `swiss-wege.js`. `anKlinke` hält an einer geschlossenen Tür an, greift zur Klinke und prüft die Öffnung. `dienst-wege.js` regelt Gegenverkehr am Durchgang. `actors.js` stellt Dienstgegenstände, Handgriff, Sitzhaltung, Aufstehen und Aufgabe dar.
- `swiss-konvoi.js` führt Sitzlisten, Geschwindigkeit, Fahrtrichtung, Bremsweg, Sperren, Ausstieg und Fahrzeugschaden. `swiss-fuhrpark.js` liefert die gleichen Achsen, Sitze und Kollisionskörper für die Simulation und die Modelle. Beim Ausstieg bleibt die Person bis zum letzten Bewegungsschritt ihrem Sitz zugeordnet. Ein unterbrochener Ausstieg gibt den Platz im Gang nicht an die nächste Person frei.
- `validSwissDienst` prüft Gruppenfolgen, Fahrzeugtypen, ursprüngliche Sitzlisten, Zeitstempel, Ortsgrenzen, Wege und Identitäten beim Laden. `uebergabe` nimmt nur unbeschädigte Begleitwagen mit, die ihre Ausweichspur tatsächlich durchfahren haben. `validGeleit` prüft unter anderem Fahrerplatz, Rollen und eindeutige Personenkennungen.
- Mit `?swissDebug` liefert `window.swissDienst()` im laufenden Spiel eine Momentaufnahme mit Positionen, Herkunft, Zuständen, Sitzen, Wegpunkten, Meldungen, Fahrzeugen und Abschnittszeiten. `ereignisse` enthält die letzten 224 Dienstereignisse mit Simulationszeit und Weltposition. Ohne den URL-Parameter wird die Abfrage nicht eingerichtet.

## Beobachtungsproben

Die Tabelle gibt die Zeit vom ausgelösten Ereignis bis zur ersten Ankunft jeder Gruppe in Simulationssekunden an. Das Ziel ist der letzte benannte Ort des Auftrags, bei einer Fahrzeugbesatzung ohne Ausstieg der Halte- oder Übergabepunkt. Die Messungen stammen aus gezielten Prüfungen mit freiem Fahrtweg. Bei tatsächlichem Kampf können die Zeiten abweichen oder die Ankunft ganz ausfallen.

| Mission | Regulär + Reserve | R1 / R2 / R3 in s | Geprüfter Zusammenhang |
| --- | --- | --- | --- |
| 01 | 33 + 8 | 7,1 / 52,1 / 30,8 | R1 wartet in der Nachbarwohnung. Öffnung und Durchgang am Stockflur, Blickumkehr, Laden bei geöffneter Tür und während eines Ausstiegs. |
| 02 | 36 + 10 | 42,2 / 19,6 / 54,4 | Die vier Insassen von R3 verlassen den Bus an der Garage und laufen über das Vorfeld bis zum Standplatz. |
| 03 | 28 + 7 | 6,6 / 6,8 / 95,5 | R1 bleibt beim Blick von der tiefen Uferkurve auf der Querstrasse. Mit Sichtkontakt fährt das Fahrzeug zum Tunnelportal. Ein separater Versuch belegt die Bustür von R2. |
| 04 | 17 + 5 | 75,1 / 9,4 / 17,5 | R2 schläft an beiden Bettkanten. Galerie und leises Öffnen bleiben unbemerkt. Nach Lärm stehen die beiden auf und benutzen die Zimmertür. Das Bootshaus besitzt zusätzlich die Tür zum Bootsanleger. |
| 05 | 30 + 10 | 46,6 / 38,4 / 20,8 | R3 startet am Abschlepphof. Geprüft wurden freier Weg, Abfangen vor dem Anschluss und blockierter Ausstieg mit späterer Freigabe. |
| 06 | 30 + 8 | 97,5 / 58,5 / 73,9 | R1 fährt erst nach Öffnung des Bootshaustors. Bei R2 senkt sich die Rampe am Kai. Die drei Figuren verteilen sich während des Ausstiegs zwischen Fähre und Kaimauer. |
| 07 | 33 + 8 | 7,4 / 33,2 / 35,2 | R2 fährt von der Parktasche auf 48 m zur Kehre auf 42 m. Der zweite Ruf erzeugt keine weitere Fahrt. Alle drei laufen zur Steinbrücke. |
| 08 | 36 + 8 | 29,3 / 23,7 / 86,4 | Ohne Liftmotor bleibt die Schichtzimmertür geschlossen. Ein Liftabruf aktiviert R3 über Nottreppe, Schnittplatz und Filmarchiv. |
| 09 | 31 + 7 | 70,2 / 21,9 / 138,4 | R3 fliegt mit und ohne 180-Grad-Blickwechsel nach 86 s an derselben Stelle. Ein Ausfall auf der Landepiste verhindert den Start. |
| 10 | 32 + 8 | 50,7 / 80,9 / 41,5 | R2 landet am Tankhof. Der Pilot bleibt an Bord, zwei laufen weiter. Bei belegtem Tankhof kehrt der Heli mit allen drei Personen zurück. |
| 11 | 34 + 8 | 51,1 / 70,7 / 42,8 | Ein Panzer am Westtor hält die Plattform von R3 unten. Nach dem Laden und der Freigabe fährt sie mit denselben drei Insassen hoch. |
| 12 | 33 + 9 | 37,1 / 30,9 / 83,3 | Alle vier Personen von R3 passieren Auslage, Schaltraum, Projektorgang und Bildtechnik bis zum Foyer. Der Kommandant zieht sich über den Seitensteg und die Seitentreppe auf den Rang zurück. Ein zuvor besiegter Kommandant bleibt ausgeschieden. |

Die beiden Wagen in 10 hatten bei 30, 60 und 120 Hz an der Einmündung zur Ausweichspur mindestens 9,35 m Abstand. Ohne Fahrzeugschaden erreichen zwei Wagen mit fünf Personen die nächste Mission. Bei einem beschädigten Transporter kommt nur der zweite Wagen mit zwei Personen durch. Ohne Übergabedaten startet 11 mit seinen 42 eigenen Personen. Im Versuch mit beiden Wagen führten die Wege über 152 m Nebenstrasse und 716,2 m Ostring zu getrennten Halten unter dem Glasdach.

## Prüfungen aus dem Ordner fehldruck

```sh
node tests/swiss-dienst.mjs
node tests/swiss-dienst-wege.mjs
node tests/swiss-dienst-villa.mjs
```

Alle drei Prüfungen wurden erfolgreich durchlaufen. Die erste benutzt in Zürich den Spielschritt bei 120 Hz. Sie prüft ausserdem die Ausgangspositionen aller zwölf Einsätze sowie drei Ladestände und verworfene Änderungen an Identitäten und Sitzlisten. Die zweite stellt Ereignisse wie den abgeschlossenen Funkspruch, den Kamerastecker oder den Motorzustand gezielt her. Positionen von Beobachtern und Blockaden werden für die Einzelprobe vorgegeben. Der Weg der Mannschaft läuft über die echten Simulationsfunktionen. Für einzelne Einsätze genügt beispielsweise `node tests/swiss-dienst-wege.mjs 6,7,11`.

Die Villaprobe verwendet zwei identische Ausgangsbesetzungen und die vollständige Spielersteuerung aus `tests/swiss-weg.mjs`. Der leise Weg dauerte im Prüflauf 258,92 aktive Sekunden über 445,5 m bei 100 Lebenspunkten ohne Sichtung, Alarm oder Schuss. Der offene Weg über Keller und Küche dauerte 139,11 aktive Sekunden über 468,8 m mit sieben Sichtungen, einem Alarm und 51 Schüssen. Geprüft wurden zudem beide Sturmtüren, 63 Weltschritte in 180 Echtzeitschritten, Pause, normaler Fokus, der Verbrauchsstatus nach Laden sowie eine dauerhaft entwaffnete Wache ohne zweite Beute oder Gutschrift.

### Grenzen der Messung

Die gezielten Dienstproben messen die Reaktion der Simulation. Sie eignen sich weder als menschliche Spielzeit noch als Bild- oder Hörkontrolle im Browser. Die Kamerawechsel in den Dienstproben prüfen den Fortbestand der Figuren in der Simulation. Darstellung, Sichtwinkel, Bedienung und Klang müssen in den jeweiligen Spieler- und Renderproben separat beurteilt werden. Nach Sichtkontakt, Verletzung oder einem versperrten Weg kann die KI den Auftrag zugunsten von Deckung, Suche oder einer sicheren Warteposition unterbrechen.
