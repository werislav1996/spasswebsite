# SWISSMAN – Wachposten, Meldungen und Verstärkung

[Bewegung der Wachen](SWISSMAN-GANG.md) · [Vergleichsfilme](previews/gang/index.html)

## Zuständigkeiten

- `swiss-dienstplan.js` beschreibt die Tätigkeiten, Blickziele und Rundgänge der sechs Abschnitte je Mission. Die Nummer eines Detailpostens verweist auf die entsprechende Gruppe im Raumplan. Die Rollenfolge in einem Fahrzeug beginnt mit dem Fahrer. `swiss-schicht.js` ergänzt persönliche Arbeitsorte, Geräte, Übergabepartner, Blickziele und Zwischenpunkte. `planeDienst` trennt die festen Laufzettel vom gespeicherten Fortschritt jeder Wache. `schicht` und `unterbreche` setzen Arbeits- und Rückkehrzustand. Wer nach wiederholtem Scheitern umkehrt, zählt keinen vollendeten Umlauf und übernimmt die Sicherung vor Ort.
- `swiss-dienst.js` erzeugt mit `startDienst` den gesamten Personalbestand vor der ersten Eingabe. Die 373 regulären Posten und 96 Reservisten enthalten bereits Fahrer und Piloten. Die Besatzung aus Mission 10 bleibt bei einem Übergang in 11 unter ihrer alten Kennung erhalten.
- `mission.js` ruft im Welttakt `dienstSchritt` und danach `combat.ai` auf. `notice`, `sense`, `gesendet` und `auftrag` trennen Geräusch, Sichtkontakt, bestätigte Meldung und Beorderung. Zuruf und Funk lassen sich unterbrechen. Der Hallenruf in 03 löst eine Betriebsdurchsage im Schichtbüro aus. Die Wachmannschaft läuft von dort über die Küche.
- `schweizerWeg` benutzt den Ortsgraphen aus `swiss-wege.js`. `anKlinke` hält an einer geschlossenen Tür an, greift zur Klinke und prüft die Öffnung. `dienst-wege.js` regelt Gegenverkehr am Durchgang. `actors.js` stellt Dienstgegenstände, Handgriff, Sitzhaltung, Aufstehen und Aufgabe dar. Der Zeitstempel der Handbewegung löst den passenden räumlichen Ton aus. Ein Partner muss anwesend, handlungsfähig und direkt sichtbar sein. In 02 und 08 setzt die Kontrolle nach dem Handgriff die Freigabe für die Fahrzeuge. In 12 steuert `fernsehbild` die Antwort der Foyerposten und den Weg zum Seitenausgang.
- `swiss-konvoi.js` führt Sitzlisten, Geschwindigkeit, Fahrtrichtung, Bremsweg, Sperren, Ausstieg und Fahrzeugschaden. `swiss-fuhrpark.js` liefert die gleichen Achsen, Sitze und Kollisionskörper für die Simulation und die Modelle. Beim Ausstieg bleibt die Person bis zum letzten Bewegungsschritt ihrem Sitz zugeordnet. Ein unterbrochener Ausstieg gibt den Platz im Gang nicht an die nächste Person frei.
- `validSwissDienst` prüft Gruppenfolgen, Fahrzeugtypen, ursprüngliche Sitzlisten, Zeitstempel, Ortsgrenzen, Wege und Identitäten beim Laden. `pruefeSchicht` prüft den persönlichen Laufzettel, die Gegenstände, Ausgabezeit, Richtung und zulässige Indexgrenzen. `nachruesten` ist der Einhängepunkt für alte Dienststände. `uebergabe` nimmt nur unbeschädigte Begleitwagen mit, die ihre Ausweichspur tatsächlich durchfahren haben. `validGeleit` prüft unter anderem Fahrerplatz, Rollen und eindeutige Personenkennungen.
- Mit `?swissDebug` liefert `window.swissDienst()` im laufenden Spiel eine Momentaufnahme mit Positionen, Herkunft, Zuständen, Sitzen, Wegpunkten, Meldungen, Fahrzeugen und Abschnittszeiten. `ereignisse` enthält die letzten 224 Dienstereignisse mit Simulationszeit und Weltposition. Ohne den URL-Parameter wird die Abfrage nicht eingerichtet.

## Beobachtungsproben

Die Tabelle gibt die Zeit vom ausgelösten Ereignis bis zur ersten Ankunft jeder Gruppe in Simulationssekunden an. Das Ziel ist der letzte benannte Ort des Auftrags, bei einer Fahrzeugbesatzung ohne Ausstieg der Halte- oder Übergabepunkt. Die Messungen stammen aus gezielten Prüfungen mit freiem Fahrtweg. Bei tatsächlichem Kampf können die Zeiten abweichen oder die Ankunft ganz ausfallen.

| Mission | Regulär + Reserve | R1 / R2 / R3 in s | Geprüfter Zusammenhang |
| --- | --- | --- | --- |
| 01 | 33 + 8 | 6,6 / 52,1 / 31,5 | R1 wartet in der Nachbarwohnung. Öffnung und Durchgang am Stockflur, Blickumkehr, Laden bei geöffneter Tür und während eines Ausstiegs. |
| 02 | 36 + 10 | 45,7 / 19,6 / 54,4 | Die vier Insassen von R3 verlassen den Bus an der Garage und laufen über das Vorfeld bis zum Standplatz. |
| 03 | 28 + 7 | 14,5 / 6,9 / 95,7 | R1 bleibt beim Blick von der tiefen Uferkurve auf der Querstrasse. Mit Sichtkontakt fährt das Fahrzeug zum Tunnelportal. Ein separater Versuch belegt die Bustür von R2. |
| 04 | 17 + 5 | 75,8 / 10,4 / 17,5 | R2 schläft an beiden Bettkanten. Galerie und leises Öffnen bleiben unbemerkt. Nach Lärm stehen die beiden auf und benutzen die Zimmertür. Das Bootshaus besitzt zusätzlich die Tür zum Bootsanleger. |
| 05 | 30 + 10 | 46,5 / 38,4 / 20,9 | R3 startet am Abschlepphof. Geprüft wurden freier Weg, Abfangen vor dem Anschluss und blockierter Ausstieg mit späterer Freigabe. |
| 06 | 30 + 8 | 97,5 / 58,5 / 73,9 | R1 fährt erst nach Öffnung des Bootshaustors. Bei R2 senkt sich die Rampe am Kai. Die drei Figuren verteilen sich während des Ausstiegs zwischen Fähre und Kaimauer. |
| 07 | 33 + 8 | 7,8 / 33,2 / 35,2 | R2 fährt von der Parktasche auf 48 m zur Kehre auf 42 m. Der zweite Ruf erzeugt keine weitere Fahrt. Alle drei laufen zur Steinbrücke. |
| 08 | 36 + 8 | 29,3 / 22,9 / 74,3 | Ohne Liftmotor bleibt die Schichtzimmertür geschlossen. Ein Liftabruf aktiviert R3 über Nottreppe, Schnittplatz und Filmarchiv. Einer prüft die Regie. Zwei laufen zum Bergportal und weiter zum oberen Lift. |
| 09 | 31 + 7 | 70,2 / 21,9 / 160,5 | R3 fliegt mit und ohne 180-Grad-Blickwechsel nach 86 s an derselben Stelle. Ein Ausfall auf der Landepiste verhindert den Start. |
| 10 | 32 + 8 | 50,7 / 81,0 / 41,5 | R2 landet am Tankhof. Der Pilot bleibt an Bord, zwei laufen weiter. Bei belegtem Tankhof kehrt der Heli mit allen drei Personen zurück. |
| 11 | 34 + 8 | 48,4 / 70,7 / 42,8 | Ein Panzer am Westtor hält die Plattform von R3 unten. Nach dem Laden und der Freigabe fährt sie mit denselben drei Insassen hoch. |
| 12 | 33 + 9 | 37,2 / 31,7 / 84,0 | Alle vier Personen von R3 passieren Auslage, Schaltraum, Projektorgang und Bildtechnik bis zum Foyer. Der Kommandant zieht sich über den Seitensteg und die Seitentreppe auf den Rang zurück. Ein zuvor besiegter Kommandant bleibt ausgeschieden. |

Die beiden Wagen in 10 hatten bei 30, 60 und 120 Hz an der Einmündung zur Ausweichspur mindestens 9,35 m Abstand. Ohne Fahrzeugschaden erreichen zwei Wagen mit fünf Personen die nächste Mission. Bei einem beschädigten Transporter kommt nur der zweite Wagen mit zwei Personen durch. Ohne Übergabedaten startet 11 mit seinen 42 eigenen Personen. Im Versuch mit beiden Wagen führten die Nebenstrasse und der Ostring zu getrennten Halten unter dem Glasdach.

## Prüfungen aus dem Ordner fehldruck

```sh
node tests/swiss-dienst.mjs
node tests/swiss-dienst-wege.mjs
node tests/swiss-dienst-villa.mjs
node tests/swiss-dienst-start.mjs
node tests/swiss-dienst-arbeit.mjs
node tests/swiss-dienst-runden.mjs
node tests/swiss-dienst-sender.mjs
node tests/swiss-grundriss.mjs
```

Die erste benutzt in Zürich den Spielschritt bei 120 Hz. Sie prüft ausserdem die Ausgangspositionen aller zwölf Einsätze sowie drei Ladestände und verworfene Änderungen an Identitäten und Sitzlisten. Die zweite stellt Ereignisse wie den abgeschlossenen Funkspruch, den Kamerastecker oder den Motorzustand gezielt her. Positionen von Beobachtern und Blockaden werden für die Einzelprobe vorgegeben. Der Weg der Mannschaft läuft über die echten Simulationsfunktionen. Für einzelne Einsätze genügt beispielsweise `node tests/swiss-dienst-wege.mjs 6,7,11`.

Die Villaprobe verwendet zwei identische Ausgangsbesetzungen und die vollständige Spielersteuerung aus `tests/swiss-weg.mjs`. Der leise Weg dauerte im Prüflauf 259,47 aktive Sekunden über 446,5 m bei 100 Lebenspunkten ohne Sichtung, Alarm oder Schuss. Der offene Weg über Keller und Küche dauerte 138,58 aktive Sekunden über 467,5 m mit sieben Sichtungen, zwei Alarmen und 50 Schüssen. Geprüft wurden zudem beide Sturmtüren, 63 Weltschritte in 180 Echtzeitschritten, Pause, normaler Fokus, der Verbrauchsstatus nach Laden sowie eine dauerhaft entwaffnete Wache ohne zweite Beute oder Gutschrift.

## Vergleich der Dienstabläufe

Die Eingabeprobe mit 120 Hz vergleicht `230a3b0` und den überarbeiteten Stand. Von 373 regulären Personen starten 337 zu Fuss. Gezählt wird je Person der Abstand vom Ausgangspunkt. Die zweite Spalte je Stand enthält alle, die bis zum Messzeitpunkt mindestens einmal mehr als einen Meter Abstand erreicht haben. Der optionale Ausgabepfad in `swiss-dienst-start.mjs` liefert jede Person mit Gerät, Handlung, Ziel, Ort, Blickwinkel, Status, freier Sicht und separater Schusslinie.

| Sekunden | Vorher über 1 m | Vorher bis dahin | Jetzt über 1 m | Jetzt bis dahin |
| --- | ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | 0 | 0 |
| 15 | 46 | 47 | 67 | 68 |
| 30 | 42 | 47 | 63 | 68 |
| 60 | 43 | 47 | 67 | 68 |

Bei 15 m Reichweite und ±45 Grad liegen beim Start in 02, 06, 07, 08, 09 und 11 jeweils eine statt zuvor zwei Personen in freier Sicht. Zu sehen sind die Fensterkontrolle, der Einweiser am Startfeld, die Radreparatur, die Kelle an der Prüfgrube, der Skiverleih und der Portier hinter Glas. In 11 kommt bei 15 Sekunden der Werkzeugträger vorbei. Ausserhalb dieser sechs Bilder liegt je eine Figur in 03 und 05 im Startwinkel.

| Kapitel | Beobachtete Tätigkeiten und Weg |
| --- | --- |
| 01 | Namensliste und Schlüsselbund vor der Wohnung. Der Garagenposten geht über die freie Seite der Einfahrt. |
| 02 | Kontrolle am Autofenster und Freigabe der Durchfahrt. Der zweite Mann verlässt den Automaten in Richtung Aufzugskern. |
| 03 | Funk am Zubringer und Kaffeepause im Gastraum. Ein Becher geht zur Küche. |
| 04 | Kartenkontrolle, Übergabe und Weg zum nächsten Arbeitsplatz. Im Gästezimmer schlafen zwei Posten. |
| 05 | Materialprüfung und Kistentransport über den Laubengang zur Laderampe. |
| 06 | Einweisung auf dem Vorfeld. Die Kontrolle kommt vom erhöhten Flugstand herunter. |
| 07 | Radreparatur mit Werkzeug, separate Einweisung und Materialweg im Felsgang. |
| 08 | Freigabe am Kontrollfenster, Einwinken an der Grube und Tablettweg zur Grossküche. |
| 09 | Ski prüfen und Gepäck am Verleih vorbei zum Hinterhof tragen. |
| 10 | Wetterliste und Funk am Rand des Flugfelds, Einweisung am Westhangar. |
| 11 | Sicht aus der Loge und Werkzeugtransport am Ufer. Material gelangt zum Kulissenbau. |
| 12 | Weg vom Durchgang zum Café, Probe am Pult und Gang zur Bildtechnik. Im Foyer reagieren die Wachen auf den Bildwechsel. |

### Ehemals blockierte Wege

Der Einzelschritt mit neutraler Eingabe und die getrennte Dienstprobe ergeben folgende Werte. Die Zeiten in den letzten drei Spalten stammen aus der ungestörten Wegfindung bei 30 Hz. Beide Endpunkte und die Heimkehr werden am Körper der Wache gemessen. Alle 68 geplanten Rundgänge kamen zweimal an beiden Endpunkten an.

| Person | Kleinster Abstand vorher | Jetzt | Erste Ankunft | Zurück | Zwei Runden |
| --- | ---: | ---: | ---: | ---: | ---: |
| swiss01/C/13 | 25,42 m | 0,46 m | 43,5 s | 86,7 s | 173,0 s |
| swiss09/A/5 | 50,07 m | 0,46 m | 60,3 s | 120,3 s | 240,2 s |

Bei neutraler Eingabe endet die Zürcher Beobachtung nach 280 s im Spiel. In 09 erreicht die Wache zuerst den Hinterhof. Ab 91,87 s meldet die Probe eine Arbeitsunterbrechung durch Kontakt. Martin bleibt stehen und stirbt nach 123 s. Die Tests zum Verlust des Übergabepartners in 02 und 04 sowie zum Nachsehen, Laden und Wiederaufnehmen der Arbeit in 04 laufen getrennt.

### Verteidigung der Anschlüsse

`swiss-sender.js` prüft die Erreichbarkeit lokal entlang des Bodens und über den Ortsgraphen. Kurze, nach Personen versetzte Zwischenspeicher begrenzen die Wegprüfungen. Ein entfernter Trupp braucht einen aktiven Fahr- oder Marschweg mit Fortschritt. Am Ziel sind ein nutzbarer Armzustand, freier Boden, geringe Höhendifferenz, freie Sicht und höchstens 1,24 m Abstand nötig. `senderSchritt` hält den ausführenden Gegner am Gerät, bis er ausfällt oder den Zugang verliert. `verlauf` setzt die Übertragung beim erreichten Wert fort und schliesst sie bei beseitigter Gefahr im nächsten Takt ab.

| Versuch | Anschluss | Sicht vom Gerät | Eingriff und Unterbruch | Fortsetzung | Signal vollständig |
| --- | ---: | ---: | ---: | ---: | ---: |
| 05, R3 isoliert | 0 | 13,73 s | 20,57 s | 22,60 s | 22,63 s |
| 05, aktiver Spielweg | 158,33 s | 159,76 s | keiner | entfällt | 174,03 s |
| 12, R3 isoliert | 0 | 42,30 s | 54,90 s | 56,93 s | 56,97 s |
| 12, aktiver Spielweg | 187,32 s | 191,12 s | keiner | entfällt | 231,56 s |

Die Sichtprobe blickt von der Anschlussstelle auf einen Angreifer in höchstens 36 m Entfernung. Im isolierten Versuch sind die übrigen Gegner vorab handlungsunfähig. R3 fährt und steigt tatsächlich aus. Die Probe lädt beim Eingriff, beobachtet den unveränderten Stand zwei Sekunden und setzt dann zunächst die Person am Gerät und danach den Rest des Trupps ausser Gefecht. Die aktiven Spielwege benutzen nur Eingaben an `step`. Die Sichtzeit im aktiven Weg ist die erste beobachtete freie Sichtlinie bei einem Spielereignis.

## Zoombare Lagepläne

[Den Grundrissatlas öffnen](previews/alpenrot/grundriss/index.html). Die Auswahl zeigt alle zwölf Missionen und 51 getrennt aufrufbare Raumhöhen. Räume lassen sich direkt vergrössern. Eine Markierung zeigt beim Antippen Kennung und Aufgabe oder die zugehörige Fahrt. Die drei aufklappbaren Reserveprotokolle je Mission führen Herkunft, Meldung, Besatzung, Tür, Ausstieg und Ankunft auf.

`tests/swiss-grundriss.mjs` startet die Dienst-, Weg- und Umlaufproben. `tests/swiss-dienst-spur.mjs` protokolliert die Bewegungen ausserhalb des Spielzustands. Der Generator schreibt `lage.js` neben `index.html` und `plan.js`. Er prüft alle 121 geöffneten Türen mit beidseitigen Boden- und Querschnittsproben sowie 963 Verbindungen auf Rückkanten. Eine Rückkante allein belegt keine freie Fahrt mit einem Fahrzeug. Die eingezeichneten Spielerwege stammen aus den beiden Wegpunktlisten, die Fussrunden und Anfahrten aus den isolierten Bewegungsproben. Die Bilder der Bedienung wurden mit Playwright im Chromium bei 1366 × 768 und im Querformat 844 × 390 geprüft.

### Grenzen der Messung

Die gezielten Dienstproben messen die Reaktion der Simulation. Sie eignen sich weder als menschliche Spielzeit noch als Bild- oder Hörkontrolle im Browser. Die Kamerawechsel in den Dienstproben prüfen den Fortbestand der Figuren in der Simulation. Darstellung, Sichtwinkel, Bedienung und Klang müssen in den jeweiligen Spieler- und Renderproben separat beurteilt werden. Nach Sichtkontakt, Verletzung oder einem versperrten Weg kann die KI den Auftrag zugunsten von Deckung, Suche oder einer sicheren Warteposition unterbrechen.
